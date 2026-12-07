import { Inject, Injectable } from '@nestjs/common';
import { vastuConfig, VastuConfig } from '../../../config/vastu.config';
import { PlanFileType } from '../entities/vastu-plan.entity';
import { EngineParseResult } from '../interfaces/parse-result.interface';
import { EngineRectifyResult, EngineSuggestResult } from '../interfaces/trace.interface';

/** File types the Python service can parse today (vector PDFs only; scans are rejected). */
const PARSEABLE: ReadonlySet<PlanFileType> = new Set([PlanFileType.DXF, PlanFileType.PDF]);

export class EngineRequestError extends Error {
  constructor(
    message: string,
    /** false for 4xx (bad/unsupported file) — retrying will not help. */
    readonly retryable: boolean,
  ) {
    super(message);
  }
}

/** HTTP client for the internal Python parser service (services/vastu-engine). */
@Injectable()
export class VastuEngineClient {
  constructor(@Inject(vastuConfig.KEY) private readonly config: VastuConfig) {}

  get enabled(): boolean {
    return !!this.config.engineUrl && !!this.config.engineApiKey;
  }

  supports(fileType: PlanFileType): boolean {
    return this.enabled && PARSEABLE.has(fileType);
  }

  /** `page` (PDF only, 1-based): omit to let the parser pick the page with the most linework. */
  async parse(fileKey: string, fileType: PlanFileType, page?: number): Promise<EngineParseResult> {
    return this.post<EngineParseResult>('/v1/parse', {
      fileKey,
      fileType,
      ...(page ? { page } : {}),
    });
  }

  /** Straighten a plan photo from 4 tapped corners; the result is written to `outputKey`. */
  async rectify(body: {
    fileKey: string;
    outputKey: string;
    imageWidth: number;
    imageHeight: number;
    corners: { x: number; y: number }[];
    plotWidth: number;
    plotDepth: number;
  }): Promise<EngineRectifyResult> {
    return this.post<EngineRectifyResult>('/v1/rectify', body);
  }

  /** Claude vision proposes rooms/fixtures/entrance/north on a corrected plan image. */
  async suggestRooms(body: {
    imageKey: string;
    imageWidth: number;
    imageHeight: number;
    plotRect: { x: number; y: number; width: number; height: number };
    unit: 'ft' | 'm';
    plotWidth: number;
    plotDepth: number;
  }): Promise<EngineSuggestResult> {
    return this.post<EngineSuggestResult>('/v1/suggest-rooms', body);
  }

  private async post<T>(path: string, body: unknown): Promise<T> {
    if (!this.enabled) throw new EngineRequestError('Plan engine service is not configured', false);

    let res: Response;
    try {
      res = await fetch(`${this.config.engineUrl}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Api-Key': this.config.engineApiKey!,
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(this.config.engineTimeoutMs),
      });
    } catch (err) {
      throw new EngineRequestError(`Plan engine unreachable: ${(err as Error).message}`, true);
    }

    if (!res.ok) {
      const payload = (await res.json().catch(() => null)) as {
        error?: { message?: string };
        detail?: { msg?: string }[] | string;
      } | null;
      const detail = Array.isArray(payload?.detail)
        ? payload.detail.map((d) => d.msg).join('; ')
        : payload?.detail;
      const message =
        payload?.error?.message ?? detail ?? `Plan engine returned HTTP ${res.status}`;
      // 4xx = the input/file is the problem; 5xx/502 = transient.
      throw new EngineRequestError(message, res.status >= 500);
    }
    return (await res.json()) as T;
  }
}
