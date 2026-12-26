# Offhook

**Offhook is a free browser extension that hides the TikTok For You feed on desktop.** It also hides comments and like counters, sets a daily time limit, and blocks the site during quiet hours, behind a lock that takes 24 hours to open. Works in Chrome, Edge and Firefox, only on tiktok.com.

Offhook was previously called TikTok Unhook.

Free and open source. No account, no analytics, no server. English and Polish.

[Privacy policy](PRIVACY_POLICY.md)

![Offhook](promo/en/promo-marquee-1400x560.png)

## What it does

### Limits and lock

| Feature | What happens |
| --- | --- |
| **Lock my settings** | Switching a protection off, or loosening a limit, takes a request, a wait and a confirmation (see below). Making protection stronger never does. |
| **Turning Offhook off** | Always goes through the same lock, even when "Lock my settings" is off, and never lasts: protection comes back by itself after 30 minutes. |
| **No way out** | Closes the settings for 1 to 90 days. Until then you cannot even file a request, only make the lock longer. |
| **Pause before entering** | A countdown before the site opens, once per tab. |
| **Daily limit** | After the set number of minutes the site is covered until midnight. Time is counted across all tabs. |
| **Quiet hours** | The site is covered between two hours every day (the window may cross midnight). |
| **"5 more minutes" pass** | Lifts a limit or quiet hours for 5 minutes after typing a random code. The code grows with every pass that day: 30, 45, 60, 75, 90 characters. |
| **Search lock** | Search opens for 5 minutes after typing a 30-character code. |
| **Grayscale** | Shows the whole site in black and white. |

A fresh install leaves settings open for 10 minutes so you can set things up.

#### How the lock opens

1. **Request.** Type three sentences by hand: one letter per second, a typo rewinds eight letters, pasting does not work, then hold a button for three seconds. This only files a request. Every further request the same day is one sentence longer, up to six.
2. **Wait.** 24 hours by default, adjustable from 1 hour to 7 days. A longer wait applies at once; a shorter one has to go through the lock itself. Protection stays on and you can cancel the request.
3. **Confirm.** Once the wait is over you have one hour to come back, click the same switch and type one more sentence. Miss the hour and you start over.
4. **Three minutes.** Settings stay open for 3 minutes, then lock again.

Moving the computer clock forward to skip the wait does not pay off: when the clock goes back, Offhook restores the settings from before the lock was opened.

### Feed clean-up

* Hide the "For You" and "Explore" entries, the "Friends" feed, LIVE, the shop and sponsored blocks
* Open your profile instead of the home feed
* Hide comments, like/comment/share counters, or the action buttons altogether
* Hide suggested accounts, collapse the list of followed accounts, hide follower counts
* Hide coin and "get the app" prompts, the sidebar footer and red notification dots
* Hide descriptions until you hover over a video
* "Viral only": skip videos below your own like and comment thresholds
* Keep playing in background when you switch tabs
* Dark and light popup

### What it cannot do

Offhook is a browser extension, so the browser itself can still remove or disable it from the extensions page. The lock makes switching off slow and deliberate; it is not parental control.

### Hard lock (optional, Windows)

`TWARDA_BLOKADA.bat` (a menu in Polish around `scripts/hard-lock.ps1`) makes the extensions page harder to reach as well. It is separate from the extension, never runs by itself, and needs administrator rights because it writes browser policies to the registry.

| Browser | What it adds |
| --- | --- |
| Firefox | The installed add-on cannot be disabled or removed. No private windows, safe mode or `about:profiles`. |
| Chrome | `chrome://extensions` is blocked. No incognito, guest mode or new profiles. With `-ChromeStoreId` the store version is force-installed and cannot be switched off. |
| Edge | `edge://extensions` is blocked. No InPrivate, guest mode or new profiles. |

