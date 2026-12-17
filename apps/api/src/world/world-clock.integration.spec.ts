import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { WorldClockService } from './world-clock.service';

// Explicit opt-in: run only against a disposable database, never the development database.
const integration = process.env.RUN_WORLD_INTEGRATION === '1' ? describe : describe.skip;
integration('World clock integration', () => {
  let prisma: PrismaService;
  let clock: WorldClockService;
  beforeAll(async () => {
    if (!process.env.DATABASE_URL?.includes('another_stage_phase07_test')) throw new Error('Expected isolated test database');
    prisma = new PrismaService();
    await prisma.$connect();
    clock = new WorldClockService(prisma);
  });
  afterAll(async () => { await prisma?.$disconnect(); });

  it('serializes concurrent requests and deduplicates retries with one event per artist', async () => {
    const user = await prisma.user.create({ data: { nickname: 'Test' } });
    const artist = await prisma.artist.create({ data: {
      creatorId: user.id, nickname: 'Test artist', birthDate: new Date('2000-01-01T00:00:00Z'), background: 'Test',
    } });
    const start = await clock.current();
    const first = randomUUID();
    const second = randomUUID();
    const [a, retry, b] = await Promise.all([clock.advance(first), clock.advance(first), clock.advance(second)]);
    expect(a.id).toBe(retry.id);
    expect(a.tickNumber).toBe(retry.tickNumber);
    expect(new Set([a.tickNumber, b.tickNumber])).toEqual(new Set([start.tickNumber + 1, start.tickNumber + 2]));
    const end = await clock.current();
    expect(end.currentTime.getTime() - start.currentTime.getTime()).toBe(2 * 60 * 60 * 1000);
    expect(await prisma.lifeEvent.count({ where: { artistId: artist.id, tickId: { in: [first, second] } } })).toBe(2);
  });
});
