// Smoke test for every page that ships with the repository.
//   node tests/smoke.mjs                 static link check + headless-browser run of all gallery pages
//   node tests/smoke.mjs --static        only the link/import check (no browser needed)
//   node tests/smoke.mjs --only life     only gallery slugs / advanced paths containing "life"
//   node tests/smoke.mjs --shots out/    also save the screenshots (default: not saved)
//
// A page passes when it logs no console error / uncaught exception and its screenshots are not
// blank (ink > MIN_INK). Use --static to check links without installing a browser.
import { readFileSync, readdirSync, statSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const staticOnly = args.includes('--static');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const shotsDir = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;
const MIN_INK = 0.02;

const manifest = JSON.parse(readFileSync(join(root, 'examples/p5/manifest.json'), 'utf8'));
const pages = [
  { name: 'home', path: 'index.html', delays: [1500] },
  { name: 'gallery', path: 'examples/index.html', delays: [4000] },
  { name: 'advanced-hub', path: 'examples/advanced/index.html', delays: [1500] },
  ...manifest.examples.map((e) => ({ name: `p5/${e.slug}`, path: `examples/p5/${e.slug}/index.html`, delays: e.delays || [3500, 3500] })),
  ...manifest.advanced.map((a) => ({ name: `advanced/${a.path}`, path: `examples/advanced/${a.path}/index.html`, delays: a.delays || [5000] })),
  { name: 'legacy-video', path: 'examples/advanced/three/video/index.html', delays: [1500] },
].filter((p) => !only || p.name.includes(only));

let failures = 0;
const fail = (msg) => {
  failures++;
  console.log(`  ✗ ${msg}`);
};

// ---------------------------------------------------------------- static checks
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (/^(node_modules|\.git|_scratch|vendor|dist)$/.test(name)) continue;
    const p = join(dir, name);
    statSync(p).isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}

function checkStatic() {
  console.log('static: html references and relative imports');
  const files = walk(root).filter((f) => /\.(html|js|mjs)$/.test(f) && !f.includes('/tests/') && !f.includes('/scripts/') && !f.includes('/experiments/') && !f.includes('/firmware-lib/') && !f.includes('/paper/'));
  let checked = 0;
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    const refs = [];
    if (f.endsWith('.html')) {
      const markup = text.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1');
      for (const m of markup.matchAll(/<[a-z][^<>]*?\s(?:src|href)\s*=\s*["']([^"'#?]*)[^"']*["']/gi)) if (m[1]) refs.push(m[1]);
    }
    for (const m of text.matchAll(/(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]/g)) {
      const spec = m[1] || m[2] || m[3];
      if (spec.startsWith('.') || spec.startsWith('/')) refs.push(spec);
    }
    for (const m of text.matchAll(/(?:loadFont|loadImage|loadSVG|fetch)\(\s*['"]([^'"]+)['"]/g)) refs.push(m[1]);
    for (const ref of refs) {
      if (/^(https?:|data:|mailto:|blob:|\/\/)/.test(ref)) continue;
      if (ref.startsWith('/')) {
        fail(`${relative(root, f)} → ${ref} (root-absolute paths break on GitHub Pages project sites)`);
        continue;
      }
      checked++;
      const target = resolve(dirname(f), ref);
      if (!existsSync(target)) fail(`${relative(root, f)} → ${ref} (missing)`);
    }
  }
  console.log(`  ${checked} relative references checked`);

  for (const e of manifest.examples) {
    for (const f of ['index.html', 'sketch.js']) {
      if (!existsSync(join(root, 'examples/p5', e.slug, f))) fail(`manifest: examples/p5/${e.slug}/${f} missing`);
    }
    for (const k of ['group', 'title', 'blurb', 'concept']) if (!e[k]) fail(`manifest: ${e.slug} has no ${k}`);
    if (!manifest.groups.some((g) => g.id === e.group)) fail(`manifest: ${e.slug} has unknown group ${e.group}`);
  }
  for (const a of manifest.advanced) {
    if (!existsSync(join(root, 'examples/advanced', a.path, 'index.html'))) fail(`manifest: advanced/${a.path} missing`);
  }
  const listed = new Set(manifest.examples.map((e) => e.slug));
  for (const d of readdirSync(join(root, 'examples/p5'))) {
    const p = join(root, 'examples/p5', d);
    if (statSync(p).isDirectory() && d !== 'shared' && !listed.has(d)) fail(`examples/p5/${d} is not listed in manifest.json`);
  }
  if (!existsSync(join(root, 'dist/p5.manifold.min.js'))) fail('dist/p5.manifold.min.js missing: run `npm run build`');
}

// ---------------------------------------------------------------- browser checks
async function checkBrowser() {
  const mod = await import('../scripts/browser.mjs');
  console.log(`browser: ${pages.length} pages`);
  if (shotsDir) mkdirSync(shotsDir, { recursive: true });
  const { browser, base, close } = await mod.openBrowser();
  try {
    for (const p of pages) {
      if (!existsSync(join(root, p.path))) {
        console.log(`- ${p.name}`);
        fail(`${p.path} does not exist`);
        continue;
      }
      const { errors, shots } = await mod.visit(browser, `${base}/${p.path}`, {
        delays: p.delays,
        actions: async (page) => {
          if (p.name === 'home') await page.frameLocator('#hero-stage iframe').locator('canvas.p5Canvas').waitFor();
          else if (p.name === 'gallery' || p.name === 'advanced-hub') {
            const count = p.name === 'gallery' ? manifest.examples.length : manifest.advanced.length;
            await page.waitForFunction(n => document.querySelectorAll('.card').length === n, count);
          } else {
            await page.locator('canvas').first().waitFor({ state: 'attached' });
            if (p.name === 'advanced/p5/blobchain-clock') {
              await page.waitForFunction(() => /\b[1-9]\d* closed contour chains/.test(document.querySelector('#readout').textContent));
            }
            if (p.name === 'legacy-video') {
              await page.waitForFunction(() => location.pathname.endsWith('/three/imprint/') &&
                document.querySelector('#source')?.value === 'testcard' &&
                document.querySelector('#readout')?.textContent.includes('UV coverage'));
            }
          }
        },
      });
      const inks = shots.map((s) => +s.ink.toFixed(3));
      const blank = inks.length === 0 || Math.max(...inks) < MIN_INK;
      console.log(`${errors.length || blank ? '✗' : '✓'} ${p.name}  ink=${inks.join(',')}`);
      errors.forEach((e) => fail(`${p.name}: ${e}`));
      if (blank) fail(`${p.name}: blank page (ink < ${MIN_INK})`);
      if (shotsDir) shots.forEach((s, i) => writeFileSync(join(shotsDir, `${p.name.replace(/\W+/g, '_')}_${i}.png`), s.png));
    }
  } finally {
    await close();
  }
}

checkStatic();
if (!staticOnly && !pages.length) fail('No pages matched --only');
else if (!staticOnly) await checkBrowser();
console.log(failures ? `\n${failures} problem(s)` : '\nall good');
process.exit(failures ? 1 : 0);
