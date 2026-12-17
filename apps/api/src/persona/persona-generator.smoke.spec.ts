
import {
    Test,
    TestingModule,
  } from '@nestjs/testing';
  
  import { PersonaModule } from './persona.module';
  
  import {
    PersonaGeneratorService,
  } from './persona-generator.service';
  
  import {
    InitialPersonaSchema,
  } from './schemas/initial-persona.schema';
  
  const describeLive =
    process.env.RUN_LLM_SMOKE === '1'
      ? describe
      : describe.skip;
  
  describeLive('Initial Persona Generation', () => {
    let module: TestingModule;
    let generator: PersonaGeneratorService;
  
    beforeAll(async () => {
      module = await Test.createTestingModule({
        imports: [PersonaModule],
      }).compile();
  
      generator = module.get(
        PersonaGeneratorService,
      );
    });
  
    afterAll(async () => {
      await module?.close();
    });
  
    it(
      'should generate a valid initial persona',
      async () => {
        const persona = await generator.generate({
          nickname: 'LUA',
          age: 19,
          gender: 'FEMALE',
          background:
            '어린 시절부터 피아노를 배웠다.',
  
          personality: {
            introversion: 75,
            intuition: 80,
            feeling: 65,
            perceiving: 60,
          },
        });
  
        console.log(
          JSON.stringify(persona, null, 2),
        );
  
        expect(
          InitialPersonaSchema.safeParse(persona)
            .success,
        ).toBe(true);
  
        expect(persona.values.length)
          .toBeGreaterThan(0);
  
        expect(persona.beliefs.length)
          .toBeGreaterThan(0);
  
        expect(persona.initialGoal.title.length)
          .toBeGreaterThan(0);
      },
      130_000,
    );
  });
  