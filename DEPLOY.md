# White-label atir do'koni — Vercel'ga chiqarish va xavfsizlik sozlamalari

Sayt `data/*.json` fayllaridagi neytral demo katalog bilan boshlanadi, keyin **PostgreSQL** bazasida ishlaydi. Baza jadvallari
birinchi so'rovda avtomatik yaratiladi va mavjud katalog bir marta ko'chiriladi.

## 1. Baza yaratish

1. [neon.tech](https://neon.tech) (yoki Vercel → Storage → Postgres) da bepul loyiha oching.
2. **Connection string** ni oling — u `?sslmode=require` bilan tugashi kerak.
3. Vercel → Project → Settings → Environment Variables → `DATABASE_URL` ga qo'shing.

Lokal test uchun `.env.local` ichida `DATABASE_URL` ni lokal Postgres'ga qaratish mumkin.

## 2. Vercel'ga joylash

```bash
npm i -g vercel
vercel login
vercel link
vercel env add DATABASE_URL
vercel env add AUTH_SECRET
vercel env add ADMIN_EMAILS
vercel env add ADMIN_LOGIN_USERNAME
vercel env add ADMIN_LOGIN_PASSWORD
vercel env add ADMIN_LOGIN_EMAIL
vercel env add GOOGLE_CLIENT_ID
vercel env add GOOGLE_CLIENT_SECRET
vercel env add NEXT_PUBLIC_SITE_URL
# Ixtiyoriy:
# vercel env add DEMO_MODE
# vercel env add TELEGRAM_BOT_TOKEN
# vercel env add TELEGRAM_ADMIN_CHAT_ID
vercel --prod
```

`AUTH_SECRET` ni yaratish: `openssl rand -base64 48`.

## 3. Google bilan kirish (100% ishlashi uchun)

1. [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → **Create credentials → OAuth client ID → Web application**.
2. **Authorized redirect URIs** ga aynan shu ikkitasini qo'shing:
   - `https://SIZNING-DOMEN/api/auth/google/callback`
   - `http://localhost:3000/api/auth/google/callback` (lokal test uchun)
3. **Authorized JavaScript origins**: `https://SIZNING-DOMEN`, `http://localhost:3000`.
4. Olingan **Client ID** va **Client secret** ni Vercel env'ga kiriting.
5. `NEXT_PUBLIC_SITE_URL` ham aynan shu domen bo'lishi shart — aks holda redirect URI mos kelmaydi.
6. Google OAuth ekranida **Testing** rejimida bo'lsangiz, test foydalanuvchilarini qo'shing yoki
   **Publish app** qiling. Aks holda Google `access_blocked` qaytaradi.

## 4. Admin panel va white-label sozlash

- **Maxfiy login:** `/atelier/login` → login + parol (`ADMIN_LOGIN_USERNAME`, `ADMIN_LOGIN_PASSWORD`). Kirgach `ADMIN_LOGIN_EMAIL` hisobiga sessiya ochiladi. Parolni hech qayerda e'lon qilmang; almashtirish uchun env qiymatini o'zgartirib, serverni qayta ishga tushiring.
- **Muqobil:** `ADMIN_EMAILS` ro'yxatidagi email bilan `/kirish` dan (Google yoki parol) kirish ham admin panelni ochadi.
- **Brend sozlamalari:** `/atelier/sozlamalar` da do'kon nomi, logotip, favicon, ranglar, aloqa, viloyatlar va optom narx rejimini o'zgartiring — kodni qayta build qilish shart emas.
- **Demo rejim:** `DEMO_MODE=true` qo'yilsa admin panel faqat o'qish rejimida ishlaydi.

## 5. Xavfsizlik (allaqachon yoqilgan)

- Parollar `scrypt` bilan xeshlanadi; bazada ochiq parol saqlanmaydi.
- Sessiyalar bazada (`sessions`) turadi, 30 kun amal qiladi, chiqishda darhol o'chiriladi.
- `httpOnly`, `SameSite=Lax`, productionda `Secure` cookie.
- Google OAuth: PKCE S256 + imzolangan `state` + `nonce` + `id_token` imzosi (JWKS, RS256) va aud/azp/iss/exp/email_verified/at_hash tekshiruvi.
- Login/registratsiya/buyurtma API'larida IP bo'yicha rate limit (bazada).
- `proxy.ts` barcha API mutatsiyalarida Origin'ni tekshiradi (CSRF).
- `next.config.ts` CSP, HSTS, `X-Frame-Options`, `nosniff` va boshqa xavfsizlik header'larini qo'shadi.
- Yuklangan rasmlar `sharp` bilan qayta kodlanadi va bazada (`media`) saqlanadi — Vercel'ning
  o'qishga mo'ljallangan fayl tizimiga bog'liq emas.

## 6. Real vaqt (SSE) va Vercel cheklovlari

- Admin panel `GET /api/realtime` orqali Server-Sent Events oladi; event'lar Postgres `LISTEN/NOTIFY` dan keladi (`orders`, `products`, `profiles`).
- Har bir ochiq admin tabi bitta SSE ulanishi va bitta qo'shimcha DB ulanishini ushlab turadi. Neon/Supabase bepul tariflarida ulanish limitini hisobga oling.
- Vercel funksiya muddati (Hobby ~60 s, Pro 300 s) tugaganda oqim yopiladi — brauzer avtomatik qayta ulanadi, shuningdek 15–60 soniyalik polling zaxira bo'lib ishlaydi.
- `next build`dan keyin `npm run start`ni lokal HTTP'da sinash cookie'lar uchun cheklangan: productionda sessiya cookie `Secure` bo'ladi, shuning uchun haqiqiy sinov HTTPS (Vercel) orqali qilinadi.

## 7. Tekshirish ro'yxati

- [ ] `npm run lint` va `npm run typecheck` muvaffaqiyatli
- [ ] `npm run build` muvaffaqiyatli
- [ ] `/` va `/kolleksiyalar` mahsulotlarni ko'rsatadi
- [ ] `/royxatdan-otish` → hisob yaratiladi, `/profil` da ko'rinadi
- [ ] `/kirish` → parol bilan kirish ishlaydi
- [ ] Google tugmasi → Google ekrani → qaytish → `/profil`
- [ ] `ADMIN_EMAILS` dagi hisob bilan `/kirish` → `/atelier` admin panel ochiladi
- [ ] Buyurtma berish → `/atelier/buyurtmalar` da ko'rinadi
- [ ] `curl -I https://DOMEN` da `content-security-policy` va `strict-transport-security` bor
- [ ] `sitemap.xml` va `robots.txt` haqiqiy domenni ko'rsatadi (`NEXT_PUBLIC_SITE_URL`)
- [ ] Admin panelda yangi buyurtma sahifani yangilamasdan paydo bo'ladi (SSE)
- [ ] `/api/products` javobida `cost` va `wholesalePrice` maydonlari yo'q (faqat admin sessiyasida bor)
- [ ] `/atelier/sozlamalar` da o'zgartirilgan nom/rang/telefon sayt, footer va huquqiy sahifalarda darhol ko'rinadi
- [ ] `/atelier/katalog` orqali CSV/JSON import va `products-template.csv` yuklab olish ishlaydi
- [ ] `DEMO_MODE=true` da admin mutatsiyalari 403 qaytaradi
