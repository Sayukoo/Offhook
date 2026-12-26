// Testy zachowania na ZBUDOWANYM rozszerzeniu: npm run build && npm run e2e
// Popup i content script działają w przeglądarce, na lokalnej makiecie strony,
// z atrapą chrome.storage (patrz scripts/lib/harness.js).
import { createHarness, todayKey } from './lib/harness.js';

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: Boolean(ok) });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok || !detail ? '' : `  -> ${detail}`}`);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Czeka, aż warunek w stronie będzie prawdziwy; zwraca false po czasie. */
async function until(page, fn, arg, timeout = 4000) {
  try {
    await page.waitForFunction(fn, arg, { timeout });
    return true;
  } catch {
    return false;
  }
}

const shown = (page, selector) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    return !!el && getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0;
  }, selector);

const readCode = (page, id) =>
  page.evaluate((modalId) => Array.from(document.querySelectorAll(`#${modalId} span span`), (s) => s.textContent).join(''), id);

const text = (page, selector) => page.evaluate((sel) => document.querySelector(sel)?.textContent ?? null, selector);

const STRICT = {
  masterEnabled: true,
  strictLock: true,
  language: 'en',
  hideForYouFeed: true,
  hideExploreFeed: true,
  hideFriends: true,
  hideLiveSidebar: true,
  hideShop: true,
  hideComments: true,
  hideLikeCount: true,
  hideCommentCount: true,
  hideShareCount: true,
  hideAds: true,
  hideGetCoinsApp: true,
  hideHeaderPromos: true,
  hideSuggestedAccounts: true,
  hideFollowingSidebarList: true,
  hideSidebarFooter: true,
  searchUnlockChallenge: true,
  redirectToProfile: false,
  entryGateEnabled: false,
  dailyLimitEnabled: false,
  quietHoursEnabled: false,
  grayscale: false,
  keepPlayingInBackground: true,
};

async function testHiding(h) {
  console.log('\n# Ukrywanie elementów');
  await h.setSettings(STRICT);
  const page = await h.openSite('/following');
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await until(page, () => document.querySelector('[data-e2e="nav-foryou"]')?.closest('li')?.hasAttribute('data-unhook-hide'));

  check('przycisk "For You" ukryty', !(await shown(page, '[data-e2e="nav-foryou"]')));
  check('opakowanie pozycji menu zwinięte', await page.evaluate(() => document.querySelector('[data-e2e="nav-foryou"]').closest('li').getAttribute('data-unhook-hide') === '1'));
  check('"Explore", "LIVE", "Shop" ukryte', !(await shown(page, '[data-e2e="nav-explore"]')) && !(await shown(page, '[data-e2e="nav-live"]')) && !(await shown(page, '[data-e2e="nav-shop"]')));
  check('"Following" i "Profile" zostają', (await shown(page, '[data-e2e="nav-following"]')) && (await shown(page, '[data-e2e="nav-profile"]')));
  check('komentarze ukryte', !(await shown(page, '[data-e2e="comment-list"]')));
  check('liczniki ukryte', !(await shown(page, '[data-e2e="like-count"]')) && !(await shown(page, '[data-e2e="share-count"]')));
  check('sugerowane konta i stopka ukryte', !(await shown(page, '[data-e2e="suggest-accounts"]')) && !(await shown(page, '[data-e2e="footer-container"]')));
  check('"Get coins" ukryte', !(await shown(page, '[data-e2e="get-coins-button"]')));
  await until(page, () => document.querySelector('.promo-btn')?.hasAttribute('data-unhook-promo'));
  check('"Get app" rozpoznane po treści i ukryte', !(await shown(page, '.promo-btn')));
  check('lista obserwowanych zwinięta za przyciskiem', (await shown(page, '#unhook-following-toggle')) && !(await shown(page, '[data-e2e="following-user-button"]')));
  check('blok "Sponsored" rozpoznany po treści i ukryty', await until(page, () => getComputedStyle(document.querySelector('.ad')).display === 'none'));
  check('film zostaje widoczny', await shown(page, '[data-e2e="feed-video"]'));

  await h.setSettings({ grayscale: true });
  check('skala szarości włącza filtr na <html>', await until(page, () => getComputedStyle(document.documentElement).filter.includes('grayscale')));
  await h.setSettings({ grayscale: false, hideComments: false });
  check('wyłączenie opcji odsłania element bez przeładowania', await until(page, () => getComputedStyle(document.querySelector('[data-e2e="comment-list"]')).display !== 'none'));

  await h.setSettings({ masterEnabled: false });
  check('wyłączenie całości odsłania wszystko', await until(page, () => {
    const el = document.querySelector('[data-e2e="nav-foryou"]');
    return getComputedStyle(el).display !== 'none' && !el.closest('li').hasAttribute('data-unhook-hide');
  }));
  check('po wyłączeniu nie zostaje żaden nasz element', await page.evaluate(() => document.querySelectorAll('[data-unhook-ui]').length === 0));
  check('bez błędów JS na stronie', errors.length === 0, errors.join(' | '));
  await page.close();
}

