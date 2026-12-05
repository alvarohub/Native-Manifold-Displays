// Entry point of the classic-script bundle (dist/p5.manifold.js).
// Load it after p5.js: the addon registers itself, and every library export is available on `Manifold`.
import * as Manifold from './index.js';

globalThis.Manifold = Manifold;
if (globalThis.p5 && typeof globalThis.p5.registerAddon === 'function') {
  globalThis.p5.registerAddon(Manifold.manifoldAddon);
} else {
  console.warn('p5.manifold: p5 was not found; load p5.js (2.x) before p5.manifold.js');
}
