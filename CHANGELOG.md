# Changelog

## 0.1.0 (unreleased)

First public release.

- Restructured into `src/{core,ink,physics,canvas,p5,three,style}`, `examples/{p5,advanced}`, `assets/`, `docs/`.
- Landing page, live gallery of 14 p5 sketches with source, and a separate index of advanced studios.
- One three.js imprint studio for curves and pictures, with Source, Mapping and Placement controls. The former video page redirects to its test-card preset.
- `dist/p5.manifold(.min).js`: one classic `<script>` that registers the p5.js addon and exposes the `Manifold` namespace.
- p5 addon: decals and vector contours are now upright and un-mirrored (p5's WEBGL world is mirror-handed; the frame is corrected once at the p5 boundary).
- p5 addon: `createPlacement()` casts a ray through the canvas centre by default (or `{ x, y }` / an explicit ray).
- p5 addon: smooth crease-angle shading (`createManifoldCanvas(surface, { smooth: 35 })`), `kleinBottleSurface()`, smooth analytic `mobiusSurface()` (the spring-relaxed band is now `elasticMobiusSurface()`).
- `kleinBottleSurface()` is the classic "glass bottle" Klein bottle (`glassKleinMesh`): one closed, one-sided sheet. The figure-8 immersion is still available as `figure8KleinSurface()`.
- p5 addon: `await loadSurface(url)` fetches and imports an OBJ/STL; `faces: { xray: true }` blends every sheet of a translucent surface so hidden sheets and the ink on them show through.
- Core: `geodesicSearch(surface, a, b)` finds a straight geodesic between two points by multi-direction shooting plus Newton refinement (where `geodesicBetween`'s single guess often misses on a torus or Klein bottle).
- Core: `tautPath(surface, a, b)` finds the shortest path along a mesh surface as a string pulled taut through a corridor of triangles (A* over edge points, funnel algorithm, rerouting round vertices with under π of angle on the far side). It always reaches `b` if it is connected, bends only round saddle vertices, and is exact on developable pieces such as a cube's faces.
- p5 addon: `drawMarkers` draws small smooth balls instead of faceted octahedra.
- Physics: `ParticleSystem.forEachNeighbour` no longer reports phantom neighbours on saddle-shaped surfaces (torus inner ring, Klein bottles), where an unfolded chain of faces could curl back and put far-away particles next to each other. It now uses `develop(surface, faceId, R, { straight: true })`, which keeps only faces reached by straight rays from the centre. `logMap` and `distance` use the same straight unfolding by default (`{ straight: false }` restores the old one, and it is the automatic fallback when no straight ray reaches the target); the imprint unfold mode is unchanged.
- p5 addon accepts any p5 2.x (tested with 2.3.4) instead of exactly 2.3.4.
- Gallery regrouped by concept (basics, geometry, imprint, media, manifold universes, play). Each sketch explains one idea, runs on a fitting world (glass Klein bottle, Klein STL, Möbius band, cube, ball, torus) and has a few shared keys: space = next world, T = x-ray, R = restart.
- New or reworked sketches: *Curvature and paths* (Gaussian curvature / angle defect, click two points for the shortest path, the straight geodesic and the chord; E shows the mesh), *Four ways to imprint a drawing* (exp / fermi / turtle / projection, size, tears when the drawing wraps), *Spreading out* (points repelling over the surface), *Sand in a curved world* (gravity projected onto the surface), *Life in closed worlds* (torus, Klein bottle, Möbius band; click drops a glider), *SVG on a Klein bottle* (a word goes round and comes home mirrored), *Paint on a surface* (including the STL), Geodesic pilot with a ride-along camera (V), sequencer with click-to-arm.
- Removed the blob-chain clock and the surface zoo; *Curvature and paths* replaces the zoo.
- MIT license.
