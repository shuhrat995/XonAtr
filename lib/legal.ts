import { DEFAULT_SETTINGS } from "@/lib/settings-schema";
import type { SiteSettings } from "@/lib/types";

export type LegalSection = {
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export type LegalDocument = {
  slug: string;
  label: string;
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
};

export const LEGAL_UPDATED = "2026-yil 21-dekabr";

export function getLegalDocuments(settings: SiteSettings = DEFAULT_SETTINGS) {
  const storeName = settings.storeName || DEFAULT_SETTINGS.storeName;
  const deliveryText = settings.deliveryText || DEFAULT_SETTINGS.deliveryText;
  const regionSummary =
    settings.enabledRegions && settings.enabledRegions.length > 0 && settings.enabledRegions.length < 14
      ? settings.enabledRegions.join(", ")
      : "O'zbekistonning barcha viloyatlari va shaharlari";

  const privacy: LegalDocument = {
    slug: "maxfiylik",
    label: "Maxfiylik siyosati",
    title: "Maxfiylik siyosati",
    intro: `${storeName} sizning shaxsiy ma'lumotlaringizga hurmat bilan munosabatda bo'ladi. Ushbu hujjat sayt orqali qanday ma'lumotlar to'planishi, ulardan qanday foydalanilishi va qanday saqlanishini tushuntiradi.`,
    updated: LEGAL_UPDATED,
    sections: [
      {
        title: "Qanday ma'lumotlar to'planadi",
        paragraphs: [
          "Buyurtma berishda siz ism, familiya, telefon raqami, yetkazib berish hududi/manzili va buyurtma tarkibini kiritasiz. Bu ma'lumotlar buyurtmani qabul qilish, tasdiqlash va yetkazib berish uchun zarur.",
          "Profil bo'limida saqlangan telefon va manzil ma'lumotlari brauzeringizning localStorage xotirasida saqlanadi. Ular buyurtma yuborilganda qulaylik uchun avtomatik to'ldiriladi.",
          "Sayt savat va profil holatini saqlash uchun cookie va localStorage'dan foydalanadi. Sessiyalar xavfsiz HttpOnly cookie orqali saqlanadi.",
        ],
      },
      {
        title: "Ma'lumotlardan qanday foydalanamiz",
        paragraphs: [
          "Ma'lumotlar buyurtmani qabul qilish, operator tomonidan tasdiqlash, yetkazib berish va mijoz bilan bog'lanish uchun ishlatiladi.",
          "Shuningdek ular murojaatlarga javob berish, xizmat sifatini yaxshilash va qonuniy talablarni bajarish uchun ishlatilishi mumkin.",
          "Marketing xabarlari faqat sizning roziligingiz bilan yuboriladi.",
        ],
      },
      {
        title: "Saqlash va himoya",
        paragraphs: [
          `Buyurtmalar ${storeName} boshqaruv panelida saqlanadi va ularga faqat vakolatli xodimlar kirisha oladi. Sayt ma'lumotlarni uzatishda HTTPS'dan foydalanadi.`,
          "Buyurtma ma'lumotlari buyurtma tarixi va hisob-kitob talablariga muvofiq saqlanadi. Profil ma'lumotlari siz ularni o'chirmaguningizcha brauzeringizda qoladi.",
          "Qurilmangiz va brauzeringiz xavfsizligi uchun mas'uliyat sizning zimmangizda.",
        ],
      },
      {
        title: "Uchinchi shaxslarga berish",
        paragraphs: [
          "Buyurtmani yetkazib berish uchun faqat zarur bo'lgan ism, telefon va manzil ma'lumotlari kuryer yoki yetkazib beruvchi xodimga taqdim etiladi.",
          "Biz sizning shaxsiy ma'lumotlaringizni uchinchi shaxslarga sotmaymiz va qonuniy talablarsiz oshkor qilmaymiz.",
        ],
      },
      {
        title: "Sizning huquqlaringiz",
        paragraphs: [
          "Siz o'zingiz haqingizdagi ma'lumotlarni ko'rish, ularni tuzatish yoki o'chirishni so'rash huquqiga egasiz.",
          `Buyurtma ma'lumotlari bo'yicha murojaat uchun biz bilan bog'laning: ${settings.phone}${settings.email ? `, ${settings.email}` : ""}.`,
        ],
      },
      {
        title: "Cookie va localStorage",
        paragraphs: [
          "Savat, profil va sessiya kabi funksiyalar cookie va localStorage yordamida ishlaydi.",
          "Sayt reklama kuzatuvchilaridan foydalanmaydi. Brauzer sozlamalarida cookie'larni tozalashingiz mumkin, ammo bunda savat ma'lumotlari yo'qoladi.",
        ],
      },
      {
        title: "O'zgarishlar",
        paragraphs: [
          "Ushbu siyosat vaqti-vaqti bilan yangilanishi mumkin. Yangi tahrir va uning sanasi shu sahifada e'lon qilinadi.",
        ],
      },
    ],
  };

  const offer: LegalDocument = {
    slug: "oferta",
    label: "Ommaviy oferta",
    title: "Ommaviy oferta",
    intro: `Ushbu hujjat ${storeName} tomonidan sayt orqali taqdim etiladigan atir mahsulotlarini sotib olish bo'yicha ommaviy oferta hisoblanadi. Buyurtma berish orqali siz quyidagi shartlarga rozilik bildirasiz.`,
    updated: LEGAL_UPDATED,
    sections: [
      {
        title: "Umumiy qoidalar",
        paragraphs: [
          `Sotuvchi — ${storeName}. Manzil: ${settings.address}. Telefon: ${settings.phone}.`,
          "Buyurtma sayt, telefon yoki Telegram orqali qabul qilinadi va operator tomonidan tasdiqlangach kuchga kiradi.",
          "Buyurtmada ko'rsatilgan ma'lumotlarning to'g'riligi uchun xaridor javobgar.",
        ],
      },
      {
        title: "Tovar va narx",
        paragraphs: [
          "Katalogdagi narxlar O'zbekiston so'mida ko'rsatiladi. Amaldagi narx buyurtma tasdiqlanganda operator tomonidan qayd etiladi.",
          "Aksiya va chegirmalar vaqtinchalik bo'lishi mumkin. Mahsulot mavjudligi katalogdagi qoldiq bilan cheklangan.",
          "Mahsulot rasmlari tanishuv maqsadida taqdim etiladi; qadoq detallarida kichik farq bo'lishi mumkin.",
        ],
      },
      {
        title: "To'lov",
        paragraphs: [
          "Saytda onlayn to'lov qabul qilinmaydi. To'lov mijoz va do'kon o'rtasida o'zaro kelishuv asosida naqd pul, bank kartasi yoki karta orqali o'tkazma shaklida amalga oshiriladi.",
          "Sayt bank karta ma'lumotlarini qabul qilmaydi va saqlamaydi.",
        ],
      },
      {
        title: "Yetkazib berish",
        paragraphs: [
          `${deliveryText}. Xizmat ko'rsatiladigan hududlar: ${regionSummary}.`,
          settings.deliveryNote || "Yetkazib berish shartlari, muddati va narxi buyurtma tasdiqlanganda operator tomonidan aniqlashtiriladi.",
          "Xaridor buyurtmani qabul qilishda mahsulot va uning qadog'ini tekshirish huquqiga ega.",
        ],
      },
      {
        title: "Qaytarish va almashtirish",
        paragraphs: [
          "Nuqsonli mahsulot almashtiriladi yoki uning qiymati qaytariladi. Buning uchun buyurtma kodi va mahsulot qadog'ini saqlang.",
          "Qaytarish O'zbekiston Respublikasi iste'molchilar huquqlarini himoya qilish qonunchiligiga muvofiq amalga oshiriladi.",
        ],
      },
      {
        title: "Javobgarlik va nizolar",
        paragraphs: [
          "Tomonlar o'z majburiyatlarini O'zbekiston Respublikasi qonunchiligiga muvofiq bajaradilar. Nizo avval muzokara yo'li bilan hal qilinadi.",
        ],
      },
      {
        title: "Ofertaning amal qilishi",
        paragraphs: [
          "Oferta katalogda mavjud mahsulotlar tugagunga qadar amal qiladi. Sotuvchi narxlar va shartlarni oldindan xabar bergan holda yangilash huquqini saqlaydi.",
        ],
      },
    ],
  };

  const terms: LegalDocument = {
    slug: "shartlar",
    label: "Xizmat ko'rsatish shartlari",
    title: "Xizmat ko'rsatish shartlari",
    intro: `Ushbu shartlar ${storeName} saytidan foydalanish qoidalarini belgilaydi. Saytdan foydalanish orqali siz ushbu shartlarga rozilik bildirasiz.`,
    updated: LEGAL_UPDATED,
    sections: [
      {
        title: "Shartlarni qabul qilish",
        paragraphs: [
          "Saytga kirish va undan foydalanish ushbu shartlarga rozilik bildirish hisoblanadi.",
          "Buyurtma berish voyaga yetgan foydalanuvchilar uchun mo'ljallangan.",
        ],
      },
      {
        title: "Saytdan foydalanish",
        paragraphs: [
          "Saytdan faqat qonuniy maqsadlarda foydalanish mumkin. Sayt ishiga xalal berish yoki boshqa foydalanuvchilarning ma'lumotlarini o'zlashtirish taqiqlanadi.",
          "Saytdagi ma'lumotlar va mahsulot tavsiflari vaqti-vaqti bilan yangilanadi.",
        ],
      },
      {
        title: "Buyurtma va to'lov",
        paragraphs: [
          "Buyurtmalar Ommaviy oferta shartlariga muvofiq qabul qilinadi va operator tasdiqlagach bajariladi.",
          "To'lov naqd pul, bank kartasi yoki o'tkazma orqali o'zaro kelishuv asosida amalga oshiriladi.",
        ],
      },
      {
        title: "Profil va maxfiylik",
        paragraphs: [
          "Profil bo'limidagi telefon va manzil ma'lumotlari brauzeringizda saqlanadi. Shaxsiy ma'lumotlarni qayta ishlash Maxfiylik siyosatida tavsiflangan.",
        ],
      },
      {
        title: "Intellektual mulk",
        paragraphs: [
          `Saytdagi logotip, rasmlar, matnlar va dizayn ${storeName} mulki hisoblanadi. Ularni ruxsatsiz ko'chirish yoki tijoriy maqsadda ishlatish taqiqlanadi.`,
          "Mahsulot nomlari va brend belgilari o'z egalarining mulki hisoblanadi.",
        ],
      },
      {
        title: "Javobgarlik",
        paragraphs: [
          "Texnik nosozliklar yoki aloqa uzilishi bo'yicha javobgarlik qonunda nazarda tutilgan doirada cheklanadi. Ushbu shartlar iste'molchining qonun bilan himoyalangan huquqlarini cheklamaydi.",
        ],
      },
      {
        title: "O'zgarishlar va aloqa",
        paragraphs: [
          `Savollar bo'yicha bog'lanish: ${settings.phone}${settings.email ? `, ${settings.email}` : ""}. Manzil: ${settings.address}.`,
        ],
      },
    ],
  };

  return { privacy, offer, terms } satisfies Record<string, LegalDocument>;
}

export const LEGAL_DOCUMENTS = getLegalDocuments(DEFAULT_SETTINGS);
