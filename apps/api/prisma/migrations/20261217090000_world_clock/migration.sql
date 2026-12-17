CREATE TABLE "world_clock" (
  "id" INTEGER NOT NULL DEFAULT 1,
  "currentTime" TIMESTAMPTZ(3) NOT NULL,
  "tickNumber" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "world_clock_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "world_clock_singleton" CHECK ("id" = 1),
  CONSTRAINT "world_clock_tick_nonnegative" CHECK ("tickNumber" >= 0)
);
INSERT INTO "world_clock" ("id", "currentTime", "tickNumber") VALUES (1, CURRENT_TIMESTAMP, 0);
CREATE TABLE "world_ticks" (
  "id" UUID NOT NULL,
  "tickNumber" INTEGER NOT NULL,
  "worldTime" TIMESTAMPTZ(3) NOT NULL,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "world_ticks_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "world_ticks_tickNumber_key" ON "world_ticks"("tickNumber");
CREATE TABLE "life_events" (
  "id" UUID NOT NULL,
  "tickId" UUID NOT NULL,
  "artistId" UUID NOT NULL,
  "type" VARCHAR(40) NOT NULL,
  "worldTime" TIMESTAMPTZ(3) NOT NULL,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "life_events_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "life_events_tickId_fkey" FOREIGN KEY ("tickId") REFERENCES "world_ticks"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "life_events_artistId_fkey" FOREIGN KEY ("artistId") REFERENCES "artists"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "life_events_tickId_artistId_key" ON "life_events"("tickId", "artistId");
CREATE INDEX "life_events_artistId_worldTime_idx" ON "life_events"("artistId", "worldTime");
