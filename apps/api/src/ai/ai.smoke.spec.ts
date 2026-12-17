import {
    Test,
    TestingModule,
  } from '@nestjs/testing';
  
  import { AiModule } from './ai.module';
  
  import {
    LLM_PROVIDER,
    LLMProvider,
  } from './interfaces/llm-provider.interface';
  
  const describeLive =
    process.env.RUN_LLM_SMOKE === '1'
      ? describe
      : describe.skip;
  
  describeLive('Ollama Integration', () => {
    let module: TestingModule;
    let provider: LLMProvider;
  
    beforeAll(async () => {
      module = await Test.createTestingModule({
        imports: [AiModule],
      }).compile();
  
      provider = module.get<LLMProvider>(
        LLM_PROVIDER,
      );
    });
  
    afterAll(async () => {
      await module?.close();
    });
  
    it(
      'should generate an artist response',
      async () => {
        const result = await provider.chat({
          messages: [
            {
              role: 'system',
              content: `
                너는 19세 싱어송라이터 LUA다.
                어린 시절부터 피아노를 배웠다.
                자신의 경험을 바탕으로 판단한다.
              `,
            },
            {
              role: 'user',
              content: `
                첫 번째 오디션에서 탈락했다.
                지금의 감정을 한국어 두 문장으로
                표현해 줘.
              `,
            },
          ],
          temperature: 0.7,
          maxTokens: 256,
        });
  
        console.log(result);
  
        expect(result.provider).toBe('ollama');
        expect(result.content.trim().length).toBeGreaterThan(0);
        expect(result.finishReason).toBe('stop');
  
        expect(
          result.metrics.completionTokens,
        ).toBeGreaterThan(0);
      },
      130_000,
    );
  });