# Studio IA Tchad — Deploy checklist (FR / EN)

## Tablet booth (after deploy)

Open: `https://YOUR-DOMAIN/kiosk/dary2026`  
(PWA starts at `/kiosk/dary2026`.)

---

## A. Supabase (1 click)

1. Dashboard → **Storage** → create bucket **`media`** (private OK).  
   Skip if it already exists.

---

## B. Vercel env names (paste values from your local `.env`)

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
