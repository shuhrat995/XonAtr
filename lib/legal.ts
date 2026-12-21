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

export const LEGAL_UPDATED = "2026-yil 21-noyabr";

export const LEGAL_LINKS = [
  { slug: "maxfiylik", label: "Maxfiylik siyosati" },
  { slug: "oferta", label: "Ommaviy oferta" },
  { slug: "shartlar", label: "Xizmat ko'rsatish shartlari" },
];

export function legalDocuments(settings: SiteSettings) {
  const shop = settings.shopName;
  const contacts = `${settings.phone}, ${settings.email}, ${settings.address}`;

  return {
    privacy: {
      slug: "maxfiylik",
      label: "Maxfiylik siyosati",
      title: "Maxfiylik siyosati",
      intro: `${shop} sizning shaxsiy ma'lumotlaringizga hurmat bilan munosabatda bo'ladi. Ushbu hujjat sayt orqali qanday ma'lumotlar to'planishi, ulardan qanday foydalanilishi va qanday saqlanishini tushuntiradi.`,
      updated: LEGAL_UPDATED,
      sections: [
        {
          title: "Qanday ma'lumotlar to'planadi",
          paragraphs: [
            "Buyurtma berishda siz ism, familiya, telefon raqami, yetkazib berish viloyati, shahar/tumani, manzili va buyurtma tarkibini kiritasiz. Bu ma'lumotlar buyurtmani qabul qilish, tasdiqlash va yetkazib berish uchun zarur.",
            "Profil bo'limida saqlangan telefon va manzil ma'lumotlari brauzeringizning localStorage xotirasida saqlanadi. Ular buyurtma yuborilganda buyurtma tarkibiga qo'shiladi.",
            "Sayt savat va profil holatini saqlash uchun cookie va localStorage'dan foydalanadi. Admin sessiyasi xavfsiz HttpOnly cookie orqali saqlanadi.",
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
            "Buyurtmalar admin panelida saqlanadi va ularga faqat vakolatli xodimlar kirisha oladi. Sayt ma'lumotlarni uzatishda HTTPS'dan foydalanadi.",
            "Buyurtma ma'lumotlari buyurtma tarixi va buxgalteriya talablariga muvofiq saqlanadi. Profil ma'lumotlari siz ularni o'chirmaguningizcha brauzeringizda qoladi.",
            "Qurilmangiz va brauzeringiz xavfsizligi uchun mas'uliyat sizning zimmangizda. Umumiy foydalaniladigan qurilmada profil ma'lumotlarini saqlamaslikni tavsiya qilamiz.",
          ],
        },
        {
          title: "Uchinchi shaxslarga berish",
          paragraphs: [
            "Yetkazib berishni do'kon yoki u tanlagan yetkazib berish xizmati amalga oshiradi. Bu maqsadda faqat buyurtmani bajarish uchun zarur bo'lgan ism, telefon va manzil ma'lumotlaridan foydalaniladi.",
            "Ma'lumotlar qonuniy talab qilingan hollarda vakolatli organlarga taqdim etilishi mumkin. Biz sizning ma'lumotlaringizni uchinchi shaxslarga sotmaymiz.",
          ],
        },
        {
          title: "Sizning huquqlaringiz",
          paragraphs: [
            "Siz o'zingiz haqingizdagi ma'lumotlarni ko'rish, ularni tuzatish yoki o'chirishni so'rash huquqiga egasiz.",
            `Profil ma'lumotlarini o'zgartirish uchun profil sahifasidan foydalaning yoki brauzer ma'lumotlarini tozalang. Buyurtma ma'lumotlari bo'yicha murojaat uchun biz bilan bog'laning: ${contacts}.`,
          ],
        },
        {
          title: "Cookie va localStorage",
          paragraphs: [
            "Savat, profil va admin sessiyasi kabi funksiyalar cookie va localStorage yordamida ishlaydi. Bu ma'lumotlar saytning ishlashi uchun zarur.",
            "Sayt reklama kuzatuvchilaridan foydalanmaydi. Brauzer sozlamalarida cookie va localStorage'ni tozalashingiz mumkin, ammo bunda savat yoki profil ma'lumotlari yo'qoladi.",
          ],
        },
        {
          title: "O'zgarishlar",
          paragraphs: [
            "Ushbu siyosat vaqti-vaqti bilan yangilanishi mumkin. Yangi tahrir va uning sanasi shu sahifada e'lon qilinadi.",
            "Muhim o'zgarishlar haqida saytda qo'shimcha xabar berilishi mumkin. Yangilangan siyosat e'lon qilinganidan keyin saytdan foydalanish uni qabul qilish hisoblanadi.",
          ],
        },
      ],
    },
    offer: {
      slug: "oferta",
      label: "Ommaviy oferta",
      title: "Ommaviy oferta",
      intro: `Ushbu hujjat ${shop} tomonidan sayt orqali taqdim etiladigan atir mahsulotlarini sotib olish bo'yicha ommaviy oferta hisoblanadi. Buyurtma berish orqali siz quyidagi shartlarga rozilik bildirasiz.`,
      updated: LEGAL_UPDATED,
      sections: [
        {
          title: "Umumiy qoidalar",
          paragraphs: [
            `Sotuvchi — ${shop}. Buyurtma sayt, telefon (${settings.phone}) yoki Telegram orqali qabul qilinadi.`,
            "Buyurtma operator tomonidan tasdiqlangach kuchga kiradi. Operator mahsulot mavjudligi, narxi va yetkazib berish shartlarini aniqlashtiradi.",
            "Buyurtmada ko'rsatilgan ma'lumotlarning to'g'riligi uchun xaridor javobgar. Noto'g'ri telefon yoki manzil buyurtmaning kechikishiga olib kelishi mumkin.",
          ],
        },
        {
          title: "Tovar va narx",
          paragraphs: [
            "Katalogdagi narxlar O'zbekiston so'mida ko'rsatiladi. Amaldagi narx buyurtma tasdiqlanganda operator tomonidan qayd etiladi.",
            "Aksiya va chegirmalar vaqtinchalik bo'lishi mumkin. Mahsulot mavjudligi katalogdagi qoldiq bilan cheklangan.",
            "Mahsulot rasmlari va qadoqlari bezak maqsadida taqdim etiladi; ayrim detallarda kichik farq bo'lishi mumkin.",
          ],
        },
        {
          title: "To'lov",
          paragraphs: [
            "To'lov naqd pul orqali yetkazib berish paytida yoki alohida kelishilgan usulda amalga oshiriladi.",
            "Sayt bank karta ma'lumotlarini qabul qilmaydi va saqlamaydi. Onlayn to'lov bo'yicha shartlar alohida kelishiladi.",
          ],
        },
        {
          title: "Yetkazib berish",
          paragraphs: [
            "Yetkazib berish saytda ko'rsatilgan viloyat, shahar va tumanlar bo'ylab amalga oshiriladi. Odatda buyurtma 24 soat ichida, ayrim hollarda 1-3 ish kuni ichida yetkaziladi.",
            "Yetkazib berish usuli, muddatlari va narxi buyurtma tasdiqlanganda operator tomonidan aniqlashtiriladi.",
            "Yetkazib berish shartlari va narxi buyurtma tasdiqlanganda operator tomonidan aytiladi. Saytda bepul yetkazib berish aksiyasi ko'rsatilgan bo'lsa, u aksiya shartlariga muvofiq amal qiladi.",
            "Xaridor buyurtmani qabul qilishda mahsulot va uning qadoqini tekshirish huquqiga ega.",
          ],
        },
        {
          title: "Qaytarish va almashtirish",
          paragraphs: [
            "Nuqsonli mahsulot almashtiriladi yoki uning qiymati qaytariladi. Buning uchun buyurtma kodi va mahsulot qadoqini saqlang.",
            "Qaytarish O'zbekiston Respublikasi iste'molchilar huquqlarini himoya qilish qonunchiligiga muvofiq amalga oshiriladi. Ochilgan atir mahsulotlari gigiyena sabablariga ko'ra qaytarilmasligi mumkin; qonunda nazarda tutilgan huquqlar saqlanadi.",
          ],
        },
        {
          title: "Javobgarlik va nizolar",
          paragraphs: [
            "Tomonlar o'z majburiyatlarini O'zbekiston Respublikasi qonunchiligiga muvofiq bajaradilar. Nizo avval muzokara yo'li bilan hal qilinishiga harakat qilinadi.",
            "Kelishuvga erishilmasa, nizo qonunda belgilangan tartibda ko'rib chiqiladi. Fors-major holatlari uchun tomonlar qonunda nazarda tutilgan tartibda javob beradi.",
          ],
        },
        {
          title: "Ofertaning amal qilishi",
          paragraphs: [
            "Oferta katalogda mavjud mahsulotlar tugagunga qadar amal qiladi. Sotuvchi narxlar, aksiyalar va shartlarni oldindan xabar bergan holda o'zgartirish huquqini saqlaydi.",
            "Buyurtma tasdiqlanganidan keyin uning shartlari o'zgartirilmaydi, bundan xaridorning roziligi bilan qilingan o'zgarishlar mustasno.",
          ],
        },
      ],
    },
    terms: {
      slug: "shartlar",
      label: "Xizmat ko'rsatish shartlari",
      title: "Xizmat ko'rsatish shartlari",
      intro: `Ushbu shartlar ${shop} saytidan foydalanish qoidalarini belgilaydi. Saytdan foydalanishni boshlash orqali siz ushbu shartlarga rozilik bildirasiz.`,
      updated: LEGAL_UPDATED,
      sections: [
        {
          title: "Shartlarni qabul qilish",
          paragraphs: [
            "Saytga kirish va undan foydalanish ushbu shartlarga rozilik bildirish hisoblanadi. Agar shartlarga rozimassiz, saytdan foydalanmasligingizni so'raymiz.",
            "Sayt 18 yoshga to'lgan foydalanuvchilar uchun mo'ljallangan. Buyurtma berishda siz yosh chekloviga rioya qilasiz.",
          ],
        },
        {
          title: "Saytdan foydalanish",
          paragraphs: [
            "Saytdan faqat qonuniy maqsadlarda foydalanish mumkin. Sayt ishiga xalal berish, avtomatlashtirilgan ortiqcha yuklama yuborish yoki boshqa foydalanuvchilarning ma'lumotlarini o'zlashtirish taqiqlanadi.",
            "Saytdagi ma'lumotlar va mahsulot tavsiflari vaqti-vaqti bilan yangilanadi. Texnik xatolik aniqlansa, buyurtma bo'yicha operator bilan bog'lanishingiz mumkin.",
          ],
        },
        {
          title: "Buyurtma va to'lov",
          paragraphs: [
            "Buyurtmalar Ommaviy oferta shartlariga muvofiq qabul qilinadi va bajariladi. Buyurtma operator tomonidan tasdiqlangach kuchga kiradi.",
            "To'lov yetkazib berish paytida naqd pul orqali yoki alohida kelishilgan usulda amalga oshiriladi.",
          ],
        },
        {
          title: "Profil va maxfiylik",
          paragraphs: [
            "Profil bo'limidagi telefon va manzil ma'lumotlari brauzeringizda saqlanadi. Ularning to'g'riligi va qurilmangiz xavfsizligi uchun siz javobgarsiz.",
            "Shaxsiy ma'lumotlarni qayta ishlash Maxfiylik siyosatida tavsiflangan. Saytdan foydalanish orqali siz ushbu siyosat bilan tanishgan hisoblanasiz.",
          ],
        },
        {
          title: "Intellektual mulk",
          paragraphs: [
            `Saytdagi logotip, rasmlar, matnlar va dizayn ${shop}ga tegishli. Ularni yozma ruxsatsiz ko'chirish, tarqatish yoki tijoriy maqsadda ishlatish taqiqlanadi.`,
            "Mahsulot nomlari va brend belgilari o'z egalarining mulki hisoblanadi.",
          ],
        },
        {
          title: "Javobgarlik",
          paragraphs: [
            "Sayt uzluksiz va xatosiz ishlashiga kafolat berilmaydi. Texnik nosozliklar, aloqa uzilishi yoki sayt vaqtincha ishlamasligi uchun javobgarlik qonunda nazarda tutilgan doirada cheklanadi.",
            "Ushbu shartlar iste'molchining qonun bilan himoyalangan huquqlarini cheklamaydi.",
          ],
        },
        {
          title: "O'zgarishlar va aloqa",
          paragraphs: [
            "Shartlar vaqti-vaqti bilan yangilanishi mumkin. Yangi tahrir shu sahifada e'lon qilinadi.",
            `Savollar bo'yicha biz bilan bog'laning: ${settings.phone}, ${settings.email}, ${settings.address}. Ish vaqti: ${settings.hours || "kelishilgan vaqtda"}.`,
          ],
        },
      ],
    },
  } satisfies Record<"privacy" | "offer" | "terms", LegalDocument>;
}

export type LegalDocuments = ReturnType<typeof legalDocuments>;
