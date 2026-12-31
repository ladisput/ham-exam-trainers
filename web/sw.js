/* Offline copy of the front pages. VERSION changes whenever any of them does. Each course keeps its own copy (its sw.js). */
const VERSION = "42b4f592aab5";
const CACHE = 'home-' + VERSION;
const FILES = [
"./",
"radio/",
"manifest.webmanifest",
"icon-192.png",
"apple-touch-icon.png",
"fonts/anybody-latin-wdth-normal.woff2",
"fonts/barlow-condensed-latin-500-normal.woff2",
"fonts/barlow-condensed-latin-600-normal.woff2",
"fonts/barlow-condensed-latin-700-normal.woff2",
"fonts/barlow-latin-400-normal.woff2",
"fonts/barlow-latin-500-normal.woff2",
"fonts/barlow-latin-600-normal.woff2",
"fonts/fonts.css",
"fonts/inter.woff2",
"radio/fonts/anybody-latin-wdth-normal.woff2",
"radio/fonts/barlow-condensed-latin-500-normal.woff2",
"radio/fonts/barlow-condensed-latin-600-normal.woff2",
"radio/fonts/barlow-condensed-latin-700-normal.woff2",
"radio/fonts/barlow-latin-400-normal.woff2",
"radio/fonts/barlow-latin-500-normal.woff2",
"radio/fonts/barlow-latin-600-normal.woff2",
"radio/fonts/fonts.css",
"radio/fonts/inter.woff2"
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'no-cache'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('home-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Signing in, and courses that aren't on this device yet, always go to the server
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/auth/')) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true})).then(hit => hit || fetch(e.request)));
});
