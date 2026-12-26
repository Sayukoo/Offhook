# Offhook — teksty i pliki do sklepu

Wszystko poniżej jest gotowe do wklejenia w Chrome Web Store Developer Dashboard.
Nazwa i krótki opis biorą się z paczki (`public/_locales`), więc w panelu
wypełniasz tylko długi opis, grafiki i formularz prywatności.

## Zanim wgrasz

1. **Nowa pozycja, nie aktualizacja starej.** Google napisał, że przywrócenie
   jest możliwe tylko przez nową, nienaruszającą wersję pod nową nazwą paczki.
   W panelu: „New item” i wgranie `offhook-2.0.0-chrome.zip`. Nowa pozycja
   dostanie nowe ID, więc ustawienia użytkowników ze starej się nie przeniosą.
2. **Znak w nazwie i krótkim opisie jest raz, po własnej marce.** Paczka ma
   już `Offhook for TikTok` / `Offhook dla TikTok`. Nie dopisuj starej nazwy
   produktu i nie zaczynaj żadnego pola od cudzego znaku. Grafiki i film go
   nie zawierają — zostaw je tak. Słowo na obrazku nic nie daje wyszukiwarce,
   a skarga łatwo się o nie zaczepia.
3. **Stara pozycja.** Google nie pozwala trzymać dwóch wtyczek, które robią to
   samo. Gdy Offhook przejdzie review: w starej pozycji dopisz na górze opisu
   link do nowej, opublikuj tę zmianę, a potem starą wycofaj.
4. **Adres repozytorium:** `https://github.com/Sayukoo/Offhook` jako strona
   domowa, `https://github.com/Sayukoo/Offhook/blob/main/PRIVACY_POLICY.md`
   jako polityka prywatności.

## Pliki

| Pole w panelu | Plik (EN) | Plik (PL) |
| --- | --- | --- |
| Paczka | `.output/offhook-2.0.0-chrome.zip` | ta sama |
| Ikona sklepu 128x128 | `public/icon-128.png` | ta sama |
| Zrzuty ekranu 1280x800 (w tej kolejności) | `promo/en/screenshot-1-hero-1280x800.png` … `screenshot-5-clean-1280x800.png` | `promo/pl/…` |
| Mały kafelek 440x280 | `promo/en/promo-small-440x280.png` | `promo/pl/promo-small-440x280.png` |
| Duży kafelek 1400x560 | `promo/en/promo-marquee-1400x560.png` | `promo/pl/promo-marquee-1400x560.png` |
| Film (link do YouTube) | `promo/en/offhook-promo-1920x1080.mp4` | `promo/pl/offhook-promo-1920x1080.mp4` |
| Miniatura filmu na YouTube | `promo/en/video-thumbnail-1280x720.png` | `promo/pl/video-thumbnail-1280x720.png` |

Film nie ma dźwięku i na klatkach nie ma cudzej nazwy. Proponowany tytuł na YouTube:
`Offhook for TikTok: focus mode` (PL: `Offhook dla TikTok: tryb skupienia`).

Polską wersję opisu i grafik dodasz w panelu po wybraniu języka „Polish”
(jest dostępny, bo paczka ma `_locales/pl`).

## Angielski (domyślny)

**Name** (z paczki)

```
Offhook for TikTok: Focus Mode
```

**Summary** (z paczki)

```
Distraction-free mode for TikTok. Hides the For You feed, comments and counters. Daily limit, quiet hours, hard-to-disable lock.
```

**Category:** Productivity → Tools (alternatywnie Lifestyle → Well-being)

**Description**

