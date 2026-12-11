# XonAtir — Texnik topshiriq va tizim hujjati

**Sana:** 2026-11-23  
**Loyiha:** XonAtir parfyum do'koni (onlayn katalog, buyurtma, mijoz kabineti, admin panel)  
**Joylashuv:** `~/Desktop/XonAtr"l"`  
**Holat:** ishlaydi, PostgreSQL bazasiga o'tkazilgan, Vercel'ga chiqarishga tayyor  
**To'lov tizimi:** **kiritilmagan** — mijoz talabiga ko'ra hozircha kerak emas. Buyurtma "yetkazib berishda naqd yoki karta" tarzida qabul qilinadi.

---

## 1. Texnologiyalar

| Qatlam | Texnologiya |
|---|---|
| Framework | Next.js 16.4.6 (App Router, Turbopack dev) |
| UI | React 19.3, Tailwind CSS 3.4, Material Symbols |
| Til | TypeScript 7 (`strict`) |
| Baza | PostgreSQL (`postgres` npm paketi, porsager) — Vercel/Neon/Supabase bilan mos |
| Rasm qayta ishlash | `sharp` (WebP, 1000×1000 gacha) |
| Auth | O'z yechim: scrypt + DB sessiyalar + Google OAuth 2.0 (PKCE) |
| Node | `>=20.9.0` |

`package.json` skriptlari:

```bash
npm run dev        # lokal ishlab chiqish (3000-port)
npm run build      # production build
npm run start      # production serverni ishga tushirish
npm run typecheck  # tsc --noEmit
npm run lint       # oxlint
```

---

## 2. Atrof-muhit o'zgaruvchilari

To'liq namuna — `.env.example`. Haqiqiy qiymatlar `.env.local` (git'ga tushmaydi) yoki Vercel Environment Variables'da turadi.

