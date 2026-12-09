/* Sense-appens service worker (web/PWA). Genereres af scripts/pwa-postexport.mjs — ret her, ikke i dist/sw.js.
 *
 * - Hashede statiske filer (_expo/static, assets/): precache ved install (JS, CSS, fonte, ikoner) og cache-first.
 * - HTML/navigation: network-first; cachen bruges kun, når nettet svigter (offline). En ny deploy slår derfor
 *   altid igennem ved næste åbning.
 * - API (/wp-json/…): ALDRIG cachet. Requesten passerer urørt (ingen respondWith). Det gælder også katalogdata:
 *   priser og lager må ikke vises forældede i en shop.
 * - Ikke-GET passerer altid urørt.
 * - Øvrige billeder (produkter, nyheder, forhandlere; i demoen fra samme vært): stale-while-revalidate, højst IMG_MAX poster (ældste ryger først).
 *   Kun svar, der kan læses (samme vært eller CORS); opaque svar fra en anden vært gemmes ikke (G-02).
 * - Caches er versionsnavngivne; activate sletter alle andre end de aktuelle. skipWaiting + clients.claim:
 *   den nye version tager over med det samme, uden at alle faner skal lukkes.
 */
const BASE = "/sense-app-demo"; // '' eller fx '/sense-app-demo'
const VERSION = "6a482960b3b6";
const PRECACHE = ["/sense-app-demo/_expo/static/js/web/+not-found-38955b6952b4f59a3ef60b93ff859de4.js","/sense-app-demo/_expo/static/js/web/[doc]-4a3c7349d59f1cab768a74b023af4c18.js","/sense-app-demo/_expo/static/js/web/[id]-16bc7ff85b97686d69442a116890b144.js","/sense-app-demo/_expo/static/js/web/[id]-51a4b09e23fd2c4b6bef262dd2e376a7.js","/sense-app-demo/_expo/static/js/web/[id]-85652cb424fdaeeabca56f6a93bb22fc.js","/sense-app-demo/_expo/static/js/web/[id]-c022fc3465e54ff406d397b8e43ef1f2.js","/sense-app-demo/_expo/static/js/web/[id]-ea71e9219d73aa42af15a607fd57f0e0.js","/sense-app-demo/_expo/static/js/web/__common-988b91b45d5fdb0a59fd993356d2ce5a.js","/sense-app-demo/_expo/static/js/web/__expo-metro-runtime-8c088df87a31e4e6accd81c554ec290d.js","/sense-app-demo/_expo/static/js/web/_layout-356f1855654283487c87ec069e44d663.js","/sense-app-demo/_expo/static/js/web/_layout-5361339fbc1174ca160791cdfbd72679.js","/sense-app-demo/_expo/static/js/web/_layout-85e851e312b050be970b2474cdfb503e.js","/sense-app-demo/_expo/static/js/web/_layout-cca0a17e825d86300fd0617ea58ed1fa.js","/sense-app-demo/_expo/static/js/web/_layout-d4f14e9aa009e6f2be922bed3fec5eeb.js","/sense-app-demo/_expo/static/js/web/_layout-eda6ecddfac3d4d99df7f95d7c9d2f2f.js","/sense-app-demo/_expo/static/js/web/_layout-feaf57a8395efcac3415e0908b3e2f93.js","/sense-app-demo/_expo/static/js/web/age-gate-09a8b78ab3f5d1c2d9df3d4384068ac4.js","/sense-app-demo/_expo/static/js/web/butikker-338af76051138c771bfb8cdd683962cb.js","/sense-app-demo/_expo/static/js/web/cart-b4a8733f45cc4d8ab63263890e1cff70.js","/sense-app-demo/_expo/static/js/web/checkin-82940d0a39717b69fc26f2948836c380.js","/sense-app-demo/_expo/static/js/web/collection-8147395796c2046501f57af07104bc89.js","/sense-app-demo/_expo/static/js/web/coupons-6f52342e05a7e54d5074a8f622242748.js","/sense-app-demo/_expo/static/js/web/daily-eb2c9beb37f581d565e1c942a2a5b36c.js","/sense-app-demo/_expo/static/js/web/deals-4c03ce245cc262571df9134384cc999a.js","/sense-app-demo/_expo/static/js/web/delete-account-58d8392253891a470569517973db1f52.js","/sense-app-demo/_expo/static/js/web/demo-68f501d13d3579e18927e83f3efe63c1.js","/sense-app-demo/_expo/static/js/web/entry-cacb24eb79577b5b427f7a00a988f6d3.js","/sense-app-demo/_expo/static/js/web/favorites-5da27d5e68c3096e09c16f8204e07db3.js","/sense-app-demo/_expo/static/js/web/forgot-3cf61b0df85b498608ecf81668fdba75.js","/sense-app-demo/_expo/static/js/web/help-adaebe1792e26094277aceeff66fb401.js","/sense-app-demo/_expo/static/js/web/history-212c5477fb77e20825a95d81c26af5aa.js","/sense-app-demo/_expo/static/js/web/index-4f5d8300a5859403a35e81ea5705a9d2.js","/sense-app-demo/_expo/static/js/web/index-943d0c08a40801480adb1e5f2eb452cb.js","/sense-app-demo/_expo/static/js/web/index-a527ef883f5e6b0c8a370e2fa2fb9a54.js","/sense-app-demo/_expo/static/js/web/index-b273b6f9e5b4a5425e36b69b3e22d5a3.js","/sense-app-demo/_expo/static/js/web/index-ce13fa2feb989717279946d1b5ffe714.js","/sense-app-demo/_expo/static/js/web/index-d18c611f50ac3fb4f257e8ed76f74617.js","/sense-app-demo/_expo/static/js/web/install-e789ce78d6705171064b2a3dc8695338.js","/sense-app-demo/_expo/static/js/web/login-a72c4a718450529dd4d34769bded8ab8.js","/sense-app-demo/_expo/static/js/web/orders-41dfaa633040c4882cd3be25c52aadc6.js","/sense-app-demo/_expo/static/js/web/quiz-012c9085e7262328d395481e8083da20.js","/sense-app-demo/_expo/static/js/web/register-73218732a3a67124747c918f14818db7.js","/sense-app-demo/_expo/static/js/web/return-9a190ea1c2edce5bbf4c48297fd32de1.js","/sense-app-demo/_expo/static/js/web/rings-e693ca73d0549c836fec9394be3611b5.js","/sense-app-demo/_expo/static/js/web/scratch-472f0790928ad6bbd3473cdcd9ba0da3.js","/sense-app-demo/_expo/static/js/web/settings-7e811c257f554654ae89e623ee9c8c70.js","/sense-app-demo/_expo/static/js/web/terms-3cd36cfc668e0514597f8ad8f55aac6d.js","/sense-app-demo/_expo/static/css/maplibre-gl-251fdbfda84eb147f0a36795135ef43b.css","/sense-app-demo/assets/assets/fonts/Ionicons-sense.33f3638378a0024e7406230392aea2b8.woff2","/sense-app-demo/assets/assets/fonts/Manrope_200ExtraLight.9c2d9cdda30048a29c705729a3caac8b.woff2","/sense-app-demo/assets/assets/fonts/Manrope_300Light.d6c2f465e6e5fdc6e79466e290285da1.woff2","/sense-app-demo/assets/assets/fonts/Manrope_400Regular.68cece1777ddfa1e687547f1d426cb08.woff2","/sense-app-demo/assets/assets/fonts/Montserrat_700Bold.3d6e561e4b84212ab8488b1947307c74.woff2","/sense-app-demo/assets/assets/fonts/Poppins_600SemiBold.73ab67c348fbe8000b0d6df65ec660f4.woff2","/sense-app-demo/assets/assets/fonts/Poppins_800ExtraBold.000a3fca4f9d2290c1f35b8bf52412f3.woff2","/sense-app-demo/assets/assets/ikoner/butik.1d6ac5aeb86f8a6f81db6eeceb2fddf1.png","/sense-app-demo/assets/assets/ikoner/deals_emblem.89611f1796fd771da777de80bf8c0abc.png","/sense-app-demo/assets/assets/ikoner/kat_alle.2fafc122a1126bfeb9f815867965d73d.png","/sense-app-demo/assets/assets/ikoner/kat_bestsellers.c97047ff7912c9227cb2fac7658f03c0.png","/sense-app-demo/assets/assets/ikoner/kat_ekstrakter.e965e21098d71ea4edfa0d2fdf75d200.png","/sense-app-demo/assets/assets/ikoner/kat_grinders.d8e5150f6b8258b52f319e699ef048ce.png","/sense-app-demo/assets/assets/ikoner/kat_gummies.d73dbbb91e3fd65d062e5e096f7a7c4e.png","/sense-app-demo/assets/assets/ikoner/kat_hash.7d9ddac6072c5b914a9a003a686612d0.png","/sense-app-demo/assets/assets/ikoner/kat_isolat.0f1018829c9c05e51ccc6d75e59e7a3c.png","/sense-app-demo/assets/assets/ikoner/kat_kampagner.791b524831ec190cb55102f99befb58a.png","/sense-app-demo/assets/assets/ikoner/kat_olier.b9b704633c142da58b3b48256d5eab51.png","/sense-app-demo/assets/assets/ikoner/kat_papir_filter.70c14b6b17df5010c00e88f6db2a1e01.png","/sense-app-demo/assets/assets/ikoner/kat_popcorn.39aeddbc54ccf335c7d52c4f41cc0bcb.png","/sense-app-demo/assets/assets/ikoner/kat_pre_rolls.414d60050dba3878a4824d4abb753a11.png","/sense-app-demo/assets/assets/ikoner/kat_rocks.18cc312c27b767498d4668fd264bc019.png","/sense-app-demo/assets/assets/ikoner/kat_stof.6b6154e6808ca7838ca60b21dffcf314.png","/sense-app-demo/assets/assets/ikoner/kat_tilbehoer.8b6b7d5d6cfccde726536abcb1a149cd.png","/sense-app-demo/assets/assets/ikoner/kat_topskud.a3aebf5124051a98dd0969149f9cc803.png","/sense-app-demo/assets/assets/ikoner/kat_trim.ab65ef0265b666e9ece62c8ff93ab987.png","/sense-app-demo/assets/assets/ikoner/kat_vaegte.476ae15a5267975601513443719be6bf.png","/sense-app-demo/assets/assets/ikoner/klokke.e68aa38996111511189dd7e54c3cda56.png","/sense-app-demo/assets/assets/ikoner/laast.f5d637740156a9110e15f10067bd56a1.png","/sense-app-demo/assets/assets/ikoner/menu_dokument.31a42f67a0b4153bbf89d1ece8678f88.png","/sense-app-demo/assets/assets/ikoner/menu_favoritter.19fb8e201f2341c94d0ff3a52e582b24.png","/sense-app-demo/assets/assets/ikoner/menu_historik.be2bd506848ec0608ed5e088e18d0887.png","/sense-app-demo/assets/assets/ikoner/menu_hjaelp.e72cac56dcb08515abc8b0ec8f12d15b.png","/sense-app-demo/assets/assets/ikoner/menu_indstillinger.3d17e761c66242d75c67c657cf86bce4.png","/sense-app-demo/assets/assets/ikoner/menu_ordrer.69f5770e5a01c1dab053d8b807d25574.png","/sense-app-demo/assets/assets/ikoner/menu_privatliv.48a306934fdc10271c812dd23e7fc2c9.png","/sense-app-demo/assets/assets/ikoner/point_moent.9761367789e0560a5730705e227c3a90.png","/sense-app-demo/assets/assets/ikoner/rabat_maerke.ba504244dde669115d9273b681906e93.png","/sense-app-demo/assets/assets/ikoner/stempel.3dc35dfbf2bb21bc276a9ce83c71de10.png","/sense-app-demo/assets/assets/ikoner/tab_beloenninger.cc89eeefa60f722b33be505ce67b0c2d.png","/sense-app-demo/assets/assets/ikoner/tab_hjem.4e9aeba6ffbd463296268bc83a017e76.png","/sense-app-demo/assets/assets/ikoner/tab_profil.91f1b298ead80881dd50ee32b90a6256.png","/sense-app-demo/assets/assets/ikoner/tab_shop.f502e7170a4eb2244d2330e5968e8da0.png","/sense-app-demo/assets/assets/ikoner/tab_spil.c756466054e335264d020397480f3752.png","/sense-app-demo/assets/assets/ikoner/type_fast_rabat.43202e0090fe858c5b154506ab888d25.png","/sense-app-demo/assets/assets/ikoner/type_gratis_fragt.6213127533a3ed9a81b55f3e88396a4f.png","/sense-app-demo/assets/assets/ikoner/type_gratis_produkt.6625e23efffd6717b7fb8e43aaa1319d.png","/sense-app-demo/assets/assets/ikoner/type_procent.f220c9ee441f7e528c074a542fe2e1b7.png","/sense-app-demo/assets/assets/ikoner/vt_ekstrakt.9b771405152b471302e7a807b112c6af.png","/sense-app-demo/assets/assets/ikoner/vt_gummies.37d919f91faeaecbe132495a008e8b6f.png","/sense-app-demo/assets/assets/ikoner/vt_olie.cf27d7a14a159cba0f23ce4661039c71.png","/sense-app-demo/assets/assets/ikoner/vt_pind.b0edd59665192d1b1afebdf27109da8a.png","/sense-app-demo/assets/assets/ikoner/vt_popcorn.1bd55c08973a5db48cc2377df48909ea.png","/sense-app-demo/assets/assets/ikoner/vt_trim.670f874c070954c6426075c1965964cb.png","/sense-app-demo/demo/backend.js"];
const STATIC = `sense-static-${VERSION}`;
const PAGES = `sense-pages-${VERSION}`;
// Rettelse 05-12 G-02: v2, så activate sletter den gamle billedcache med opaque svar (op til ~1 GB i kvoten).
const IMG = 'sense-img-v2';
const IMG_MAX = 150;
const KEEP = [STATIC, PAGES, IMG];
const INDEX = `${BASE}/`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const s = await caches.open(STATIC);
      // Enkeltvis, så én fejlende fil ikke vælter hele installationen.
      await Promise.all(PRECACHE.map((u) => s.add(u).catch(() => {})));
      const p = await caches.open(PAGES);
      await p.add(new Request(INDEX, { cache: 'reload' })).catch(() => {});
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith('sense-') && !KEEP.includes(n)).map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

