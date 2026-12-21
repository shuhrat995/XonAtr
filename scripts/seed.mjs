// Neytral demo katalog (234 ta atir) va buyurtmalar to'plamini yaratadi.
// Ishlatish: node scripts/seed.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "data");

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = rng(20260521);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (min, max) => Math.floor(rand() * (max - min + 1)) + min;

// Flakon rasmlari `public/images/products/img` ichida saqlanadi.
const imagesDir = path.join(ROOT, "public", "images", "products", "img");
const imagesRel = "/images/products/img";
const bottlePool = fs
  .readdirSync(imagesDir)
  .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
  .sort()
  .map((f) => `${imagesRel}/${f}`);

const BASE_COUNTS = [
  { key: "oud", name: "Sharqona & Oud", count: 68 },
  { key: "floral", name: "Gulli & Sitrus", count: 54 },
  { key: "woody", name: "Qahrabo & Yog'och", count: 42 },
  { key: "gourmand", name: "Niche Gourman", count: 38 },
  { key: "fresh", name: "Unisex Fresh", count: 32 },
];
const TARGET = Number(process.env.PRODUCTS || 234);
const FAMILIES = BASE_COUNTS.map((f) => ({ ...f, count: Math.max(1, Math.round((f.count * TARGET) / 234)) }));
FAMILIES[0].count += TARGET - FAMILIES.reduce((s, f) => s + f.count, 0);

if (bottlePool.length === 0) {
  console.error("public/images/products/img bo'sh — avval rasmlarni yuklang.");
  process.exit(1);
}

const PREFIX = [
  "Sulton",
  "Ipak Yo'li",
  "Samarqand",
  "Sahro",
  "Shahrizoda",
  "Muzlagan",
  "Buxoro",
  "Sharq",
  "Registon",
  "Oltin",
  "Nurota",
  "Amir Temur",
  "Zarafshon",
  "Bibixonim",
  "Chorsu",
  "Qo'qon",
  "Xiva",
  "Toshkent",
  "Farg'ona",
  "Andijon",
  "Namangan",
  "Termiz",
  "Shahrisabz",
  "Qarshi",
  "Jizzax",
  "Navoiy",
  "Urganch",
  "Nukus",
  "Marg'ilon",
  "Rishton",
  "Guliston",
  "Denov",
  "Boysun",
  "Kitob",
  "Qorako'l",
  "Vobkent",
  "Kattaqo'rg'on",
  "Parkent",
  "Chimyon",
  "Yaypan",
];

const SUFFIX = ["Imperial", "Nafasi", "Tuni", "Quyoshi", "Sirlari", "Lolasi", "Anbari", "Nilufari", "Sadosi", "Bitiklari", "Shamoli", "Oudi", "Tongi", "Guli", "Kechasi"];

const NOTES = {
  top: ["Bergamot", "Italiya Sitrusi", "Pushti Murch", "Zafaron", "Greyfurt", "Yashil Olma", "Neroli", "Anjir", "Limon", "Qora Qalampir"],
  mid: ["Damashq Atirguli", "Iris", "Yasmin", "Pion", "Kardamon", "Dolchin", "Lavanda", "Sandal Sadri", "Nilufar", "Binafsha"],
  base: ["Kambodja Oudi", "Issiq Ambra", "Mushk", "Sandal daraxti", "Vetiver", "Tonka Fasuli", "Vanil", "Kedr", "Patuli", "Teri", "Tutun", "Qahva"],
};

const DESCRIPTIONS = [
  "Sharqona saroylar hashamati va zamonaviy parfyumeriya nafosatini mujassam etgan nish asar.",
  "Qadimiy karvon yo'lining tongi shabadasini eslatuvchi shaffof va mayin kompozitsiya.",
  "Quyosh nuri bilan uyg'ongan dasht tabiati: yangi gullar va issiq ziravorlar uyg'unligi.",
  "Registon maydonidagi osuda tunlar sirini ochuvchi chuqur yog'ochli ifor.",
  "Ming bir kechaning ertaknamo jozibasi: burbon vanili va vetiver uyg'unligi.",
];

const ORDER_PLACES = [
  { region: "Toshkent shahri", districts: ["Chilonzor tumani", "Yunusobod tumani", "Mirzo Ulug'bek tumani", "Yakkasaroy tumani"] },
  { region: "Samarqand viloyati", districts: ["Samarqand shahri", "Kattaqo'rg'on tumani", "Urgut tumani"] },
  { region: "Buxoro viloyati", districts: ["Buxoro shahri", "G'ijduvon tumani", "Kogon tumani"] },
  { region: "Farg'ona viloyati", districts: ["Farg'ona shahri", "Qo'qon shahri", "Marg'ilon shahri"] },
  { region: "Xorazm viloyati", districts: ["Urganch shahri", "Xiva shahri", "Gurlan tumani"] },
];
const STREETS = ["Amir Temur", "Mustaqillik", "Navoiy", "Buyuk Ipak Yo'li", "Al-Xorazmiy", "Bobur", "Istiqlol"];

