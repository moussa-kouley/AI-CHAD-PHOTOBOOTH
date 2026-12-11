import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { logger } from "./logger";

const BUCKET = "media";

/** Images/videos for souvenirs + application/json for session records on ephemeral FS. */
const MEDIA_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "video/mp4",
  "application/json",
];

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
    logger.warn(
      {
        hasUrl: Boolean(url),
        hasServiceRole: Boolean(key),
      },
      "Supabase admin client unavailable — cloud media persist disabled",
    );
    cached = null;
    return cached;
  }
  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}

function mimeTypesMissing(allowed: string[] | null | undefined) {
  if (!allowed?.length) return true;
  const set = new Set(allowed.map((m) => m.toLowerCase()));
  return MEDIA_MIME_TYPES.some((m) => !set.has(m.toLowerCase()));
}

/** Ensure Storage bucket `media` exists with mime types that allow session JSON + images. */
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
        const existing = buckets?.find((b) => b.name === BUCKET);
        if (!existing) {
          const { error: createError } = await supabase.storage.createBucket(BUCKET, {
            public: false,
            fileSizeLimit: 50 * 1024 * 1024,
            allowedMimeTypes: MEDIA_MIME_TYPES,
          });
          if (createError && !/already exists|duplicate/i.test(createError.message)) {
            logger.warn({ message: createError.message }, "Could not create media bucket");
            return false;
          }
          return true;
        }
        // Session JSON uploads fail if bucket only allows images (legacy migration).
        if (mimeTypesMissing(existing.allowed_mime_types)) {
          const { error: updateError } = await supabase.storage.updateBucket(BUCKET, {
            public: false,
            fileSizeLimit: 50 * 1024 * 1024,
            allowedMimeTypes: MEDIA_MIME_TYPES,
          });
          if (updateError) {
            logger.warn({ message: updateError.message }, "Could not update media bucket mime types");
            // Bucket exists — image uploads may still work; JSON may fail until fixed.
          }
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
