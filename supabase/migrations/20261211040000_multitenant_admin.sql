-- Multitenant admin: plans, features, frames, audit, RBAC columns

ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "platformRole" TEXT NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "isCustomer" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "workspaces"
  ADD COLUMN IF NOT EXISTS "planId" TEXT,
  ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "memberships"
  ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "photobooths"
  ADD COLUMN IF NOT EXISTS "captureMode" TEXT NOT NULL DEFAULT 'camera_upload';

ALTER TABLE "prompts"
  ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "sessions"
  ADD COLUMN IF NOT EXISTS "customerUserId" TEXT;

CREATE TABLE IF NOT EXISTS "plans" (
  "id" TEXT PRIMARY KEY,
  "key" TEXT NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL DEFAULT '',
  "creditsGrant" INTEGER NOT NULL DEFAULT 40,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "feature_flags" (
  "id" TEXT PRIMARY KEY,
  "key" TEXT NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL DEFAULT '',
  "category" TEXT NOT NULL DEFAULT 'general',
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "plan_features" (
  "id" TEXT PRIMARY KEY,
  "planId" TEXT NOT NULL REFERENCES "plans"("id") ON DELETE CASCADE,
  "featureId" TEXT NOT NULL REFERENCES "feature_flags"("id") ON DELETE CASCADE,
  "enabled" BOOLEAN NOT NULL DEFAULT true,
  UNIQUE ("planId", "featureId")
);

CREATE TABLE IF NOT EXISTS "workspace_features" (
  "id" TEXT PRIMARY KEY,
  "workspaceId" TEXT NOT NULL REFERENCES "workspaces"("id") ON DELETE CASCADE,
  "featureId" TEXT NOT NULL REFERENCES "feature_flags"("id") ON DELETE CASCADE,
  "enabled" BOOLEAN,
  UNIQUE ("workspaceId", "featureId")
);

CREATE TABLE IF NOT EXISTS "booth_features" (
  "id" TEXT PRIMARY KEY,
  "boothId" TEXT NOT NULL REFERENCES "photobooths"("id") ON DELETE CASCADE,
  "featureId" TEXT NOT NULL REFERENCES "feature_flags"("id") ON DELETE CASCADE,
  "enabled" BOOLEAN,
  UNIQUE ("boothId", "featureId")
);

CREATE TABLE IF NOT EXISTS "frame_assets" (
  "id" TEXT PRIMARY KEY,
  "workspaceId" TEXT REFERENCES "workspaces"("id") ON DELETE CASCADE,
  "boothId" TEXT REFERENCES "photobooths"("id") ON DELETE CASCADE,
  "scope" TEXT NOT NULL DEFAULT 'system',
  "name" TEXT NOT NULL,
  "imagePath" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "audit_logs" (
  "id" TEXT PRIMARY KEY,
  "actorId" TEXT REFERENCES "users"("id") ON DELETE SET NULL,
  "action" TEXT NOT NULL,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT,
  "meta" TEXT NOT NULL DEFAULT '{}',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "sessions_customerUserId_idx" ON "sessions"("customerUserId");
CREATE INDEX IF NOT EXISTS "audit_logs_createdAt_idx" ON "audit_logs"("createdAt");
CREATE INDEX IF NOT EXISTS "audit_logs_entity_idx" ON "audit_logs"("entityType", "entityId");

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'workspaces_planId_fkey'
  ) THEN
    ALTER TABLE "workspaces"
      ADD CONSTRAINT "workspaces_planId_fkey"
      FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'sessions_customerUserId_fkey'
  ) THEN
    ALTER TABLE "sessions"
      ADD CONSTRAINT "sessions_customerUserId_fkey"
      FOREIGN KEY ("customerUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
