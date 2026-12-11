#!/usr/bin/env bash
# Apply Supabase migrations (works when Prisma password is wrong / CLI login role is used).
set -euo pipefail
cd "$(dirname "$0")/.."
supabase db push --linked --yes --include-all
echo "Migrations applied. If Prisma still cannot connect, reset the DB password in the Supabase dashboard and update DATABASE_URL / DIRECT_URL (URL-encode @ as %40)."
echo "Then run: npm run db:seed"