async function testSearchLock(h) {
  console.log('\n# Blokada szukajki');
  await h.setSettings(STRICT);
  const page = await h.openSite('/following');
  const input = page.locator('input[data-e2e="search-user-input"]');
  check('pole szukania dostaje opis blokady', await until(page, () => document.querySelector('input[data-e2e="search-user-input"]').placeholder.startsWith('Locked')));

  await input.click();
  check('klik w pole otwiera okno z kodem', await until(page, () => !!document.getElementById('unhook-search-unlock-modal')));
  const code = await readCode(page, 'unhook-search-unlock-modal');
  check('kod ma 30 znaków', code.length === 30, code);

  const modalInput = page.locator('#unhook-search-unlock-modal input');
  const confirm = page.locator('#unhook-search-unlock-modal button', { hasText: 'Unlock search' });

  // Stary błąd: dowolne 30 znaków z co najmniej 4 różnymi otwierało blokadę.
  await modalInput.click();
  await page.keyboard.type('abcdabcdabcdabcdabcdabcdabcdab');
  check('dowolne 30 znaków NIE odblokowuje (przycisk nieaktywny)', await confirm.isDisabled());
  await page.keyboard.press('Enter');
  await sleep(200);
  check('Enter z błędnym kodem nic nie robi', (await page.evaluate(() => !!document.getElementById('unhook-search-unlock-modal'))) && !(await page.evaluate(() => sessionStorage.getItem('unhook_search_unlocked_until_v1'))));
  check('komunikat o niezgodności widoczny', (await page.locator('#unhook-search-unlock-modal').innerText()).includes('does not match'));

  const pasteBlocked = await page.evaluate(() => {
    const el = document.querySelector('#unhook-search-unlock-modal input');
    return !el.dispatchEvent(new ClipboardEvent('paste', { cancelable: true, bubbles: true }));
  });
  check('wklejanie zablokowane', pasteBlocked);

  await modalInput.fill('');
  await page.keyboard.type(code.slice(0, 29));
  check('niepełny kod nie odblokowuje', await confirm.isDisabled());
  await page.keyboard.type(code.slice(29));
  check('dokładnie przepisany kod aktywuje przycisk', await confirm.isEnabled());
  await page.keyboard.press('Enter');
  check('okno znika po poprawnym kodzie', await until(page, () => !document.getElementById('unhook-search-unlock-modal')));
  check('pigułka z odliczaniem widoczna', await until(page, () => /Search open · [45]:\d\d/.test(document.getElementById('unhook-search-pill')?.textContent || '')));
  check('pole szukania odzyskuje swój opis', await until(page, () => document.querySelector('input[data-e2e="search-user-input"]').placeholder === 'Search'));

  // Odliczanie na pigułce nie może budzić pełnego skanu strony.
  await sleep(1500);
  await page.evaluate(() => {
    const original = document.createTreeWalker.bind(document);
    window.__scans = 0;
    document.createTreeWalker = (...args) => {
      window.__scans += 1;
      return original(...args);
    };
  });
  await sleep(4200);
  const idleScans = await page.evaluate(() => window.__scans);
  check('odliczanie pigułki nie uruchamia skanów strony', idleScans === 0, `skany: ${idleScans}`);
  await page.evaluate(() => document.querySelector('.main').appendChild(document.createElement('div')));
  check('zmiana na stronie nadal uruchamia skan', await until(page, () => window.__scans > 0));

  await page.locator('#unhook-search-pill button').click();
  check('"Lock now" zdejmuje pigułkę i blokuje ponownie', await until(page, () => !document.getElementById('unhook-search-pill') && document.querySelector('input[data-e2e="search-user-input"]').placeholder.startsWith('Locked')));
  await page.close();

  const results = await h.openSite('/search?q=test');
  check('strona wyników zasłonięta', await until(results, () => (document.getElementById('unhook-search-lock-overlay')?.textContent || '').includes('Search is locked')));
  await results.locator('#unhook-search-lock-overlay button', { hasText: 'Unlock search' }).click();
  check('przycisk na zasłonie otwiera okno z kodem', await until(results, () => !!document.getElementById('unhook-search-unlock-modal')));
  await results.close();
}

