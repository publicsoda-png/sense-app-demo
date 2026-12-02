/* Sense-appens service worker (web/PWA). Genereres af scripts/pwa-postexport.mjs — ret her, ikke i dist/sw.js.
 *
 * - Hashede statiske filer (_expo/static, assets/): precache ved install (JS, CSS, fonte, ikoner) og cache-first.
 * - HTML/navigation: network-first; cachen bruges kun, når nettet svigter (offline). En ny deploy slår derfor
 *   altid igennem ved næste åbning.
 * - API (/wp-json/…): ALDRIG cachet. Requesten passerer urørt (ingen respondWith). Det gælder også katalogdata:
 *   priser og lager må ikke vises forældede i en shop.
 * - Ikke-GET passerer altid urørt.
 * - Øvrige billeder (produkter, nyheder, forhandlere; i demoen fra samme vært): stale-while-revalidate, højst IMG_MAX poster (ældste ryger først).
 * - Caches er versionsnavngivne; activate sletter alle andre end de aktuelle. skipWaiting + clients.claim:
 *   den nye version tager over med det samme, uden at alle faner skal lukkes.
 */
const BASE = "/sense-app-demo"; // '' eller fx '/sense-app-demo'
const VERSION = "a2a1152d80c5";
const PRECACHE = ["/sense-app-demo/_expo/static/js/web/+not-found-e1d5d5e39ca06d9b3d2d03c594367331.js","/sense-app-demo/_expo/static/js/web/[doc]-a05578b8e28f0c7684853438b2be1697.js","/sense-app-demo/_expo/static/js/web/[id]-4050bf8054cdd00a8ec9f6581d2f344e.js","/sense-app-demo/_expo/static/js/web/[id]-5a5f1426f4835debaa599356677b67be.js","/sense-app-demo/_expo/static/js/web/[id]-6a09988700ffbaa87e96316a15d8b067.js","/sense-app-demo/_expo/static/js/web/[id]-7489dc92e1aab1cad36950c2f114f0f2.js","/sense-app-demo/_expo/static/js/web/[id]-8259b25ab6368368d2c002c4051f5c70.js","/sense-app-demo/_expo/static/js/web/__common-9cb983b25a4dcbd7bffb778f87cdd92c.js","/sense-app-demo/_expo/static/js/web/__expo-metro-runtime-8c088df87a31e4e6accd81c554ec290d.js","/sense-app-demo/_expo/static/js/web/_layout-356f1855654283487c87ec069e44d663.js","/sense-app-demo/_expo/static/js/web/_layout-5361339fbc1174ca160791cdfbd72679.js","/sense-app-demo/_expo/static/js/web/_layout-6364471ee30cdcd3dc158cf7b9289438.js","/sense-app-demo/_expo/static/js/web/_layout-85e851e312b050be970b2474cdfb503e.js","/sense-app-demo/_expo/static/js/web/_layout-bd9e79cee816ff3c9e5754668173d560.js","/sense-app-demo/_expo/static/js/web/_layout-cca0a17e825d86300fd0617ea58ed1fa.js","/sense-app-demo/_expo/static/js/web/_layout-feaf57a8395efcac3415e0908b3e2f93.js","/sense-app-demo/_expo/static/js/web/age-gate-2cbd987a2b5c21a79d15982fd01f2844.js","/sense-app-demo/_expo/static/js/web/butikker-338af76051138c771bfb8cdd683962cb.js","/sense-app-demo/_expo/static/js/web/cart-cb9aa05848e515bebe4e5795ffbdab70.js","/sense-app-demo/_expo/static/js/web/checkin-6add405026ec507f393af5df28a33992.js","/sense-app-demo/_expo/static/js/web/collection-ad2a74c84c6fe2de1680b9caa4af9d10.js","/sense-app-demo/_expo/static/js/web/coupons-85f0a4478df9b75dbab75a2e6f2af3e5.js","/sense-app-demo/_expo/static/js/web/daily-69b4124932393dbd8b11d54512274d24.js","/sense-app-demo/_expo/static/js/web/deals-37376a9c3b4e4490039b3cfdd0144e21.js","/sense-app-demo/_expo/static/js/web/delete-account-09c06026030ee0e0c1a39002251c3f7a.js","/sense-app-demo/_expo/static/js/web/demo-8ca87cc15c3493f2fd6d788056d7cf4f.js","/sense-app-demo/_expo/static/js/web/entry-de7b00aa898758d208dec583383912cc.js","/sense-app-demo/_expo/static/js/web/favorites-48167f6a0c92269b753333fa0194cc5b.js","/sense-app-demo/_expo/static/js/web/forgot-8b7f18d0a94c2bcbc57fd5303662ae38.js","/sense-app-demo/_expo/static/js/web/help-01c1fe17b13786094a03208f772168d8.js","/sense-app-demo/_expo/static/js/web/history-4bd6127cbed94de285743cfa48dd71c0.js","/sense-app-demo/_expo/static/js/web/index-311511de70b476e60debd99bdc00132e.js","/sense-app-demo/_expo/static/js/web/index-571e4a6524d4d52106cf726ccb36308a.js","/sense-app-demo/_expo/static/js/web/index-5a43f403bfdb6da193a99c2b8516734f.js","/sense-app-demo/_expo/static/js/web/index-7fc4336005b967c4fe4250c09731f1f0.js","/sense-app-demo/_expo/static/js/web/index-89856e82bdba373e25fffa05da437982.js","/sense-app-demo/_expo/static/js/web/index-d18c611f50ac3fb4f257e8ed76f74617.js","/sense-app-demo/_expo/static/js/web/install-32f6eae10a72a3f9aa99ddcdfd0a0cbc.js","/sense-app-demo/_expo/static/js/web/login-d846fd522e016d64a271c3b5a2d1545a.js","/sense-app-demo/_expo/static/js/web/orders-a59255b4c3aa74e3c6f5d565323a56c9.js","/sense-app-demo/_expo/static/js/web/quiz-fe6f8fc1cbfc2e49ad2ea7b3d22f8cc7.js","/sense-app-demo/_expo/static/js/web/register-1a01ac7e098fea51b159f4645807058e.js","/sense-app-demo/_expo/static/js/web/return-bac59fc592f7c9bc9fa3d6695d109888.js","/sense-app-demo/_expo/static/js/web/rings-a5f2c0d683fafad36dfc5a4cd2370259.js","/sense-app-demo/_expo/static/js/web/scratch-5dc20ed8e4747861a3fa7d103163da17.js","/sense-app-demo/_expo/static/js/web/settings-f605e4d9835b3b307d7a39e8cd0d37be.js","/sense-app-demo/_expo/static/js/web/terms-060b08b11e599980bae817f4c700706d.js","/sense-app-demo/_expo/static/css/maplibre-gl-251fdbfda84eb147f0a36795135ef43b.css","/sense-app-demo/assets/assets/fonts/Ionicons-sense.33f3638378a0024e7406230392aea2b8.woff2","/sense-app-demo/assets/assets/fonts/Manrope_200ExtraLight.9c2d9cdda30048a29c705729a3caac8b.woff2","/sense-app-demo/assets/assets/fonts/Manrope_300Light.d6c2f465e6e5fdc6e79466e290285da1.woff2","/sense-app-demo/assets/assets/fonts/Manrope_400Regular.68cece1777ddfa1e687547f1d426cb08.woff2","/sense-app-demo/assets/assets/fonts/Montserrat_700Bold.3d6e561e4b84212ab8488b1947307c74.woff2","/sense-app-demo/assets/assets/fonts/Poppins_600SemiBold.73ab67c348fbe8000b0d6df65ec660f4.woff2","/sense-app-demo/assets/assets/fonts/Poppins_800ExtraBold.000a3fca4f9d2290c1f35b8bf52412f3.woff2","/sense-app-demo/assets/assets/ikoner/butik.1d6ac5aeb86f8a6f81db6eeceb2fddf1.png","/sense-app-demo/assets/assets/ikoner/deals_emblem.89611f1796fd771da777de80bf8c0abc.png","/sense-app-demo/assets/assets/ikoner/kat_alle.2fafc122a1126bfeb9f815867965d73d.png","/sense-app-demo/assets/assets/ikoner/kat_bestsellers.c97047ff7912c9227cb2fac7658f03c0.png","/sense-app-demo/assets/assets/ikoner/kat_ekstrakter.e965e21098d71ea4edfa0d2fdf75d200.png","/sense-app-demo/assets/assets/ikoner/kat_grinders.d8e5150f6b8258b52f319e699ef048ce.png","/sense-app-demo/assets/assets/ikoner/kat_gummies.d73dbbb91e3fd65d062e5e096f7a7c4e.png","/sense-app-demo/assets/assets/ikoner/kat_hash.7d9ddac6072c5b914a9a003a686612d0.png","/sense-app-demo/assets/assets/ikoner/kat_isolat.0f1018829c9c05e51ccc6d75e59e7a3c.png","/sense-app-demo/assets/assets/ikoner/kat_kampagner.791b524831ec190cb55102f99befb58a.png","/sense-app-demo/assets/assets/ikoner/kat_olier.b9b704633c142da58b3b48256d5eab51.png","/sense-app-demo/assets/assets/ikoner/kat_papir_filter.70c14b6b17df5010c00e88f6db2a1e01.png","/sense-app-demo/assets/assets/ikoner/kat_popcorn.39aeddbc54ccf335c7d52c4f41cc0bcb.png","/sense-app-demo/assets/assets/ikoner/kat_pre_rolls.414d60050dba3878a4824d4abb753a11.png","/sense-app-demo/assets/assets/ikoner/kat_rocks.18cc312c27b767498d4668fd264bc019.png","/sense-app-demo/assets/assets/ikoner/kat_stof.6b6154e6808ca7838ca60b21dffcf314.png","/sense-app-demo/assets/assets/ikoner/kat_tilbehoer.8b6b7d5d6cfccde726536abcb1a149cd.png","/sense-app-demo/assets/assets/ikoner/kat_topskud.a3aebf5124051a98dd0969149f9cc803.png","/sense-app-demo/assets/assets/ikoner/kat_trim.ab65ef0265b666e9ece62c8ff93ab987.png","/sense-app-demo/assets/assets/ikoner/kat_vaegte.476ae15a5267975601513443719be6bf.png","/sense-app-demo/assets/assets/ikoner/klokke.e68aa38996111511189dd7e54c3cda56.png","/sense-app-demo/assets/assets/ikoner/laast.f5d637740156a9110e15f10067bd56a1.png","/sense-app-demo/assets/assets/ikoner/menu_dokument.31a42f67a0b4153bbf89d1ece8678f88.png","/sense-app-demo/assets/assets/ikoner/menu_favoritter.19fb8e201f2341c94d0ff3a52e582b24.png","/sense-app-demo/assets/assets/ikoner/menu_historik.be2bd506848ec0608ed5e088e18d0887.png","/sense-app-demo/assets/assets/ikoner/menu_hjaelp.e72cac56dcb08515abc8b0ec8f12d15b.png","/sense-app-demo/assets/assets/ikoner/menu_indstillinger.3d17e761c66242d75c67c657cf86bce4.png","/sense-app-demo/assets/assets/ikoner/menu_ordrer.69f5770e5a01c1dab053d8b807d25574.png","/sense-app-demo/assets/assets/ikoner/menu_privatliv.48a306934fdc10271c812dd23e7fc2c9.png","/sense-app-demo/assets/assets/ikoner/point_moent.9761367789e0560a5730705e227c3a90.png","/sense-app-demo/assets/assets/ikoner/rabat_maerke.ba504244dde669115d9273b681906e93.png","/sense-app-demo/assets/assets/ikoner/stempel.3dc35dfbf2bb21bc276a9ce83c71de10.png","/sense-app-demo/assets/assets/ikoner/tab_beloenninger.cc89eeefa60f722b33be505ce67b0c2d.png","/sense-app-demo/assets/assets/ikoner/tab_hjem.4e9aeba6ffbd463296268bc83a017e76.png","/sense-app-demo/assets/assets/ikoner/tab_profil.91f1b298ead80881dd50ee32b90a6256.png","/sense-app-demo/assets/assets/ikoner/tab_shop.f502e7170a4eb2244d2330e5968e8da0.png","/sense-app-demo/assets/assets/ikoner/tab_spil.c756466054e335264d020397480f3752.png","/sense-app-demo/assets/assets/ikoner/type_fast_rabat.43202e0090fe858c5b154506ab888d25.png","/sense-app-demo/assets/assets/ikoner/type_gratis_fragt.6213127533a3ed9a81b55f3e88396a4f.png","/sense-app-demo/assets/assets/ikoner/type_gratis_produkt.6625e23efffd6717b7fb8e43aaa1319d.png","/sense-app-demo/assets/assets/ikoner/type_procent.f220c9ee441f7e528c074a542fe2e1b7.png","/sense-app-demo/demo/backend.js"];
const STATIC = `sense-static-${VERSION}`;
const PAGES = `sense-pages-${VERSION}`;
const IMG = 'sense-img-v1';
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
      if (res.ok || res.type === 'opaque') {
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
