import { BadRequestException, Body, Controller, Get, NotFoundException, Post } from '@nestjs/common';
import { z } from 'zod';
import { WorldClockService } from './world-clock.service';

@Controller('world')
export class WorldController {
  constructor(private readonly clock: WorldClockService) {}

  @Get('clock')
  current() { return this.clock.current(); }

  @Post('ticks')
  advance(@Body() body: unknown) {
    if (process.env.NODE_ENV !== 'development') throw new NotFoundException();
    const result = z.object({ requestId: z.uuid() }).strict().safeParse(body);
    if (!result.success) throw new BadRequestException('requestId must be a UUID');
    return this.clock.advance(result.data.requestId);
  }
}
