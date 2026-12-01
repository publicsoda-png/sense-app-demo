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
const VERSION = "c6a5ebd68489";
const PRECACHE = ["/sense-app-demo/_expo/static/js/web/+not-found-cade865c1e5c669bbae0275c89a7206c.js","/sense-app-demo/_expo/static/js/web/[doc]-aebcbabfe4005468132568e1ee711056.js","/sense-app-demo/_expo/static/js/web/[id]-18b895e8cc0e84a6493ae8667cb24252.js","/sense-app-demo/_expo/static/js/web/[id]-5f5cda13e5444a3cff4de3c793c2f105.js","/sense-app-demo/_expo/static/js/web/[id]-7a485c369baf2db838febe61a53a0c0c.js","/sense-app-demo/_expo/static/js/web/[id]-92e5fe2934f271b8d1ab97831173b371.js","/sense-app-demo/_expo/static/js/web/[id]-fa3485cbd6e099dc679dba09df48e82b.js","/sense-app-demo/_expo/static/js/web/__common-ca955f97b40acb1f27193f2be294d3b1.js","/sense-app-demo/_expo/static/js/web/__expo-metro-runtime-8c088df87a31e4e6accd81c554ec290d.js","/sense-app-demo/_expo/static/js/web/_layout-127221d503d61d1861ae628e4cc150b2.js","/sense-app-demo/_expo/static/js/web/_layout-569ea296f74217e074056b0501929f42.js","/sense-app-demo/_expo/static/js/web/_layout-6f2a65a91fba5905f200b5290129ebda.js","/sense-app-demo/_expo/static/js/web/_layout-76a7b7eb62f7b6a58961374700a3ba6e.js","/sense-app-demo/_expo/static/js/web/_layout-e466915a5bb686bdcccb980968fb33c9.js","/sense-app-demo/_expo/static/js/web/_layout-ec2eace57979ce3335a68186d68846db.js","/sense-app-demo/_expo/static/js/web/_layout-ff609a65fd32b8d0dd72605928e92162.js","/sense-app-demo/_expo/static/js/web/age-gate-ad76ab7dbeb48577be9fde9139da088e.js","/sense-app-demo/_expo/static/js/web/butikker-e5c5abc1d44aed6f9b6e1eb3adf84156.js","/sense-app-demo/_expo/static/js/web/cart-9e52387922aad72d69b02bf6392ad87f.js","/sense-app-demo/_expo/static/js/web/checkin-90a53d41eee9e57b891a51ef65247206.js","/sense-app-demo/_expo/static/js/web/collection-0038e8bd0d77479d7b0de9d83d61f817.js","/sense-app-demo/_expo/static/js/web/coupons-1e6bcd42c825a1d241f518209cb86f0a.js","/sense-app-demo/_expo/static/js/web/daily-895ebb472c530cca78e249512b3acfd3.js","/sense-app-demo/_expo/static/js/web/deals-31d804128e1cb6f7ad6f10a9dda55a48.js","/sense-app-demo/_expo/static/js/web/delete-account-13a9d50edb515033809ee3a8196caacc.js","/sense-app-demo/_expo/static/js/web/demo-d2c0c95101ebc37b37cb74abc42abdf1.js","/sense-app-demo/_expo/static/js/web/entry-56007bb9228f852f21574b56e8d34ece.js","/sense-app-demo/_expo/static/js/web/favorites-db3c47116a891db5fe7a3aae5c0ce18a.js","/sense-app-demo/_expo/static/js/web/forgot-cef74816d81ccfa515fbf714b89e6699.js","/sense-app-demo/_expo/static/js/web/help-535245d3b4a57aa14a5c12686d116b1c.js","/sense-app-demo/_expo/static/js/web/history-6317c95cb594d29ca6dddeed72c5eb78.js","/sense-app-demo/_expo/static/js/web/index-33bb8e26bee83fde09927c7866e07c9c.js","/sense-app-demo/_expo/static/js/web/index-4deb651e9e3a8948b11c2f5cad4d4b87.js","/sense-app-demo/_expo/static/js/web/index-9997eccc1b1666f38eaad312da26249f.js","/sense-app-demo/_expo/static/js/web/index-b18ab7e0e487bf59f7b6fd1a54474c8e.js","/sense-app-demo/_expo/static/js/web/index-cca112ce0fcf290361274d538e33780a.js","/sense-app-demo/_expo/static/js/web/index-f88d10802b2885436f93e3af715c317f.js","/sense-app-demo/_expo/static/js/web/install-b7504d6ea1feb23e1d893183eae96927.js","/sense-app-demo/_expo/static/js/web/login-e2b148b2b64fc31992623daf651b0fae.js","/sense-app-demo/_expo/static/js/web/orders-9ebad48af39d46d9956e3857510b8cd9.js","/sense-app-demo/_expo/static/js/web/quiz-3b21d8bb760ca4e449418e5ef2696982.js","/sense-app-demo/_expo/static/js/web/register-a625bb74ba9e6d0632a0bcd498594928.js","/sense-app-demo/_expo/static/js/web/return-30b8a7c1dcc0966aeed91e641317c668.js","/sense-app-demo/_expo/static/js/web/rings-9e131c8d835f35c8860faf6490a5b77c.js","/sense-app-demo/_expo/static/js/web/scratch-2edadf8c48b995d9c0f9bac89835783a.js","/sense-app-demo/_expo/static/js/web/settings-4bea6db3e4aacc88d06e9788ef60d529.js","/sense-app-demo/_expo/static/js/web/terms-e9a1a72447e4d02649a45744e579ac2f.js","/sense-app-demo/_expo/static/css/maplibre-gl-251fdbfda84eb147f0a36795135ef43b.css","/sense-app-demo/assets/assets/fonts/Ionicons-sense.a5028e9f6aba4cfd6914d9d533159cf2.woff2","/sense-app-demo/assets/assets/fonts/Manrope_200ExtraLight.9c2d9cdda30048a29c705729a3caac8b.woff2","/sense-app-demo/assets/assets/fonts/Manrope_300Light.d6c2f465e6e5fdc6e79466e290285da1.woff2","/sense-app-demo/assets/assets/fonts/Manrope_400Regular.68cece1777ddfa1e687547f1d426cb08.woff2","/sense-app-demo/assets/assets/fonts/Montserrat_700Bold.3d6e561e4b84212ab8488b1947307c74.woff2","/sense-app-demo/assets/assets/fonts/Poppins_600SemiBold.73ab67c348fbe8000b0d6df65ec660f4.woff2","/sense-app-demo/assets/assets/fonts/Poppins_800ExtraBold.000a3fca4f9d2290c1f35b8bf52412f3.woff2","/sense-app-demo/assets/assets/ikoner/butik.1d6ac5aeb86f8a6f81db6eeceb2fddf1.png","/sense-app-demo/assets/assets/ikoner/deals_emblem.89611f1796fd771da777de80bf8c0abc.png","/sense-app-demo/assets/assets/ikoner/kat_alle.2fafc122a1126bfeb9f815867965d73d.png","/sense-app-demo/assets/assets/ikoner/kat_bestsellers.c97047ff7912c9227cb2fac7658f03c0.png","/sense-app-demo/assets/assets/ikoner/kat_ekstrakter.e965e21098d71ea4edfa0d2fdf75d200.png","/sense-app-demo/assets/assets/ikoner/kat_grinders.d8e5150f6b8258b52f319e699ef048ce.png","/sense-app-demo/assets/assets/ikoner/kat_gummies.d73dbbb91e3fd65d062e5e096f7a7c4e.png","/sense-app-demo/assets/assets/ikoner/kat_hash.7d9ddac6072c5b914a9a003a686612d0.png","/sense-app-demo/assets/assets/ikoner/kat_isolat.0f1018829c9c05e51ccc6d75e59e7a3c.png","/sense-app-demo/assets/assets/ikoner/kat_kampagner.791b524831ec190cb55102f99befb58a.png","/sense-app-demo/assets/assets/ikoner/kat_olier.b9b704633c142da58b3b48256d5eab51.png","/sense-app-demo/assets/assets/ikoner/kat_papir_filter.70c14b6b17df5010c00e88f6db2a1e01.png","/sense-app-demo/assets/assets/ikoner/kat_popcorn.39aeddbc54ccf335c7d52c4f41cc0bcb.png","/sense-app-demo/assets/assets/ikoner/kat_pre_rolls.414d60050dba3878a4824d4abb753a11.png","/sense-app-demo/assets/assets/ikoner/kat_rocks.18cc312c27b767498d4668fd264bc019.png","/sense-app-demo/assets/assets/ikoner/kat_stof.6b6154e6808ca7838ca60b21dffcf314.png","/sense-app-demo/assets/assets/ikoner/kat_tilbehoer.8b6b7d5d6cfccde726536abcb1a149cd.png","/sense-app-demo/assets/assets/ikoner/kat_topskud.a3aebf5124051a98dd0969149f9cc803.png","/sense-app-demo/assets/assets/ikoner/kat_trim.ab65ef0265b666e9ece62c8ff93ab987.png","/sense-app-demo/assets/assets/ikoner/kat_vaegte.476ae15a5267975601513443719be6bf.png","/sense-app-demo/assets/assets/ikoner/klokke.e68aa38996111511189dd7e54c3cda56.png","/sense-app-demo/assets/assets/ikoner/laast.f5d637740156a9110e15f10067bd56a1.png","/sense-app-demo/assets/assets/ikoner/menu_dokument.31a42f67a0b4153bbf89d1ece8678f88.png","/sense-app-demo/assets/assets/ikoner/menu_favoritter.19fb8e201f2341c94d0ff3a52e582b24.png","/sense-app-demo/assets/assets/ikoner/menu_historik.be2bd506848ec0608ed5e088e18d0887.png","/sense-app-demo/assets/assets/ikoner/menu_hjaelp.e72cac56dcb08515abc8b0ec8f12d15b.png","/sense-app-demo/assets/assets/ikoner/menu_indstillinger.3d17e761c66242d75c67c657cf86bce4.png","/sense-app-demo/assets/assets/ikoner/menu_ordrer.69f5770e5a01c1dab053d8b807d25574.png","/sense-app-demo/assets/assets/ikoner/menu_privatliv.48a306934fdc10271c812dd23e7fc2c9.png","/sense-app-demo/assets/assets/ikoner/point_moent.9761367789e0560a5730705e227c3a90.png","/sense-app-demo/assets/assets/ikoner/rabat_maerke.ba504244dde669115d9273b681906e93.png","/sense-app-demo/assets/assets/ikoner/stempel.3dc35dfbf2bb21bc276a9ce83c71de10.png","/sense-app-demo/assets/assets/ikoner/tab_beloenninger.cc89eeefa60f722b33be505ce67b0c2d.png","/sense-app-demo/assets/assets/ikoner/tab_hjem.4e9aeba6ffbd463296268bc83a017e76.png","/sense-app-demo/assets/assets/ikoner/tab_profil.91f1b298ead80881dd50ee32b90a6256.png","/sense-app-demo/assets/assets/ikoner/tab_shop.f502e7170a4eb2244d2330e5968e8da0.png","/sense-app-demo/assets/assets/ikoner/tab_spil.c756466054e335264d020397480f3752.png","/sense-app-demo/assets/assets/ikoner/type_fast_rabat.43202e0090fe858c5b154506ab888d25.png","/sense-app-demo/assets/assets/ikoner/type_gratis_fragt.6213127533a3ed9a81b55f3e88396a4f.png","/sense-app-demo/assets/assets/ikoner/type_gratis_produkt.6625e23efffd6717b7fb8e43aaa1319d.png","/sense-app-demo/assets/assets/ikoner/type_procent.f220c9ee441f7e528c074a542fe2e1b7.png","/sense-app-demo/demo/backend.js"];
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
