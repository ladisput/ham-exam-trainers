/* Offline copy of this trainer. VERSION changes whenever any file changes. */
const VERSION = "32b7b062ad02@technician";
const CACHE = 'trainer-' + VERSION;
const FILES = [
"./",
"apple-touch-icon.png",
"hooks.json",
"icon-192.png",
"icon-512.png",
"index.html",
"manifest.webmanifest",
"pool.json",
"courses/_course.json",
"courses/_practice.json",
"courses/bandwidth.json",
"courses/big-numbers.json",
"courses/blocks.json",
"courses/call-signs.json",
"courses/capacitors-inductors.json",
"courses/coax.json",
"courses/computer-hookup.json",
"courses/connectors.json",
"courses/contests-hunts.json",
"courses/control-operator.json",
"courses/current-voltage.json",
"courses/dc-power.json",
"courses/decibels.json",
"courses/digital-modes.json",
"courses/digital-voice.json",
"courses/diodes.json",
"courses/dipole.json",
"courses/electrical-safety.json",
"courses/emergencies.json",
"courses/exposure-1.json",
"courses/exposure-2.json",
"courses/first-words.json",
"courses/frequency-wavelength.json",
"courses/gain.json",
"courses/getting-in.json",
"courses/getting-licensed.json",
"courses/grounding.json",
"courses/hf-vhf-uhf.json",
"courses/identifying.json",
"courses/interference.json",
"courses/internet-linking.json",
"courses/ionosphere.json",
"courses/line-of-sight.json",
"courses/money-news.json",
"courses/morse-aprs-mesh.json",
"courses/multimeter.json",
"courses/multipath.json",
"courses/nets.json",
"courses/never.json",
"courses/ohms-law-2.json",
"courses/ohms-law.json",
"courses/polarization.json",
"courses/power-edges.json",
"courses/power-supply.json",
"courses/power.json",
"courses/press-to-talk.json",
"courses/radio-wave.json",
"courses/remote-automatic.json",
"courses/repeaters.json",
"courses/resistors-switches.json",
"courses/resonance-impedance.json",
"courses/satellites-1.json",
"courses/satellites-2.json",
"courses/schematic-1.json",
"courses/schematic-2.json",
"courses/series-parallel.json",
"courses/sharing.json",
"courses/small-units.json",
"courses/sound-good.json",
"courses/ssb-knobs.json",
"courses/surprises.json",
"courses/swr.json",
"courses/test-gear.json",
"courses/towers.json",
"courses/transistors.json",
"courses/voice-modes.json",
"courses/why-ham.json",
"courses/world.json",
"courses/your-bands.json",
"families/_index.json",
"families/antenna-length.json",
"families/bandwidth-ladder.json",
"families/capacitor-vs-inductor.json",
"families/coax-connectors.json",
"families/component-jobs.json",
"families/control-types.json",
"families/decibels.json",
"families/grounding-lightning.json",
"families/hf-vhf-uhf.json",
"families/interference-whose-fix.json",
"families/internet-linking.json",
"families/lead-names.json",
"families/metric-prefixes.json",
"families/multipath-fading.json",
"families/ohms-law.json",
"families/only-when-exceptions.json",
"families/polarization.json",
"families/power-and-batteries.json",
"families/privileges-map.json",
"families/races-vs-ares.json",
"families/radio-building-blocks.json",
"families/repeater-alphabet-soup.json",
"families/resistance-vs-impedance.json",
"families/rf-exposure.json",
"families/schematic-symbols.json",
"families/series-vs-parallel.json",
"families/swr.json",
"families/the-numbers.json",
"families/units.json",
"families/wavelength-frequency.json",
"families/weather-terrain.json",
"families/which-propagation.json",
"families/whos-responsible.json",
"families/you-sound-bad.json",
"fig/t-1.png",
"fig/t-2.png",
"fig/t-3.png",
"references/_index.json",
"references/abbreviations.json",
"references/formulas.json",
"../fonts/anybody-latin-wdth-normal.woff2",
"../fonts/barlow-latin-400-normal.woff2",
"../fonts/barlow-latin-500-normal.woff2",
"../fonts/barlow-latin-600-normal.woff2",
"../fonts/barlow-condensed-latin-500-normal.woff2",
"../fonts/barlow-condensed-latin-600-normal.woff2",
"../fonts/barlow-condensed-latin-700-normal.woff2",
"../fonts/fonts.css",
"../fonts/inter.woff2"
];
const SCOPE_ID = "technician";
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILES.map(f => new Request(f, {cache: 'no-cache'})));
  // Just after a deploy the host can still hand out the old page. Give up then; the browser tries again at the next check.
  if (!(await (await c.match('./')).text()).includes(VERSION)) { await caches.delete(CACHE); throw new Error('page not updated yet'); }
  // Wait until the person taps Update or closes the app, so an open page never has its files swapped underneath it.
  // Copies saved before the "New version ready" message existed can't ask, so those are replaced straight away.
  for (const k of await caches.keys()) {
    if (k === CACHE || !k.startsWith('trainer-') || !k.endsWith('@' + SCOPE_ID)) continue;
    const page = await (await caches.open(k)).match('./');
    if (page && !(await page.text()).includes('id="upd"')) return self.skipWaiting();
  }
})()));
self.addEventListener('message', e => {
  if (e.data === 'version') e.ports[0].postMessage(VERSION);
  if (e.data === 'update') e.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('trainer-') && k !== CACHE && k.endsWith('@' + SCOPE_ID)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Cached copy first (instant, and works with no signal); the network only for anything not in the copy.
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, {ignoreSearch: true}) || (req.mode === 'navigate' ? await c.match('./') : null);
    return hit || fetch(req);
  }));
});