async function testEntryGate(h) {
  console.log('\n# Pauza na wejściu');
  await h.setSettings({ ...STRICT, entryGateEnabled: true, entryGateSeconds: 5 });
  const page = await h.openSite('/following', { clock: new Date() });
  check('zasłona z odliczaniem', await until(page, () => (document.getElementById('unhook-guard-screen')?.textContent || '').includes('Hold on a moment')));
  const primary = page.locator('#unhook-guard-screen button').first();
  check('przycisk wejścia nieaktywny w trakcie odliczania', (await primary.isDisabled()) && /Opens in [45] s/.test(await primary.innerText()));
  await page.clock.runFor(2000);
  check('odliczanie biegnie', /Opens in [23] s/.test(await primary.innerText()), await primary.innerText());
  await page.clock.runFor(3500);
  check('po czasie przycisk "Go in" aktywny', (await primary.isEnabled()) && (await primary.innerText()) === 'Go in');
  await primary.click();
  check('wejście zdejmuje zasłonę', await until(page, () => !document.getElementById('unhook-guard-screen')));
  check('zapamiętany werdykt dla wczesnej zasłony', (await page.evaluate(() => localStorage.getItem('unhook_guard_cache_v1'))) === '{"gate":true,"block":false}');

  await page.reload();
  await sleep(800);
  check('ta sama karta po przeładowaniu: bez pauzy', !(await page.evaluate(() => !!document.getElementById('unhook-guard-screen'))));
  await page.close();

  const fresh = await h.context.newPage();
  // Odpowiedź storage wstrzymana: widać, czy strona jest zasłonięta, zanim przyjdą ustawienia.
  await fresh.addInitScript(() => {
    window.__veilAtStart = null;
    document.addEventListener('DOMContentLoaded', () => {
      window.__veilAtStart = !!document.getElementById('unhook-veil') || !!document.getElementById('unhook-guard-screen');
    });
  });
  await fresh.goto('https://shortvideo.test/following');
  check('nowa karta: strona zasłonięta od pierwszej chwili', await fresh.evaluate(() => window.__veilAtStart === true));
  check('nowa karta: pauza pokazuje się ponownie', await until(fresh, () => (document.getElementById('unhook-guard-screen')?.textContent || '').includes('Hold on a moment')));
  check('wczesna zasłona zdjęta po pojawieniu się właściwej', !(await fresh.evaluate(() => !!document.getElementById('unhook-veil'))));
  await fresh.locator('#unhook-guard-screen button', { hasText: 'Leave the site' }).click();
  check('"Leave the site" opuszcza stronę', await until(fresh, () => location.href === 'about:blank'));
  await fresh.close();
}

async function testDailyLimit(h) {
  console.log('\n# Limit dzienny i przepustka');
  await h.setSettings({ ...STRICT, dailyLimitEnabled: true, dailyLimitMinutes: 30 });
  await h.setGuard({ editUntil: 0, ritualCount: 0, passUntil: 0, passCount: 0 });
  await h.setStats(30 * 60 - 20);
  const page = await h.openSite('/following', { clock: new Date() });
  await sleep(500);
  check('poniżej limitu strona otwarta', !(await page.evaluate(() => !!document.getElementById('unhook-guard-screen'))));

  await page.clock.runFor(31000);
  check('przekroczenie limitu w trakcie oglądania zasłania stronę', await until(page, () => (document.getElementById('unhook-guard-screen')?.textContent || '').includes('That is it for today')));
  const atBlock = h.stats().seconds;
  check('czas doliczony do wspólnego licznika', atBlock >= 30 * 60 && atBlock <= 30 * 60 + 15, String(atBlock));

  await page.clock.runFor(45000);
  await sleep(300);
  check('czas pod zasłoną nie jest liczony', h.stats().seconds === atBlock, `${atBlock} -> ${h.stats().seconds}`);

  await page.locator('#unhook-guard-screen button', { hasText: 'I need 5 more minutes' }).click();
  check('przepustka otwiera okno z kodem', await until(page, () => !!document.getElementById('unhook-pass-modal')));
  let code = await readCode(page, 'unhook-pass-modal');
  check('pierwsza przepustka: kod 30 znaków', code.length === 30, String(code.length));
  await page.locator('#unhook-pass-modal input').click();
  await page.keyboard.type(code);
  await page.keyboard.press('Enter');
  check('poprawny kod zdejmuje zasłonę', await until(page, () => !document.getElementById('unhook-guard-screen')));
  check('pigułka przepustki z odliczaniem', await until(page, () => /Pass · [45]:\d\d/.test(document.getElementById('unhook-pass-pill')?.textContent || '')));
  check('stan przepustki zapisany', h.guard().passCount === 1 && h.guard().passUntil > Date.now());

  await page.locator('#unhook-pass-pill button').click();
  check('"End now" od razu zasłania stronę', await until(page, () => !!document.getElementById('unhook-guard-screen') && !document.getElementById('unhook-pass-pill')));

  await page.locator('#unhook-guard-screen button', { hasText: 'I need 5 more minutes' }).click();
  await until(page, () => !!document.getElementById('unhook-pass-modal'));
  code = await readCode(page, 'unhook-pass-modal');
  check('druga przepustka tego dnia: kod 45 znaków', code.length === 45, String(code.length));
  await page.locator('#unhook-pass-modal input').click();
  await page.keyboard.type(code);
  await page.keyboard.press('Enter');
  await until(page, () => !document.getElementById('unhook-guard-screen'));
  await page.clock.runFor(5 * 60 * 1000 + 2000);
  check('po 5 minutach przepustka wygasa i zasłona wraca', await until(page, () => !!document.getElementById('unhook-guard-screen')));

  await h.setSettings({ dailyLimitMinutes: 120 });
  check('podniesienie limitu odsłania stronę na żywo', await until(page, () => !document.getElementById('unhook-guard-screen')));
  await page.close();
}