const FIRST = ["Jasur", "Sardor", "Bekzod", "Aziz", "Dilnoza", "Kamola", "Sevinch", "Nodira", "Rustam", "Zilola", "Shahzod", "Malika", "Ulug'bek", "Feruza"];
const LAST = ["Alimov", "Karimov", "Toshmatov", "Rasulov", "Yusupova", "Saidova", "Nazarov", "Qodirov", "Xolmatova", "Ergashev"];

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[''`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const products = [];
const used = new Set();
let n = 0;
for (const fam of FAMILIES) {
  for (let i = 0; i < fam.count; i++) {
    let name = `${pick(PREFIX)} ${pick(SUFFIX)}`;
    while (used.has(name)) name = `${pick(PREFIX)} ${pick(SUFFIX)} ${pick(["N°II", "N°III", "Edition", "Noir", "Blanc", "Gold"])}`;
    used.add(name);
    n += 1;
    const retail50 = between(9, 32) * 50000;
    const retail100 = Math.round((retail50 * 1.55) / 10000) * 10000;
    const stock = rand() < 0.06 ? 0 : between(12, 96);
    const rating = Math.round((4 + rand() * 1) * 10) / 10;
    products.push({
      id: `p${String(n).padStart(4, "0")}`,
      sku: `ATR-${fam.key.slice(0, 3).toUpperCase()}-${String(n).padStart(4, "0")}`,
      slug: slugify(name),
      name,
      brand: "Aura",
      family: fam.name,
      familyKey: fam.key,
      gender: fam.key === "fresh" || fam.key === "gourmand" ? "Unisex" : rand() < 0.65 ? "Unisex" : rand() < 0.5 ? "Erkaklar" : "Ayollar",
      volumes: [
        { ml: 50, price: retail50 },
        { ml: 100, price: retail100 },
      ],
      price: retail100,
      cost: Math.round((retail100 * (0.5 + rand() * 0.15)) / 10000) * 10000,
      wholesalePrice: Math.round((retail100 * 0.72) / 10000) * 10000,
      stock,
      stockStatus: stock === 0 ? "out_of_stock" : "in_stock",
      image: bottlePool[n % bottlePool.length],
      notesImage: bottlePool[(n + 1) % bottlePool.length],
      notes: { top: [pick(NOTES.top), pick(NOTES.top)], mid: [pick(NOTES.mid), pick(NOTES.mid)], base: [pick(NOTES.base), pick(NOTES.base)] },
      longevityHours: between(6, 14),
      description: pick(DESCRIPTIONS),
      rating,
      reviews: between(11, 240),
      badge: stock === 0 ? "Tugagan" : stock < 10 ? "Kritik qoldiq" : rand() < 0.12 ? "Bestseller" : rand() < 0.1 ? "Yangi" : null,
      status: "faol",
      createdAt: new Date(Date.UTC(2025, 0, 1) + n * 36e5 * 7).toISOString(),
    });
  }
}

const orders = [];
for (let i = 0; i < 26; i++) {
  const items = [];
  const count = between(1, 3);
  for (let k = 0; k < count; k++) {
    const p = products[between(0, products.length - 1)];
    const vol = p.volumes[between(0, 1)];
    if (items.some((it) => it.productId === p.id && it.ml === vol.ml)) continue;
    items.push({ productId: p.id, name: p.name, ml: vol.ml, price: vol.price, qty: between(1, 2), image: p.image });
  }
  const total = items.reduce((s, it) => s + it.price * it.qty, 0);
  const status = i < 6 ? "yangi" : i < 12 ? "tasdiqlangan" : i < 18 ? "yetkazilmoqda" : i < 24 ? "yakunlangan" : "bekor";
  const place = pick(ORDER_PLACES);
  orders.push({
    id: `o${String(i + 1).padStart(3, "0")}`,
    code: `ORD-2025-${String(1041 + i)}`,
    customer: { name: `${pick(FIRST)} ${pick(LAST)}`, phone: `+998 9${between(0, 9)} ${between(100, 999)} ${between(10, 99)} ${between(10, 99)}` },
    city: `${place.region}, ${pick(place.districts)}`,
    address: `${pick(STREETS)} ko'chasi, ${between(1, 120)}-uy`,
    items,
    total,
    payment: pick(["Yetkazib berishda naqd yoki karta", "Naqd pul", "Karta orqali yetkazishda"]),
    status,
    note: "",
    source: "Sayt",
    createdAt: new Date(Date.now() - i * 5 * 36e5 - Math.floor(rand() * 36e5)).toISOString(),
  });
}

const settings = {
  shopName: "Aura Parfum Demo",
  tagline: "Mualliflik atirlar atelyesi",
  description:
    "Aura Parfum — mualliflik atirlar atelyesi. Oud, gulli, yog'och va fresh kompozitsiyalar, 50 va 100 ml hajmda, O'zbekiston bo'ylab yetkazib berish.",
  logoUrl: "/images/logo.png",
  faviconUrl: "/images/favicon.svg",
  colors: { primary: "#625c4a", secondary: "#675e41", tertiary: "#755718" },
  phone: "+998 71 200 00 00",
  email: "hello@example.com",
  address: "Toshkent shahri, Amir Temur ko'chasi, 1-uy",
  hours: "Dushanba–Shanba, 09:00–20:00",
  telegram: "",
  instagram: "",
  regions: [
    "Andijon viloyati",
    "Buxoro viloyati",
    "Farg'ona viloyati",
    "Jizzax viloyati",
    "Xorazm viloyati",
    "Namangan viloyati",
    "Navoiy viloyati",
    "Qashqadaryo viloyati",
    "Qoraqalpog'iston Respublikasi",
    "Samarqand viloyati",
    "Sirdaryo viloyati",
    "Surxondaryo viloyati",
    "Toshkent viloyati",
    "Toshkent shahri",
  ],
  wholesaleEnabled: false,
};

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "products.json"), JSON.stringify(products, null, 1));
fs.writeFileSync(path.join(OUT, "orders.json"), JSON.stringify(orders, null, 1));
fs.writeFileSync(path.join(OUT, "profiles.json"), "[]\n");
fs.writeFileSync(path.join(OUT, "settings.json"), JSON.stringify(settings, null, 1));
console.log("products:", products.length, "orders:", orders.length, "images:", bottlePool.length);
