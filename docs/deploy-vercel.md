# النشر على Vercel — قائمة التجهيز (لا نشر قبل الإذن)

Status, 2026-12-06: everything is prepared. The project is **not linked** to Vercel: there is no `.vercel` folder and no deploy has been made.

## Already in the repo
- `vercel.json`:
  - Next.js, region `dxb1` (Dubai, nearest to Saudi users).
  - Installs with `npm ci` and builds with `npm run build`.
  - Production deploys come from `main` only.
- `next.config.ts`:
  - Security headers: nosniff, DENY, Referrer, Permissions-Policy (location for our own origin only), COOP.
  - `no-store` on `/api`.
  - The service worker (Serwist), with the offline page precached by commit.
- `src/middleware.ts`:
  - A per-request nonce CSP. Google Maps is the only third-party script.
  - HSTS and `upgrade-insecure-requests` only behind HTTPS.
- `/privacy` is read from `content/privacy-ar.md` at build time.
- The places data `data/places/suhail-places.json` is included in the `/api` functions.
- `.vercel` is in `.gitignore`, so linking never commits project ids.

## Do on the day of deploy (in this order)
1. Link the project. In the Vercel dashboard, Import from `Ahmed-Ba11/Suhail`, or run `vercel link`. Do not commit `.vercel`.
2. Add the environment variables in Project → Settings → Environment Variables, for Production only. Take the values from `.env.local`, and never put them in a file or a message:
   - Server (secret): `GOOGLE_MAPS_SERVER_KEY`, `GEMINI_API_KEY`, `SUPABASE_SECRET_KEY`, `RATE_SALT_SEED`.
   - Public: `NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY`, `NEXT_PUBLIC_GOOGLE_MAP_ID`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
   - Settings: `GEMINI_MODEL`, `GEMINI_MODEL_FALLBACK`, `GEMINI_MODEL_EXTRA`, `PLACES_DAILY_CAP=1500`.
   - Do **not** set `SUHAIL_EXTERNAL`. It is for tests only; `off` turns off Google and Gemini.
3. Restrict the browser key in Google Cloud to the production domain (`https://<domain>/*`) and to Maps JavaScript only. Restrict the server key to Places and Routes.
4. In Supabase, confirm that RLS is enabled on every table before the first deploy.
5. Merge into `main`, which triggers the production deploy. Optional: decide whether to allow Preview deploys for other branches (Vercel allows them by default) or turn them off with `"git": { "deploymentEnabled": { "main": true, "*": false } }`.
6. After deploy:
   - Check the headers on the live domain (CSP, HSTS).
   - Check that `/sw.js` is served and that offline mode works.
   - Open `/privacy`.
   - Try «دلّني» on a real iPhone (it opens the Google Maps app).
   - Measure LCP, INP and CLS from the field (see the next section).

## Lab measurements (production build, local, 2026-12-06)
Setup: Chromium, a 390×844 viewport, 4× CPU slowdown and a slow network. These are indicative numbers, **not a real iPhone**.

| Page | LCP | CLS | INP (first tap) |
|---|---|---|---|
| `/` | 1.4–1.8s | 0.003 | 850–1440ms |
| `/place/<id>` | 1.4s | 0 | 210–350ms |
| `/list/cafe` | 3.9s | 0.013 | 190–320ms |
| `/map` | 1.7–1.8s | 0.011 | 410–900ms |
| `/khutak` | 1.9–2.2s | 0 | — |
| `/settings` | 2.3–2.5s | 0.02 | 600–870ms |
| `/privacy` | 0.8–0.9s | 0.037 | 24ms |
| `/welcome` | 1.4–1.7s | 0 | — |

- **CLS** is good on every page (under 0.1).
- **INP** is the cost of glisse's glass. A CPU profile of home puts most of it in its WebGL `draw`, which computes the bend of each glass element over a photo on the main thread: one long task of ~760ms even without the slowdown. The library has no setting to defer it.
- **LCP on `/list/cafe`** waits for hydration. The list is shown only after the city is read from the phone (by design: the city is not stored on the server).
