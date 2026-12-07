import {
  ConflictException,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { posix } from 'path';
import { Repository } from 'typeorm';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { StorageService } from '../../../shared/storage/storage.service';
import { PlanModelDto, RectifyPhotoDto, TracePlanDto } from '../dto';
import { normalizePlanModel } from '../engine/plan-model.validator';
import { PlanFileType, PlanStatus, VastuPlan } from '../entities/vastu-plan.entity';
import { Point } from '../interfaces/plan-model.interface';
import {
  StoredSuggestions,
  TraceInput,
  TraceNorth,
  TraceSetup,
} from '../interfaces/trace.interface';
import { EngineRequestError, VastuEngineClient } from './vastu-engine.client';
import { VastuPlansService } from './vastu-plans.service';

/** Traced points may sit slightly outside the image (finger on the edge). */
const EDGE_SLACK_RATIO = 0.02;

/**
 * Trace over photo:
 *   1. rectify — the user taps the 4 plot corners and enters the plot size; the
 *      engine straightens the photo into a top-down image with a known scale.
 *   2. trace   — the user draws rooms/fixtures/entrance on that image (pixels);
 *      we convert to real units and save the PlanModel (then confirm → analyse).
 */
@Injectable()
export class VastuTraceService {
  private readonly logger = new Logger(VastuTraceService.name);

  constructor(
    @InjectRepository(VastuPlan) private readonly plans: Repository<VastuPlan>,
    private readonly plansService: VastuPlansService,
    private readonly engine: VastuEngineClient,
    private readonly storage: StorageService,
  ) {}

  async rectify(user: AuthUser, planId: string, dto: RectifyPhotoDto) {
    const plan = await this.plansService.findAccessible(user, planId);
    if (plan.fileType !== PlanFileType.IMAGE || !plan.fileKey) {
      throw new ConflictException('Trace over photo needs a plan uploaded as an image (JPEG/PNG)');
    }
    if (plan.status === PlanStatus.AWAITING_UPLOAD) {
      throw new ConflictException('Upload the photo and call upload-complete first');
    }
    if (!this.engine.enabled) {
      throw new ServiceUnavailableException('Photo correction is not available right now');
    }

    const rectifiedKey = `${posix.dirname(plan.fileKey)}/rectified.jpg`;
    let result;
    try {
      result = await this.engine.rectify({
        fileKey: plan.fileKey,
        outputKey: rectifiedKey,
        imageWidth: dto.imageWidth,
        imageHeight: dto.imageHeight,
        corners: dto.corners.map(({ x, y }) => ({ x, y })),
        plotWidth: dto.plotWidth,
        plotDepth: dto.plotDepth,
      });
    } catch (err) {
      if (err instanceof EngineRequestError && !err.retryable) {
        throw new UnprocessableEntityException(err.message);
      }
      this.logger.error(`Rectify failed for plan ${plan.id}: ${(err as Error).message}`);
      throw new ServiceUnavailableException('Photo correction failed; please try again');
    }

    // A new straightened image invalidates any earlier trace (pixels moved).
    plan.traceSetup = {
      unit: dto.unit,
      plotWidth: dto.plotWidth,
      plotDepth: dto.plotDepth,
      corners: dto.corners.map(({ x, y }) => ({ x, y })),
      tappedImageSize: { width: dto.imageWidth, height: dto.imageHeight },
      sourceImageSize: { width: result.sourceWidth, height: result.sourceHeight },
      rectifiedKey: result.outputKey,
      rectifiedSize: { width: result.width, height: result.height },
      plotRect: result.plotRect,
      unitsPerPixel: result.unitsPerPixel,
      rectifiedAt: new Date().toISOString(),
      lastTrace: null,
      suggestions: null,
    };
    plan.planModel = null;
    plan.confirmedAt = null;
    plan.status = PlanStatus.UPLOADED;
    plan.errorMessage = null;
    await this.plans.save(plan);
    return this.view(plan.traceSetup);
  }

  async get(user: AuthUser, planId: string) {
    const plan = await this.plansService.findAccessible(user, planId);
    if (!plan.traceSetup) throw new ConflictException('This plan has not been straightened yet');
    return this.view(plan.traceSetup);
  }

  /**
   * AI suggestions (Claude vision) for the corrected image. Nothing is saved to
   * the plan model: the app loads `draft` into the trace editor, the user fixes
   * it, then PUTs the trace. Cached per corrected image unless `refresh`.
   */
  async suggest(user: AuthUser, planId: string, refresh = false) {
    const plan = await this.plansService.findAccessible(user, planId);
    const setup = plan.traceSetup;
    if (!setup) throw new ConflictException('Straighten the photo before asking for suggestions');

    const cached = setup.suggestions;
    if (cached && cached.forRectifiedAt === setup.rectifiedAt && !refresh) {
      return { cached: true, ...this.withDraft(cached) };
    }
    if (!this.engine.enabled) {
      throw new ServiceUnavailableException('AI suggestions are not available right now');
    }

    let result;
    try {
      result = await this.engine.suggestRooms({
        imageKey: setup.rectifiedKey,
        imageWidth: setup.rectifiedSize.width,
        imageHeight: setup.rectifiedSize.height,
        plotRect: setup.plotRect,
        unit: setup.unit,
        plotWidth: setup.plotWidth,
        plotDepth: setup.plotDepth,
      });
    } catch (err) {
      if (err instanceof EngineRequestError && !err.retryable) {
        throw new UnprocessableEntityException(err.message);
      }
      this.logger.warn(`AI suggestions failed for plan ${plan.id}: ${(err as Error).message}`);
      throw new ServiceUnavailableException(
        err instanceof EngineRequestError ? err.message : 'AI suggestions failed; try again',
      );
    }

    const stored: StoredSuggestions = {
      ...result,
      createdAt: new Date().toISOString(),
      forRectifiedAt: setup.rectifiedAt,
    };
    // Write only the `suggestions` key, and only if the photo was not re-straightened
    // meanwhile, so a trace saved during the (slow) AI call is never overwritten.
    await this.plans
      .createQueryBuilder()
      .update(VastuPlan)
      .set({ traceSetup: () => `jsonb_set(trace_setup, '{suggestions}', :stored::jsonb)` })
      .where('id = :id', { id: plan.id })
      .andWhere(`trace_setup->>'rectifiedAt' = :rectifiedAt`, {
        rectifiedAt: setup.rectifiedAt,
      })
      .setParameter('stored', JSON.stringify(stored))
      .execute();
    this.logger.log(
      `AI suggestions for plan ${plan.id}: ${result.rooms.length} rooms ` +
        `(${result.usage.model}, in=${result.usage.inputTokens} out=${result.usage.outputTokens})`,
    );
    return { cached: false, ...this.withDraft(stored) };
  }

  /** Suggestions + the same data shaped as a PUT /trace body the editor can load directly. */
  private withDraft(s: StoredSuggestions) {
    return {
      suggestions: s,
      draft: {
        rooms: s.rooms.map(({ id, type, label, polygon }) => ({
          id,
          type,
          ...(label ? { label } : {}),
          polygon,
        })),
        fixtures: s.fixtures.map(({ id, type, point }) => ({ id, type, point })),
        entrance: s.entrance ? { point: s.entrance.point } : null,
        // North from a drawn arrow only; otherwise the app must ask (compass or arrow).
        north:
          s.northAngleDeg === null ? null : { source: 'drawing', northAngleDeg: s.northAngleDeg },
        plotDetails: {},
      },
    };
  }

  async saveTrace(user: AuthUser, planId: string, dto: TracePlanDto): Promise<VastuPlan> {
    const plan = await this.plansService.findAccessible(user, planId);
    const setup = plan.traceSetup;
    if (!setup) throw new ConflictException('Straighten the photo before tracing');
    this.assertInsideImage(dto, setup);

    const toReal = (p: { x: number; y: number }): Point => ({
      x: round((p.x - setup.plotRect.x) * setup.unitsPerPixel),
      // image y grows down; plan y grows up, origin at the plot's bottom-left
      y: round((setup.plotRect.y + setup.plotRect.height - p.y) * setup.unitsPerPixel),
    });
    const w = round(setup.plotRect.width * setup.unitsPerPixel);
    const d = round(setup.plotRect.height * setup.unitsPerPixel);

    const modelDto: PlanModelDto = {
      unit: setup.unit,
      northAngleDeg: northFrom(dto.north as TraceNorth),
      plot: {
        boundary: dto.plotBoundary?.length
          ? dto.plotBoundary.map(toReal)
          : [
              { x: 0, y: 0 },
              { x: w, y: 0 },
              { x: w, y: d },
              { x: 0, y: d },
            ],
      },
      rooms: dto.rooms.map((r) => ({ ...r, polygon: r.polygon.map(toReal) })),
      fixtures: (dto.fixtures ?? []).map((f) => ({ ...f, point: toReal(f.point) })),
      entrance: dto.entrance
        ? { point: toReal(dto.entrance.point), label: dto.entrance.label }
        : null,
      plotDetails: dto.plotDetails ?? {},
    };

    plan.planModel = normalizePlanModel(modelDto);
    plan.traceSetup = { ...setup, lastTrace: toTraceInput(dto) };
    plan.status = PlanStatus.MODEL_DRAFT;
    plan.confirmedAt = null;
    return this.plans.save(plan);
  }

  private async view(setup: TraceSetup) {
    const imageUrl = await this.storage.createPresignedDownload(setup.rectifiedKey);
    return { ...setup, imageUrl };
  }

  private assertInsideImage(dto: TracePlanDto, setup: TraceSetup): void {
    const { width, height } = setup.rectifiedSize;
    const sx = width * EDGE_SLACK_RATIO;
    const sy = height * EDGE_SLACK_RATIO;
    const points: { x: number; y: number }[] = [
      ...dto.rooms.flatMap((r) => r.polygon),
      ...(dto.fixtures ?? []).map((f) => f.point),
      ...(dto.entrance ? [dto.entrance.point] : []),
      ...(dto.plotBoundary ?? []),
    ];
    const outside = points.filter(
      (p) => p.x < -sx || p.y < -sy || p.x > width + sx || p.y > height + sy,
    );
    if (outside.length) {
      throw new UnprocessableEntityException(
        `${outside.length} traced point(s) are outside the corrected image (${width}×${height} px)`,
      );
    }
  }
}

/** North as the PlanModel wants it: degrees clockwise from the image "up". */
export function northFrom(north: TraceNorth): number {
  if (north.source === 'drawing') return north.northAngleDeg % 360;
  // The phone pointed along image-up at compass heading H (true = magnetic + declination),
  // so north is H degrees counter-clockwise from up.
  const heading = north.headingDeg + (north.declinationDeg ?? 0);
  return round(((-heading % 360) + 360) % 360, 1);
}

function round(n: number, dp = 3): number {
  const k = 10 ** dp;
  return Math.round(n * k) / k + 0; // + 0 avoids -0
}

function toTraceInput(dto: TracePlanDto): TraceInput {
  const pt = ({ x, y }: { x: number; y: number }) => ({ x, y });
  return {
    rooms: dto.rooms.map((r) => ({
      id: r.id,
      type: r.type,
      label: r.label,
      polygon: r.polygon.map(pt),
    })),
    fixtures: (dto.fixtures ?? []).map((f) => ({ id: f.id, type: f.type, point: pt(f.point) })),
    entrance: dto.entrance ? { point: pt(dto.entrance.point), label: dto.entrance.label } : null,
    plotBoundary: dto.plotBoundary?.map(pt) ?? null,
    north: dto.north as TraceNorth,
    plotDetails: { ...(dto.plotDetails ?? {}) },
  };
}
