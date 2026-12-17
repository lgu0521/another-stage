import { Module } from '@nestjs/common';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ArtistsModule } from './artists/artists.module';
import { AiModule } from './ai/ai.module';
import { WorldModule } from './world/world.module';

@Module({
  imports: [
    ArtistsModule,
    AiModule,
    WorldModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}