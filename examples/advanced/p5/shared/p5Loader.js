// p5 loader: import p5 from the CDN by default, fall back to the pinned local copy in vendor/
// when the network is unavailable. This must be an ES module (not a script-tag probe): importing
// p5 starts its global-mode bootstrap, and p5.registerAddon(...) must run BEFORE p5 instantiates
// the global sketch. p5's auto-instantiation races slow CDN imports (it fires as soon as p5's
// bundled i18n init resolves), so we hold it with window.mocha — p5's only test-environment gate —
// until the caller finishes registering addons and calls startGlobal().
const CDN = 'https://cdn.jsdelivr.net/npm/p5@2.3.4/lib/p5.esm.js';
const LOCAL = new URL('../../../../vendor/p5/p5.esm.js', import.meta.url).href;

const hadMocha = 'mocha' in window;
window.mocha = true; // suppress p5's global-mode auto-instantiation (only gate in its source)
let p5;
try {
  p5 = (
    await Promise.race([
      import(CDN),
      new Promise((_, reject) => setTimeout(() => reject(new Error('p5 CDN timeout')), 4000)),
    ])
  ).default;
} catch {
  // Offline or blocked CDN. If the CDN import resolves later anyway, its global-mode init sees
  // window._setupDone (set by this copy) and skips as a duplicate import.
  p5 = (await import(LOCAL)).default;
}
// Instance-mode pages never call startGlobal: release the gate once the module graph has settled.
setTimeout(() => {
  if (window.mocha === true && !hadMocha && !p5.instance) delete window.mocha;
}, 0);

// Classic global-mode pages call this AFTER p5.registerAddon(...): it creates the global sketch
// deterministically, and p5's own delayed init then skips (p5.instance is already set).
export function startGlobal() {
  if (!hadMocha) delete window.mocha;
  if (!p5.instance && (typeof window.setup === 'function' || typeof window.draw === 'function')) {
    new p5();
  }
}
export default p5;
