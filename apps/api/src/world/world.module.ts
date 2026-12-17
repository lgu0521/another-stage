import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { WorldClockService } from './world-clock.service';
import { WorldController } from './world.controller';

@Module({ imports: [PrismaModule], controllers: [WorldController], providers: [WorldClockService] })
export class WorldModule {}
