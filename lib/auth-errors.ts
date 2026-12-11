/** Google OAuth qaytaradigan `xato` kodlari uchun foydalanuvchiga ko'rinadigan matnlar. */
export const OAUTH_ERRORS: Record<string, string> = {
  google_sozlanmagan:
    "Google bilan kirish hali sozlanmagan. Administrator GOOGLE_CLIENT_ID va GOOGLE_CLIENT_SECRET kalitlarini qo'shishi kerak.",
  google_bekor: "Google orqali kirish bekor qilindi.",
  state_yaroqsiz: "Xavfsizlik tekshiruvi o'tmadi. Qaytadan urinib ko'ring.",
  kod_yoq: "Google javobi to'liq emas. Qaytadan urinib ko'ring.",
  google_token: "Google bilan aloqa amalga oshmadi. Keyinroq urinib ko'ring.",
  email_tasdiqlanmagan: "Google hisobingizdagi email tasdiqlanmagan.",
  token_yaroqsiz: "Google javobi xavfsizlik tekshiruvidan o'tmadi. Qaytadan urinib ko'ring.",
  issuer_yaroqsiz: "Google javobining manbasi tasdiqlanmadi. Qaytadan urinib ko'ring.",
  aud_yaroqsiz: "Google javobi bu sayt uchun berilmagan. Qaytadan urinib ko'ring.",
  at_hash_yaroqsiz: "Google javobi to'liq tasdiqlanmadi. Qaytadan urinib ko'ring.",
  token_muddati: "Google sessiyasi muddati tugagan. Qaytadan urinib ko'ring.",
  juda_kop: "Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring.",
  google_umumiy: "Google orqali kirishda xatolik yuz berdi. Qaytadan urinib ko'ring.",
};

export function oauthErrorMessage(code: string | null | undefined) {
  if (!code) return "";
  return OAUTH_ERRORS[code] ?? "Kirish amalga oshmadi. Qaytadan urinib ko'ring.";
}
