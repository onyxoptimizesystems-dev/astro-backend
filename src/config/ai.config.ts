import { registerAs } from '@nestjs/config';

/** Claude (Anthropic API) for the astrology chat. The key stays on the server, never in the app. */
export const aiConfig = registerAs('ai', () => ({
  /** Empty = chat is switched off and answers 503. */
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || undefined,
  model: process.env.AI_CHAT_MODEL || 'claude-opus-5-5',
  maxTokens: Number(process.env.AI_CHAT_MAX_TOKENS ?? 4000),
  timeoutMs: Number(process.env.AI_CHAT_TIMEOUT_MS ?? 60_000),
}));

export type AiConfig = ReturnType<typeof aiConfig>;
