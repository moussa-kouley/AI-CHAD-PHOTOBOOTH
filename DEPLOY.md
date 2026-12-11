# Studio IA Tchad — Deploy checklist (FR / EN)

## Tablet booth (after deploy)

Live now: **https://photobooth.abbaly.com/kiosk/dary2026**  
(Fallback: https://ai-chad-photobooth.vercel.app/kiosk/dary2026. PWA `start_url` is `/kiosk/dary2026`. Keep `APP_URL` on the live custom domain.)

---

## A. Supabase (1 click)

1. Dashboard → **Storage** → create bucket **`media`** (private OK).  
   Skip if it already exists.

---

## B. Vercel env names (paste values from your local `.env`)

**Which project?** Custom domain `photobooth.abbaly.com` is **`ai-chad-photobooth-bt5k`**. Local `.vercel` may still link to **`ai-chad-photobooth`**. Set env on the project that owns the live domain, then **Redeploy**.

Required for guest `POST /api/sessions` on Vercel (cloud Storage): `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`. Without the URL, the server cannot create a Supabase client and returns **503** `STORAGE_UNAVAILABLE`. Bucket `media` must allow `application/json` (session JSON) as well as images.

Project → **Settings** → **Environment Variables** → Production:

| Name | Required? |
|------|-----------|
| `DATABASE_URL` | yes |
| `DIRECT_URL` | yes |
| `NEXT_PUBLIC_SUPABASE_URL` | yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes |
| `SUPABASE_SERVICE_ROLE_KEY` | yes |
| `APP_URL` | yes — first use `https://….vercel.app`, then your custom domain |
| `AUTH_SECRET` | yes — **new** random ≥ 32 chars (`openssl rand -base64 32`) |
| `CRON_SECRET` | yes — **new** random (`openssl rand -hex 32`); empty = jobs blocked in prod |
| `DASHSCOPE_API_KEY` | yes (for AI) |
| `DASHSCOPE_WORKSPACE_ID` | optional |
| `DASHSCOPE_BASE_URL` | optional |
| `WAN_IMAGE_MODEL` | optional (`wan2.7-image`) |
| `WAN_VIDEO_MODEL` | optional (`wan2.7-i2v`) |
| `RATE_LIMIT_PER_MINUTE` | optional |
| `SUPABASE_DB_PASSWORD_B64` | optional |
| `SUPER_ADMIN_EMAIL` | optional |
| `SUPER_ADMIN_PASSWORD` | optional |
| `NEXT_PUBLIC_PRINT_PROFILE` | optional — `selphy-cp1500-4x6` (default) or `instagram-4x5` |
| `NEXT_PUBLIC_PRINT_WIDTH_PX` / `NEXT_PUBLIC_PRINT_HEIGHT_PX` | optional pixel override |
| `NEXT_PUBLIC_MAX_PRINTS_PER_SOUVENIR` | optional — default `3` (AirPrint copies per souvenir) |
| `NEXT_PUBLIC_ALLOW_PRINT` | optional — `true`/`false` |

Print size / AirPrint: defaults in `src/lib/print-profile.ts` (SELPHY CP1500 4×6). Per-booth overrides in Studio → booth → **Imprimante · SELPHY** (`photobooths.printSettings`). Souvenir quota via `sessions.printsRequested` + event session JSON. Migration: `20261211070000_print_settings.sql` (`npm run db:migrate` / `db:push`).

**Vercel storage:** guest uploads / session JSON use `/tmp` locally inside the function and **must** land in Supabase Storage bucket `media` (service role). Do not expect `./storage` under `/var/task` — that path is not writable and caused `POST /api/sessions` 500s (`ENOENT mkdir .../storage/uploads`).

Never commit `.env`. Do not paste secrets into chat.

---

## C. Deploy + cron

1. Push / import the repo in Vercel (region already `dub1` in `vercel.json`).
2. Cron is defined in `vercel.json`: **every minute → GET `/api/jobs/tick`**.
3. After first deploy: set `APP_URL` to the live HTTPS URL → redeploy.
4. Custom domain: add DNS at your registrar → set `APP_URL` to that domain → redeploy.
5. If AI jobs time out on Hobby: upgrade to Pro **or** run backup worker on Railway/Fly:

```bash
npm run worker
```

---

## D. Quick smoke test

1. Tablet → `/kiosk/dary2026`
2. Take a photo → wait for result
3. Supabase Storage → `media` has files
4. Vercel → Cron / logs for `/api/jobs/tick`
