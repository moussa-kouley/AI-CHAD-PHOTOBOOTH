import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { logger } from "./logger";

const BUCKET = "media";

let cached: SupabaseClient | null | undefined;
let bucketReady: Promise<boolean> | undefined;

export function mediaBucket() {
  return BUCKET;
}

export function supabaseAdmin(): SupabaseClient | null {
  if (cached !== undefined) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    cached = null;
    return cached;
  }
  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}

/** Ensure Storage bucket `media` exists (idempotent). Safe to call on upload path. */
export async function ensureMediaBucket(): Promise<boolean> {
  if (!bucketReady) {
    bucketReady = (async () => {
      const supabase = supabaseAdmin();
      if (!supabase) return false;
      try {
        const { data: buckets, error: listError } = await supabase.storage.listBuckets();
        if (listError) {
          logger.warn({ message: listError.message }, "Could not list storage buckets");
          return false;
        }
        if (buckets?.some((b) => b.name === BUCKET)) return true;
        const { error: createError } = await supabase.storage.createBucket(BUCKET, {
          public: false,
          fileSizeLimit: 50 * 1024 * 1024,
        });
        if (createError && !/already exists|duplicate/i.test(createError.message)) {
          logger.warn({ message: createError.message }, "Could not create media bucket");
          return false;
        }
        return true;
      } catch (error) {
        logger.warn({ error }, "ensureMediaBucket failed");
        return false;
      }
    })();
  }
  return bucketReady;
}
