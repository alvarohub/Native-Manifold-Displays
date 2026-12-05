// Screenshot a page of this repository in a headless browser and report console errors.
//   node scripts/shot.mjs examples/p5/hello/ [--out /tmp/hello.png] [--delays 3000,3000] [--size 960x600]
// Writes <out> (single delay) or <out>_0.png, <out>_1.png … (several delays), prints JSON { errors, ink }.
import { writeFileSync } from 'node:fs';
import { openBrowser, visit } from './browser.mjs';

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const target = args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
if (!target) {
  console.error('usage: node scripts/shot.mjs <repo-path-or-url> [--out file.png] [--delays 3000,3000] [--size 960x600]');
  process.exit(2);
}
const out = flag('out', '/tmp/shot.png');
const delays = flag('delays', '3000').split(',').map(Number);
const [width, height] = flag('size', '960x600').split('x').map(Number);

const { browser, base, close } = await openBrowser();
try {
  const url = /^https?:/.test(target) ? target : `${base}/${target.replace(/^\//, '')}`;
  const { errors, shots } = await visit(browser, url, { delays, size: { width, height } });
  shots.forEach((s, i) => writeFileSync(shots.length === 1 ? out : out.replace(/\.png$/, `_${i}.png`), s.png));
  console.log(JSON.stringify({ errors, ink: shots.map((s) => +s.ink.toFixed(3)) }));
  process.exitCode = errors.length ? 1 : 0;
} finally {
  await close();
}
