#!/usr/bin/env bash
# Interactively set Supabase DB password into .env and verify Prisma.
# Stores password as base64 so Node/Next env loaders cannot break special characters.
set -euo pipefail
cd "$(dirname "$0")/.."

REF="mntxmmagizuvinkbgfjw"
HOST="aws-1-eu-west-1.pooler.supabase.com"
USER="postgres.${REF}"

echo "Open: https://supabase.com/dashboard/project/${REF}/settings/database"
echo "Copy or reset the Database password, then paste it here."
echo -n "Database password: "
read -r -s PASS
echo
if [ -z "$PASS" ]; then
  echo "Empty password — aborted."
  exit 1
fi

export SB_DB_PASS="$PASS"
export SB_DB_USER="$USER"
export SB_DB_HOST="$HOST"

python3 - <<'PY'
from pathlib import Path
from urllib.parse import quote
import os, re, base64

password = os.environ["SB_DB_PASS"]
user = os.environ["SB_DB_USER"]
host = os.environ["SB_DB_HOST"]
enc = quote(password, safe="")
db = f"postgresql://{user}:{enc}@{host}:6543/postgres?pgbouncer=true&sslmode=require"
direct = f"postgresql://{user}:{enc}@{host}:5432/postgres?sslmode=require"
b64 = base64.b64encode(password.encode("utf-8")).decode("ascii")

env_path = Path(".env")
text = env_path.read_text()
text = re.sub(r"(?m)^# Paste the real Database password.*\n(# If the password.*\n)?", "", text)

def set_key(src: str, key: str, value: str) -> str:
    line = f'{key}="{value}"'
    pat = re.compile(rf"^{key}=.*$", re.M)
    return pat.sub(line, src) if pat.search(src) else src.rstrip() + "\n" + line + "\n"

text = set_key(text, "DATABASE_URL", db)
text = set_key(text, "DIRECT_URL", direct)
text = set_key(text, "SUPABASE_DB_PASSWORD_B64", b64)
# Prefer B64; clear plain password if present
text = re.sub(r"(?m)^SUPABASE_DB_PASSWORD=.*\n?", "", text)
env_path.write_text(text)
print("Updated .env (SUPABASE_DB_PASSWORD_B64 + DATABASE_URL)")
PY

unset SB_DB_PASS PASS

echo "Testing Prisma…"
npx tsx --env-file=.env -e '
import { applyDatabaseUrls } from "./src/lib/pg-url.ts";
applyDatabaseUrls();
const { PrismaClient } = await import("@prisma/client");
const prisma = new PrismaClient();
const prompts = await prisma.$queryRaw`SELECT COUNT(*)::int AS n FROM prompts WHERE scope = '\''system'\''`;
const admins = await prisma.$queryRaw`SELECT email, "platformRole" FROM users WHERE "platformRole" = '\''platform'\'' LIMIT 5`;
console.log({ prompts, admins });
await prisma.$disconnect();
'

echo
echo "OK. Restart the app: npm run dev"
echo "Super admin: superadmin@abbaly.local / ChangeMeSuperAdmin1!"
