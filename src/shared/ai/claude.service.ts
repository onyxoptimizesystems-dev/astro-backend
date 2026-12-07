import Anthropic from '@anthropic-ai/sdk';
import { Inject, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { aiConfig } from '../../config';

export interface ClaudeTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface ClaudeReplyInput {
  /** Stable instructions and context; cached, so keep volatile data out of it. */
  system: string;
  turns: ClaudeTurn[];
}

export interface ClaudeReply {
  text: string;
  model: string;
}

/**
 * The one place that talks to the Anthropic API. Callers pass plain text in and get text back,
 * so no feature code depends on the SDK.
 */
@Injectable()
export class ClaudeService {
  private readonly logger = new Logger(ClaudeService.name);
  private readonly client: Anthropic | null;

  constructor(@Inject(aiConfig.KEY) private readonly cfg: ConfigType<typeof aiConfig>) {
    this.client = cfg.anthropicApiKey
      ? new Anthropic({ apiKey: cfg.anthropicApiKey, timeout: cfg.timeoutMs })
      : null;
  }

  get isConfigured(): boolean {
    return !!this.client;
  }

  async reply({ system, turns }: ClaudeReplyInput): Promise<ClaudeReply> {
    if (!this.client) {
      throw new ServiceUnavailableException('AI chat is not configured on this server');
    }
    try {
      const response = await this.client.beta.messages.create({
        model: this.cfg.model,
        max_tokens: this.cfg.maxTokens,
        // Chat answers are short; low effort keeps them quick and cheap.
        output_config: { effort: 'low' },
        // If the model declines on a safety classifier, the API retries on a fallback model.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
        messages: turns.map((t) => ({ role: t.role, content: t.text })),
      });
      if (response.stop_reason === 'refusal') {
        return {
          text: 'I can’t help with that question. Try asking about your chart, dashas or a life area.',
          model: response.model,
        };
      }
      const text = response.content
        .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
        .map((b) => b.text)
        .join('\n')
        .trim();
      return { text, model: response.model };
    } catch (error) {
      if (error instanceof Anthropic.RateLimitError) {
        throw new ServiceUnavailableException('AI chat is busy, please try again in a minute');
      }
      if (error instanceof Anthropic.APIError) {
        this.logger.error(`Anthropic API error ${error.status}: ${error.message}`);
        throw new ServiceUnavailableException('AI chat is unavailable right now');
      }
      throw error;
    }
  }
}
