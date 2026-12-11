-- Guest session JSON is persisted to Storage on Vercel (/tmp is ephemeral).
-- Legacy media bucket only allowed images/video, which caused:
--   POST /api/sessions → STORAGE_UNAVAILABLE (503)
-- when uploading sessions/*.json with content-type application/json.

update storage.buckets
set allowed_mime_types = array[
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'video/mp4',
  'application/json'
]::text[]
where id = 'media';
