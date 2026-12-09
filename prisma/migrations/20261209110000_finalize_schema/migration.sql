-- Preserve existing rows while bringing the deployed schema in line with
-- the current Prisma models.
ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TYPE "Role" RENAME TO "UserRole";
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'USER';

ALTER TABLE "User" DROP COLUMN IF EXISTS "fullName";
ALTER TABLE "User" ALTER COLUMN "preferredStartDate" TYPE DATE USING "preferredStartDate"::date;

ALTER TABLE "UserService" DROP CONSTRAINT IF EXISTS "UserService_pkey";
ALTER TABLE "UserService" DROP COLUMN IF EXISTS "id";
ALTER TABLE "UserService" ADD CONSTRAINT "UserService_pkey" PRIMARY KEY ("userId", "serviceId");
DROP INDEX IF EXISTS "UserService_userId_serviceId_key";

CREATE INDEX IF NOT EXISTS "User_firstName_lastName_idx" ON "User"("firstName", "lastName");
CREATE INDEX IF NOT EXISTS "UserService_serviceId_enabled_idx" ON "UserService"("serviceId", "enabled");
CREATE INDEX IF NOT EXISTS "Service_name_idx" ON "Service"("name");

CREATE TABLE IF NOT EXISTS "Session" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Session_tokenHash_key" ON "Session"("tokenHash");
CREATE INDEX IF NOT EXISTS "Session_userId_idx" ON "Session"("userId");
CREATE INDEX IF NOT EXISTS "Session_expiresAt_idx" ON "Session"("expiresAt");

DO $$ BEGIN
    ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
