# Roadmap

Honest list of what exists and what is next. Nothing here is promised; it is where contributions would be welcome.

## Now (v0.1)

- Framework-free core: surfaces, geodesics, curvature, imprints, particles, Life.
- p5.js addon (`dist/p5.manifold.js`, p5 2.x) with a parameter-free gallery.
- Advanced three.js and p5 studios with full GUIs.
- Smooth analytic Möbius band and Klein bottle; import any OBJ/STL.

## Next

1. **Dynamic surfaces.** The surface is currently static after `createManifoldCanvas`. The long-term goal is a surface that moves while ink, particles and cells stay attached, like the original *Möbius equalizer* (a band made of springs). That needs an `updateVertices(positions)` step that keeps the topology and gluings but refreshes the chart geometry each frame, and geodesic state that is re-traced after each update.
2. **Smaller bundle.** The p5 bundle is ~93 kB minified; tree-shaking the unused core pieces (OBJ/STL import, Life, particles) would shrink the Web Editor footprint.
3. **p5.js library listing.** Publish to npm and submit to the [p5.js libraries page](https://p5js.org/libraries/).
4. **Three.js gallery** to match the p5 one: the studios in `examples/advanced/three/` already cover imprint, particles and Life; the goal is minimal, parameter-free pages like the p5 ones.
5. **More sources for imprint**: Hershey/stroke fonts, live drawing, audio waveforms.
6. **Surface-aware drawing tools** (brush with pressure, symmetric painting on the Möbius and Klein surfaces).
7. **Games in manifold worlds.** The Geodesic pilot is already half a game. Next: Asteroids or Tetris on a torus or a Klein bottle (pieces that come back mirrored), with a switch between the outside view and the ship's own view (the pilot's ride-along camera).
8. **Manifold Tron, the PCB router** (advanced section). The first game to build, because topology decides what is possible in it.
   - *Play.* A light-cycle rides geodesics (the pilot's steering; V switches outside view / ride-along) and lays a copper track behind it. Crossing any track is a short circuit. Each level is a netlist: coloured pads to join in pairs, plus obstacles and points to collect.
   - *The lesson.* Some netlists cannot be routed without crossings on a sphere: "three houses, three utilities" (K3,3) and K5 are not planar, which is why real boards need extra layers and vias. A limited supply of **wormholes** lets the player punch a handle and turn the sphere into a torus, where both fit; fewer wormholes used, higher score. Later levels: a Klein bottle (different rules for what fits), then small real circuits (e.g. a 555 timer).
   - *Look.* Solder-mask green surface, copper tracks, silkscreen labels on the pads.
   - *What the library already gives.* Geodesic steering and trails, picking, both cameras, and cheap crossing tests (every track segment lies in one triangle, so only segments in the same face need testing). `tautPath` can drive a "hint" (shortest legal route) or a computer opponent.
   - *What is new.* The wormhole: cut two matching small disks out of the mesh and glue their rims to each other, so a track that enters one portal leaves by the other. It is purely intrinsic (charts and gluings, no 3D tube), drawn as two glowing portals.
   - *Phases.* (1) Tron, pads and short circuits on fixed worlds (sphere, torus, Klein STL), three levels. (2) Wormholes. (3) PCB look and real-circuit levels.

## Later / ideas

- Port the core to C++ for the LED-cube firmware (`firmware-lib/` is the display layer; see the [architecture](architecture.md)).
- Physical displays: see [project ideas](project/IDEAS.md).
- Texture-mapped imprint (UV from the unfold) for GPU speed on huge images.

Older, more detailed plans are in [project/](project/README.md).
