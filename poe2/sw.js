/* PoE2 Forge – Offline-Speicher.
   Alle Dateien einer Fassung liegen in einem eigenen Speicher und werden von dort bedient. So passen Seite, Rechner und
   Daten immer zusammen. Gibt es eine neue Fassung, wird sie im Hintergrund geladen und gilt ab dem nächsten Öffnen.
   VERSION setzt „node quellen/version_setzen.js“ (Prüfsumme über alle Dateien), nicht von Hand ändern.
   Räumt der Browser oder eine andere Seite auf derselben Adresse den Speicher weg, füllt er sich bei jedem Zugriff von
   selbst wieder auf. */
const VERSION = 'poe2-f5a46fe008';
const KERN = ['./', 'index.html', 'stil.css', 'kern.js', 'handel.js', 'texte.js', 'gemeinsam.js', 'wunsch.js', 'suchtext.js', 'craften.js', 'begleiter.js', 'nachschlagen.js', 'kampagne.js', 'baumwerk.js', 'karte.js', 'buildwerk.js', 'builds.js', 'truhe.js', 'ueben.js', 'einlesen.js', 'ausruestung.js', 'mehr.js', 'markt.js', 'fragen.js', 'ablage.js', 'regeln.js', 'leser.js', 'werte.js', 'planer.js', 'anleitung.js', 'rechner.js', 'manifest.webmanifest', 'daten/craft.js', 'daten/waehrung.js', 'daten/preise.js', 'daten/handel.js', 'daten/neues.js', 'schrift/marcellus.woff2', 'schrift/alegreya-sans-400.woff2', 'schrift/alegreya-sans-500.woff2', 'schrift/alegreya-sans-700.woff2', 'bilder/basen.webp', 'bilder/waehrung.webp', 'symbol-180.png', 'symbol-192.png'];
const REST = ['daten/verlauf.js', 'daten/unikate.js', 'daten/gemmen.js', 'daten/passive.js', 'daten/glossar.js', 'daten/rezepte.js', 'daten/kampagne.js', 'daten/baum.js', 'daten/builds.js', 'daten/kosten.js', 'bilder/unikate.webp', 'bilder/gemmen.webp', 'bilder/kampagne.webp', 'symbol-512.png'];
const frisch = (u) => new Request(u, { cache: 'reload' });

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(KERN.map(frisch))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('poe2-') && k !== VERSION) await caches.delete(k);
    await self.clients.claim();
    // Nachschlagewerke danach laden; klappt es jetzt nicht, holt sie der erste Zugriff
    const c = await caches.open(VERSION);
    await Promise.all(REST.map(async (u) => { try { if (!await c.match(u)) await c.add(frisch(u)); } catch (x) { /* später */ } }));
  })());
});

self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION), da = await c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true });
    if (da) return da;
    const a = await fetch(r);
    if (a.ok && a.type === 'basic') c.put(r.mode === 'navigate' ? './' : r, a.clone()).catch(() => {});
    return a;
  })());
});
