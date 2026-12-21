# Atelier — White-label parfyum do'koni shabloni

Next.js 16 (App Router) + React 19 + TypeScript + PostgreSQL asosidagi tayyor onlayn do'kon.
Brend nomi, logotipi, ranglari, aloqa ma'lumotlari, yetkazib berish viloyatlari, katalog va
huquqiy hujjatlar **kodga yozilmagan** — hammasi `.env` va `/atelier` admin panelidan boshqariladi.
Yangi do'konni 15–30 daqiqada ishga tushirish mumkin.

## Imkoniyatlar

- Onlayn katalog: qidiruv, toifa/jins/hajm filtrlari, saralash, paginatsiya.
- Savat va buyurtma formasi (`/buyurtma`) — ism, telefon, viloyat/tuman, manzil, izoh.
- Onlayn to'lov yo'q: buyurtma "yetkazib berishda naqd yoki karta" tarzida qabul qilinadi.
- Admin panel (`/atelier`): boshqaruv paneli, katalog, buyurtmalar, mijozlar, sozlamalar.
- Buyurtma holatlari: `Yangi → Tasdiqlangan → Yetkazilmoqda → Yakunlangan` yoki `Bekor qilingan`.
- Buyurtmalarni CSV eksport qilish (`/api/orders/export`).
- Mahsulotlarni CSV/JSON ommaviy import qilish (1000 tagacha) va `products-template.csv` shabloni.
- Mahsulotlarda tezkor narx tahriri, ombor holati (`in_stock` / `out_of_stock`), ixtiyoriy `brand`.
- Ixtiyoriy `wholesale_price` (optom narx) — sozlamalardan yoqiladi, mijozlarga ko'rinmaydi.
- O'zbekistonning barcha viloyat va tumanlari; admin kerakli viloyatlarni yoqadi/o'chiradi.
- SEO: dinamik metadata, Open Graph, JSON-LD, `sitemap.xml`, `robots.txt`.
- Huquqiy sahifalar (`/maxfiylik`, `/oferta`, `/shartlar`) do'kon ma'lumotlari bilan avtomatik to'ladi.
- Google bilan kirish va mijoz profili (ixtiyoriy).
- Telegram buyurtma bildirishnomalari (ixtiyoriy).
- `DEMO_MODE=true` — admin panel uchun faqat o'qish rejimi (demo taqdimot uchun).

## Texnologiyalar

- Next.js 16.4 (App Router, standalone output), React 19, TypeScript 7
- Tailwind CSS 3 (brend ranglari CSS o'zgaruvchilari orqali)
- PostgreSQL (`postgres` kutubxonasi), SSE real vaqt, `sharp` rasm qayta ishlash

## Tez boshlash

```bash
npm ci
cp .env.example .env.local
# .env.local ichida DATABASE_URL va ADMIN_* larni to'ldiring
npm run dev
```

Baza jadvallari birinchi so'rovda avtomatik yaratiladi. Jadvallar bo'sh bo'lsa,
`data/*.json` dagi neytral demo katalog (234 ta mahsulot) va buyurtmalar yoziladi.

- Sayt: `http://localhost:3000`
- Admin panel: `http://localhost:3000/atelier/login`

Katalog demo ma'lumotlarini qayta yaratish:

```bash
node scripts/seed.mjs   # data/products.json, data/orders.json, data/settings.json ni yangilaydi
```

> Diqqat: seed faqat bo'sh bazada ishlaydi. Mavjud bazadagi katalogni almashtirish uchun
> admin panelidagi import yoki bazadagi `products` jadvalini tozalash kerak.

## Muhit o'zgaruvchilari

| Kalit | Majburiy | Tavsif |
|---|---|---|
| `DATABASE_URL` | ha | PostgreSQL connection string (`?sslmode=require`) |
| `AUTH_SECRET` | ha (production) | 32+ belgili tasodifiy satr; sessiya/cookie imzosi |
| `ADMIN_LOGIN_USERNAME` | ha | `/atelier/login` admin logini |
| `ADMIN_LOGIN_PASSWORD` | ha | `/atelier/login` admin paroli |
| `ADMIN_LOGIN_EMAIL` | ha | Admin sessiyasi bog'lanadigan email (`ADMIN_EMAILS` ichida bo'lsin) |
| `ADMIN_EMAILS` | ha | Admin huquqiga ega emaillar, vergul bilan |
| `NEXT_PUBLIC_SITE_URL` | ha | Saytning to'liq domeni (`https://...`) — SEO, canonical, Google redirect |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | yo'q | Google bilan kirish uchun OAuth client |
| `DEMO_MODE` | yo'q | `true` bo'lsa admin panelda barcha o'zgartirishlar bloklanadi |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID` | yo'q | Yangi buyurtma haqida Telegram xabari |
| `DATABASE_POOL_MAX` | yo'q | PostgreSQL ulanish havuzi (default `3`) |

To'liq namuna: [`.env.example`](./.env.example).

## White-label: yangi do'konni 15–30 daqiqada sozlash

