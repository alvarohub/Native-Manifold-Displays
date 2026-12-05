# Handoff — session 3 (2026-10-23 → 2026-10-24)

Repo: `alvarohub/Native-Manifold-Displays`, branch `main`.
Local server (from repo root): `python3 -m http.server 8001`.
Tests: `node tests/run.mjs` (`76 passed, 0 failed` + `atlas-selftest.mjs`).

---

## 1. Current Repository & Demo Structure

All demos and renderer-specific helpers are now cleanly separated into [`demos/p5js/`](demos/p5js/), [`demos/threeJS/`](demos/threeJS/), and renderer-agnostic [`demos/shared/`](demos/shared/):

```text
demos/
  p5js/
    hello/              Classic setup()/draw() moving p5.Graphics shapes on a cube
    gallery/            Circle on cube, p5 text on torus, SVG & font outlines on torus
    pilot/              Dual instance-mode turtle stroke & folded rectangle
    life/               Game of Life on quad grids + Klein_Bottle.stl quads + Bunny triangles
    imprint/            Full Imprint Studio (turtle, exp, Fermi, L-systems, Darboux/OBJ export)
    particles/          Geodesic particles, surface repulsion, annealing, trails, geodesic links
    blobchain-clock/    M8: Live clock (HH:MM:SS) & text as closed surface spring-particle chains
    sequencer/          Railed (parallel to cells) vs. Unrailed (geodesic) topological sequencer
    shared/             p5Start.js, p5Sketch.js, p5Sketch.css
  threeJS/
    particles/          Demo D1 (Three.js host)
    imprint/            Demo D2 (Three.js host)
    life/               Game of Life (Three.js host)
    shared/             viewer.js, surfaceView.js, surfaceRenderer.js, fatLines.js, ballControls.js
  shared/               Renderer-independent shared modules:
                        meshes.js, surfaceStyle.js, surfacePanel.js, appearance.js, life.js, surfaces.js
  assets/
    bunny.obj           Bundled Stanford bunny (3,674 triangles)
  Klein_Bottle.stl      Bundled Klein bottle STL (35,962 triangles -> 17,763 merged quad cells)
```

---

## 2. What Landed in Session 3

### 2.1 Curated Surface Catalog & Geometry Primitives ([manifold-core/src/mesh.js](../../../src/core/mesh.js), [demos/shared/meshes.js](../../../examples/advanced/shared/meshes.js))
The surface selector menu (`MENU_GROUPS` in `demos/shared/meshes.js`) is unified across all `Three.js` and `p5.js` demos and organized into 4 categories separated by `<hr>` dividers:
1. **Closed Polyhedra & Genus-0 Surfaces:**
   - **Icosphere** (`icosphereMesh(5, 1.2)`, fixed subdivision 5, 20,480 triangles).
   - **Tetrahedron** (`tetrahedronMesh(1.1)`, fixed resolution).
   - **Cube** (`cubeMesh(2, 1 + d)`).
   - **Dodecahedron** (`dodecahedronMesh(1.2)`, fixed resolution).
   - **Stellated dodecahedron** (`stellatedDodecahedronMesh(1.2)`: Kepler–Poinsot small stellated boundary manifold with 12 golden-triangle pentagonal pyramids, $V = 32, E = 90, F = 60, \chi = 2$).
   - **Stanford bunny** (`demos/assets/bunny.obj`, 3,674 triangles).
2. **Toroidal / Genus-1 Surfaces:**
   - **Torus** (`torusMesh`).
   - **Triangular section torus (twisted)** (`twistedTriTorusMesh`: equilateral triangle cross-section swept around a circle with a $120^\circ$ one-third twist per revolution — the *Umbilic Bracelet* — so all 3 flat sides and 3 ridges join into a single continuous spiraling band, $\chi = 0$).
