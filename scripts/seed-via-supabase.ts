/**
 * Seed via Supabase CLI (no Prisma DB password required).
 * Usage: npx tsx --env-file=.env scripts/seed-via-supabase.ts
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import bcrypt from "bcryptjs";
import { SYSTEM_PROMPTS } from "../src/lib/prompts";

function sqlString(value: string) {
  return `'${value.replace(/'/g, "''")}'`;
}

async function main() {
  const hash = await bcrypt.hash(process.env.SUPER_ADMIN_PASSWORD || "ChangeMeSuperAdmin1!", 12);
  const email = (process.env.SUPER_ADMIN_EMAIL || "superadmin@abbaly.local").toLowerCase();
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
  const migrationsDir = join(process.cwd(), "supabase/migrations");
  mkdirSync(migrationsDir, { recursive: true });
  const file = join(migrationsDir, `${stamp}_seed_runtime.sql`);

  const promptRows = SYSTEM_PROMPTS.map((p, i) => {
    const id = `seed_prompt_${i}_${p.title.replace(/[^a-zA-Z0-9]/g, "_").slice(0, 40)}`;
    return `(${sqlString(id)}, 'system', ${sqlString(p.category)}, ${sqlString(p.title)}, ${sqlString(p.body)}, ${sqlString(p.videoHint || "")}, true)`;
  }).join(",\n  ");

  const sql = `-- runtime seed ${new Date().toISOString()}
DELETE FROM prompts WHERE scope = 'system';

INSERT INTO prompts (id, scope, category, title, body, "videoHint", "isActive")
VALUES
  ${promptRows};

INSERT INTO users (id, email, "passwordHash", name, "platformRole", "isActive", "isCustomer", "createdAt")
VALUES (
  ${sqlString(`user_super_${stamp}`)},
  ${sqlString(email)},
  ${sqlString(hash)},
  'Super Admin',
  'platform',
  true,
  true,
  NOW()
)
ON CONFLICT (email) DO UPDATE SET
  "passwordHash" = EXCLUDED."passwordHash",
  "platformRole" = 'platform',
  "isActive" = true,
  "isCustomer" = true;
`;

  writeFileSync(file, sql);
  console.log(`Wrote ${file}`);
  const result = spawnSync("supabase", ["db", "push", "--linked", "--yes", "--include-all"], {
    cwd: process.cwd(),
    stdio: "inherit",
  });
  if (result.status !== 0) process.exit(result.status || 1);
  console.log(`Seeded ${SYSTEM_PROMPTS.length} system prompts + super admin (${email})`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