async function testQuietHours(h) {
  console.log('\n# Ciche godziny');
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const wrap = (value) => ((value % 1440) + 1440) % 1440;
  const end = wrap(minutes + 90);
  await h.setStats(0);
  await h.setGuard({ passUntil: 0, passCount: 0 });
  await h.setSettings({ ...STRICT, quietHoursEnabled: true, quietStart: wrap(minutes - 60), quietEnd: end });
  const page = await h.openSite('/following');
  const clock = `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`;
  check('zasłona cichych godzin z godziną końca', await until(page, (c) => (document.getElementById('unhook-guard-screen')?.textContent || '').includes(`closed until ${c}`), clock));

  const scrolled = await page.evaluate(() => {
    let reached = false;
    document.body.addEventListener('keydown', () => { reached = true; });
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    return reached;
  });
  check('klawisze przewijania nie docierają do strony pod zasłoną', scrolled === false);

  await h.setSettings({ quietStart: wrap(minutes + 30), quietEnd: wrap(minutes + 90) });
  check('poza oknem strona się odsłania', await until(page, () => !document.getElementById('unhook-guard-screen')));
  await page.close();
}

async function testStatsAcrossTabs(h) {
  console.log('\n# Licznik czasu w kilku kartach');
  await h.setSettings(STRICT);
  await h.setStats(600, 3);
  // Playwright ma JEDEN zegar na wszystkie karty: przesunięcie go w pierwszej
  // przesuwa też drugą. Dlatego zegar stoi, druga karta startuje 5 s później,
  // a czas idzie krokami po 5 s: zapisy obu kart nigdy nie wypadają w tej samej
  // chwili, a wynik nie zależy od szybkości komputera.
  const advance = async (page, seconds) => {
    for (let done = 0; done < seconds; done += 5) {
      await page.clock.runFor(5000);
      await sleep(150);
    }
  };
  const counting = (page) => until(page, () => window.__intervals.includes(15000), undefined, 15000);
  await h.context.clock.install({ time: new Date() });
  await h.context.addInitScript(() => {
    const original = window.setInterval;
    window.__intervals = [];
    window.setInterval = (handler, delay, ...rest) => {
      window.__intervals.push(delay);
      return original(handler, delay, ...rest);
    };
  });
  const first = await h.openSite('/following');
  const firstReady = await counting(first);
  await h.context.clock.pauseAt(new Date(Date.now() + 1000));
  await advance(first, 5);
  const second = await h.openSite('/following');
  check('licznik ruszył w obu kartach', firstReady && (await counting(second)));
  await advance(first, 35);
  // Obie karty są widoczne i każda dolicza po 30 s. Stary kod trzymał w każdej
  // karcie własną kopię licznika i kończył na około 630.
  const both = h.stats().seconds;
  check('obie karty dopisują swój czas do wspólnego licznika', both >= 660 && both <= 662, String(both));
  check('liczba filmów zachowana', h.stats().videos >= 3, String(h.stats().videos));

  await second.close();
  await h.setStats(40, 0, '2000-01-01');
  await advance(first, 15);
  check('wpis z innego dnia jest zerowany, a nie doliczany', h.stats().date === todayKey() && h.stats().seconds <= 20, JSON.stringify(h.stats()));
  await first.close();
}

async function testRedirects(h) {
  console.log('\n# Strony LIVE i sklepu');
  await h.setSettings(STRICT);
  const go = async (pathname, expected = pathname) => {
    const page = await h.openSite(pathname);
    // Skok czekamy do skutku, a przy "zostaje" dajemy mu czas, żeby się wydarzył.
    if (expected !== pathname) await page.waitForURL(`**${expected}`, { timeout: 6000 }).catch(() => {});
    else await sleep(1500);
    const result = new URL(page.url()).pathname;
    await page.close();
    return result;
  };
  check('/live przenosi na /following', (await go('/live', '/following')) === '/following');
  check('/shop/deals przenosi na /following', (await go('/shop/deals', '/following')) === '/following');
  check('/explore przenosi na /following', (await go('/explore', '/following')) === '/following');
  check('/friends przenosi na /following', (await go('/friends', '/following')) === '/following');
  check('transmisja obserwowanej osoby (/@mira/live) zostaje', (await go('/@mira/live')) === '/@mira/live');
  await h.setSettings({ hideLiveSidebar: false, hideShop: false });
  check('przy wyłączonych opcjach /live i /shop zostają', (await go('/live')) === '/live' && (await go('/shop')) === '/shop');
}

async function testKeepPlaying(h) {
  console.log('\n# Granie w tle (skrypt w świecie strony)');
  await h.setSettings(STRICT);
  h.setKeepPlayingScript(true);
  const page = await h.openSite('/following');
  const probe = () =>
    page.evaluate(() => {
      const native = /\[native code\]/.test(String(Object.getOwnPropertyDescriptor(Document.prototype, 'hidden').get));
      let pageListener = false;
      let ownListener = false;
      const onDocument = () => { pageListener = true; };
      const onWindow = () => { ownListener = true; };
      document.addEventListener('visibilitychange', onDocument);
      window.addEventListener('visibilitychange', onWindow, true);
      document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
      document.removeEventListener('visibilitychange', onDocument);
      window.removeEventListener('visibilitychange', onWindow, true);

      let inputBlur = false;
      const field = document.querySelector('.promo-btn');
      field.addEventListener('blur', () => { inputBlur = true; }, { once: true });
      field.dispatchEvent(new FocusEvent('blur'));
      return { native, pageListener, ownListener, inputBlur, hidden: document.hidden, state: document.visibilityState };
    });

  const on = await probe();
  check('strona widzi kartę jako zawsze widoczną', on.native === false && on.hidden === false && on.state === 'visible');
  check('nasłuch strony na zmianę widoczności jest wyciszony', on.pageListener === false);
  check('licznik czasu rozszerzenia nadal dostaje zdarzenie', on.ownListener === true);
  check('zdarzenia blur pól formularzy docierają do strony', on.inputBlur === true);

  await h.setSettings({ keepPlayingInBackground: false });
  await until(page, () => localStorage.getItem('unhook_keep_playing_v1') === '0');
  await page.reload();
  const off = await probe();
  check('po wyłączeniu opcji API widoczności jest nietknięte', off.native === true && off.pageListener === true);
  h.setKeepPlayingScript(false);
  await page.close();
}