```
Offhook hides the For You feed on TikTok in your desktop browser. It also hides comments and like counters, sets a daily time limit, and blocks the site during quiet hours. Free, open source, no account.

The feed is built to hook you. Offhook is how you unhook: it strips out the parts of the site designed to keep you scrolling, and adds limits that are deliberately hard to talk your way out of.

USE IT TO
• Turn off the For You page on a computer: the home page opens your own profile instead
• Hide comments, like counts, LIVE, Explore, Friends, shop and sponsored blocks
• Set a daily time limit that you cannot switch off on impulse
• Close the site at night or during study and work hours
• Stop doomscrolling without deleting your account

A LOCK THAT FIGHTS BACK
Most blockers are one click away from being off. Offhook is not.
• To turn it off, or to loosen any limit, you type three sentences by hand. One letter unlocks per second, a typo rewinds eight letters, and pasting does not work.
• That only files a request. The lock opens 24 hours later (you can set 1 hour to 7 days), and only after one more sentence. Miss the one-hour slot and you start over.
• Each request on the same day adds another sentence.
• Turned everything off? Protection comes back by itself after 30 minutes.
• Want no way out? Close the settings for 1 to 90 days. Until then there is nothing to type.
The urge passes long before the lock opens.

THREE WAYS TO CLOSE THE DOOR
• Pause before entering: a short countdown before the site opens, once per tab.
• Daily limit: when your minutes are used up, the site is covered until midnight. Time is counted across all tabs.
• Quiet hours: the site is closed between the hours you choose, every day.

FIVE MORE MINUTES? EARN THEM
Need to get in anyway? Type a random code for a 5-minute pass. The first code has 30 characters. Every pass you take that day makes the next one longer, up to 90.

SAME SITE, LESS BAIT
Switch off what pulls you in, one toggle at a time:
• the home feed button, Explore, Friends and LIVE
• comments, like and share counters, or the action buttons altogether
• suggested accounts and follower counts
• shop, sponsored blocks, coin and "get the app" prompts
• red notification dots and the sidebar footer
• search, behind a 30-character code
• grayscale mode, so the whole site pulls less
• videos below your own like and comment thresholds, skipped automatically

PRIVATE BY DESIGN
• No account, no analytics, no ads, no server.
• Settings and your daily minutes are kept in your browser's own storage. Nothing is sent to the developer.
• Open source.

GOOD TO KNOW
• Works only on tiktok.com, on a computer. It does not change the phone app and does nothing on other sites.
• Like any extension, it can still be removed from the browser's extensions page. Offhook makes switching off slow and deliberate; it is not parental control.
• English and Polish.

Offhook is an independent project. It is not affiliated with, endorsed by, or sponsored by TikTok, a trademark of its owner.
```

## Polski

**Nazwa** (z paczki)

```
Offhook dla TikTok: tryb skupienia
```

**Krótki opis** (z paczki)

```
Tryb skupienia na TikToku. Ukrywa feed Dla Ciebie, komentarze i liczniki. Limit dzienny, ciche godziny i zamek trudny do wyłączenia.
```

**Opis**

```
Offhook ukrywa feed Dla Ciebie na TikToku w przeglądarce na komputerze. Chowa też komentarze i liczniki polubień, ustawia dzienny limit czasu i zamyka stronę w cichych godzinach. Za darmo, z otwartym kodem, bez konta.

Feed ma cię złapać na haczyk. Offhook pomaga się z niego zerwać: zdejmuje ze strony to, co ma cię trzymać przy przewijaniu, i dodaje limity, z których celowo trudno się wykręcić.

UŻYJ GO, ŻEBY
• Wyłączyć stronę Dla Ciebie na komputerze: strona główna otwiera wtedy twój profil
• Ukryć komentarze, liczniki polubień, LIVE, Odkrywaj, Znajomych, sklep i bloki sponsorowane
• Ustawić dzienny limit czasu, którego nie wyłączysz pod wpływem impulsu
• Zamknąć stronę na noc albo na czas nauki i pracy
• Skończyć z bezmyślnym przewijaniem bez usuwania konta

ZAMEK, KTÓRY STAWIA OPÓR
Większość blokad wyłącza się jednym kliknięciem. Offhooka nie.
• Żeby go wyłączyć albo poluzować limit, przepisujesz ręcznie trzy zdania. Co sekundę odblokowuje się jedna litera, literówka cofa o osiem liter, a wklejanie nie działa.
• To dopiero prośba. Zamek otwiera się po 24 godzinach (możesz ustawić od godziny do 7 dni) i to po przepisaniu jeszcze jednego zdania. Masz na to godzinę, potem zaczynasz od nowa.
• Każda kolejna prośba tego samego dnia to dodatkowe zdanie.
• Wszystko wyłączone? Ochrona wraca sama po 30 minutach.
• Nie chcesz mieć wyjścia? Zamknij ustawienia na 1 do 90 dni. Do tego czasu nie ma czego przepisywać.
Chęć mija dużo wcześniej, niż otwiera się zamek.

TRZY SPOSOBY, ŻEBY ZAMKNĄĆ DRZWI
• Pauza na wejściu: krótkie odliczanie, zanim strona się otworzy, raz na kartę.
• Limit dzienny: gdy minuty się skończą, strona jest zasłonięta do północy. Czas liczy się łącznie ze wszystkich kart.
• Ciche godziny: strona jest zamknięta w wybranych godzinach, codziennie.

JESZCZE PIĘĆ MINUT? ZAPRACUJ NA NIE
Musisz wejść mimo wszystko? Przepisz losowy kod i dostajesz przepustkę na 5 minut. Pierwszy kod ma 30 znaków. Każda przepustka tego dnia wydłuża następny, aż do 90.

TA SAMA STRONA, MNIEJ PRZYNĘTY
Wyłączasz to, co cię wciąga, przełącznik po przełączniku:
• przycisk głównego feedu, Odkrywaj, Znajomi i LIVE
• komentarze, liczniki polubień i udostępnień albo całe przyciski akcji
• sugerowane konta i liczbę obserwujących
• sklep, bloki sponsorowane, zachęty do kupna monet i pobrania aplikacji
• czerwone kropki powiadomień i stopkę w panelu bocznym
• wyszukiwarkę, za kodem z 30 znaków
• skalę szarości, żeby cała strona mniej ciągnęła
• filmy poniżej ustawionych progów polubień i komentarzy, pomijane automatycznie

PRYWATNOŚĆ
• Bez konta, bez analityki, bez reklam, bez serwera.
• Ustawienia i dzienne minuty są trzymane w pamięci twojej przeglądarki. Nic nie trafia do autora.
• Otwarty kod.

WARTO WIEDZIEĆ
• Działa tylko na tiktok.com, na komputerze. Nie zmienia aplikacji w telefonie i nic nie robi na innych stronach.
• Jak każde rozszerzenie, da się go usunąć ze strony rozszerzeń przeglądarki. Offhook sprawia, że wyłączenie jest powolne i świadome; to nie jest kontrola rodzicielska.
• Po polsku i po angielsku.

Offhook to niezależny projekt, niepowiązany z właścicielem znaku TikTok, ani przez niego wspierany czy sponsorowany.
```

