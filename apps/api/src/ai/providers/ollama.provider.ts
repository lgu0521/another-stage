
import { Injectable, Logger } from '@nestjs/common';

import {
  LLMProvider,
  LLMRequest,
  LLMResponse,
} from '../interfaces/llm-provider.interface';

import {
  OllamaResponseSchema,
} from '../schemas/ollama-response.schema';

@Injectable()
export class OllamaProvider implements LLMProvider {
  private readonly logger = new Logger(
    OllamaProvider.name,
  );

  private readonly baseUrl =
    process.env.OLLAMA_BASE_URL ??
    'http://host.docker.internal:11434';

  private readonly model =
    process.env.OLLAMA_MODEL ?? 'qwen3:1.7b';

  async chat(
    request: LLMRequest,
  ): Promise<LLMResponse> {
    const startedAt = performance.now();

    try {
      const response = await fetch(
        `${this.baseUrl}/api/chat`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },

          body: JSON.stringify({
            model: this.model,
            messages: request.messages,
          
            stream: false,
            think: false,
            keep_alive: '5m',
          
            format: request.responseSchema,
          
            options: {
              temperature: request.temperature ?? 0.7,
              num_ctx: 2048,
              num_predict: request.maxTokens ?? 256,
            },
          }),
          
          signal: AbortSignal.timeout(120_000),
        },
      );

      if (!response.ok) {
        throw new Error(
          `Ollama HTTP error: ${response.status}`,
        );
      }

      const raw: unknown = await response.json();

      const result = OllamaResponseSchema.parse(raw);

      if (result.done_reason !== 'stop') {
        throw new Error(
          `Incomplete LLM response: ${result.done_reason}`,
        );
      }

      if (!result.message.content.trim()) {
        throw new Error('Empty LLM response');
      }

      const tokensPerSecond =
        result.eval_duration > 0
          ? result.eval_count /
            (result.eval_duration / 1_000_000_000)
          : undefined;

      const output: LLMResponse = {
        provider: 'ollama',
        model: result.model,
        content: result.message.content,
        finishReason: result.done_reason,

        metrics: {
          totalDurationMs:
            result.total_duration / 1_000_000,

          loadDurationMs:
            result.load_duration / 1_000_000,

          promptTokens:
            result.prompt_eval_count,

          cachedPromptTokens:
            result.prompt_eval_cached_count,

          completionTokens:
            result.eval_count,

          completionDurationMs:
            result.eval_duration / 1_000_000,

          tokensPerSecond,
        },
      };

      this.logger.log(
        JSON.stringify({
          event: 'llm.inference.completed',
          provider: output.provider,
          model: output.model,
          wallTimeMs: Math.round(
            performance.now() - startedAt,
          ),
          ...output.metrics,
        }),
      );

      return output;
    } catch (error) {
      this.logger.error(
        JSON.stringify({
          event: 'llm.inference.failed',
          model: this.model,
          wallTimeMs: Math.round(
            performance.now() - startedAt,
          ),
          errorType:
            error instanceof Error
              ? error.name
              : 'UnknownError',
        }),
      );

      throw error;
    }
  }
}