async function testCurrentLayout(h) {
  console.log('\n# Obecny układ strony (bez czytelnych klas)');
  h.setLayout('current');
  await h.setSettings({ ...STRICT, hideFollowers: true, hideActionButtons: true, hideDescriptions: true, viralFilterEnabled: false });
  const feed = await h.openSite('/following');
  const errors = [];
  feed.on('pageerror', (error) => errors.push(error.message));
  await until(feed, () => document.querySelector('[data-e2e="nav-foryou"]').closest('h2').hasAttribute('data-unhook-hide'));

  check('menu: For You, Explore i LIVE zwinięte razem z opakowaniem', !(await shown(feed, 'h2:has([data-e2e="nav-foryou"])')) && !(await shown(feed, 'h2:has([data-e2e="nav-live"])')) && (await shown(feed, '[data-e2e="nav-following"]')));
  check('czerwone kropki w menu ukryte', !(await shown(feed, '.TUXAlertBadgeDot--medium')));
  check('monety i aplikacja ukryte', !(await shown(feed, '[data-e2e="side-nav-utilities"]')));
  check('stopka ukryta', !(await shown(feed, '.css-foot')));
  check('panel komentarzy w feedzie ukryty w całości', !(await shown(feed, 'aside')));
  check('przyciski akcji i licznik ulubionych ukryte', !(await shown(feed, '[data-e2e="like-icon"]')) && !(await shown(feed, '[data-e2e="favorite-count"]')));
  check('lista obserwowanych zwinięta', (await until(feed, () => !!document.getElementById('unhook-following-toggle'))) && !(await shown(feed, '.css-acc')));
  await feed.locator('#unhook-following-toggle').click();
  check('"View all" rozwija listę', await shown(feed, '.css-acc'));

  const opacity = () => feed.evaluate(() => getComputedStyle(document.querySelector('[data-e2e="video-desc"]')).opacity);
  await feed.mouse.move(5, 5);
  await sleep(300);
  const hiddenDesc = await opacity();
  await feed.locator('[data-e2e="feed-video"]').first().hover();
  await sleep(300);
  check('opis ukryty, a po najechaniu na film widoczny', hiddenDesc === '0' && (await opacity()) === '0.85', `${hiddenDesc} -> ${await opacity()}`);
  await feed.close();

  await h.setSettings({ hideAds: false, viralFilterEnabled: true, viralMinLikes: 1000, viralMinComments: 20 });
  const viral = await h.openSite('/following');
  await viral.evaluate(() => window.__go(3));
  check('Tylko viral: dwa słabe filmy pominięte, zatrzymuje się na mocnym', await until(viral, () => window.__active === 5, null, 9000), String(await viral.evaluate(() => window.__history)));
  await sleep(1800);
  check('Tylko viral: mocny film zostaje', (await viral.evaluate(() => window.__active)) === 5);
  await viral.close();
  const strong = await h.openSite('/following');
  await sleep(3000);
  check('Tylko viral: pierwszy mocny film nie jest pomijany', (await strong.evaluate(() => window.__active)) === 0);
  await strong.close();

  await h.setSettings({ hideAds: true, viralFilterEnabled: false });
  const ads = await h.openSite('/following');
  await ads.evaluate(() => window.__go(2));
  check('film sponsorowany jest pomijany', await until(ads, () => window.__active === 3, null, 6000), String(await ads.evaluate(() => window.__history)));
  await sleep(1800);
  check('następny film zostaje, a jego opis nie znika', (await ads.evaluate(() => window.__active)) === 3 && (await ads.evaluate(() => getComputedStyle(document.querySelector('[data-e2e="anchoring-description-layer"]')).display)) !== 'none');
  await ads.close();

  const video = await h.openSite('/@ktos/video/1');
  check('strona filmu: kolumna z komentarzami i polecanymi ukryta', await until(video, () => getComputedStyle(document.querySelector('.css-col > div').parentElement).display === 'none'));
  check('strona filmu: film i menu zostają', (await shown(video, '[data-e2e="feed-video"]')) && (await shown(video, '[data-e2e="nav-following"]')));
  await h.setSettings({ hideComments: false });
  check('same polecane: zakładka znika, otwierają się komentarze', await until(video, () => {
    const visible = (sel) => { const el = document.querySelector(sel); return !!el && el.getClientRects().length > 0; };
    return visible('[data-e2e="comment-level-1"]') && !visible('#tab-related') && visible('#tab-comments');
  }));
  await h.setSettings({ hideComments: true, hideAds: false });
  check('same komentarze: lista znika, zakładki zostają', await until(video, () => {
    const visible = (sel) => { const el = document.querySelector(sel); return !!el && el.getClientRects().length > 0; };
    return !visible('#panel span') && visible('#tab-related');
  }));
  await video.close();

  await h.setSettings({ hideAds: true });
  const profile = await h.openSite('/@mira');
  check('profil: licznik i podpis obserwujących ukryte', !(await shown(profile, '#followers-box')) && (await shown(profile, '[data-e2e="following"]')));
  check('profil: proponowane konta ukryte', (await until(profile, () => document.querySelector('#suggested').getClientRects().length === 0)) && (await shown(profile, '[data-e2e="user-title"]')));
  await h.setSettings({ hideSuggestedAccounts: false });
  check('wyłączenie opcji odsłania proponowane konta', await until(profile, () => document.querySelector('#suggested').getClientRects().length > 0));
  await profile.close();

  // Pole szukania dodane po załadowaniu, bez czekania na skan strony.
  await h.setSettings(STRICT);
  const search = await h.openSite('/following');
  await until(search, () => document.querySelector('[data-e2e="search-user-input"]').placeholder.startsWith('Locked'));
  const leaked = await search.evaluate(() => {
    const late = document.createElement('input');
    late.type = 'search';
    document.body.append(late);
    late.focus();
    return document.activeElement === late;
  });
  check('świeżo dodane pole szukania jest zablokowane od razu', leaked === false && (await until(search, () => !!document.getElementById('unhook-search-unlock-modal'))));
  await search.close();

  await h.setSettings({ redirectToProfile: true });
  const home = await h.openSite('/');
  await home.waitForURL('**/@ja', { timeout: 6000 }).catch(() => {});
  check('strona główna przenosi na profil', new URL(home.url()).pathname === '/@ja');
  await home.close();
  check('bez błędów JS w nowym układzie', errors.length === 0, errors.join(' | '));
  h.setLayout('legacy');
}