## Co tu jest świadomie, a czego nie ma

Skarga dotyczyła tego, że produkt nazywał się cudzą marką (`TikTok Unhook`)
w tytule, podtytule, opisie i treści. Wyszukiwarka sklepu, Google i czaty
czytają głównie tytuł i krótki opis, więc znak jest tam z powrotem, ale:

* własna nazwa jest pierwsza (`Offhook for TikTok`, nie `TikTok …`),
* nazwa, krótki i długi opis mają razem najwyżej 5 wystąpień znaku, bo powyżej
  tego progu Google zapowiada dokładniejszą kontrolę (keyword spam),
* interfejs, ikona, zrzuty i film go nie pokazują.

To nie usuwa ryzyka kolejnej skargi i nie jest poradą prawną. Pełnomocnik
może zgłosić samo „for TikTok” w tytule. Zostawione jest to, bez czego
wtyczki nie da się znaleźć, i zdjęte jest to, co wyglądało jak cudza marka.

## Zakładka „Privacy practices”

**Single purpose**

```
Offhook has one purpose: helping the user limit distraction on TikTok (tiktok.com, desktop). It hides interface elements the user chooses (the For You feed, comments, counters, promotions) and enforces limits the user sets (daily time limit, quiet hours, entry pause), protected by a typing challenge and a waiting period so they are not switched off on impulse. Offhook is not affiliated with TikTok.
```

**Justification: storage**

```
Stores the user's settings, today's usage counter for the daily limit, the lock state (until when settings may be edited, when a request to open them becomes ready, when protection comes back, until when a 5-minute pass is valid), and a copy of the settings from before the lock was opened, so that changing the computer clock does not bypass it. Nothing is sent to the developer.
```

**Justification: host permission**

```
The content scripts run only on tiktok.com. They hide the page elements the user selected, cover the page when a user-set limit applies, and count the time the site is open in a visible tab so the daily limit can be enforced. No page content is stored or transmitted.
```

**Remote code:** No, I am not using remote code. (Cały kod jest w paczce.)

**Data usage:** nie zaznaczaj żadnej kategorii danych; zaznacz wszystkie trzy
oświadczenia (brak sprzedaży danych, brak użycia poza głównym celem, brak
oceny zdolności kredytowej).

**Privacy policy URL:** `https://github.com/Sayukoo/Offhook/blob/main/PRIVACY_POLICY.md`

## Firefox (AMO)

Paczka: `.output/offhook-2.0.0-firefox.zip` oraz źródła `.output/offhook-2.0.0-sources.zip`.
Tu możesz zaktualizować istniejący dodatek (identyfikator w paczce został
ten sam, więc użytkownicy dostaną aktualizację). W panelu AMO wklej nową
nazwę i opis z tej strony. Adres (slug) dodatku zostaw stary: właśnie po nim
dalej znajduje go wyszukiwarka i stare linki. Grafik nie wymieniaj na takie,
które zawierają cudzą nazwę.
