# Contributing

Thanks for looking. This project is MIT-licensed; by contributing you agree your work is released under the same licence.

## Set up

```bash
git clone https://github.com/alvarohub/Native-Manifold-Displays.git
cd Native-Manifold-Displays
npm install        # esbuild (bundler) and playwright (optional, for screenshots/smoke tests)
npx playwright install chromium   # once, before the first browser smoke test
npm run serve      # static server on http://localhost:8000 (no build step needed for examples)
```

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests for the geometry, simulations, drawing model and adapters (Node only) |
| `npm run build` | Bundle `src/browser.js` → `dist/p5.manifold(.min).js` |
| `npm run watch` | Rebuild on change |
| `npm run smoke` | Static link check + headless-browser run of every page; fails on any console error |
| `node scripts/shot.mjs examples/p5/hello/ --out /tmp/hello.png --delays 2000` | Screenshot a page and print `{"errors":[],"ink":[…]}` |

`dist/` is committed (GitHub Pages and CDN users load it directly), so **rebuild before committing any change under `src/`**.

## Where things go

See [architecture](docs/architecture.md). The rules of thumb:

- `src/core`, `src/ink`, `src/physics`, `src/canvas` must stay free of the DOM, p5 and three.js. `physics` imports nothing else; `canvas` may import `ink` and `core`.
- `src/p5` and `src/three` are the renderer adapters.
- New maths gets a unit test in `tests/` (`node tests/run.mjs` must stay green).

## Adding a gallery example

1. Copy `examples/p5/hello/` to `examples/p5/<your-name>/`.
2. Follow the rules in the [authoring guide](examples/p5/README.md): global mode, no GUI, window-sized canvas, `display.fitView()`, time-based animation, `try/catch` around walks and imprints, local scripts only (no root-absolute URLs: the site is served from a sub-path).
3. Add an entry (group, title, one-line blurb, the concept it shows, keys) to [`examples/p5/manifest.json`](examples/p5/manifest.json). The gallery page and the smoke test both read it.
4. Check it:
   ```bash
   node scripts/shot.mjs examples/p5/<your-name>/ --out /tmp/x.png --delays 2000,5000
   npm run smoke -- --only <your-name>
   ```
   There must be no errors, the `ink` value should be above ~0.02 (something is actually drawn), and any text must read correctly (not mirrored).

## Pull requests

- Keep them focused; describe the visible change; attach a screenshot for anything visual.
- Run `npm test` and `npm run smoke` before opening.
- Update the docs and `CHANGELOG.md` when you change behaviour.

## Reporting bugs

Open an issue with the surface, the call you made, and the console output. A failing 10-line sketch is the best report.