| O'zgaruvchi | Majburiy | Vazifasi |
|---|---|---|
| `DATABASE_URL` | **Ha** | PostgreSQL ulanish satri (`?sslmode=require` bilan) |
| `AUTH_SECRET` | **Ha (production)** | OAuth `state` imzosi (32+ tasodifiy belgi) |
| `ADMIN_EMAILS` | Tavsiya | Vergul bilan ajratilgan emaillar — bu hisoblar avtomatik `admin` rolini oladi |
| `ADMIN_LOGIN_USERNAME` | Admin uchun | `/atelier/login` dagi maxfiy login (kodda emas, faqat env'da) |
| `ADMIN_LOGIN_PASSWORD` | Admin uchun | `/atelier/login` dagi maxfiy parol (kodda emas, faqat env'da) |
| `ADMIN_LOGIN_EMAIL` | Admin uchun | Maxfiy login qaysi hisobga sessiya ochishini belgilaydi (admin email) |
| `GOOGLE_CLIENT_ID` | Google uchun | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google uchun | Google OAuth client secret |
| `NEXT_PUBLIC_SITE_URL` | Tavsiya | Sayt domeni (SEO, canonical, Google redirect) |
| `DATABASE_POOL_MAX` | Yo'q | Ulanishlar soni (default 3) |

Muhim: `AUTH_SECRET` productionda bo'lmasa admin sessiyasi ishlamaydi va server 500 qaytaradi. `DATABASE_URL` bo'lmasa barcha baza so'rovlari xato beradi — faylga qaytish yo'q.

---

## 3. Arxitektura

```
app/                     # App Router: sahifalar + API route handlerlar
  api/                   # REST API (quyida jadval)
  atelier/(panel)/       # Admin panel (himoyalangan)
  kirish, royxatdan-otish, profil, buyurtma, mahsulot/[slug] ...
components/
  admin/                 # Admin panel komponentlari (client)
  auth/AuthScreen.tsx    # Login/register UI + Google tugmasi
  shop/                  # Katalog, mahsulot, savat, profil, hisob paneli
  layout/                # Header/Footer
lib/
  db.ts                  # Ulanish + sxema migratsiyasi + seed
  store.ts               # products/orders/profiles/settings CRUD (async)
  account.ts             # Foydalanuvchi, parol xeshi, sessiyalar
  google.ts              # OAuth state, PKCE, origin/redirect
  auth-server.ts         # currentAdmin / currentAccount
  session.ts             # Admin HMAC cookie
  security.ts            # Origin tekshiruvi, 403/429 javoblari
  rate-limit.ts          # Bazaviy rate limit + memory fallback
  media.ts               # Rasmlarni bazada saqlash/o'qish
  profiles.ts            # Telefon bo'yicha mijoz profili (upsert)
  types.ts               # Barcha TypeScript tiplari
proxy.ts                 # CSRF: API mutatsiyalarida Origin tekshiruvi
next.config.ts           # Xavfsizlik header'lari + redirects
middleware emas — Next 16 `proxy.ts` konvensiyasi ishlatiladi
```

Ma'lumot oqimi: sahifa/komponent → `fetch("/api/...")` → route handler → `lib/store.ts` → PostgreSQL. Server komponentlar (`/mahsulot/[slug]`, legal sahifalar, sitemap) bazani to'g'ridan-to'g'ri `await store.*()` orqali o'qiydi.

---

## 4. Ma'lumotlar bazasi

Baza sxemasi `lib/db.ts` ichida `CREATE TABLE IF NOT EXISTS` bilan avtomatik yaratiladi. Birinchi ishga tushishda `data/products.json`, `orders.json`, `profiles.json`, `settings.json` dan seed qilinadi (agar jadval bo'sh bo'lsa). Keyin sayt faqat bazadan o'qiydi; JSON fayllar faqat seed manbai.

### 4.1 `products`
| Ustun | Tur | Izoh |
|---|---|---|
| `id` | text PK | `p0001` ko'rinishida |
| `doc` | jsonb | To'liq `Product` obyekti |
| `updated_at` | timestamptz | |

`Product` tarkibi: `id, sku, slug, name, family, familyKey, gender, volumes[{ml,price}], price, cost, stock, image, notesImage?, notes{top,mid,base}, longevityHours?, description, rating, reviews, badge, status, createdAt`.

### 4.2 `orders`
| Ustun | Tur |
|---|---|
| `id` | text PK |
| `doc` | jsonb (`Order`) |
| `created_at` | timestamptz |

`Order`: `id, code, customer{name,phone}, city, address, items[], total, payment, status, note, source?, userId?, createdAt`. Statuslar: `yangi | tolangan | yetkazilmoqda | yopilgan | bekor`.

### 4.3 `profiles`
| Ustun | Tur |
|---|---|
| `id` | text PK — telefon raqamining faqat raqamlari |
| `doc` | jsonb (`CustomerProfileRecord`) |
| `updated_at` | timestamptz |

Profil: `name, phone, district, street, note, source, orders, totalSpent, createdAt, updatedAt`. Tuman manzil boshidan avtomatik ajratiladi.

### 4.4 `users`
| Ustun | Tur | Izoh |
|---|---|---|
| `id` | uuid PK | `gen_random_uuid()` |
| `email` | text | `lower(email)` bo'yicha unique index |
| `name` | text | |
| `phone` | text/null | `+998...` |
| `password_hash` | text/null | `scrypt$N$r$p$salt$hash`; Google hisobida `null` |
| `provider` | text | `credentials` yoki `google` |
| `avatar` | text/null | Google rasmi |
| `role` | text | `customer` yoki `admin` |
| `created_at`, `last_login_at` | timestamptz | |

### 4.5 `sessions`
`token_hash` (sha256, PK), `user_id` (FK → users, cascade), `expires_at`, `created_at`. Cookie'da faqat tasodifiy token, bazada uning xeshi.

### 4.6 `media`
`id` (fayl nomi, PK), `mime`, `bytes` (bytea), `size`, `created_at`. Yuklangan barcha rasmlar shu yerda — Vercel fayl tizimiga bog'liqlik yo'q.

### 4.7 `rate_limits`
`key` (PK), `count`, `reset_at`. Login/registratsiya/buyurtma uchun IP va email bo'yicha hisoblagich.

### 4.8 Indekslar
- `users_email_unique` — `lower(email)`
- `sessions_user_id_idx`
- `orders_created_at_idx`
- `orders_user_idx` — `(doc->>'userId')`
- `orders_phone_idx` — `(doc->'customer'->>'phone')`

---

## 5. Autentifikatsiya va rollar

### 5.1 Mijoz (customer)
- **Ro'yxatdan o'tish:** `POST /api/auth/account/register` — ism ≥2 belgi, email valid, parol 8–200 belgi va kamida 1 harf + 1 raqam. Telefon ixtiyoriy, lekin bir raqam faqat bitta hisobga bog'lanadi. Ro'yxatdan o'tishda admin huquqi berilmaydi (email tasdiqlanmagan).
- **Kirish:** `POST /api/auth/account/login` — email + parol. Xato javob bir xil: "Email yoki parol noto'g'ri" (email mavjudligini oshkor qilmaydi).
- **Google:** `GET /api/auth/google/start?next=/profil` → Google → `GET /api/auth/google/callback`. To'liq OIDC oqimi qo'lda yozilgan (kutubxonasiz). Tekshiriladi: imzolangan `state` + cookie (10 daq), PKCE S256 `code_verifier`, `id_token` imzosi Google JWKS orqali (RS256, `kid`, kalit yangilanishi), `iss`, `aud`/`azp`, `exp`/`iat`/`nbf`, `nonce` (state ichida, id_token bilan solishtiriladi), `email_verified`, `at_hash` (access token bilan). Callback IP bo'yicha rate limit qilinadi.
- **Parolni o'zgartirish:** `PATCH /api/auth/account/password` — joriy parol tekshiriladi, yangi parol talablari bir xil. Parol o'zgargach hisobning barcha eski sessiyalari o'chiriladi va joriy qurilma yangi sessiya oladi.
- **Sessiya:** `xonatir_session` cookie — `httpOnly`, `SameSite=Lax`, productionda `Secure`, 30 kun. Bazadagi sessiya yozuvi bilan solishtiriladi.
- **Chiqish:** `POST /api/auth/account/logout` — bazadagi yozuv o'chadi + cookie tozalanadi.

### 5.2 Admin (atelier)
Ikki yo'l bor, ikkalasi ham oxir-oqibat `role = admin` bo'lgan oddiy sayt sessiyasini beradi (alohida `xonatir_admin` cookie yo'q):
1. **Maxfiy admin logini** — `/atelier/login` sahifasida login + parol. Qiymatlar faqat `.env.local`/Vercel env'da: `ADMIN_LOGIN_USERNAME`, `ADMIN_LOGIN_PASSWORD`, `ADMIN_LOGIN_EMAIL`. Tekshiruv `timingSafeEqual` bilan, xato javobi ikkala holatda bir xil, IP bo'yicha rate limit (10 urinish / 10 daqiqa). `POST /api/admin/login` muvaffaqiyatli bo'lsa `ADMIN_LOGIN_EMAIL` hisobiga sessiya ochiladi (hisob yo'q bo'lsa yaratiladi).
2. **`ADMIN_EMAILS`** ro'yxatidagi email bilan `/kirish` orqali (parol yoki Google) → `role = admin` → `/atelier` ochiladi.

`/atelier/(panel)/layout.tsx` har so'rovda `currentAdmin()` (sessiyadagi `role=admin`) ni tekshiradi, bo'lmasa `/atelier/login` ga redirect bo'ladi. Barcha admin API'lari 401 qaytaradi.

### 5.3 Parol xavfsizligi
`crypto.scrypt` (N=16384, r=8, p=1), 16 baytli tasodifiy salt, 64 baytli kalit, `timingSafeEqual`. Bazada ochiq parol yo'q.

---

## 6. API endpointlari

### Ochiq (public)
| Metod | Yo'l | Vazifasi |
|---|---|---|
| GET | `/api/products` | Katalog: qidiruv, filtr, sort, sahifalash, facets. Admin sessiyasi bo'lsa arxiv ham ko'rinadi |
| GET | `/api/products/[id]` | Bitta mahsulot (id yoki slug). Arxivni faqat admin ko'radi |
| GET | `/api/settings` | Aloqa sozlamalari |
| GET | `/api/uploads/[name]` | Bazadagi rasm (immutable cache) |
| POST | `/api/orders` | Buyurtma yaratish (rate limit 12/10 daq, Origin tekshiruvi) |
| POST | `/api/profiles` | Mijoz profilini saqlash — **faqat tizimga kirgan** (401), begona telefon profili 409, javobda faqat `{ok:true}` |
| POST | `/api/auth/account/register` | Ro'yxatdan o'tish (6/soat) |
| POST | `/api/auth/account/login` | Kirish (IP 12/10 daq, email 8/10 daq) |
| POST | `/api/auth/account/logout` | Chiqish |
| GET | `/api/auth/account/me` | Joriy foydalanuvchi |
| GET | `/api/auth/account/orders` | O'z buyurtmalari (userId yoki telefon bo'yicha) |
| PATCH | `/api/auth/account/profile` | Ism/telefonni yangilash (telefon boshqa hisobda bo'lsa 409) |
| PATCH | `/api/auth/account/password` | Parolni o'zgartirish (eski sessiyalar yopiladi) |
| GET | `/api/auth/google/start` | Google OAuth boshlash |
| GET | `/api/auth/google/callback` | Google qaytishi |
| GET | `/api/realtime` | Admin uchun SSE oqimi (faqat admin; 401 boshqalarga) |

### Admin (401 bo'lsa)
| Metod | Yo'l | Vazifasi |
|---|---|---|
| GET | `/api/orders` | Ro'yxat + status bo'yicha counts + `serverTime` (jonli yangilanish uchun) |
| GET | `/api/orders/[id]` | Bitta buyurtma |
| PATCH | `/api/orders/[id]` | Status/izoh. Bekor qilinsa qoldiq qaytadi; bekor → faol bo'lsa qoldiq yechiladi |
| DELETE | `/api/orders/[id]` | O'chirish. `yopilgan` va `bekor`da qoldiq qaytmaydi |
| GET | `/api/orders/export` | CSV eksport (formula injection himoyasi bilan) |
| GET | `/api/stats` | Dashboard statistikasi |
| POST | `/api/products` | Yangi mahsulot (longevity va notesImage majburiy) |
| PATCH | `/api/products/[id]` | Tahrirlash. Slug o'zgarmaydi |
| DELETE | `/api/products/[id]` | O'chirish (buyurtmada ishlatilgan bo'lsa 409) |
| GET | `/api/profiles` | Mijozlar bazasi |
| GET | `/api/stats` | Savdo/ombor ko'rsatkichlari |
| PUT | `/api/settings` | Aloqa sozlamalari |
| POST | `/api/upload` | Rasm yuklash (sharp → WebP → bazaga) |
| GET | `/api/auth/me` | Admin sessiyasi holati |

Barcha mutatsiyalar `proxy.ts` orqali Origin tekshiruvidan o'tadi; mos kelmasa **403**.

---

## 7. Sahifalar

| Yo'l | Tavsif | Indeks |
|---|---|---|
| `/` | Bosh sahifa: hero, katalog, hikoya | Ha |
| `/kolleksiyalar` | Toifalar bo'yicha kolleksiyalar | Ha |
| `/mahsulot/[slug]` | Mahsulot sahifasi, galereya (flakon + notalar rasmi), olfaktor piramida (faqat admin matni), tezkor buyurtma | Ha |
| `/buyurtma` | Savat va checkout, aniq manzil majburiy | Yo'q |
| `/profil` | Hisob paneli (buyurtmalar) + yetkazish profili | Yo'q |
| `/kirish` | Login (email/parol + Google) | Yo'q |
| `/royxatdan-otish` | Registratsiya | Yo'q |
| `/atelier/*` | Admin: dashboard, katalog, buyurtmalar, mijozlar, sozlamalar | Yo'q |
| `/atelier/login` | Admin kirish | Yo'q |
| `/shartlar`, `/maxfiylik`, `/oferta` | Huquqiy sahifalar | Ha |
| `/sitemap.xml`, `/robots.txt` | SEO | — |

---

## 8. Xavfsizlik

| Chora | Tafsilot |
|---|---|
| Parol xeshi | scrypt + salt + `timingSafeEqual` |
| Sessiya | DB-backed, sha256 token, 30 kun, logout'da o'chadi |
| Cookie | `httpOnly`, `SameSite=Lax`, productionda `Secure` |
| CSRF | `proxy.ts` barcha `/api/*` mutatsiyalarida `Origin`ni host bilan solishtiradi; `SameSite=Lax` ikkinchi qatlam |
| Rate limit | PostgreSQL asosida (instansiyalar orasida umumiy), baza ishlamasa memory fallback |
| Google OAuth | PKCE S256, imzolangan state (10 daq), `aud`/`iss`/`email_verified` tekshiruvi |
| Admin login | `timingSafeEqual`, 10 urinish/10 daq |
| Headers | CSP, HSTS (production), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `poweredByHeader: false` |
| Upload | MIME allowlist, 10 MB limit, `sharp` bilan qayta kodlash (SVG qabul qilinmaydi), `nosniff` |
| CSV | `= + - @` bilan boshlanuvchi qiymatlar escape qilinadi |
| Tannarx | Ochiq katalog javoblarida `cost` maydoni olib tashlanadi — faqat admin ko'radi |
| Ochiq yozuvlar | Mijoz profili va boshqa mutatsiyalar sessiya talab qiladi; telefon raqami egaligi tekshiriladi |
| Ma'lumot yaxlitligi | Buyurtma + qoldiq bitta tranzaksiyada (`for update` + advisory lock); buyurtma kodlari takrorlanmaydi; butun jadval qayta yozilmaydi |
| SQL | Barcha so'rovlar parametrlangan (`postgres` tagged template) |
| Maxfiylik | Admin API'lari `Cache-Control: no-store`; shaxsiy javoblar `private` |

CSP productionda: `script-src 'self' 'unsafe-inline'` (Next inline bootstrap uchun), `frame-ancestors 'none'`, `object-src 'none'`, `upgrade-insecure-requests`.

Ma'lum cheklov: `'unsafe-inline'` script CSP'ni yumshatadi; nonce'ga o'tish keyingi bosqichda mumkin.

---

## 9. "Real vaqt" yangilanish

Asosiy mexanizm — **Postgres LISTEN/NOTIFY + SSE**:
- Har bir mutatsiya (`orders`, `products`, `profiles`) tranzaksiya tugagach `pg_notify` yuboradi.
- `GET /api/realtime` admin sessiyasini tekshiradi va `text/event-stream` oqimida `change` eventlarini uzatadi (20 soniyada heartbeat, `AbortSignal`da ulanish va LISTEN tozalanadi).
- Xabar barcha server instansiyalariga yetib boradi — bir instansiyada yaratilgan buyurtma boshqasida ochiq turgan panelda darhol ko'rinadi.
- Admin: buyurtmalar ro'yxati, dashboard, mijozlar, header badge — SSE orqali darhol yangilanadi.
- Zaxira: SSE uzilsa (serverless funksiya muddati tugashi bilan brauzer qayta ulanadi) 15–60 soniyalik polling ishlab turadi.
- Mijoz kabinetidagi buyurtmalar — 30 soniyalik polling (mijoz uchun SSE talab qilinmagan).

---

## 10. Rasm yuklash

1. Admin `POST /api/upload` ga fayl yuboradi.
2. MIME allowlist: JPEG/PNG/WebP/GIF/AVIF, ≤10 MB.
3. `sharp`: EXIF bo'yicha aylantirish, 1000×1000 ichiga sig'dirish, WebP quality 85.
4. `media` jadvaliga yoziladi: `id = <timestamp>-<random>.webp`.
5. Javob: `{ url: "/api/uploads/<id>" }`.
6. `GET /api/uploads/[id]` bazadan o'qiydi; eski fayllar uchun `data/uploads` fallback saqlangan.

Mahsulotda ikkita rasm: `image` (flakon) va `notesImage` (notalar) — ikkalasi ham galereyada, notalar rasmi ikkinchi thumbnail sifatida.

---

## 11. SEO

- `lib/site.ts` — `SITE_URL` (`NEXT_PUBLIC_SITE_URL`, default `https://xonatir.uz`), nom, tavsif, kontaktlar.
- `app/layout.tsx` — metadata, OpenGraph, Twitter, Organization + WebSite JSON-LD.
- Mahsulot sahifasi — dinamik metadata, canonical, Product + BreadcrumbList JSON-LD, `offers` har hajm uchun.
- `sitemap.ts` — statik sahifalar + faol mahsulotlar (bazadan).
- `robots.ts` — admin, checkout, profil, kirish yopilgan.
- Admin/profil/kirish sahifalarida `robots: noindex`.

Soxta reyting/sharhlar butunlay olib tashlandi: barcha mahsulotlarda `rating = 0`, `reviews = 0`, UI'da yulduzlar va "sharh" soni ko'rsatilmaydi. JSON-LD'da `aggregateRating` yo'q.

---

## 12. Vercel'ga chiqarish

To'liq qadamlar `DEPLOY.md` da. Qisqasi:

1. PostgreSQL (Neon yoki Vercel Postgres) yaratish → `DATABASE_URL`.
2. `AUTH_SECRET` (`openssl rand -base64 48`).
3. `ADMIN_EMAILS` (admin bo'ladigan hisoblar) va maxfiy admin kirishi: `ADMIN_LOGIN_USERNAME`, `ADMIN_LOGIN_PASSWORD`, `ADMIN_LOGIN_EMAIL`.
4. Google Cloud → OAuth client (Web application):
   - Redirect URI: `https://DOMEN/api/auth/google/callback`
   - Lokal: `http://localhost:3000/api/auth/google/callback`
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
5. `NEXT_PUBLIC_SITE_URL=https://DOMEN`.
6. `vercel --prod`.

Baza jadvallari birinchi so'rovda o'zi yaratiladi va seed qiladi — alohida migratsiya buyrug'i shart emas. `next build` Vercel'da ishlaydi; barcha baza ishlatadigan sahifalar dinamik (`ƒ`).

---

## 13. Tekshiruv natijalari

| Tekshiruv | Natija |
|---|---|
| `npm run lint` | 0 ogohlantirish, 0 xato (oxlint) |
| `npm run typecheck` | 0 xato |
| `npm run build` | Muvaffaqiyatli (oxirgi o'zgarishlardan keyin ham) |
| `next start` production (3106-port) | Sahifalar 200, CSP/HSTS header'lari joyida |
| Ro'yxatdan o'tish / kirish / chiqish | Ishlaydi, sessiya cookie va bazada |
| Admin huquqi (`ADMIN_EMAILS`) | Google (tasdiqlangan email) orqali `role=admin`; parol bilan ro'yxatdan o'tishda faqat `customer` |
| Telefon raqami egaligi | Bir raqam bitta hisobda; boshqa hisobga o'tkazish 409 |
| Parolni o'zgartirish | Joriy parol tekshiriladi, eski sessiyalar o'chadi, eski parol bilan kirish 401 |
| Tannarx maxfiyligi | Ommaviy `/api/products` va `/api/products/[id]` da `cost` yo'q, admin sessiyasida bor |
| Ochiq profil API | Sessiyasiz POST → 401; begona mavjud telefon → 409 |
| Qoldiq poygasi | 2 dona qoldiqqa 2 ta parallel buyurtma (2 donadan): biri 201, biri 409, qoldiq 0 |
| Buyurtma kodlari | 4 parallel buyurtma → 4 xil kod |
| Real vaqt (SSE) | Admin 401'siz ulanmaydi; buyurtma yaratilganda `change: xonatir_orders` eventi keldi |
| Google OIDC validatori | 10 ta holat: valid/ok, noto'g'ri nonce, aud, azp, muddat, email, at_hash, alg=none, noma'lum kid, o'zgartirilgan payload — barchasi rad etildi/to'g'ri qabul qilindi |
| Oddiy mijoz admin API'da | 401 |
| Buyurtma yaratish + hisobga bog'lanish | 201, `userId` saqlanadi, kabinetda ko'rinadi |
| Cross-origin POST | 403 |
| Login rate limit | 9-urinishda 429 |
| Rasm yuklash va ko'rsatish | 200, WebP, bazadan |
| Invalid Google callback | 307 → `/kirish?xato=state_yaroqsiz` |
| Funksional curl testlari | 25/26 PASS (bitta "FAIL" — `file` buyrug'i "Web/P" deb yozgani; baytlar to'g'ri WebP) |

Test ma'lumotlari tozalandi: 13 mahsulot, 2 buyurtma, 0 test foydalanuvchi.

---

## 14. Hozirgi lokal holat

- Dev server: `http://localhost:3000` (preview ro'yxatga olingan).
- Lokal test bazasi: `/tmp/xonatir-pg`, port `55432`, baza `xonatir`, foydalanuvchi `xonatir` (trust auth). **Kompyuter qayta yuklansa o'chadi.**
- `.env.local` da: `AUTH_SECRET`, `DATABASE_URL` (lokal), `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, `ADMIN_EMAILS=owner@xonatir.uz,shuhratmadaminov509@gmail.com`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- Admin panelga kirish faqat `ADMIN_EMAILS` dagi hisob bilan (`/kirish` → `/atelier`); eski `ADMIN_USERNAME`/`ADMIN_PASSWORD` olib tashlangan.
- Google tugmasi `/kirish`, `/profil` va `/atelier/login` sahifalarida mavjud; `/atelier/login` endi `/kirish?next=/atelier` ga yo'naltiradi.
- OAuth oqimi vaqtinchalik test kalitlari bilan tekshirildi: redirect `https://accounts.google.com/o/oauth2/v2/auth` ga to'g'ri parametrlar bilan (client_id, redirect_uri, scope, state, PKCE S256) ketadi; soxta kod bilan callback Google'dan `invalid_client` olib, `/kirish?xato=google_token` ga qaytardi. Haqiqiy kalit qo'yilishi bilan oqim to'liq ishlaydi.

Lokal bazani qayta ishga tushirish:

```bash
/usr/lib/postgresql/16/bin/pg_ctl -D /tmp/xonatir-pg/data \
  -o "-p 55432 -k /tmp/xonatir-pg -c listen_addresses=127.0.0.1" \
  -l /tmp/xonatir-pg/server.log start
```

---

## 15. Cheklovlar va keyingi qadamlar

1. **Google kalitlari** — Google Cloud'da OAuth client yaratilib, env'ga qo'yilishi kerak. Faqat shundan keyin Google login 100% tekshiriladi.
2. **Vercel deploy** — akkaunt va domen kerak; hujjat tayyor, deploy hali qilinmagan.
3. **To'lov tizimi** — kiritilmagan (kerak emas deb belgilandi). Kelajakda Payme/Click/Uzum uchun:
   - `payment` maydoni allaqachon mavjud (`Order.payment`);
   - merchant callback uchun alohida `/api/payments/...` route va imzo tekshiruvi kerak bo'ladi;
   - buyurtma statusi `tolangan` ga o'tkaziladi.
4. **Email yuborish** — tasdiqlash/xabar yo'q. Kerak bo'lsa Resend/SMTP qo'shiladi.
5. **Parolni tiklash (unutilgan parol)** — hozircha yo'q; tizimga kirgan foydalanuvchi parolni o'zgartira oladi (`/profil`).
6. **CSP nonce** — hozir `'unsafe-inline'`; qat'iylashtirish mumkin.
7. **Rate limit tozalash** — `rate_limits` jadvali vaqti-vaqti bilan eski yozuvlardan tozalanishi tavsiya etiladi (hozir avtomatik emas).
8. **Vizual tekshiruv** — UI brauzerda to'liq ko'zdan kechirilmagan; preview'da tekshirish tavsiya etiladi.

---

## 16. Muhim eslatmalar

- `data/*.json` endi runtime manba emas — faqat birinchi seed. Ularni qo'lda o'zgartirish bazaga ta'sir qilmaydi.
- `store` global keshi yo'q; har so'rov bazadan o'qiydi.
- Barcha API route'lar `dynamic = "force-dynamic"`.
- `proxy.ts` — Next 16'da `middleware.ts` o'rniga ishlatiladi (eski nom deprecated).
- maxfiy kalitlar hech qachon kodga yoki chatga yozilmaydi; faqat env orqali.