const HOUR = 60 * 60 * 1000;
const ritualText = (popup) =>
  popup.evaluate(() => Array.from(document.querySelectorAll('p.whitespace-pre-wrap span'), (s) => s.textContent).join(''));

async function typeRitual(popup) {
  const phrase = await ritualText(popup);
  const input = popup.locator('input[type="text"]');
  await input.click();
  for (const char of phrase) {
    await popup.keyboard.type(char);
    await popup.clock.runFor(1000);
  }
  return { phrase, typed: await input.inputValue() };
}

async function holdConfirm(popup, ms) {
  const box = await popup.locator('button', { hasText: /Type the whole text|Hold for 3 seconds/ }).boundingBox();
  await popup.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await popup.mouse.down();
  await popup.clock.runFor(ms);
  await popup.mouse.up();
}

async function testPopupLock(h) {
  console.log('\n# Popup: zamek, prośba i czekanie');
  await h.setSettings({ ...STRICT, lockDelayHours: 24 });
  await h.setStats(17 * 60);
  await h.setGuard({ editUntil: Date.now() + 10 * 60 * 1000, ritualCount: 0, readyAt: 0, commitUntil: 0, resumeAt: 0 });
  const popup = await h.openPopup({ clock: new Date() });
  const errors = [];
  popup.on('pageerror', (error) => errors.push(error.message));
  const body = () => popup.locator('#root').innerText();
  const row = (name) => popup.getByRole('switch', { name, exact: true });
  const power = popup.locator('header button').last();
  const inRitual = async () => /Before you (loosen this|turn this off)/.test(await body());
  const isWaiting = async () => (await body()).includes('Your request is waiting');

  check('nazwa i wersja w popupie', (await body()).includes('Offhook') && (await body()).includes(`v${h.version}`));
  check('popup nie pokazuje cudzej nazwy', !/tik\s*tok/i.test(await popup.content()));
  check('dzisiejszy czas z licznika', (await body()).includes('Today 17 min'));
  check('świeża instalacja: okno ustawień otwarte', /Settings open · (9:5\d|10:00)/.test(await body()));

  await popup.getByText('Expand all').click();
  await row('Hide comments').click();
  check('w otwartym oknie przełącznik działa od razu', h.settings().hideComments === false && !(await inRitual()));
  await row('Hide comments').click();
  await popup.getByText('Lock now').click();
  check('"Lock now" zamyka okno ustawień', (await until(popup, () => !document.getElementById('root').innerText.includes('Settings open'))) && h.guard().editUntil === 0);

  await row('Grayscale').click();
  check('WZMOCNIENIE blokady nie wymaga rytuału', h.settings().grayscale === true && !(await inRitual()));
  await popup.locator('header button').nth(2).click();
  check('zmiana motywu nie wymaga rytuału', h.settings().theme === 'light' && !(await inRitual()));
  await popup.locator('header button').nth(2).click();

  await row('Hide comments').click();
  check('OSŁABIENIE blokady otwiera rytuał', (await inRitual()) && h.settings().hideComments === true);
  check('rytuał mówi, że to tylko prośba', (await body()).includes('only files a request') && (await body()).includes('24 h'));
  await popup.getByText('Keep it on').click();
  check('"Keep it on" wraca bez zmiany', h.settings().hideComments === true && !(await inRitual()));

  await row('Lock my settings').click();
  check('wyłączenie samego zamka też wymaga rytuału', (await inRitual()) && h.settings().strictLock === true);
  await popup.getByText('Keep it on').click();

  await popup.getByLabel('Wait before opening +').click();
  check('wydłużenie czekania od razu', h.settings().lockDelayHours === 48 && !(await inRitual()));
  await popup.getByLabel('Wait before opening -').click();
  check('skrócenie czekania wymaga rytuału', (await inRitual()) && h.settings().lockDelayHours === 48);
  await popup.getByText('Keep it on').click();
  await popup.getByLabel('Min. likes -').click();
  check('obniżenie progu viral wymaga rytuału', await inRitual());
  await popup.getByText('Keep it on').click();

  await row('Daily limit').click();
  const before = h.settings().dailyLimitMinutes;
  await popup.getByLabel('Minutes per day -').click();
  check('włączenie i zmniejszenie limitu od razu', h.settings().dailyLimitEnabled === true && h.settings().dailyLimitMinutes < before && !(await inRitual()));
  await popup.getByLabel('Minutes per day +').click();
  check('zwiększenie limitu wymaga rytuału', await inRitual());
  await popup.getByText('Keep it on').click();

  await power.click();
  check('wyłącznik główny otwiera rytuał', (await body()).includes('Before you turn this off') && h.settings().masterEnabled === true);
  const input = popup.locator('input[type="text"]');
  await input.click();
  await popup.keyboard.type('abcdefgh');
  check('pisanie szybciej niż litera na sekundę jest obcinane', (await input.inputValue()).length <= 1, await input.inputValue());
  await popup.getByText('Different text, from the start').click();

  const confirm = popup.locator('button', { hasText: /Type the whole text|Hold for 3 seconds/ });
  check('przycisk potwierdzenia nieaktywny przed przepisaniem', await confirm.isDisabled());
  const { phrase, typed } = await typeRitual(popup);
  check('pierwsza prośba dnia: trzy zdania', phrase.length > 150 && phrase.length < 200, String(phrase.length));
  check('tekst przepisany w całości', typed === phrase, `${typed.length}/${phrase.length}`);
  await holdConfirm(popup, 1500);
  check('zbyt krótkie przytrzymanie nie składa prośby', !h.guard().readyAt);
  await holdConfirm(popup, 3300);
  check('rytuał składa prośbę, a ochrona dalej działa', (await until(popup, () => document.getElementById('root').innerText.includes('Your request is waiting'))) && h.settings().masterEnabled === true && h.guard().editUntil === 0);
  const wait = h.guard().readyAt - (await popup.evaluate(() => Date.now()));
  check('czekanie trwa tyle, ile ustawiono (48 h)', wait > 47.9 * HOUR && wait <= 48 * HOUR, String(wait / HOUR));

  await popup.getByText('Back', { exact: true }).click();
  check('pasek stanu odlicza do otwarcia', /Opens in 4[78] h/.test(await body()));
  await row('Hide comments').click();
  check('w trakcie czekania kolejna próba nic nie daje', (await isWaiting()) && h.settings().hideComments === true);
  await popup.getByText('Back', { exact: true }).click();

  await popup.clock.fastForward(48 * HOUR + 1000);
  check('po odczekaniu prośba jest do odebrania', await until(popup, () => /Ready for/.test(document.getElementById('root').innerText)));
  check('dojrzała prośba sama niczego nie wyłącza', h.settings().masterEnabled === true && h.settings().hideComments === true);
  await row('Hide comments').click();
  const second = await typeRitual(popup);
  check('potwierdzenie to jeszcze jedno zdanie', second.phrase.length > 40 && second.phrase.length < 70, String(second.phrase.length));
  await holdConfirm(popup, 3300);
  check('dopiero potwierdzenie luzuje blokadę', (await until(popup, () => document.getElementById('root').innerText.includes('Settings open'))) && h.settings().hideComments === false);
  // Popup rysuje się od razu, a zapis do magazynu kończy się chwilę później.
  for (let i = 0; i < 20 && h.guard().readyAt !== 0; i++) await sleep(100);
  check('prośba zużyta, okno 3 minut otwarte', h.guard().readyAt === 0 && h.guard().editUntil > 0);

  await power.click();
  check('w otwartym oknie da się wyłączyć całość', h.settings().masterEnabled === false && /comes back by itself at \d\d:\d\d/.test(await body()));
  await popup.clock.fastForward(31 * 60 * 1000);
  check('po 30 minutach ochrona wraca sama', (await until(popup, () => document.getElementById('root').innerText.includes('Protection active'))) && h.settings().masterEnabled === true);
  await popup.close();

  // Popup działał z zegarem przesuniętym o dwie doby. Teraz zegar wraca do prawdziwego czasu.
  check('przed cofnięciem zegara blokada jest poluzowana', h.settings().hideComments === false);
  const honest = await h.openPopup({ clock: new Date() });
  check('cofnięcie zegara przywraca ochronę sprzed otwarcia', h.settings().hideComments === true && !(await honest.locator('#root').innerText()).includes('Settings open'));
  await honest.close();

  await h.setGuard({ readyAt: Date.now() - HOUR - 60000, editUntil: 0, ritualCount: 1 });
  const missed = await h.openPopup({ clock: new Date() });
  await missed.locator('header button').last().click();
  check('przegapiona godzina: prośba od nowa, o zdanie dłuższa', (await missed.locator('#root').innerText()).includes('Request 2 today') && (await ritualText(missed)).length > 205, String((await ritualText(missed)).length));
  await missed.close();

  await h.setGuard({ ritualCount: 5, readyAt: 0 }, '2000-01-01');
  const nextDay = await h.openPopup({ clock: new Date() });
  await nextDay.locator('header button').last().click();
  check('następnego dnia eskalacja zaczyna od nowa', (await ritualText(nextDay)).length < 200);
  await nextDay.close();

  await h.setSettings({ strictLock: false, grayscale: true });
  const loose = await h.openPopup({ clock: new Date() });
  const looseText = () => loose.locator('#root').innerText();
  await loose.getByRole('switch', { name: 'Grayscale', exact: true }).click();
  check('bez zamka pojedyncze przełączniki są swobodne', h.settings().grayscale === false && !/Before you/.test(await looseText()));
  await loose.getByLabel('Wait before opening -').click();
  check('bez zamka skrócenie czekania NADAL wymaga rytuału', /Before you/.test(await looseText()));
  await loose.getByText('Keep it on').click();
  await loose.locator('header button').last().click();
  check('bez zamka wyłącznik główny NADAL wymaga rytuału', (await looseText()).includes('Before you turn this off'));
  await loose.close();

  await h.setSettings({ ...STRICT });
  await h.setGuard({ editUntil: 0, readyAt: 0, ritualCount: 0 });
  const committed = await h.openPopup({ clock: new Date() });
  const committedText = () => committed.locator('#root').innerText();
  await committed.getByText('Lock with no way out: 7 days').click();
  check('zamek bez wyjścia pyta drugi raz', (await committedText()).includes('cannot be undone') && !h.guard().commitUntil);
  await committed.getByText('Sure? This cannot be undone').click();
  check('drugie kliknięcie zamyka na 7 dni', (await until(committed, () => document.getElementById('root').innerText.includes('No way out until'))) && Math.abs(h.guard().commitUntil - Date.now() - 7 * 24 * HOUR) < 120000);
  await committed.locator('header button').last().click();
  check('w tym czasie nie ma nawet rytuału', (await committedText()).includes('Locked, no way out') && !/Before you/.test(await committedText()) && h.settings().masterEnabled === true);
  await committed.getByText('Back', { exact: true }).click();
  await committed.getByRole('switch', { name: 'Grayscale', exact: true }).click();
  check('wzmocnienie dalej działa', h.settings().grayscale === true);
  await committed.close();
  check('bez błędów JS w popupie', errors.length === 0, errors.join(' | '));

  await h.setSettings({ ...STRICT, language: 'pl' });
  const polish = await h.openPopup();
  const plText = await polish.locator('#root').innerText();
  check('polski interfejs bez cudzej nazwy', plText.includes('Offhook') && plText.includes('Bez wyjścia do') && !/tik\s*tok/i.test(plText));
  await polish.close();
}

