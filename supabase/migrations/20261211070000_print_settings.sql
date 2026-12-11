-- Booth print profile (SELPHY CP1500 defaults live in app; DB stores overrides)
-- Session print quota: AirPrint jobs requested per souvenir

ALTER TABLE "photobooths"
  ADD COLUMN IF NOT EXISTS "printSettings" TEXT NOT NULL DEFAULT '{}';

ALTER TABLE "sessions"
  ADD COLUMN IF NOT EXISTS "printsRequested" INTEGER NOT NULL DEFAULT 0;
