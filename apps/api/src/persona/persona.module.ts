import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import {
  PersonaGeneratorService,
} from './persona-generator.service';

@Module({
  imports: [AiModule],
  providers: [PersonaGeneratorService],
  exports: [PersonaGeneratorService],
})
export class PersonaModule {}