3. **Non-Orientable Surfaces:**
   - **Möbius band (paper)** (`elasticMobiusMesh`: direct port of Alvaro's `MoebiusHumanEqualizer/moebiusElasticPamelBand_5` `createMoebiusMesh.pde` — a vertical spoke `uz` rotated by `rotateY(u/2)` then `rotateZ(u)`, relaxed with spoke/diagonal rest lengths, taut rim springs, and short-range vertex repulsion so spokes tilt along the tangent and eliminate the flat washer flare without corrugation; plus exact Darboux-integrated `paperMobiusMesh` with `isometryError < 1e-13`).
   - **Klein bottle** (`demos/Klein_Bottle.stl`: loaded via `importMesh` and paired into **17,763 quad cells (`98.8%` of triangles)** via `pairCoplanarQuads` / `pairMeshQuads`, suppressing all internal coplanar diagonals so both `Life` and `Sequencer` run on rectangular quad cells).
4. **Custom Import:**
   - **`Load .obj / .stl…`** directly in the dropdown menu (in addition to the button and window drag-and-drop).
- Removed the extrinsic `projection` mode from the Imprint Studio mode dropdown (`turtle`, `exp`, `fermi`, and `all three, overlaid`).

### 2.2 `p5-manifold` Expansion, GPU Performance Overhaul & Nearest-Shell Translucency ([p5-manifold/index.js](../../../src/p5/index.js))
1. **Direct `Float32Array` GPU Buffers (`_patchRendererBuffers`, `_buildLineGeometry`, `drawMarkers`):**
   - Eliminated `p5.js` `2.3.4`'s `ShapeBuilder` / `beginShape()` / `_vToNArray` (`flatMap`) / `_edgesToVertices()` CPU bottlenecks by feeding pre-built `Float32Array`s directly into `p5.Geometry` (`vertices._flatFloat32`, `vertexNormals._flatFloat32`, `vertexColors`, `lineVertices`, `lineTangentsIn`, `lineTangentsOut`, `lineSides`, `lineVertexColors`).
   - Added `display.drawMarkers(markers, { radius, color, opacity })` and batched `_ensureVertexGeometry()`, collapsing 100–17,979 individual `p.sphere()` draw calls into **1 single `p.model()` WebGL draw call per frame**.
2. **4-Pass Nearest-Shell Translucency in `display.draw({ faces, edges, vertices, overlay })`:**
   - Wrapped `p._renderer._applyColorBlend` (which in `p5 2.3.4` otherwise forces `gl.depthMask(true)` even when blending!) and implemented the 4-pass Nearest-Shell pipeline:
     1. Support depth pre-pass (`colorMask(false)`, `depthMask(true)`, `depthFunc(LESS)`, `polygonOffset(1, 2)`).
     2. Rear overlays (`depthFunc(GREATER)`, `depthMask(false)`).
     3. Nearest translucent surface shell (`depthFunc(LEQUAL)`, `depthMask(false)`) — shades only the frontmost visible shell (zero triangle-sorting blotches) and attenuates rear overlays by $(1 - \alpha)$.
     4. Front overlays (`depthFunc(LEQUAL)`, `depthMask(true)`).
3. **Bounded `GeodesicDisk` Cache & Binary Min-Heap ([manifold-core/src/geodesic.js](../../../src/core/geodesic.js), [manifold-physics/src/particles.js](../../../src/physics/particles.js)):**
   - Replaced the $O(F^2)$ `queue.splice` in `GeodesicDisk.build()` with a binary min-heap.
   - Bounded `surface._disks` by total cached face entries (`maxDiskEntries = 120000`, `< 10 MB` RAM) so high-resolution meshes (`icosphere(5)` with 20,480 faces, `Klein_Bottle.stl` with 35,962 faces) never cause browser OOM reloads.
   - Reused per-particle local unfolded disks within `0.18` surface units on dense meshes ($F > 3,000$), speeding up `icosphere(5)` particle physics by ~30x.

### 2.3 Unified `Manifold surface` Panel & Observer-Locked Scene Spotlights ([demos/shared/surfaceStyle.js](../../../src/style/surfaceStyle.js), [demos/shared/surfacePanel.js](../../../examples/advanced/shared/surfacePanel.js))
- Added a shared **`Spotlights`** section (`count` 1–3, `intensity`, `cone angle`, `azimuth`, `ambient`, plus key-light color swatch) to `surfacePanel`, shared by all `Three.js` and `p5.js` demos.
- Locked spotlight positions and directions to the **observer (camera / eye space)**:
  - In `Three.js` ([demos/threeJS/shared/surfaceView.js](../../../src/three/surfaceView.js)), `this.lightGroup` copies `camera.quaternion` in `solid.onBeforeRender`.
  - In `p5.js` ([p5-manifold/index.js](../../../src/p5/index.js)), `applyLighting()` pre-multiplies observer-frame spotlight vectors by $R^T$ of `uViewMatrix`, canceling `orbitControl()` rotation so spotlights stay fixed relative to the viewer.

### 2.4 Railed vs. Unrailed Sequencer & Non-Orientable Seam Gluing ([demos/p5js/sequencer/](demos/p5js/sequencer/), [demos/shared/surfaces.js](../../../examples/advanced/shared/surfaces.js))
- Added `buildCellRails(mesh, cellOf)` in `demos/shared/surfaces.js` using **undirected** edge keys (`a < b ? `${a},${b}` : `${b},${a}``) so orientation-reversing seams (Möbius band, Klein bottle) glue seamlessly without false boundary bounces.
- Added **`head motion`** selector in `demos/p5js/sequencer/`:
  - **`railed (parallel to cell borders)`**: Heads run down the center of each quad lane parallel to the cell borders (`inSide -> (inSide + 2) % 4`). On the Möbius band, a head in lane $j$ crosses the seam into the mirrored lane $\text{nv} - 1 - j$ after 1 tour and returns to lane $j$ after 2 tours.
  - **`unrailed (free straightest geodesic)`**: Heads release from the cell rails along their current tangent vector and follow `surface.trace`.
- Armed cells flash with a high-contrast emissive burst + bright white 3D border outline whenever a head passes over them.

---

## 3. Strategic Decision & Next Steps for Session 4

### 3.1 Division of Labor: `Three.js` for Full Interactive Studios vs. `p5.js` for Minimal Idiomatic Examples
To avoid doing everything twice and to play to each tool's actual strength:
1. **Perfect the full-featured interactive demos/studios in `Three.js` (`demos/threeJS/`):**
   - `Three.js` has native GPU instancing, custom screen-space wide lines (`FatSegments`), PBR materials/spotlights, `BallControls`, and effortless 60 FPS performance on 35k-triangle meshes.
   - All rich, multi-control interactive applications (Particles D1, Imprint D2, Life, Sequencer, Blobchain Clock, and the full Video/Webcam Studio with the `Manifold surface` + `Spotlights` panel) should be perfected in **`Three.js` first**.
2. **Keep `p5.js` (`demos/p5js/`) as short, idiomatic 30–60 line `setup()` / `draw()` library examples:**
   - Creative coders looking at `p5-manifold` examples want concise, readable `setup()` / `draw()` sketches (like `demos/p5js/hello/sketch.js` and `demos/p5js/gallery/`), **not** 400-line DOM control panels.
   - For new features (like webcam imprinting), the `p5.js` counterpart should be a minimal ~35-line `setup()` / `draw()` example (`cam = createCapture(VIDEO); display.imprint(cam, { placement, width })`) with zero DOM boilerplate.

### 3.2 Next Immediate Task: Live Video / Webcam & Image Imprint Demo
1. **Primary Full Demo in `Three.js` (`demos/threeJS/video/`) + Minimal 35-line `p5.js` Example (`demos/p5js/gallery/video.html`):**
1. **Already Working in `p5-manifold` (`display.imprint(imageOrVideo, { placement, width, height, mode })`):**
   - `display.imprint()` in [p5-manifold/index.js](../../../src/p5/index.js) accepts any `p5.Image`, `p5.Graphics`, or `p5.MediaElement` (`createCapture(VIDEO)`), clips the surface triangles around `placement` to a `width × height` patch in surface units (`surfacePatch` in [manifold-canvas/patch.js](../../../src/canvas/patch.js)), assigns `(u, v) ∈ [0, 1]²`, and renders the textured triangles over the depth-biased support mesh.
   - As `placement.advance(ds)` or `placement.translate(dx, dy)` moves across the surface:
     - Across polyhedral creases (cube, dodecahedron, stellated dodecahedron, paper Möbius), `mode: 'unfold'` folds the live video frame isometrically with zero stretching.
     - Across non-orientable seams (Möbius band, Klein bottle), `frame.hand` flips (`+1 <-> -1`), so the live video feed **comes back mirrored** after one loop around the Möbius band!
2. **Planned Enhancement to `surfacePatch` ([manifold-canvas/patch.js](../../../src/canvas/patch.js)) for Large Curved Patches:**
   - Currently `surfacePatch` supports `mode: 'unfold'` (exact isometry on locally flat/developable patches; rejects interior cone vertices) and `mode: 'projection'` (orthographic tangent-plane projection; limited to the visible front hemisphere `dot(face.n, root.n) > 0`).
   - For wrapping a large live video feed smoothly around curved surfaces ($K \neq 0$, such as the torus, Möbius band, or Stanford bunny) or across gentle mesh vertices without failing cone/horizon checks, add an intrinsic **`mode: ' geodesic'` / `'unfold-relaxed'`** option in `surfacePatch`:
     - Uses `surface.develop(root.id, radius)` to map neighboring triangle vertices into the anchor's 2D tangent chart via composed edge transitions $(M, t)$ **without throwing on nonzero vertex angle deficits**, assigning `(u, v)` from the unfolded coordinates and clipping to `[0, 1]²` per triangle!
     - Also optionally support **Full-Strip / Ribbon UV Mode** on quad-grid manifolds (Möbius band, torus, twisted triangular torus, cube — directly echoing `MoebiusHumanEqualizer/moebiusElasticPamelBand_5`), where the live webcam feed or multiple video slices wrap continuously around the entire manifold strip!
3. **Interactive Controls for the Video Imprint Demo:**
   - **Video / Image Source:** Live Webcam (`createCapture(VIDEO)` with graceful fallback to a procedural animated canvas if no camera permission), sample video loop, or drag-and-drop image/video file.
   - **Mapping Mode:**
     - *Moving Decal / Stamp* (steerable `placement` with size `width`, aspect ratio, heading angle, geodesic slide speed, and click-to-place via `display.pick`).
     - *Full-Band / Strip Wrap* (continuous UV ribbon along quad-grid surfaces like the Möbius band or twisted torus).
   - **Shared `Manifold surface` Panel:** Full surface selector, curvature/plain coloring, feature edges, and observer-locked spotlights.
