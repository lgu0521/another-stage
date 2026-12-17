export const LLM_PROVIDER = Symbol('LLM_PROVIDER');

export type LLMRole = 'system' | 'user' | 'assistant';

export interface LLMMessage {
  role: LLMRole;
  content: string;
}

export interface LLMRequest {
  messages: LLMMessage[];
  temperature?: number;
  maxTokens?: number;

  responseSchema?: Record<string, unknown>;
}

export interface LLMMetrics {
  totalDurationMs: number;
  loadDurationMs?: number;
  promptTokens: number;
  cachedPromptTokens?: number;
  completionTokens: number;
  completionDurationMs?: number;
  tokensPerSecond?: number;
}

export interface LLMResponse {
  provider: string;
  model: string;
  content: string;
  finishReason: string;
  metrics: LLMMetrics;
}

export interface LLMProvider {
  chat(request: LLMRequest): Promise<LLMResponse>;
}