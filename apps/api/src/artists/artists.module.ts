import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';
import { PersonaModule } from '../persona/persona.module';

import { ArtistsController } from './artists.controller';
import { ArtistsService } from './artists.service';

@Module({
  imports: [
    PrismaModule,
    PersonaModule,
  ],
  controllers: [ArtistsController],
  providers: [ArtistsService],
})
export class ArtistsModule {}