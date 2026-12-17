-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'OTHER', 'UNSPECIFIED');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "nickname" VARCHAR(50) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "artists" (
    "id" UUID NOT NULL,
    "creatorId" UUID NOT NULL,
    "nickname" VARCHAR(50) NOT NULL,
    "gender" "Gender" NOT NULL DEFAULT 'UNSPECIFIED',
    "birthDate" DATE NOT NULL,
    "background" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "artists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "persona_versions" (
    "id" UUID NOT NULL,
    "artistId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "personality" JSONB NOT NULL,
    "values" JSONB NOT NULL,
    "beliefs" JSONB NOT NULL,
    "reason" TEXT NOT NULL,
    "effectiveAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "persona_versions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "artists_creatorId_idx" ON "artists"("creatorId");

-- CreateIndex
CREATE INDEX "persona_versions_artistId_effectiveAt_idx" ON "persona_versions"("artistId", "effectiveAt");

-- CreateIndex
CREATE UNIQUE INDEX "persona_versions_artistId_version_key" ON "persona_versions"("artistId", "version");

-- AddForeignKey
ALTER TABLE "artists" ADD CONSTRAINT "artists_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "persona_versions" ADD CONSTRAINT "persona_versions_artistId_fkey" FOREIGN KEY ("artistId") REFERENCES "artists"("id") ON DELETE CASCADE ON UPDATE CASCADE;