* Start with the preview (`-Action Preview`): it lists every entry and changes nothing.
* Policies that already exist are left alone. The script adds only what is missing, remembers what it added, and removes only that.
* Taking it off works like the lock: file a request, wait 24 hours, then remove it within the next 24.
* Load the newest build first. With the extensions page blocked you cannot reload Offhook or manage any other extension.

Its limits: an extension loaded from a folder in Chrome or Edge can still be removed from its toolbar menu; browser makers warn that blocking internal pages can be unreliable; an administrator can delete the registry entries by hand; and another browser is always another browser.

## Questions

### How do I hide or turn off the For You feed on TikTok on a computer?

Install Offhook and keep the default settings. "Open my profile" sends the home page and the For You page to your own profile, or to Following if you are logged out, and "Hide For You" removes the button from the sidebar. Following and your profile stay available; search opens after typing a short code, which you can turn off.

### Can I hide TikTok comments and like counts?

Yes. Comments are hidden by default. Like, comment and share counts each have their own switch. You can also hide the action buttons altogether.

### How do I set a daily TikTok time limit that I cannot just switch off?

Turn on "Daily limit" and "Lock my settings". Once your minutes run out, the site is covered until midnight. Raising the limit takes three hand-typed sentences, a 24-hour wait and one more sentence. A 5-minute pass is available after typing a code that gets longer each time.

### Can I block TikTok only at certain hours?

Yes. "Quiet hours" covers the site between two hours every day, including overnight.

### Does it work in the TikTok phone app?

No. Offhook works on tiktok.com in a desktop browser. It cannot change the phone app.

### Is it free, and does it collect data?

It is free and has no ads, account, analytics or server. Settings stay in your browser. See the [privacy policy](PRIVACY_POLICY.md).

### Jak wyłączyć stronę Dla Ciebie na TikToku na komputerze?

Zainstaluj Offhook. Na domyślnych ustawieniach strona główna i Dla Ciebie przenoszą na twój profil, a komentarze są ukryte. Możesz też ukryć liczniki oraz włączyć dzienny limit i ciche godziny. Ma polski interfejs i jest darmowa.

## Compatibility

Runs only on `tiktok.com` (desktop web). It does nothing on any other site.

TikTok is a trademark of its owner. Offhook is an independent project and is not affiliated with, endorsed by, or sponsored by TikTok.

## Install

* **Firefox:** [Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/tiktok-unhook-distraction-free/)
* **Chrome / Edge, from source:** `npm install`, `npm run build`, then load `.output/chrome-mv3` on `chrome://extensions` with Developer mode on.

## Development

Built with [WXT](https://wxt.dev), TypeScript and Tailwind CSS. Requires Node 22.18 or newer.

| Command | Purpose |
| --- | --- |
| `npm run dev` / `npm run dev:firefox` | Dev mode with hot reload |
| `npm run build` / `npm run build:firefox` | Unpacked build in `.output/` |
| `npm run zip` / `npm run zip:firefox` | Store-ready ZIP in `.output/` |
| `npm run compile` | Type check |
| `npm test` | Unit tests for the lock, limits and settings logic |
| `npm run e2e` | Runs the built bundles in headless Edge against a local mock site (run `npm run build` first) |
| `npm run icons` | Regenerates PNG icons from `public/icon.svg` |
| `npm run promo` | Regenerates store screenshots and tiles in `promo/en` and `promo/pl` |
| `npm run promo:video` | Regenerates the 1920x1080 promo video |

On Windows the `URUCHOM_*.bat` files wrap the dev and zip commands. `npm run e2e` takes an optional suite name, for example `node scripts/e2e.js popup`.

`npm run e2e`, `npm run promo` and `npm run promo:video` need Microsoft Edge installed. They load the content script and popup into a local mock page with a stubbed extension API, so they check Offhook's own behavior, not the live site.

The name, store texts and colors live in `utils/brand.ts`; the localized store name and summary are in `public/_locales`. Store listing texts are in [`promo/STORE_LISTING.md`](promo/STORE_LISTING.md).
