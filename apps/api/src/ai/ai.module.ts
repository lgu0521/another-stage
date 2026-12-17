import { Module } from '@nestjs/common';

import {
  LLM_PROVIDER,
} from './interfaces/llm-provider.interface';

import {
  OllamaProvider,
} from './providers/ollama.provider';

@Module({
  providers: [
    {
      provide: LLM_PROVIDER,
      useClass: OllamaProvider,
    },
  ],

  exports: [LLM_PROVIDER],
})
export class AiModule {}