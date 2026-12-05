// Same as build.mjs but rebuilds dist/ when anything under src/ changes (no dependency beyond esbuild).
import { context } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ctx = await context({
  entryPoints: [join(root, 'src/browser.js')],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  sourcemap: true,
  outfile: join(root, 'dist/p5.manifold.js'),
  logLevel: 'info',
});
await ctx.watch();
console.log('watching src/ -> dist/p5.manifold.js');
