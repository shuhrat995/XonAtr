# dighub.uz ga joylash (Next.js + Postgres)

## 1. Muhim cheklov: baza

dighub.uz Node.js 22 app'larni qo'llaydi (PRO va yuqori tariflarda), lekin **faqat MySQL/MariaDB** baza beradi.
Bu loyiha **PostgreSQL** talab qiladi (`jsonb`, `timestamptz`, `gen_random_uuid()`, `bytea`, `on conflict`).

Shuning uchun: **sayt kodi dighub'da, baza tashqi Postgres'da** (Neon / Supabase — bepul tarif yetadi).

```
Brauzer → dighub (Node.js 22, Next.js standalone) → Postgres (Neon, sslmode=require)
```

## 2. Tarif

| Tarif | Nima uchun |
|---|---|
| DIGITAL FREE / START / PLUS | Node.js app **yo'q** — bu loyiha ishlamaydi |
| **PRO** ($2.09) | Node.js app + SSH + 1.5 GB RAM — minimal variant |
| **BUSINESS** ($4.19) | 3 GB RAM — tavsiya etiladi (Next.js + SSE uchun qulay) |

Custom plan'da ham "Python / Node.js apps" qo'shilsa bo'ladi (+$0.24).

## 3. Baza tayyorlash (Neon)

1. https://neon.tech → bepul hisob → **Create project** (region: Frankfurt / eu-central — O'zbekistonga yaqin).
2. **Connection string** ni oling, ko'rinishi:
   ```
   postgresql://user:parol@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```
3. Jadval/seeding kerak emas — ilova birinchi so'rovda sxemani o'zi yaratadi va `data/products.json` dan boshlang'ich katalogni yozadi (`lib/db.ts`).

## 4. Build (lokal kompyuterda)

Serverda build qilish 1.5 GB RAM'da og'ir bo'lishi mumkin, shuning uchun lokal build qilib yuklaymiz:

```bash
npm ci
npm run build
```

Natijada `.next/standalone` (server + node_modules), `.next/static` (JS/CSS) va `public/` (rasmlar) hosil bo'ladi.

Yuklash uchun papka tayyorlash:

```bash
rm -rf /tmp/xonatir-deploy && mkdir -p /tmp/xonatir-deploy
cp -r .next/standalone/. /tmp/xonatir-deploy/
mkdir -p /tmp/xonatir-deploy/.next
cp -r .next/static /tmp/xonatir-deploy/.next/static
cp -r public /tmp/xonatir-deploy/public
```

## 5. dighub panelida app yaratish

1. Panel → **Apps / Node.js** → **New app**.
2. Sozlamalar:
   - Runtime: **Node.js 22**
   - Root / working dir: `apps/xonatir` (papka nomi o'zingiz tanlaysiz)
   - Start command: `node server.js`
   - Port: panel beradigan `PORT` env avtomatik ishlatiladi (standalone `server.js` `PORT` va `HOSTNAME` ni o'qiydi)
3. Fayllarni yuklash (SSH yoki fayl menejer):
   ```bash
   rsync -avz --delete /tmp/xonatir-deploy/ USER@SERVER:~/apps/xonatir/
   ```
   SSH yo'q bo'lsa: `.tar.gz` qilib fayl menejer orqali yuklab, "Extract" qiling.

## 6. Environment variables

Panel → App → **Environment** bo'limiga qo'shing (qiymatlarni hech qayerda e'lon qilmang):

| Kalit | Qiymat |
|---|---|
| `DATABASE_URL` | Neon connection string (`?sslmode=require` bilan) |
| `AUTH_SECRET` | 32+ belgili tasodifiy satr (`openssl rand -hex 32`) |
| `ADMIN_EMAILS` | `shuhratmadaminov509@gmail.com` |
| `ADMIN_LOGIN_USERNAME` | maxfiy admin logini (lokal `.env.local` dagi qiymat) |
| `ADMIN_LOGIN_PASSWORD` | maxfiy admin paroli |
| `ADMIN_LOGIN_EMAIL` | `shuhratmadaminov509@gmail.com` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |
| `NEXT_PUBLIC_SITE_URL` | `https://<domen>` (masalan `https://xonatir.uz`) |
| `DATABASE_POOL_MAX` | `3` (ixtiyoriy; Neon bepul limiti uchun kichik) |

`AUTH_SECRET` production'da majburiy — bo'lmasa Google login ishlamaydi (`lib/google.ts`).

## 7. Domen va SSL

1. dighub panel → **Domains** → domen qo'shish.
2. Registrar'da nameserver'larni almashtiring: `ns1.dighub.uz`, `ns2.dighub.uz`.
   (Yoki domen boshqa joyda bo'lsa — panel bergan A/AAAA yozuvini qo'shing.)
3. **SSL**: Let's Encrypt sertifikati panelda bir tugma bilan, avto-yangilanadi.
4. `NEXT_PUBLIC_SITE_URL` ni yakuniy domenga teng qilib qo'ying va app'ni qayta ishga tushiring.

## 8. Google OAuth

console.cloud.google.com → APIs & Services → Credentials → OAuth 2.0 Client:

- **Authorized JavaScript origins**: `https://<domen>`
- **Authorized redirect URIs**: `https://<domen>/api/auth/google/callback`

Lokal `http://localhost:3100/api/auth/google/callback` yozuvi ham qolishi mumkin.

## 9. Tekshirish

1. `https://<domen>/` — bosh sahifa ochiladi (mehmon bo'lsa kirish oynasi chiqadi — bu normal).
2. `https://<domen>/atelier/login` — admin logini ishlaydi (`.env` dagi maxfiy login/parol).
3. `https://<domen>/kirish` — Google bilan kirish (redirect URI to'g'ri bo'lsa).
4. Admin panel → bildirishnoma (qo'ng'iroq) va buyurtmalar real vaqtda yangilanadi (SSE uchun proxy buffering o'chirilgan bo'lishi kerak; nginx bo'lsa `proxy_buffering off;`).

## 10. Yangilash (keyingi versiyalar)

```bash
npm run build
rm -rf /tmp/xonatir-deploy && mkdir -p /tmp/xonatir-deploy
cp -r .next/standalone/. /tmp/xonatir-deploy/
mkdir -p /tmp/xonatir-deploy/.next && cp -r .next/static /tmp/xonatir-deploy/.next/static
cp -r public /tmp/xonatir-deploy/public
rsync -avz --delete /tmp/xonatir-deploy/ USER@SERVER:~/apps/xonatir/
# panelda app'ni Restart qiling
```

## 11. Muqobil variant

Agar dighub'da Node app bilan muammo chiqsa (RAM, proxy, SSE):

- **Vercel + Neon** — Next.js uchun eng sodda, `DEPLOY.md` da tayyor ko'rsatmalar bor.
- dighub support'idan PostgreSQL so'rash ham mumkin (`support@dighub.uz`), lekin hozircha ro'yxatda faqat MySQL bor.
