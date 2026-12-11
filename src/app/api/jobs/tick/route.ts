import { processDueJobs } from "@/lib/jobs";
import { AppError, jsonError } from "@/lib/errors";
import { env } from "@/lib/env";
import { apiCopy } from "@/lib/studio-copy";

/** Vercel Cron + long AI jobs need the Node runtime and a high ceiling. */
export const runtime = "nodejs";
export const maxDuration = 300;

/**
 * Auth for the job tick endpoint.
 *
 * Chosen model (fail closed in production):
 * - Require `CRON_SECRET` when `NODE_ENV=production`. Empty secret → 401.
 * - Accept only `Authorization: Bearer <CRON_SECRET>`.
 *   Vercel Cron sends this automatically when `CRON_SECRET` is set on the project.
 *   (`x-vercel-cron` alone is not trusted — it is spoofable.)
 * - In development, if `CRON_SECRET` is unset, allow without auth so local
 *   `curl` / `npm run worker` workflows stay simple.
 */
function assertCronAuthorized(request: Request) {
  const secret = env.CRON_SECRET?.trim() || "";
  const isProd = env.NODE_ENV === "production";

  if (!secret) {
    if (isProd) {
      throw new AppError(401, apiCopy.unauthorizedWorker, "CRON_SECRET_REQUIRED");
    }
    return;
  }

  const auth = request.headers.get("authorization");
  if (auth === `Bearer ${secret}`) return;

  throw new AppError(401, apiCopy.unauthorizedWorker, "UNAUTHENTICATED");
}

async function tick(request: Request) {
  try {
    assertCronAuthorized(request);
    await processDueJobs(6);
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}

/** Vercel Cron invokes routes with GET. */
export async function GET(request: Request) {
  return tick(request);
}

/** Manual / worker-style callers may still POST. */
export async function POST(request: Request) {
  return tick(request);
}
