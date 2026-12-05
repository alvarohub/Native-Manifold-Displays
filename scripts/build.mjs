// Bundles src/browser.js into the classic-script builds in dist/ (readable + minified, with source maps).
import { build } from 'esbuild';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { version, license } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const banner = `/*! p5.manifold v${version} | ${license} | https://github.com/alvarohub/Native-Manifold-Displays */`;

const common = {
  entryPoints: [join(root, 'src/browser.js')],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  banner: { js: banner },
  sourcemap: true,
  logLevel: 'warning',
};

await build({ ...common, outfile: join(root, 'dist/p5.manifold.js') });
await build({ ...common, minify: true, outfile: join(root, 'dist/p5.manifold.min.js') });

for (const f of ['p5.manifold.js', 'p5.manifold.min.js']) {
  console.log(`dist/${f}  ${(statSync(join(root, 'dist', f)).size / 1024).toFixed(1)} kB`);
}