const isHashedStatic = (url) => url.origin === self.location.origin && (url.pathname.startsWith(`${BASE}/_expo/static/`) || url.pathname.startsWith(`${BASE}/assets/`));

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (url.pathname.includes('/wp-json/')) return; // API: aldrig cache

  if (req.mode === 'navigate') {
    if (url.origin !== self.location.origin) return;
    // Filer med endelse (manifest, billeder …) åbnet direkte: almindelig hentning.
    if (/\.[a-z0-9]+$/i.test(url.pathname) && !url.pathname.endsWith('.html')) return;
    event.respondWith(networkFirstPage(event));
    return;
  }
  if (isHashedStatic(url)) {
    event.respondWith(cacheFirst(req));
    return;
  }
  if (req.destination === 'image') {
    event.respondWith(staleWhileRevalidateImage(event));
    return;
  }
  if (url.origin === self.location.origin) {
    // Uhashede egne filer (manifest, ikoner, demo-backend): nettet først, cachen kun offline.
    event.respondWith(networkFirst(req, PAGES));
  }
});

async function networkFirstPage(event) {
  try {
    // cache: 'no-cache' = revalidér altid hos serveren (304 er billigt), så HTTP-cachens max-age aldrig holder en
    // gammel index.html fast efter en deploy.
    // Live-QC K1: appen er en SPA (alle ruter har samme HTML). Hent altid app-skallen (INDEX = 200) i stedet for den
    // dybe URL, som statisk hosting (GitHub Pages) besvarer med 404.html og status 404 → console-fejl ved hver
    // reload/dybt link. Adressen i browseren er stadig den dybe URL, så routeren viser den rigtige skærm.
    const res = await fetch(INDEX, { cache: 'no-cache', credentials: 'same-origin' });
    if (res.ok) {
      const copy = res.clone();
      event.waitUntil(caches.open(PAGES).then((c) => c.put(INDEX, copy)).catch(() => {}));
    }
    return res;
  } catch (err) {
    const hit = (await caches.match(INDEX, { cacheName: PAGES })) || (await caches.match(INDEX));
    if (hit) return hit;
    throw err;
  }
}

