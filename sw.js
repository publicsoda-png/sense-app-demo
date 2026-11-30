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
const VERSION = "328d972aa1ce";
const PRECACHE = ["/sense-app-demo/_expo/static/js/web/+not-found-64515fbc7d7530605069ff83e14ec020.js","/sense-app-demo/_expo/static/js/web/[doc]-63688e2989dbd56b7446a6e708e4b6e3.js","/sense-app-demo/_expo/static/js/web/[id]-4734273fcc4bb11b63a2f94799137e8d.js","/sense-app-demo/_expo/static/js/web/[id]-85d85d84ec378bc41f3b70df5830f7e1.js","/sense-app-demo/_expo/static/js/web/[id]-ad85b587525f7575c9191c7cd768b9d6.js","/sense-app-demo/_expo/static/js/web/[id]-c38c10f190ad8ce4369fbc1068890c90.js","/sense-app-demo/_expo/static/js/web/[id]-e8108c6ac5036ddcf770fc188014a175.js","/sense-app-demo/_expo/static/js/web/__common-409bf027beaa84adb9aad2ca416e66dc.js","/sense-app-demo/_expo/static/js/web/__expo-metro-runtime-8c088df87a31e4e6accd81c554ec290d.js","/sense-app-demo/_expo/static/js/web/_layout-787c1354fae96c71f2545bba64043db1.js","/sense-app-demo/_expo/static/js/web/_layout-86fa1653148d153a131878ce187da19b.js","/sense-app-demo/_expo/static/js/web/_layout-8853afe996671b97afd74e6578cf3329.js","/sense-app-demo/_expo/static/js/web/_layout-90550ef21188aae77d544dc847d00b82.js","/sense-app-demo/_expo/static/js/web/_layout-b70dcd693065680a27ad36e44960c50a.js","/sense-app-demo/_expo/static/js/web/_layout-bc76872cb30f80c402847648fe4c4831.js","/sense-app-demo/_expo/static/js/web/_layout-e466915a5bb686bdcccb980968fb33c9.js","/sense-app-demo/_expo/static/js/web/age-gate-cdf6c7a878fc538e360b874974265c67.js","/sense-app-demo/_expo/static/js/web/butikker-4f9d61ad8830f36161f819c704f1f620.js","/sense-app-demo/_expo/static/js/web/cart-64e572c3959aaac6c9fadef12a7150a2.js","/sense-app-demo/_expo/static/js/web/checkin-20ce6c2e043a5f457c014ef13c7debcb.js","/sense-app-demo/_expo/static/js/web/collection-291f66766fa39bda56f5712e7a96d739.js","/sense-app-demo/_expo/static/js/web/coupons-a408ac6ec4b7d9c969563ab51aa7e27b.js","/sense-app-demo/_expo/static/js/web/daily-a3b221ba48802dffba6d13d68e254563.js","/sense-app-demo/_expo/static/js/web/deals-02b646ba74479b20eba07f7e81b525c1.js","/sense-app-demo/_expo/static/js/web/delete-account-f77d9ccfd5514354d9d6c70b3cd87fd0.js","/sense-app-demo/_expo/static/js/web/demo-be38f16d455b7f95d0dea4deb53cecf6.js","/sense-app-demo/_expo/static/js/web/entry-e82f3c908efeec7e47de09075811f22d.js","/sense-app-demo/_expo/static/js/web/favorites-f98541ba9fb40ff6d418a84b1c5f3748.js","/sense-app-demo/_expo/static/js/web/forgot-b4ae7e61dcd4cae71c0fd6e772080c6c.js","/sense-app-demo/_expo/static/js/web/help-2b91ab29260c01d9eedefa51d44d030b.js","/sense-app-demo/_expo/static/js/web/history-5511489d6874823d98033bd2e2c85f64.js","/sense-app-demo/_expo/static/js/web/index-39267d1cc13fe3ed7779c243b8281b2a.js","/sense-app-demo/_expo/static/js/web/index-39da7bd12142d7bd9fe7228320f1cbce.js","/sense-app-demo/_expo/static/js/web/index-8e2b3ff080a40a49ec13f1c773f1dddc.js","/sense-app-demo/_expo/static/js/web/index-9f1ddaefa9251f9bc2a9b78ad8f7aa45.js","/sense-app-demo/_expo/static/js/web/index-a0e5a567cce8a97fef298e49ceddb675.js","/sense-app-demo/_expo/static/js/web/index-fd124e578befd7105e7a2cc164b531c4.js","/sense-app-demo/_expo/static/js/web/install-44e10accd1eaa5687da66fd6ea9be5e7.js","/sense-app-demo/_expo/static/js/web/login-5051ec9e529f4a4764467a9d286989e3.js","/sense-app-demo/_expo/static/js/web/orders-1ea785f4c7011368f61567274e505205.js","/sense-app-demo/_expo/static/js/web/quiz-4c05ed2cfb6ec48980b065cf1283094d.js","/sense-app-demo/_expo/static/js/web/register-47593b49ea69b0bc6e974f7aaf3f3f20.js","/sense-app-demo/_expo/static/js/web/return-6c5dd2af305430e5b5edaed9c6104b34.js","/sense-app-demo/_expo/static/js/web/rings-cd6f728f2aa425bedb441a62f66dc753.js","/sense-app-demo/_expo/static/js/web/scratch-6aa5da129ee6d39f17444aaac2bd6786.js","/sense-app-demo/_expo/static/js/web/settings-89bcf1581d6078a2067549e455514d2c.js","/sense-app-demo/_expo/static/js/web/terms-8784fd470134d02fd357d668cd6727f1.js","/sense-app-demo/_expo/static/css/maplibre-gl-251fdbfda84eb147f0a36795135ef43b.css","/sense-app-demo/assets/assets/fonts/Ionicons-sense.a5028e9f6aba4cfd6914d9d533159cf2.woff2","/sense-app-demo/assets/assets/fonts/Manrope_200ExtraLight.9c2d9cdda30048a29c705729a3caac8b.woff2","/sense-app-demo/assets/assets/fonts/Manrope_300Light.d6c2f465e6e5fdc6e79466e290285da1.woff2","/sense-app-demo/assets/assets/fonts/Manrope_400Regular.68cece1777ddfa1e687547f1d426cb08.woff2","/sense-app-demo/assets/assets/fonts/Montserrat_700Bold.3d6e561e4b84212ab8488b1947307c74.woff2","/sense-app-demo/assets/assets/fonts/Poppins_600SemiBold.73ab67c348fbe8000b0d6df65ec660f4.woff2","/sense-app-demo/assets/assets/fonts/Poppins_800ExtraBold.000a3fca4f9d2290c1f35b8bf52412f3.woff2","/sense-app-demo/assets/assets/ikoner/butik.1d6ac5aeb86f8a6f81db6eeceb2fddf1.png","/sense-app-demo/assets/assets/ikoner/deals_emblem.89611f1796fd771da777de80bf8c0abc.png","/sense-app-demo/assets/assets/ikoner/kat_alle.2fafc122a1126bfeb9f815867965d73d.png","/sense-app-demo/assets/assets/ikoner/kat_bestsellers.c97047ff7912c9227cb2fac7658f03c0.png","/sense-app-demo/assets/assets/ikoner/kat_ekstrakter.e965e21098d71ea4edfa0d2fdf75d200.png","/sense-app-demo/assets/assets/ikoner/kat_grinders.d8e5150f6b8258b52f319e699ef048ce.png","/sense-app-demo/assets/assets/ikoner/kat_gummies.d73dbbb91e3fd65d062e5e096f7a7c4e.png","/sense-app-demo/assets/assets/ikoner/kat_hash.7d9ddac6072c5b914a9a003a686612d0.png","/sense-app-demo/assets/assets/ikoner/kat_isolat.0f1018829c9c05e51ccc6d75e59e7a3c.png","/sense-app-demo/assets/assets/ikoner/kat_kampagner.791b524831ec190cb55102f99befb58a.png","/sense-app-demo/assets/assets/ikoner/kat_olier.b9b704633c142da58b3b48256d5eab51.png","/sense-app-demo/assets/assets/ikoner/kat_papir_filter.70c14b6b17df5010c00e88f6db2a1e01.png","/sense-app-demo/assets/assets/ikoner/kat_popcorn.39aeddbc54ccf335c7d52c4f41cc0bcb.png","/sense-app-demo/assets/assets/ikoner/kat_pre_rolls.414d60050dba3878a4824d4abb753a11.png","/sense-app-demo/assets/assets/ikoner/kat_rocks.18cc312c27b767498d4668fd264bc019.png","/sense-app-demo/assets/assets/ikoner/kat_stof.6b6154e6808ca7838ca60b21dffcf314.png","/sense-app-demo/assets/assets/ikoner/kat_tilbehoer.8b6b7d5d6cfccde726536abcb1a149cd.png","/sense-app-demo/assets/assets/ikoner/kat_topskud.a3aebf5124051a98dd0969149f9cc803.png","/sense-app-demo/assets/assets/ikoner/kat_trim.ab65ef0265b666e9ece62c8ff93ab987.png","/sense-app-demo/assets/assets/ikoner/kat_vaegte.476ae15a5267975601513443719be6bf.png","/sense-app-demo/assets/assets/ikoner/klokke.e68aa38996111511189dd7e54c3cda56.png","/sense-app-demo/assets/assets/ikoner/laast.f5d637740156a9110e15f10067bd56a1.png","/sense-app-demo/assets/assets/ikoner/menu_dokument.31a42f67a0b4153bbf89d1ece8678f88.png","/sense-app-demo/assets/assets/ikoner/menu_favoritter.19fb8e201f2341c94d0ff3a52e582b24.png","/sense-app-demo/assets/assets/ikoner/menu_historik.be2bd506848ec0608ed5e088e18d0887.png","/sense-app-demo/assets/assets/ikoner/menu_hjaelp.e72cac56dcb08515abc8b0ec8f12d15b.png","/sense-app-demo/assets/assets/ikoner/menu_indstillinger.3d17e761c66242d75c67c657cf86bce4.png","/sense-app-demo/assets/assets/ikoner/menu_ordrer.69f5770e5a01c1dab053d8b807d25574.png","/sense-app-demo/assets/assets/ikoner/menu_privatliv.48a306934fdc10271c812dd23e7fc2c9.png","/sense-app-demo/assets/assets/ikoner/point_moent.9761367789e0560a5730705e227c3a90.png","/sense-app-demo/assets/assets/ikoner/rabat_maerke.ba504244dde669115d9273b681906e93.png","/sense-app-demo/assets/assets/ikoner/stempel.3dc35dfbf2bb21bc276a9ce83c71de10.png","/sense-app-demo/assets/assets/ikoner/tab_beloenninger.cc89eeefa60f722b33be505ce67b0c2d.png","/sense-app-demo/assets/assets/ikoner/tab_hjem.4e9aeba6ffbd463296268bc83a017e76.png","/sense-app-demo/assets/assets/ikoner/tab_profil.91f1b298ead80881dd50ee32b90a6256.png","/sense-app-demo/assets/assets/ikoner/tab_shop.f502e7170a4eb2244d2330e5968e8da0.png","/sense-app-demo/assets/assets/ikoner/tab_spil.c756466054e335264d020397480f3752.png","/sense-app-demo/assets/assets/ikoner/type_fast_rabat.43202e0090fe858c5b154506ab888d25.png","/sense-app-demo/assets/assets/ikoner/type_gratis_fragt.6213127533a3ed9a81b55f3e88396a4f.png","/sense-app-demo/assets/assets/ikoner/type_gratis_produkt.6625e23efffd6717b7fb8e43aaa1319d.png","/sense-app-demo/assets/assets/ikoner/type_procent.f220c9ee441f7e528c074a542fe2e1b7.png","/sense-app-demo/demo/backend.js"];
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
