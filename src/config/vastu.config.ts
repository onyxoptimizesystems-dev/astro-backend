import { registerAs } from '@nestjs/config';

export const vastuConfig = registerAs('vastu', () => ({
  /** Python parser service (services/vastu-engine). Empty = no automatic parsing. */
  engineUrl: process.env.VASTU_ENGINE_URL?.replace(/\/+$/, '') || undefined,
  /** Shared secret sent as X-Internal-Api-Key. */
  engineApiKey: process.env.VASTU_ENGINE_API_KEY || undefined,
  engineTimeoutMs: Number(process.env.VASTU_ENGINE_TIMEOUT_MS ?? 120_000),
  maxUploadBytes: Number(process.env.VASTU_MAX_UPLOAD_MB ?? 25) * 1024 * 1024,
}));

export type VastuConfig = ReturnType<typeof vastuConfig>;