async function cacheFirst(req) {
  const hit = await caches.match(req, { cacheName: STATIC });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) {
    const copy = res.clone();
    caches.open(STATIC).then((c) => c.put(req, copy)).catch(() => {});
  }
  return res;
}

async function networkFirst(req, cacheName) {
  try {
    const res = await fetch(req);
    if (res.ok) {
      const copy = res.clone();
      caches.open(cacheName).then((c) => c.put(req, copy)).catch(() => {});
    }
    return res;
  } catch (err) {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    throw err;
  }
}

async function staleWhileRevalidateImage(event) {
  const req = event.request;
  const cache = await caches.open(IMG);
  const hit = await cache.match(req);
  const update = fetch(req)
    .then(async (res) => {
      // Rettelse 05-12 G-02: kun rigtige svar (samme vært eller CORS). Et opaque svar fra en anden vært tæller ca. 7 MB
      // i lagerkvoten (Chrome polstrer det), så 150 billeder kunne fylde ~1 GB. Dem klarer browserens HTTP-cache.
      if (res.ok && res.type !== 'opaque') {
        await cache.delete(req); // genindsæt bagerst = senest brugt
        await cache.put(req, res.clone());
        await trim(cache);
      }
      return res;
    })
    .catch(() => undefined);
  if (hit) {
    event.waitUntil(update);
    return hit;
  }
  const res = await update;
  return res || Response.error();
}

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - IMG_MAX; i++) await cache.delete(keys[i]);
}