1. `.env.local` (yoki Vercel Environment Variables) ni to'ldiring va serverni ishga tushiring.
2. `/atelier/login` orqali admin panelga kiring.
3. **Sozlamalar** (`/atelier/sozlamalar`) bo'limida:
   - do'kon nomi, shior (tagline), SEO tavsifi;
   - logotip va favicon URL (fayllarni `/api/upload` orqali yuklab, URL ni qo'ying yoki `public/images/` ichiga joylang);
   - uchta brend rangi (`#RRGGBB`) — tugmalar, sarlavhalar va aksentlar avtomatik o'zgaradi;
   - telefon, email, manzil, ish vaqti, Telegram va Instagram;
   - yetkazib berish viloyatlari (checkbox lar) va ulgurji narx rejimi;
   - saqlash — sayt, huquqiy sahifalar va metadata darhol yangilanadi.
4. **Katalog** (`/atelier/katalog`):
   - `CSV / JSON import` tugmasi orqali mahsulotlarni yuklang;
   - `products-template.csv` shablonini yuklab, o'z qatorlaringiz bilan to'ldiring;
   - nom, narx, ombor va holatni jadvalning o'zida tez tahrirlang.
5. **Buyurtmalar** bo'limida kelgan buyurtmalarni tasdiqlang va holatini o'zgartirib boring.
6. Dominngizni `NEXT_PUBLIC_SITE_URL` ga yozing (SEO va Google OAuth uchun).
7. Google bilan kirish va Telegram bildirishnomalarini xohishingizga ko'ra yoqing.

### Nimalar kodda qolmaydi

Eski do'kon brendi, manzili, telefoni yoki domeni `app/`, `components/`, `lib/`, `data/` va
`public/images/` da saqlanmaydi. Demo brend — neytral **Aura Parfum Demo**.
Logotip va favicon ham neytral (`public/images/logo.png`, `public/images/favicon.svg`).

## Katalogni CSV/JSON import qilish

Admin panel → **Katalog** → **CSV / JSON import**. Bir martada 1000 tagacha qator.
CSV sarlavhalari (ba'zilari ixtiyoriy):

```csv
name,brand,price,price50,price100,size,category,description,image_url,sku,stock,wholesale_price,stock_status,longevity_hours,notes_top,notes_mid,notes_base,notes_image,gender
Oud Royale,Aura Parfum,450000,290000,,100ml,oud,"Issiq oud va zafaron kompozitsiyasi",/images/products/img/Dropped_Image.png,,25,320000,in_stock,12,Bergamot & Zafaron,Atirgul & Kardamon,Oud & Ambra,,Unisex
Rose Elixir,Aura Parfum,210000,,320000,50ml,floral,"Yengil gulli va sitrus ifor",/images/products/img/Dropped_Image_(3).png,,18,,in_stock,8,Sitrus & Neroli,Atirgul & Yasmin,Mushk & Kedr,,Ayollar
```

- `name`, `price` — majburiy; `category` (`oud`, `floral`, `woody`, `gourmand`, `fresh`) bo'lmasa `oud`.
- `description` — bo'lmasa avtomatik qisqa tavsif; `image_url` — `/...` yoki `https://...`.
- `sku` mavjud mahsulotga to'g'ri kelsa, u **yangilanadi**; yangi SKU yaratiladi.
- `price50` berilmasa 100 ml narxidan avtomatik hisoblanadi.
- `size` `50ml` yoki `100ml` bo'ladi. `price` ko'rsatilgan hajmning narxi; `size=100ml` uchun ixtiyoriy `price50`, `size=50ml` uchun majburiy `price100` kiriting. `price50` berilmasa, 100 ml narxidan avtomatik hisoblanadi.
- JSON varianti: massiv yoki `{ "items": [...] }` ko'rinishida, xuddi shu maydonlar bilan.
- Import natijasida yaratilgan/yangilanganlar soni va qator xatolari ko'rsatiladi.

## Buyurtmalar

- Sayt orqali buyurtma: `/buyurtma` (savat bilan) yoki mahsulot sahifasidagi tezkor forma.
- To'lov tizimi yo'q; buyurtmada faqat aloqa/Manzil/izoh so'raladi.
- Admin panelda holatlar: `Yangi`, `Tasdiqlangan`, `Yetkazilmoqda`, `Yakunlangan`, `Bekor qilingan`.
- `Bekor qilingan` ga o'tkazilganda ombor qoldig'i avtomatik qaytariladi.
- CSV eksport: `/atelier/buyurtmalar` dagi tugma yoki `GET /api/orders/export?status=...`.
- Eski bazadagi `tolangan` / `yopilgan` holatlari migratsiya paytida yangi holatlarga o'giriladi.

## Telegram bildirishnomalari (ixtiyoriy)

`.env` ga qo'shing:

```env
TELEGRAM_BOT_TOKEN=123456:ABC...
TELEGRAM_ADMIN_CHAT_ID=123456789
```

Yangi buyurtma kelganda admin chatga sarlavha, mijoz, manzil, mahsulotlar va jami summa yuboriladi.
O'zgaruvchilar bo'sh bo'lsa kod jim o'tadi; tarmoq xatosi buyurtma yaratilishiga ta'sir qilmaydi
(`lib/notifications.ts`).

## Demo rejim

```env
DEMO_MODE=true
```

- Admin panel tepasida ogohlantirish banneri chiqadi.
- Barcha admin mutatsiyalari (`/api/settings`, mahsulotlar, buyurtmalar, rasm yuklash) `403` bilan bloklanadi.
- Mijozlar saytni odatdagidek ko'radi (faqat ko'rish uchun demo).

## Huquqiy sahifalar

`/maxfiylik` (Maxfiylik siyosati), `/oferta` (Ommaviy oferta) va `/shartlar` (Foydalanish shartlari)
matnlari `lib/legal.ts` da shakllantiriladi va admin sozlamalaridagi do'kon nomi, manzil, telefon,
email hamda ulanish ma'lumotlarini avtomatik oladi.

## Tekshiruv va build

```bash
npm run typecheck
npm run lint
npm run build
```

Deploy bo'yicha batafsil: [`DEPLOY.md`](./DEPLOY.md) (Vercel + Neon) va
[`DEPLOY-DIGHUB.md`](./DEPLOY-DIGHUB.md) (dighub.uz + tashqi PostgreSQL).
