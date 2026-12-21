export type RegionGroup = {
  name: string;
  cities: string[];
};

/**
 * O'zbekistonning barcha viloyatlari va shahar/tumanlari.
 * Admin panel `settings.regions` orqali kerakli viloyatlarni yoqadi/o'chiradi.
 */
export const UZ_REGIONS: RegionGroup[] = [
  {
    name: "Andijon viloyati",
    cities: [
      "Andijon shahri",
      "Xonobod shahri",
      "Andijon tumani",
      "Asaka tumani",
      "Baliqchi tumani",
      "Bo'ston tumani",
      "Buloqboshi tumani",
      "Izboskan tumani",
      "Jalolquduq tumani",
      "Marhamat tumani",
      "Oltinko'l tumani",
      "Paxtaobod tumani",
      "Qo'rg'ontepa tumani",
      "Shahrixon tumani",
      "Ulug'nor tumani",
    ],
  },
  {
    name: "Buxoro viloyati",
    cities: [
      "Buxoro shahri",
      "Kogon shahri",
      "Buxoro tumani",
      "G'ijduvon tumani",
      "Jondor tumani",
      "Kogon tumani",
      "Qorako'l tumani",
      "Qorovulbozor tumani",
      "Peshku tumani",
      "Romitan tumani",
      "Shofirkon tumani",
      "Vobkent tumani",
    ],
  },
  {
    name: "Farg'ona viloyati",
    cities: [
      "Farg'ona shahri",
      "Marg'ilon shahri",
      "Qo'qon shahri",
      "Quvasoy shahri",
      "Bag'dod tumani",
      "Buvayda tumani",
      "Dang'ara tumani",
      "Farg'ona tumani",
      "Furqat tumani",
      "Oltiariq tumani",
      "O'zbekiston tumani",
      "Qo'shtepa tumani",
      "Quva tumani",
      "Rishton tumani",
      "So'x tumani",
      "Toshloq tumani",
      "Uchko'prik tumani",
      "Yozyovon tumani",
    ],
  },
  {
    name: "Jizzax viloyati",
    cities: [
      "Jizzax shahri",
      "Arnasoy tumani",
      "Baxmal tumani",
      "Do'stlik tumani",
      "Forish tumani",
      "G'allaorol tumani",
      "Mirzacho'l tumani",
      "Paxtakor tumani",
      "Yangiobod tumani",
      "Zafarobod tumani",
      "Zarbdor tumani",
      "Zomin tumani",
    ],
  },
  {
    name: "Xorazm viloyati",
    cities: [
      "Urganch shahri",
      "Xiva shahri",
      "Bog'ot tumani",
      "Gurlan tumani",
      "Xonqa tumani",
      "Hazorasp tumani",
      "Xiva tumani",
      "Qo'shko'pir tumani",
      "Shovot tumani",
      "Tuproqqal'a tumani",
      "Urganch tumani",
      "Yangiariq tumani",
      "Yangibozor tumani",
    ],
  },
  {
    name: "Namangan viloyati",
    cities: [
      "Namangan shahri",
      "Chust shahri",
      "Chortoq tumani",
      "Chust tumani",
      "Kosonsoy tumani",
      "Mingbuloq tumani",
      "Namangan tumani",
      "Norin tumani",
      "Pop tumani",
      "To'raqo'rg'on tumani",
      "Uchqo'rg'on tumani",
      "Uychi tumani",
      "Yangiqo'rg'on tumani",
    ],
  },
  {
    name: "Navoiy viloyati",
    cities: [
      "Navoiy shahri",
      "Zarafshon shahri",
      "Karmana tumani",
      "Konimex tumani",
      "Qiziltepa tumani",
      "Navbahor tumani",
      "Nurota tumani",
      "Tomdi tumani",
      "Uchquduq tumani",
      "Xatirchi tumani",
    ],
  },
  {
    name: "Qashqadaryo viloyati",
    cities: [
      "Qarshi shahri",
      "Shahrisabz shahri",
      "Chiroqchi tumani",
      "Dehqonobod tumani",
      "G'uzor tumani",
      "Kasbi tumani",
      "Kitob tumani",
      "Koson tumani",
      "Ko'kdala tumani",
      "Mirishkor tumani",
      "Muborak tumani",
      "Nishon tumani",
      "Qamashi tumani",
      "Qarshi tumani",
      "Shahrisabz tumani",
      "Yakkabog' tumani",
    ],
  },
  {
    name: "Qoraqalpog'iston Respublikasi",
    cities: [
      "Nukus shahri",
      "Amudaryo tumani",
      "Beruniy tumani",
      "Chimboy tumani",
      "Ellikqal'a tumani",
      "Kegeyli tumani",
      "Mo'ynoq tumani",
      "Qanliko'l tumani",
      "Qo'ng'irot tumani",
      "Qorao'zak tumani",
      "Shumanay tumani",
      "Taxtako'pir tumani",
      "To'rtko'l tumani",
      "Xo'jayli tumani",
    ],
  },
  {
    name: "Samarqand viloyati",
    cities: [
      "Samarqand shahri",
      "Kattaqo'rg'on shahri",
      "Bulung'ur tumani",
      "Ishtixon tumani",
      "Jomboy tumani",
      "Kattaqo'rg'on tumani",
      "Narpay tumani",
      "Nurobod tumani",
      "Oqdaryo tumani",
      "Paxtachi tumani",
      "Payariq tumani",
      "Pastdarg'om tumani",
      "Qo'shrabot tumani",
      "Samarqand tumani",
      "Tayloq tumani",
      "Urgut tumani",
    ],
  },
  {
    name: "Sirdaryo viloyati",
    cities: [
      "Guliston shahri",
      "Yangiyer shahri",
      "Shirin shahri",
      "Boyovut tumani",
      "Guliston tumani",
      "Mirzaobod tumani",
      "Oqoltin tumani",
      "Sardoba tumani",
      "Sayxunobod tumani",
      "Sirdaryo tumani",
      "Xovos tumani",
    ],
  },
  {
    name: "Surxondaryo viloyati",
    cities: [
      "Termiz shahri",
      "Angor tumani",
      "Bandixon tumani",
      "Boysun tumani",
      "Denov tumani",
      "Jarqo'rg'on tumani",
      "Muzrabot tumani",
      "Oltinsoy tumani",
      "Qiziriq tumani",
      "Qumqo'rg'on tumani",
      "Sariosiyo tumani",
      "Sherobod tumani",
      "Sho'rchi tumani",
      "Termiz tumani",
      "Uzun tumani",
    ],
  },
  {
    name: "Toshkent viloyati",
    cities: [
      "Nurafshon shahri",
      "Angren shahri",
      "Bekobod shahri",
      "Chirchiq shahri",
      "Ohangaron shahri",
      "Olmaliq shahri",
      "Bo'ka tumani",
      "Bo'stonliq tumani",
      "Chinoz tumani",
      "Oqqo'rg'on tumani",
      "Ohangaron tumani",
      "Parkent tumani",
      "Piskent tumani",
      "Qibray tumani",
      "Toshkent tumani",
      "Yangiyo'l tumani",
      "Zangiota tumani",
    ],
  },
  {
    name: "Toshkent shahri",
    cities: [
      "Bektemir tumani",
      "Chilonzor tumani",
      "Mirobod tumani",
      "Mirzo Ulug'bek tumani",
      "Olmazor tumani",
      "Sergeli tumani",
      "Shayxontohur tumani",
      "Uchtepa tumani",
      "Yakkasaroy tumani",
      "Yunusobod tumani",
      "Yangihayot tumani",
    ],
  },
];

