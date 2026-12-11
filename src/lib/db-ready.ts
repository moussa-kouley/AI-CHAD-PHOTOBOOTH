/** True when a Postgres URL is configured for Prisma. */
export function isPrismaConnectable() {
  const url = (process.env.DATABASE_URL || "").trim();
  if (!url) return false;
  if (url.includes("build:build@127.0.0.1")) return false;
  return /^postgres(ql)?:\/\//i.test(url);
}
