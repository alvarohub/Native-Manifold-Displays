// MAPPING = how the flat source is carried onto the surface. Curves and pictures have different mappings;
// the keys are the same words as the `mode` option of the library and of the p5 addon.
import { imprintContours, surfacePatch, geodesicFilmstrip, gridRibbonPatch } from '../../../../src/canvas/index.js';

export const MAPPINGS = {
  curve: {
    turtle: {
      label: 'Dead reckoning',
      tip: 'Keeps every segment length and turning angle; a closed curve may not close.',
      hint: 'Follow the drawing one step and turn at a time. The closure gap shows how far the walk ends from its start.',
    },
    exp: {
      label: 'Exponential map',
      tip: 'Keeps distance and direction from the anchor; closed curves stay closed.',
      hint: 'A decal: each point at polar (r, θ) from the anchor goes to the end of the geodesic of length r and angle θ.',
    },
    fermi: {
      label: 'Fermi coordinates',
      tip: 'Keeps the distance to a baseline geodesic and the position along it.',
      hint: 'Geodesic graph paper: walk s along the baseline geodesic, then t along the perpendicular geodesic.',
    },
    projection: {
      label: 'Normal projection',
      tip: 'Nothing intrinsic is kept: the shadow of a slide projector.',
      hint: 'Lays the curve on the anchor’s tangent plane and casts every point along the normal; points that miss are dropped.',
    },
    all: {
      label: 'All three, overlaid',
      tip: 'Dead reckoning, exponential map and Fermi coordinates drawn together to compare them.',
      hint: 'Dead reckoning, exponential map and Fermi coordinates overlaid, to compare what each one keeps.',
    },
  },
  picture: {
    geodesic: {
      label: 'Geodesic unfold',
      tip: 'Unfolds the triangles around the anchor one by one; works on any surface (default).',
      hint: 'Unfolds the triangles around the anchor one by one: works on any surface, the stretch sits at the curvature.',
    },
    unfold: {
      label: 'Strict unfold',
      tip: 'An exact isometry; only for developable regions (K = 0).',
      hint: 'An exact isometry for developable regions (K = 0): flat, or folded like a cube without covering a corner.',
    },
    projection: {
      label: 'Normal projection',
      tip: 'Nothing intrinsic is kept: orthogonal projection from the anchor’s tangent plane.',
      hint: 'Orthogonal projection from the anchor’s tangent plane onto the facing triangles.',
    },
    filmstrip: {
      label: 'Filmstrip',
      tip: 'One frame per tile, parallel-transported along a baseline geodesic (time trail).',
      hint: 'A time trail: tiles parallel-transported along the baseline geodesic, each showing the feed a bit earlier.',
    },
    ribbon: {
      label: 'Ribbon',
      tip: 'Wraps the picture around a whole quad-grid band or strip.',
      hint: 'Wraps the picture around a whole band (Möbius, torus…); on other surfaces it becomes a filmstrip.',
    },
  },
};

export const DEFAULT_MAPPING = { curve: 'turtle', picture: 'geodesic' };

// Curve mappings draw one or more "imprint modes" of the library ('all' overlays three of them).
export const CURVE_MODES = {
  turtle: ['turtle'],
  exp: ['exp'],
  fermi: ['fermi'],
  projection: ['projection'],
  all: ['turtle', 'exp', 'fermi'],
};

// Grid (nu, nv) of each ribbon-capable preset, matching its generator's layout (faces = 2·nu·nv).
const RIBBON_DIMS = {
  torus: (d) => [12 * (d + 1), 6 * (d + 1)],
  twistedTriTorus: (d) => [18 * (d + 1), 6 * (d + 1)],
  mobius: (d) => [24 * (d + 1), 2 * (d + 1)],
  mobiusElastic: (d) => [24 * (d + 1), 2 * (d + 1)],
};

export const ribbonDims = (meshKey, detail) => RIBBON_DIMS[meshKey]?.(detail) ?? [0, 0];

// The ribbon wraps whole bands only; any other surface falls back to a filmstrip.
export function ribbonCapable(surface, meshKey, detail) {
  const [nu, nv] = ribbonDims(meshKey, detail);
  return !!nu && surface.faces.length === 2 * nu * nv;
}

// ---------------------------------------------------------------- curves

// Imprint planar `contours` with each mode of the mapping. Returns the drawn layers plus the closure gaps.
export function curveStrokes(surface, frame, contours, mapping) {
  const layers = [];
  const gaps = [];
  let dropped = 0;
  for (const mode of CURVE_MODES[mapping]) {
    const res = imprintContours(surface, frame, contours, { mode });
    layers.push({ mode, segments: res.segments, contours: res.contours });
    gaps.push(...res.gaps);
    dropped += res.dropped;
  }
  const gapMean = gaps.length ? gaps.reduce((s, g) => s + g.gap, 0) / gaps.length : 0;
  return { layers, gaps, gapMean, dropped };
}

// ---------------------------------------------------------------- pictures

// Textured triangles of a picture mapping. `frame.scale` must be 1 here: sizes are given as `width`/`height`.
// Returns { pieces: [{ triangles }], uvPerTile, borders, coverage } — `pieces` are textured separately
// (filmstrip tiles show delayed frames), `uvPerTile` means u runs over [tile, tile + 1] (ribbon).
export function pictureGeometry(surface, frame, p) {
  const { mapping, width, height, tiles, stripCoverage, ribbonOffset, meshKey, detail } = p;
  const split = (triangles, count) =>
    Array.from({ length: count }, (_, i) => ({ triangles: triangles.filter((t) => t.tileIndex === i) }));
  if (mapping === 'filmstrip') {
    const strip = geodesicFilmstrip(surface, frame, { count: tiles, width, height, gap: 0.04, mode: 'geodesic' });
    return { pieces: split(strip.triangles, strip.patches.length), uvPerTile: false, borders: strip.borderSegments, coverage: 1 };
  }
  if (mapping === 'ribbon') {
    const [nu, nv] = ribbonDims(meshKey, detail);
    const ribbon = gridRibbonPatch(surface, {
      nu,
      nv,
      tilesU: tiles,
      uOffset: ribbonOffset,
      vCoverage: stripCoverage,
      fallbackFrame: frame,
      fallbackWidth: width,
      fallbackHeight: height,
    });
    if (ribbon.mode === 'ribbon') {
      return { pieces: [{ triangles: ribbon.triangles }], uvPerTile: true, borders: ribbon.borderSegments, coverage: 1 };
    }
    return { pieces: split(ribbon.triangles, ribbon.patches.length), uvPerTile: false, borders: ribbon.borderSegments, coverage: 1 };
  }
  const patch = surfacePatch(surface, frame, { width, height, mode: mapping });
  return { pieces: [{ triangles: patch.triangles }], uvPerTile: false, borders: patch.borderSegments, coverage: patch.coverage };
}
