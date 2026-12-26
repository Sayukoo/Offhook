// Jedno miejsce na nazwę i kolory. Manifest, popup, nakładki na stronie
// i generator grafik sklepowych czytają stąd, więc zmiana nazwy to edycja
// tego pliku i ponowne `npm run build` / `npm run promo`.
// Wyjątek: nazwa i krótki opis w sklepie leżą też w public/_locales/*/messages.json
// (wymóg przeglądarki); `npm test` sprawdza, że angielska wersja zgadza się z tym plikiem.
//
// Ani interfejs, ani nazwa i krótki opis w sklepie nie zawierają cudzego znaku.
// Skarga z listopada 2026 dotyczyła właśnie tytułu i podtytułu. Dla jakiej strony
// jest wtyczka, mówi rzeczowo tylko długi opis (promo/STORE_LISTING.md).
export const BRAND = {
  name: 'Offhook',
  storeName: 'Offhook: Focus Mode for Short Videos',
  storeSummary:
    'Hides the For You feed, comments and counters on desktop. Daily limit, quiet hours and a lock that is hard to turn off.',
  logPrefix: '[Offhook]',
  colors: {
    ink: '#0E0F13',
    surface: '#1A1C22',
    volt: '#D4FF3A',
    voltDeep: '#4D7C0F',
    ember: '#FF5A36',
  },
} as const;
