# Background: the mathematics and the design thinking

Reading order for someone who wants to know *why* the library works the way it does.

1. [MANIFOLD_DISPLAY_IDEA.md](./MANIFOLD_DISPLAY_IDEA.md): the core idea. Why a manifold display is not a texture, pixel addressing without a global flat map, local frames only, agents living on surfaces.
2. [GEODESIC_MOTION.md](./GEODESIC_MOTION.md): how a head moves on a surface: the atlas method, transition maps computed from the 3D embedding, the embedding/rendering layer.
3. [DRAWING_ON_SURFACES.md](./DRAWING_ON_SURFACES.md): what an imprint of a 2D drawing can and cannot preserve (Theorema Egregium, the Darboux frame, dead reckoning / exponential map / Fermi / projection, the four obstructions, the `{anchor, heading, scale}` frame). The user-level summary is [../imprint.md](../imprint.md).
4. [DISCRETE_TO_SMOOTH.md](./DISCRETE_TO_SMOOTH.md): the dictionary between polyhedral quantities (deficits, dihedrals, holonomy, unfoldings) and the smooth differential geometry they estimate, with convergence classes.
5. [REFERENCES.md](./REFERENCES.md): bibliography, software we learned from, related projects, asset provenance (Stanford bunny).

The technical monograph is [../../paper/NATIVE_MANIFOLD_DISPLAYS.md](../../paper/NATIVE_MANIFOLD_DISPLAYS.md): intrinsic atlas, an FBO-free native-manifold GPU pipeline, imprinting, intrinsic physics, hardware fast paths.