async function testAutoResume(h) {
  console.log('\n# Powrót ochrony na otwartej stronie');
  await h.setSettings({ ...STRICT, masterEnabled: false });
  await h.setGuard({ resumeAt: Date.now() + 5 * 60 * 1000, editUntil: 0, readyAt: 0, commitUntil: 0 });
  const page = await h.openSite('/following', { clock: new Date() });
  await sleep(500);
  check('w trakcie przerwy strona jest odsłonięta', await shown(page, '[data-e2e="nav-foryou"]'));
  await page.clock.fastForward(5 * 60 * 1000 + 1000);
  await page.clock.runFor(16000);
  check('po przerwie strona sama włącza ochronę', (await until(page, () => getComputedStyle(document.querySelector('[data-e2e="nav-foryou"]')).display === 'none')) && h.settings().masterEnabled === true);
  await page.close();
}

const only = process.argv[2];
const suites = {
  hiding: testHiding,
  search: testSearchLock,
  gate: testEntryGate,
  limit: testDailyLimit,
  quiet: testQuietHours,
  stats: testStatsAcrossTabs,
  redirects: testRedirects,
  keepPlaying: testKeepPlaying,
  current: testCurrentLayout,
  resume: testAutoResume,
  popup: testPopupLock,
};

// Każdy zestaw dostaje świeżą przeglądarkę: ustawienia, zegar i skrypty startowe
// z poprzedniego zmieniałyby wynik następnego.
for (const [name, suite] of Object.entries(suites)) {
  if (only && only !== name) continue;
  const harness = await createHarness();
  try {
    await suite(harness);
  } catch (error) {
    check(`${name}: test przerwany`, false, String(error?.message || error).split('\n').slice(0, 8).join(' / '));
  } finally {
    await harness.close();
  }
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} przeszło`);
if (failed.length > 0) {
  console.log('Nie przeszły:');
  for (const result of failed) console.log(`  - ${result.name}`);
  process.exitCode = 1;
}