/* ---------------- Web Push (plan v2 §9.13) ----------------
 * Serveren sender endnu intet (afsenderen er udskudt); lytterne er klar, så intet skal ændres i SW'en senere.
 * Payload: { title, body, url } (url relativ til appen). Ingen ændring af cache-reglerne ovenfor. */
self.addEventListener('push', (event) => {
  let d = {};
  try {
    d = event.data ? event.data.json() : {};
  } catch {
    d = { body: event.data ? event.data.text() : '' };
  }
  const title = d.title || 'Sense';
  event.waitUntil(
    self.registration.showNotification(title, {
      body: d.body || '',
      icon: `${BASE}/icons/pwa-192.png`,
      badge: `${BASE}/icons/badge-96.png`,
      lang: 'da',
      data: { url: d.url || '/' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rel = String((event.notification.data && event.notification.data.url) || '/');
  // Kun stier i appen (ingen fremmede domæner).
  const path = rel.startsWith('/') && !rel.startsWith('//') ? rel : '/';
  // D26-E-001: URL-parseren gør "/\evil" og "/<tab>/evil" til en fremmed vært; kontrollér resultatet, ikke teksten.
  const parsed = new URL(`${BASE}${path}`, self.location.origin);
  const own = parsed.origin === self.location.origin && parsed.pathname.startsWith(`${BASE}/`);
  const target = own ? parsed.href : new URL(`${BASE}/`, self.location.origin).href;
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const w of wins) {
        if (w.url.startsWith(self.location.origin + BASE) && 'focus' in w) {
          await w.focus();
          if ('navigate' in w) await w.navigate(target).catch(() => {});
          return;
        }
      }
      await self.clients.openWindow(target);
    })(),
  );
});
