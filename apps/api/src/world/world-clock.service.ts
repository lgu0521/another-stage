import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WorldClockService {
  constructor(private readonly prisma: PrismaService) {}

  current() {
    return this.prisma.worldClock.findUniqueOrThrow({ where: { id: 1 } });
  }

  advance(requestId: string) {
    return this.prisma.$transaction(async (tx) => {
      // Lock before checking the request ID so concurrent retries cannot advance twice.
      const [clock] = await tx.$queryRaw<{ currentTime: Date; tickNumber: number }[]>`
        SELECT "currentTime", "tickNumber" FROM "world_clock" WHERE id = 1 FOR UPDATE
      `;
      if (!clock) throw new Error('World clock is missing');
      const existing = await tx.worldTick.findUnique({ where: { id: requestId } });
      if (existing) return existing;
      const worldTime = new Date(clock.currentTime.getTime() + 60 * 60 * 1000);
      const tick = await tx.worldTick.create({
        data: { id: requestId, tickNumber: clock.tickNumber + 1, worldTime },
      });
      const artists = await tx.artist.findMany({ select: { id: true } });
      if (artists.length) {
        await tx.lifeEvent.createMany({ data: artists.map(({ id }) => ({
          tickId: tick.id, artistId: id, type: 'TIME_PASSED', worldTime,
        })) });
      }
      await tx.worldClock.update({ where: { id: 1 }, data: { currentTime: worldTime, tickNumber: tick.tickNumber } });
      return tick;
    });
  }
}
