// Runtime dependency loader for all demos: CDN by default (always the pinned versions the demos
// are tested against), with automatic fallback to the local copies in vendor/ when the network is
// unavailable, so every demo also works fully offline. Classic script (not a module): it runs before
// any module loads, then injects the import map, loads classic scripts, and only then injects the
// page's main module. CDN health is probed by ACTUALLY loading the module/script (HEAD requests are
// unreliable: redirects, ad blockers, offline), and a successful probe doubles as the real load —
// the import map then maps the bare specifier onto the already-cached CDN module.
window.NMDLibs = (() => {
  const CDN = {
    three: 'https://unpkg.com/three@0.160.0/build/three.module.js',
    threeAddons: 'https://unpkg.com/three@0.160.0/examples/jsm/',
    p5: 'https://cdn.jsdelivr.net/npm/p5@2.3.4/lib/p5.esm.js',
    opentype: 'https://cdn.jsdelivr.net/npm/opentype.js@1.3.4/dist/opentype.min.js',
  };
  const TIMEOUT = 4000;
  const moduleProbes = new Map(); // url -> Promise<boolean>
  function probeModule(url) {
    if (!moduleProbes.has(url)) {
      moduleProbes.set(
        url,
        Promise.race([
          import(url).then(() => true, () => false),
          new Promise((resolve) => setTimeout(() => resolve(false), TIMEOUT)),
        ]),
      );
    }
    return moduleProbes.get(url);
  }
  function probeClassic(url) {
    // Loads the script on success, so a passed probe is the real thing.
    return new Promise((resolve) => {
      const el = document.createElement('script');
      const timer = setTimeout(() => {
        el.remove();
        resolve(false);
      }, TIMEOUT);
      el.src = url;
      el.onload = () => {
        clearTimeout(timer);
        resolve(true);
      };
      el.onerror = () => {
        clearTimeout(timer);
        el.remove();
        resolve(false);
      };
      document.head.appendChild(el);
    });
  }
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = src;
      el.onload = resolve;
      el.onerror = () => reject(new Error(`Could not load ${src}`));
      document.head.appendChild(el);
    });
  }
  async function injectImportMap(pairs) {
    const entries = Object.entries(pairs);
    const reachableNow = await Promise.all(entries.map(([, [cdn, , probeUrl]]) => probeModule(probeUrl ?? cdn)));
    const imports = {};
    entries.forEach(([specifier, [cdn, local]], i) => (imports[specifier] = reachableNow[i] ? cdn : local));
    const el = document.createElement('script');
    el.type = 'importmap';
    el.textContent = JSON.stringify({ imports });
    document.head.appendChild(el);
    return imports;
  }
  async function loadClassic({ cdn, local }) {
    if (!(await probeClassic(cdn))) await loadScript(local);
  }
  // boot({ imports: { spec: [cdnUrl, localUrl] }, scripts: [{ cdn, local }], main: './main.js' })
  async function boot({ imports = {}, scripts = [], main } = {}) {
    if (Object.keys(imports).length) await injectImportMap(imports);
    for (const script of scripts) await loadClassic(script);
    if (main) {
      const el = document.createElement('script');
      el.type = 'module';
      el.src = main;
      document.body.appendChild(el);
    }
  }
  // Convenience builders. localBase / localPath are relative to the PAGE (import map base URL).
  // Pair entries are [cdnUrl, localUrl, probeUrl?] — the probe defaults to the CDN url itself.
  // Note: p5 is NOT loaded through here on purpose (importing p5 starts its global-mode bootstrap,
  // and addon registration must happen in the same microtask window); see demos/p5js/shared/p5Loader.js.
  const threeImports = (localBase) => ({
    three: [CDN.three, `${localBase}three.module.js`],
    'three/addons/': [CDN.threeAddons, `${localBase}addons/`, `${CDN.threeAddons}lines/LineSegments2.js`],
  });
  const opentypeScript = (localPath) => ({ cdn: CDN.opentype, local: localPath });
  return { boot, probeModule, threeImports, opentypeScript, CDN };
})();