export const ALL_REGION_NAMES = UZ_REGIONS.map((region) => region.name);

export const ALL_CITY_NAMES = UZ_REGIONS.flatMap((region) => region.cities);

export function isKnownRegion(value: unknown): value is string {
  return typeof value === "string" && ALL_REGION_NAMES.includes(value);
}

/** Admin panelda tanlangan viloyatlarni qaytaradi; bo'sh bo'lsa barchasi. */
export function regionGroups(enabled?: string[] | null): RegionGroup[] {
  const allowed = new Set((enabled ?? []).filter(isKnownRegion));
  if (allowed.size === 0) return UZ_REGIONS;
  return UZ_REGIONS.filter((region) => allowed.has(region.name));
}

export function citiesForRegion(regionName: string): string[] {
  return UZ_REGIONS.find((region) => region.name === regionName)?.cities ?? [];
}

export function defaultRegion(enabled?: string[] | null): string {
  return regionGroups(enabled)[0]?.name ?? UZ_REGIONS[0].name;
}

export function defaultCity(enabled?: string[] | null): string {
  const region = regionGroups(enabled)[0];
  return region?.cities[0] ?? UZ_REGIONS[0].cities[0];
}

/** Eski profillarda saqlangan tuman nomidan viloyatni topish uchun. */
export function regionOfCity(city: string): string | undefined {
  const needle = city.trim().toLowerCase();
  if (!needle) return undefined;
  return UZ_REGIONS.find((region) =>
    region.cities.some((entry) => entry.toLowerCase() === needle || entry.toLowerCase().startsWith(needle) || needle.startsWith(entry.toLowerCase())),
  )?.name;
}
