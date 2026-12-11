/** Build / repair Postgres URLs. Node/Next env loaders can decode %XX in .env and break passwords. */

const REF = "mntxmmagizuvinkbgfjw";
const POOLER_HOST = "aws-1-eu-west-1.pooler.supabase.com";
const POOLER_USER = `postgres.${REF}`;

function decodePassword(value: string) {
  try {
    return decodeURIComponent(value.replace(/\+/g, "%20"));
  } catch {
    return value;
  }
}

/** Split postgres URL even when password contains raw `@` / `:`. */
export function splitPostgresUrl(url: string): {
  scheme: string;
  user: string;
  password: string;
  hostPart: string;
} | null {
  const match = url.match(/^(postgres(?:ql)?:\/\/)(.+)$/i);
  if (!match) return null;
  const scheme = match[1];
  const rest = match[2];
  const at = rest.lastIndexOf("@");
  if (at < 0) return null;
  const creds = rest.slice(0, at);
  const hostPart = rest.slice(at + 1);
  const colon = creds.indexOf(":");
  if (colon < 0) return { scheme, user: creds, password: "", hostPart };
  return {
    scheme,
    user: creds.slice(0, colon),
    password: decodePassword(creds.slice(colon + 1)),
    hostPart,
  };
}

export function buildPoolerUrls(password: string) {
  const enc = encodeURIComponent(password);
  return {
    databaseUrl: `postgresql://${POOLER_USER}:${enc}@${POOLER_HOST}:6543/postgres?pgbouncer=true&sslmode=require`,
    directUrl: `postgresql://${POOLER_USER}:${enc}@${POOLER_HOST}:5432/postgres?sslmode=require`,
  };
}

export function normalizePostgresUrl(url: string): string {
  const parts = splitPostgresUrl(url.trim());
  if (!parts) return url;
  if (!parts.password) return url;
  return `${parts.scheme}${parts.user}:${encodeURIComponent(parts.password)}@${parts.hostPart}`;
}

function passwordFromEnv(): string | null {
  const b64 = process.env.SUPABASE_DB_PASSWORD_B64?.trim();
  if (b64) {
    try {
      return Buffer.from(b64, "base64").toString("utf8");
    } catch {
      return null;
    }
  }
  const plain = process.env.SUPABASE_DB_PASSWORD;
  if (plain != null && plain !== "") return plain;
  return null;
}

/** Mutate process.env so Prisma always sees a correctly encoded URL. */
export function applyDatabaseUrls() {
  const password = passwordFromEnv();
  if (password) {
    const urls = buildPoolerUrls(password);
    process.env.DATABASE_URL = urls.databaseUrl;
    process.env.DIRECT_URL = urls.directUrl;
    return;
  }

  if (process.env.DATABASE_URL) {
    process.env.DATABASE_URL = normalizePostgresUrl(process.env.DATABASE_URL);
  }
  if (process.env.DIRECT_URL) {
    process.env.DIRECT_URL = normalizePostgresUrl(process.env.DIRECT_URL);
  }
}
