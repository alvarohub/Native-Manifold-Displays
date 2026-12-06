import {
  ManifoldCanvas,
  SurfacePlacement,
  surfacePatch,
  projectContours,
  imprintContours,
  unprojectRay,
} from '../canvas/index.js';
import { validatedFrame } from '../canvas/placement.js';
import {
  Surface,
  cubeMesh,
  torusMesh,
  twistedTriTorusMesh,
  icosphereMesh,
  tetrahedronMesh,
  dodecahedronMesh,
  stellatedDodecahedronMesh,
  mobiusBandMesh,
  elasticMobiusMesh,
  paperMobiusMesh,
  kleinBottleMesh,
  glassKleinMesh,
  importMesh,
  surfaceEdges,
  gaussianCurvature,
  meanCurvature,
} from '../core/index.js';
import { add3, scl3 } from '../core/vec.js';
import { makeFrame, parseSVGPath, contoursFromCommands, contoursBBox, transformContours } from '../ink/index.js';
import { surfaceSettings, scalarRange, edgeOpacity, computeSpotLights } from '../style/surfaceStyle.js';

export const P5_VERSION = '2.3.4';

// p5's WEBGL world is mirror-handed (screen y points DOWN, z toward the viewer), so the library's
// "left of heading" is screen-up for a viewer outside the surface only after flipping the frame's
// handedness. Doing it once at this boundary keeps decals and contours upright and un-mirrored.
const p5Frame = (frame) => ({ ...frame, hand: -(frame.hand ?? 1) });

// Unit octahedron (8 triangles, 24 corners) for the batched per-vertex glyphs (style.vertices).
const OCTA_VERTS = [
  [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
];
const OCTA_TRIS = [
  [0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4],
  [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5],
];
const OCTA_NORMALS = OCTA_TRIS.map(([a, b, c]) => {
  const nx = (OCTA_VERTS[a][0] + OCTA_VERTS[b][0] + OCTA_VERTS[c][0]) / Math.sqrt(3);
  const ny = (OCTA_VERTS[a][1] + OCTA_VERTS[b][1] + OCTA_VERTS[c][1]) / Math.sqrt(3);
  const nz = (OCTA_VERTS[a][2] + OCTA_VERTS[b][2] + OCTA_VERTS[c][2]) / Math.sqrt(3);
  return { x: nx, y: ny, z: nz };
});

// Unit ball for drawMarkers: an icosahedron split once (80 triangles, 240 corners) with smooth normals, so
// markers shade as round balls rather than faceted gems. Flat list of corner positions (also the normals).
const BALL = (() => {
  const t = (1 + Math.sqrt(5)) / 2;
  const v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
  const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const unit = (p) => p.map((c) => c / Math.hypot(...p));
  const mid = (a, b) => unit(a.map((c, i) => c + b[i]));
  const corners = [];
  for (const [a, b, c] of f) {
    const [A, B, C] = [v[a], v[b], v[c]].map(unit);
    const [ab, bc, ca] = [mid(A, B), mid(B, C), mid(C, A)];
    corners.push(A, ab, ca, ab, B, bc, ca, bc, C, ab, bc, ca);
  }
  return Float32Array.from(corners.flat());
})();
const BALL_CORNERS = BALL.length / 3;

function hslToRgb(h, s, l) {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h * 12) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}

export function mappedColorRGB(value, range, map) {
  if (!Number.isFinite(value) || !range) return [0x7f / 255, 0x8a / 255, 0x9c / 255];
  const t = Math.max(0, Math.min(1, (value - range[0]) / (range[1] - range[0])));
  if (map === 'sequential') return hslToRgb(0.66 * (1 - t), 0.85, 0.3 + 0.4 * t);
  const x = 2 * t - 1;
  return x < 0 ? [1 + 0.45 * x, 1 + 0.38 * x, 1] : [1, 1 - 0.75 * x, 1 - 0.9 * x];
}

function rgbStyle([r, g, b]) {
  return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const P5_DEFAULT_STYLE = {
  faces: { visible: true, color: '#34465c', opacity: 1, xray: false, source: 'plain', map: 'diverging', range: null },
  edges: { visible: true, color: '#8196b1', opacity: 1, width: 1, mode: 'feature', angle: 20, fade: 10, source: 'plain' },
  vertices: { visible: false, color: '#ffd27b', opacity: 0.8, size: 0.015, source: 'deficit', map: 'diverging', range: null },
  lights: { visible: true, color: '#fff4e0', opacity: 1, count: 2, intensity: 1.4, angle: 42, azimuth: 35, ambient: 0.55 },
};

// Explicit registration: p5.registerAddon(manifoldAddon), before creating sketches.
export function manifoldAddon(p5, fn, lifecycles) {
  if (!String(p5.VERSION).startsWith('2.')) {
    throw new Error(`p5.manifold needs p5 2.x (tested with ${P5_VERSION}); received ${p5.VERSION}`);
  }
  const owners = new WeakMap();
  fn.cubeSurface = (size = 2, div = 1) => Surface.fromMesh(cubeMesh(size, div), { name: 'cube' });
  fn.torusSurface = (major = 1.4, minor = 0.5, nu = 64, nv = 32) =>
    Surface.fromMesh(torusMesh(major, minor, nu, nv), { name: 'torus' });
  fn.icosphereSurface = (subdivisions = 5, radius = 1.2) =>
    Surface.fromMesh(icosphereMesh(subdivisions, radius), { name: 'icosphere' });
  fn.tetrahedronSurface = (size = 1.1) => Surface.fromMesh(tetrahedronMesh(size), { name: 'tetra' });
  fn.dodecahedronSurface = (radius = 1.2) => Surface.fromMesh(dodecahedronMesh(radius), { name: 'dodeca' });
  fn.stellatedDodecahedronSurface = (radius = 1.2) =>
    Surface.fromMesh(stellatedDodecahedronMesh(radius), { name: 'stellated' });
  fn.twistedTriTorusSurface = (R = 1.2, r = 0.46, nu = 72, nvPerSide = 6, thirdTwists = 1) =>
    Surface.fromMesh(twistedTriTorusMesh(R, r, nu, nvPerSide, thirdTwists), { name: 'twistedTriTorus' });
  fn.mobiusSurface = (R = 1.1, w = 0.5, nu = 96, nv = 8) =>
    Surface.fromMesh(mobiusBandMesh(R, w, nu, nv, 1), { name: 'mobius' });
  fn.elasticMobiusSurface = (R = 1.5, w = 0.8, nu = 96, nv = 8) =>
    Surface.fromMesh(elasticMobiusMesh(R, w, nu, nv), { name: 'mobiusElastic' });
  fn.paperMobiusSurface = (L = 7, w = 0.6, nu = 64) =>
    Surface.fromMesh(paperMobiusMesh(L, w, nu), { name: 'mobiusPaper' });
  fn.kleinBottleSurface = (nu = 144, nv = 36, options) =>
    Surface.fromMesh(glassKleinMesh(nu, nv, options), { name: 'klein' });
  fn.figure8KleinSurface = (R = 1.0, r = 0.4, nu = 96, nv = 36) =>
    Surface.fromMesh(kleinBottleMesh(R, r, nu, nv), { name: 'kleinFigure8' });
  fn.importSurface = (filename, data, options) => {
    const { mesh, report } = importMesh(filename, data, options);
    return { surface: Surface.fromMesh(mesh, { name: filename }), mesh, report };
  };
  fn.loadSurface = async (url, options) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
    const filename = decodeURIComponent(new URL(url, document.baseURI).pathname.split('/').pop());
    return fn.importSurface(filename, await response.arrayBuffer(), options);
  };
  fn.svgContours = (path, { width = 1 } = {}) => {
    if (!Number.isFinite(width) || width <= 0) throw new Error('SVG contour width must be positive');
    const commands = parseSVGPath(path);
    const xs = commands.flatMap((c) => ['x', 'x1', 'x2'].filter((k) => Number.isFinite(c[k])).map((k) => c[k]));
    const span = Math.max(...xs) - Math.min(...xs);
    if (!(span > 0) || !Number.isFinite(span)) throw new Error('SVG path must have finite nonzero width');
    const contours = contoursFromCommands(commands, { step: span / 80, flipY: true, curveSegments: 12 });
    if (!contours.length) throw new Error('SVG path contains no contours');
    const bounds = contoursBBox(contours);
    if (!(bounds.width > 0)) throw new Error('SVG path must have nonzero width');
    return transformContours(contours, { dx: -bounds.cx, dy: -bounds.cy, scale: width / bounds.width });
  };

  class P5ManifoldCanvas extends ManifoldCanvas {
    constructor(sketch, surface, options = {}) {
      const frame = options.frame ?? makeFrame(surface.centroid(surface.faces[0].id));
      super(surface, { frame });
      this.sketch = sketch;
      this.customLabel = options.customLabel ?? null;
      this._settings = surfaceSettings(options.style ?? {}, P5_DEFAULT_STYLE);
      // Shading: faces bending less than this many degrees share smooth normals (false = faceted).
      this._smoothAngle = options.smooth === false ? 0 : Number.isFinite(options.smooth) ? options.smooth : 35;
      if (this._settings.faces.source === 'custom' && !this.customLabel) {
        throw new Error('This surface view has no demo colour provider');
      }
      this.listeners = new Set();
      this._lastMV = null;
      this._lastP = null;
      this._initSurfaceState(surface);
    }

    _initSurfaceState(surface) {
      this._freeGeometries();
      this.allEdges = surfaceEdges(surface);
      this.edges = this.allEdges.filter((e) => e.angle === null || e.angle > 1e-7);
      this.fields = new Map();
      this.customColors = null;
      this._faceGeom = null;
      this._faceColorsDirty = true;
      this._edgeGeom = null;
      this._edgeGeomKey = '';
      this._vertexGeom = null;
      this._vertexGeomKey = '';
      this._faceIndexById = new Map(surface.faces.map((f, i) => [f.id, i]));
    }

    _freeGeometries() {
      const p = this.sketch;
      if (typeof p?.freeGeometry === 'function') {
        if (this._faceGeom) p.freeGeometry(this._faceGeom);
        if (this._edgeGeom) p.freeGeometry(this._edgeGeom);
        if (this._vertexGeom) p.freeGeometry(this._vertexGeom);
        if (this._markerGeom) p.freeGeometry(this._markerGeom);
      }
      this._faceGeom = null;
      this._edgeGeom = null;
      this._vertexGeom = null;
      if (this._dynLineGeom && typeof p?.freeGeometry === 'function') p.freeGeometry(this._dynLineGeom);
      this._dynLineGeom = null;
    }

    get settings() {
      this.assertActive();
      return structuredClone(this._settings);
    }

    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }

    notify() {
      const snap = structuredClone(this._settings);
      for (const listener of this.listeners) listener(snap);
    }

    setOptions(patch) {
      this.assertActive();
      const next = surfaceSettings(patch, this._settings);
      if (next.faces.source === 'custom' && !this.customLabel) {
        throw new Error('This surface view has no demo colour provider');
      }
      if (patch.faces) this._faceColorsDirty = true;
      if (patch.edges) this._edgeGeomKey = '';
      if (patch.vertices) this._vertexGeomKey = '';
      this._settings = next;
      this.notify();
      return this;
    }

    setSurface(surface, { frame } = {}) {
      this.assertActive();
      if (!surface?.mesh || !surface.vertices) throw new Error('ManifoldCanvas requires an embedded mesh Surface');
      this.surface = surface;
      this._paths = [];
      this._initSurfaceState(surface);
      this.setFrame(frame ?? makeFrame(surface.centroid(surface.faces[0].id)));
      this.notify();
      return this;
    }

    scalarValues(source) {
      this.assertActive();
      if (!this.fields.has(source)) {
        const s = this.surface;
        let values;
        switch (source) {
          case 'K':
            values = gaussianCurvature(s);
            break;
          case 'H':
            values = s.orientationConsistent ? meanCurvature(s) : new Float64Array(s.vertices.length).fill(NaN);
            break;
          case 'deficit':
            values = s.vertices.map((v) => (v.boundary ? NaN : 2 * Math.PI - v.angleSum));
            break;
          case 'field':
            values = s.vertices.map(
              ({ position: p }) => Math.sin(4 * p[0]) * Math.cos(3 * p[2]) + 0.5 * Math.sin(5 * p[1]),
            );
            break;
          default:
            throw new Error(`Unknown surface scalar field: ${source}`);
        }
        this.fields.set(source, values);
      }
      return this.fields.get(source);
    }

    legend(part) {
      this.assertActive();
      const settings = this._settings[part];
      if (!this.surface || ['plain', 'custom'].includes(settings.source)) return null;
      const values = this.scalarValues(settings.source);
      return {
        range: scalarRange(values, settings.map, settings.range),
        missing: Array.from(values).filter((v) => !Number.isFinite(v)).length,
        colors: Array.from({ length: 17 }, (_, i) => rgbStyle(mappedColorRGB(i / 16, [0, 1], settings.map))),
      };
    }

    // Accepts either:
    //  - 12 * F numbers (RGBA in [0,1] per triangle corner, matching SurfaceView.setFaceColors)
    //  - 4 * F numbers (RGBA in [0,1] per face)
    //  - F hex strings ('#rrggbb' per face)
    // Register and select a provider on first use. Subsequent uploads respect the appearance panel.
    setFaceColors(colors) {
      this._storeFaceColors(colors);
      if (!this.customLabel) {
        this.customLabel = 'Custom face colours';
        this.setOptions({ faces: { source: 'custom' } });
      }
      return this;
    }

    _storeFaceColors(colors) {
      this.assertActive();
      const F = this.surface.faces.length;
      if (!colors) throw new Error('Face colours are required');
      if (colors.length === F * 12) {
        for (let i = 0; i < colors.length; i++) {
          const v = colors[i];
          if (!Number.isFinite(v) || (i % 4 === 3 && (v < 0 || v > 1))) {
            throw new Error('Demo face colours must contain finite RGBA per triangle corner (alpha in [0,1])');
          }
        }
        this.customColors = Float32Array.from(colors);
        this._faceColorsDirty = true;
        return this;
      }
      if (colors.length === F * 4) {
        const out = new Float32Array(F * 12);
        for (let f = 0; f < F; f++) {
          const r = colors[4 * f];
          const g = colors[4 * f + 1];
          const b = colors[4 * f + 2];
          const a = colors[4 * f + 3];
          if (![r, g, b, a].every(Number.isFinite) || a < 0 || a > 1) {
            throw new Error('Per-face RGBA colours must be finite with alpha in [0,1]');
          }
          for (let k = 0; k < 3; k++) out.set([r, g, b, a], 12 * f + 4 * k);
        }
        this.customColors = out;
        this._faceColorsDirty = true;
        return this;
      }
      if (colors.length === F && typeof colors[0] === 'string') {
        const out = new Float32Array(F * 12);
        for (let f = 0; f < F; f++) {
          if (!/^#[\da-f]{6}$/i.test(colors[f])) throw new Error('Hex face colour must be #rrggbb');
          const [r, g, b] = hexToRgb(colors[f]);
          for (let k = 0; k < 3; k++) out.set([r, g, b, 1], 12 * f + 4 * k);
        }
        this.customColors = out;
        this._faceColorsDirty = true;
        return this;
      }
      throw new Error('Demo face colours must contain finite RGBA per triangle corner (alpha in [0,1])');
    }

    // Where the decal sits and how it is oriented. With no ray, aim through pixel (x, y) (default:
    // the canvas centre) with the heading along screen-right, so decals are upright on screen.
    // Pass { origin, direction, heading } to choose an explicit ray instead.
    createPlacement({ x, y, scale = 1, ...ray } = {}) {
      this.assertActive();
      if (ray.origin) return SurfacePlacement.fromRay(this.surface, { scale, ...ray });
      const p = this.sketch;
      const view = this.pickRay(x ?? p.width / 2, y ?? p.height / 2);
      return SurfacePlacement.fromRay(this.surface, { origin: view.origin, direction: view.direction, heading: view.right, scale });
    }

    // PeasyCam-style orbiting: drag always follows the pointer (no up-vector flip at the
    // poles, unlike p5's default constrained orbit), wheel zooms. Call once per draw().
    orbit(sensitivity = 1) {
      this.assertActive();
      this.sketch.orbitControl(sensitivity, sensitivity, 1, { freeRotation: true });
    }

    // Frame the whole surface: keep the current view direction, move the camera so the
    // bounding sphere fits the viewport (margin > 1 leaves breathing room).
    fitView(margin = 1.1) {
      this.assertActive();
      const p = this.sketch;
      const vs = this.surface.vertices;
      const c = [0, 0, 0];
      for (const v of vs) {
        c[0] += v.position[0];
        c[1] += v.position[1];
        c[2] += v.position[2];
      }
      const n = vs.length || 1;
      c[0] /= n;
      c[1] /= n;
      c[2] /= n;
      let r = 0;
      for (const v of vs) {
        r = Math.max(r, Math.hypot(v.position[0] - c[0], v.position[1] - c[1], v.position[2] - c[2]));
      }
      const cam = p._renderer?.states?.curCamera ?? p._renderer?._curCamera;
      let dir = cam ? [cam.eyeX - c[0], cam.eyeY - c[1], cam.eyeZ - c[2]] : [1, -0.8, 1.1];
      const len = Math.hypot(...dir);
      if (len < 1e-6) dir = [1 / 1.7, -0.8 / 1.7, 1.1 / 1.7];
      else dir = dir.map((v) => v / len);
      const pm = p._renderer?.uPMatrix?.mat4;
      const fovY = pm && pm[5] > 0 ? 2 * Math.atan(1 / pm[5]) : Math.PI / 3;
      const dist = ((r || 1) / Math.sin(fovY / 2)) * margin;
      // Same fov and aspect, but near/far scaled to the surface (p5's default clipping
      // planes are pixel-scaled and would clip a unit-scale surface entirely).
      p.perspective(fovY, p.width / p.height, dist / 100, dist * 100);
      p.camera(
        c[0] + dir[0] * dist, c[1] + dir[1] * dist, c[2] + dir[2] * dist,
        c[0], c[1], c[2],
        cam?.upX ?? 0, cam?.upY ?? 1, cam?.upZ ?? 0,
      );
      return this;
    }

    placementFrame(placement) {
      this.assertActive();
      if (!(placement instanceof SurfacePlacement) || placement.surface !== this.surface) {
        throw new Error('Placement belongs to a different surface');
      }
      return p5Frame(placement.frame);
    }

    pickRay(px = this.sketch.mouseX, py = this.sketch.mouseY) {
      this.assertActive();
      const p = this.sketch;
      const w = p.width || p._renderer?.width || 1;
      const h = p.height || p._renderer?.height || 1;
      if (!Number.isFinite(px) || !Number.isFinite(py)) throw new Error('pick requires finite pixel coordinates');
      const mv = this._lastMV ?? p._renderer?.uMVMatrix?.mat4 ?? p._renderer?.uViewMatrix?.mat4;
      const proj = this._lastP ?? p._renderer?.uPMatrix?.mat4;
      const ndcX = (2 * px) / w - 1;
      const ndcY = 1 - (2 * py) / h;
      return unprojectRay(mv, proj, ndcX, ndcY);
    }

    pick(px = this.sketch.mouseX, py = this.sketch.mouseY, rayOptions = {}) {
      this.assertActive();
      const ray = this.pickRay(px, py);
      const hit = this.surface.raycast(ray.origin, ray.direction, rayOptions);
      if (!hit) return null;
      return {
        ...hit,
        faceIndex: this._faceIndexById.get(hit.faceId) ?? hit.faceId,
        ray,
      };
    }

    imprint(image, { placement, width, height, mode = 'geodesic', depth } = {}) {
      const frame = this.placementFrame(placement);
      if (!image || !Number.isFinite(image.width) || !Number.isFinite(image.height) || image.width <= 0 || image.height <= 0) {
        throw new Error('Imprint requires a p5 image or graphics buffer with positive dimensions');
      }
      height ??= (width * image.height) / image.width;
      const patch = surfacePatch(this.surface, frame, { width, height, mode, depth });
      const p = this.sketch, gl = p.drawingContext;
      const writeDepth = gl.getParameter(gl.DEPTH_WRITEMASK);
      p.push();
      try {
        p.noLights();
        p.noStroke();
        p.fill('#ffffff');
        p.noTint();
        p.textureMode(p.NORMAL);
        p.texture(image);
        // Transparent texels must not occlude another patch; the opaque support already supplies depth.
        gl.depthMask(false);
        p.beginShape(p.TRIANGLES);
        for (const triangle of patch.triangles) for (const v of triangle.vertices) p.vertex(...v.position, ...v.uv);
        p.endShape();
      } finally {
        gl.depthMask(writeDepth);
        p.pop();
      }
      return patch;
    }

    contours(
      contours,
      {
        placement,
        frame: inputFrame,
        mode = 'patch',
        width,
        height = width,
        depth,
        lift = 0.003,
        stroke = '#7be0ff',
        strokeWidth = 0.015,
        opacity = 1,
        showGap = false,
        gapStroke = '#ff4d4d',
      } = {},
    ) {
      if (typeof stroke !== 'string' || !/^#[\da-f]{6}$/i.test(stroke) || !Number.isFinite(strokeWidth) || strokeWidth <= 0) {
        throw new Error('Contour style requires a hex stroke and positive surface-unit width');
      }
      const frame = inputFrame ? p5Frame(validatedFrame(this.surface, inputFrame)) : this.placementFrame(placement);
      if (['turtle', 'exp', 'fermi', 'projection'].includes(mode)) {
        const result = imprintContours(this.surface, frame, contours, { mode, lift });
        this.drawSegments(result.segments, { stroke, strokeWidth, opacity });
        if (showGap && result.gaps.length) {
          this.drawSegments(result.gaps, { stroke: gapStroke, strokeWidth, opacity });
        }
        return result;
      }
      const segments = projectContours(this.surface, frame, contours, { width, height, depth });
      this.drawSegments(segments, { stroke, strokeWidth, opacity });
      return segments;
    }

    _patchRendererBuffers() {
      const renderer = this.sketch?._renderer;
      if (!renderer || renderer._manifoldPatched) return;
      renderer._manifoldPatched = true;
      for (const buff of renderer.buffers?.fill ?? []) {
        if (buff.map) {
          const origMap = buff.map.bind(renderer);
          buff.map = (src) => (src?._flatFloat32 ? src._flatFloat32 : origMap(src));
        }
      }
    }

    _buildLineGeometry(segments, defaultRgb, defaultOpacity = 1) {
      const p = this.sketch;
      this._patchRendererBuffers();
      const geom = p.buildGeometry(() => {});
      geom._edgesToVertices = () => {};
      geom.vertices = [{ x: 0, y: 0, z: 0 }];
      this._fillLineGeometry(geom, segments, defaultRgb, defaultOpacity);
      return geom;
    }

    _fillLineGeometry(geom, segments, defaultRgb, defaultOpacity = 1) {
      const N = segments.length;
      const vLen = N * 18;
      const sLen = N * 6;
      const cLen = N * 24;
      if (!(geom.lineVertices instanceof Float32Array) || geom.lineVertices.length !== vLen) {
        geom.lineVertices = new Float32Array(vLen);
        geom.lineTangentsIn = new Float32Array(vLen);
        geom.lineTangentsOut = new Float32Array(vLen);
        geom.lineSides = new Float32Array(sLen);
        geom.lineVertexColors = new Float32Array(cLen);
      }
      const lv = geom.lineVertices;
      const ltIn = geom.lineTangentsIn;
      const ltOut = geom.lineTangentsOut;
      const ls = geom.lineSides;
      const lc = geom.lineVertexColors;
      let hasTransp = defaultOpacity < 1;
      for (let i = 0; i < N; i++) {
        const seg = segments[i];
        const a = seg.a ?? seg[0];
        const b = seg.b ?? seg[1];
        const ax = a[0], ay = a[1], az = a[2];
        const bx = b[0], by = b[1], bz = b[2];
        let dx = bx - ax, dy = by - ay, dz = bz - az;
        const len = Math.hypot(dx, dy, dz) || 1;
        dx /= len;
        dy /= len;
        dz /= len;
        const vo = i * 18;
        // 6 vertices: a, b, a, b, b, a
        lv[vo] = ax; lv[vo + 1] = ay; lv[vo + 2] = az;
        lv[vo + 3] = bx; lv[vo + 4] = by; lv[vo + 5] = bz;
        lv[vo + 6] = ax; lv[vo + 7] = ay; lv[vo + 8] = az;
        lv[vo + 9] = bx; lv[vo + 10] = by; lv[vo + 11] = bz;
        lv[vo + 12] = bx; lv[vo + 13] = by; lv[vo + 14] = bz;
        lv[vo + 15] = ax; lv[vo + 16] = ay; lv[vo + 17] = az;
        for (let k = 0; k < 6; k++) {
          const to = vo + k * 3;
          ltIn[to] = dx; ltIn[to + 1] = dy; ltIn[to + 2] = dz;
          ltOut[to] = dx; ltOut[to + 1] = dy; ltOut[to + 2] = dz;
        }
        const so = i * 6;
        ls[so] = 1; ls[so + 1] = 1; ls[so + 2] = -1;
        ls[so + 3] = 1; ls[so + 4] = -1; ls[so + 5] = -1;

        const c = seg.color ? (Array.isArray(seg.color) ? seg.color : hexToRgb(seg.color)) : defaultRgb;
        const alpha = seg.opacity !== undefined ? seg.opacity * defaultOpacity : defaultOpacity;
        if (alpha < 1) hasTransp = true;
        const co = i * 24;
        for (let k = 0; k < 6; k++) {
          const o = co + k * 4;
          lc[o] = c[0];
          lc[o + 1] = c[1];
          lc[o + 2] = c[2];
          lc[o + 3] = alpha;
        }
      }
      geom.vertexStrokeColors = [1, 1, 1, 1];
      geom.dirtyFlags.lineVertices = true;
      geom.dirtyFlags.lineTangentsIn = true;
      geom.dirtyFlags.lineTangentsOut = true;
      geom.dirtyFlags.lineSides = true;
      geom.dirtyFlags.lineVertexColors = true;
      geom._hasStrokeTransparency = hasTransp;
    }

    // Build a retained GPU line geometry once for static segment sets (such as cell borders).
    retainSegments(segments, { stroke = '#ffffff', opacity = 1 } = {}) {
      this.assertActive();
      const p = this.sketch;
      if (!segments?.length || typeof p.buildGeometry !== 'function') return null;
      return this._buildLineGeometry(segments, hexToRgb(stroke), opacity);
    }

    drawRetainedSegments(geometry, { stroke = '#ffffff', strokeWidth = 0.012, opacity = 1 } = {}) {
      this.assertActive();
      if (!geometry || opacity <= 0) return;
      const p = this.sketch;
      const [sr, sg, sb] = hexToRgb(stroke);
      // If uniform stroke/opacity changed on a retained line geometry, update lineVertexColors only when needed
      const key = `${stroke}:${opacity}`;
      if (geometry._styleKey !== key && !geometry._hasPerSegColor) {
        const lc = geometry.lineVertexColors;
        if (lc instanceof Float32Array) {
          for (let i = 0; i < lc.length; i += 4) {
            lc[i] = sr;
            lc[i + 1] = sg;
            lc[i + 2] = sb;
            lc[i + 3] = opacity;
          }
          geometry.dirtyFlags.lineVertexColors = true;
          geometry._hasStrokeTransparency = opacity < 1;
          geometry._styleKey = key;
        }
      }
      p.push();
      try {
        p.noFill();
        if (opacity >= 1) p.stroke(stroke);
        else p.stroke(sr * 255, sg * 255, sb * 255, opacity * 255);
        p.strokeWeight(strokeWidth);
        p.model(geometry);
      } finally {
        p.pop();
      }
    }

    freeRetainedSegments(geometry) {
      if (geometry && typeof this.sketch?.freeGeometry === 'function') {
        this.sketch.freeGeometry(geometry);
      }
    }

    drawSegments(segments, { stroke = '#ffffff', strokeWidth = 0.012, opacity = 1 } = {}) {
      this.assertActive();
      if (!segments?.length || opacity <= 0) return;
      const p = this.sketch;
      if (typeof p.buildGeometry === 'function') {
        if (!this._dynLineGeom) {
          this._dynLineGeom = p.buildGeometry(() => {});
          this._dynLineGeom._edgesToVertices = () => {};
          this._dynLineGeom.vertices = [{ x: 0, y: 0, z: 0 }];
        }
        const rgb = hexToRgb(stroke);
        this._fillLineGeometry(this._dynLineGeom, segments, rgb, opacity);
        p.push();
        try {
          p.noFill();
          if (opacity >= 1) p.stroke(stroke);
          else p.stroke(rgb[0] * 255, rgb[1] * 255, rgb[2] * 255, opacity * 255);
          p.strokeWeight(strokeWidth);
          p.model(this._dynLineGeom);
        } finally {
          p.pop();
        }
        return;
      }
      const [sr, sg, sb] = hexToRgb(stroke);
      p.push();
      try {
        p.noFill();
        if (opacity >= 1) p.stroke(stroke);
        else p.stroke(sr * 255, sg * 255, sb * 255, opacity * 255);
        p.strokeWeight(strokeWidth);
        p.beginShape(p.LINES);
        for (const seg of segments) {
          const a = seg.a ?? seg[0];
          const b = seg.b ?? seg[1];
          p.vertex(...a);
          p.vertex(...b);
        }
        p.endShape();
      } finally {
        p.pop();
      }
    }

    // Fast single-draw-call batched 3D markers (particles, chain beads, read-heads): small smooth balls.
    drawMarkers(markers, { radius = 0.02, color = '#ffffff', opacity = 1 } = {}) {
      this.assertActive();
      if (!markers?.length || opacity <= 0) return;
      const p = this.sketch;
      this._patchRendererBuffers();
      const N = markers.length;
      const V = N * BALL_CORNERS;
      if (!this._markerGeom || this._markerGeomCount !== N) {
        if (this._markerGeom && typeof p.freeGeometry === 'function') p.freeGeometry(this._markerGeom);
        const geom = p.buildGeometry(() => {});
        geom._edgesToVertices = () => {};
        const normArr = new Float32Array(V * 3);
        for (let i = 0; i < N; i++) normArr.set(BALL, i * BALL.length);
        geom.vertices = { length: V, _flatFloat32: new Float32Array(V * 3) };
        geom.vertexNormals = { length: V, _flatFloat32: normArr };
        geom.vertexColors = new Float32Array(V * 4);
        this._markerGeom = geom;
        this._markerGeomCount = N;
      }
      const geom = this._markerGeom;
      const posArr = geom.vertices._flatFloat32;
      const vc = geom.vertexColors;
      const defRgb = Array.isArray(color) ? color : hexToRgb(color);
      for (let i = 0; i < N; i++) {
        const m = markers[i];
        const pos = m.position ?? m;
        const r = m.radius ?? radius;
        const c = m.color ? (Array.isArray(m.color) ? m.color : hexToRgb(m.color)) : defRgb;
        const a = m.opacity ?? opacity;
        for (let k = 0, po = i * BALL.length, co = i * BALL_CORNERS * 4; k < BALL.length; k += 3, po += 3, co += 4) {
          posArr[po] = pos[0] + BALL[k] * r;
          posArr[po + 1] = pos[1] + BALL[k + 1] * r;
          posArr[po + 2] = pos[2] + BALL[k + 2] * r;
          vc[co] = c[0];
          vc[co + 1] = c[1];
          vc[co + 2] = c[2];
          vc[co + 3] = a;
        }
      }
      geom.dirtyFlags.vertices = true;
      geom.dirtyFlags.vertexColors = true;
      geom._hasFillTransparency = opacity < 1;
      p.push();
      try {
        p.noStroke();
        p.fill(255);
        p.model(geom);
      } finally {
        p.pop();
      }
    }

    drawFrameGizmo(frameOrPlacement, { size = 0.25, lift = 0.008, stroke = '#ffffff', strokeWidth = 0.012 } = {}) {
      this.assertActive();
      const frame =
        frameOrPlacement instanceof SurfacePlacement
          ? this.placementFrame(frameOrPlacement)
          : validatedFrame(this.surface, frameOrPlacement ?? this._frame);
      const L = size * frame.scale;
      const segments = [];
      const liftPt = (pt) => add3(this.surface.to3D(pt), scl3(this.surface.normal(pt.faceId), lift));
      const h = frame.heading;
      const hand = frame.hand ?? 1;
      for (const [dir, len] of [
        [h, L],
        [[hand * -h[1], hand * h[0]], L * 0.5],
      ]) {
        const r = this.surface.trace(frame.anchor, dir, len);
        for (let i = 1; i < r.polyline.length; i++) {
          segments.push({ a: liftPt(r.polyline[i - 1]), b: liftPt(r.polyline[i]) });
        }
      }
      this.drawSegments(segments, { stroke, strokeWidth });
      const p = this.sketch;
      const anchor3 = liftPt(frame.anchor);
      p.push();
      try {
        p.noStroke();
        p.fill(stroke);
        p.translate(...anchor3);
        p.sphere(Math.max(0.012, strokeWidth * 1.4), 8, 6);
      } finally {
        p.pop();
      }
    }

    // Per-corner normals: average the normals of the faces around a vertex that bend by less than
    // `smooth` degrees, so curved surfaces shade smoothly while cube/dodecahedron edges stay crisp.
    _cornerNormals() {
      const faces = this.surface.faces;
      const out = new Float32Array(faces.length * 9);
      const cosLimit = this._smoothAngle > 0 ? Math.cos((this._smoothAngle * Math.PI) / 180) : 2;
      const around = new Map();
      faces.forEach((face, f) => face.vidx.forEach((v) => (around.get(v) ?? around.set(v, []).get(v)).push(f)));
      faces.forEach((face, f) => {
        face.vidx.forEach((v, k) => {
          let x = face.n[0], y = face.n[1], z = face.n[2];
          if (cosLimit <= 1) {
            x = y = z = 0;
            for (const g of around.get(v)) {
              const n = faces[g].n;
              if (n[0] * face.n[0] + n[1] * face.n[1] + n[2] * face.n[2] < cosLimit) continue;
              x += n[0] * faces[g].area;
              y += n[1] * faces[g].area;
              z += n[2] * faces[g].area;
            }
          }
          const len = Math.hypot(x, y, z) || 1;
          out.set([x / len, y / len, z / len], (f * 3 + k) * 3);
        });
      });
      return out;
    }

    _ensureFaceGeometry() {
      const p = this.sketch;
      this._patchRendererBuffers();
      if (!this._faceGeom) {
        const geom = p.buildGeometry(() => {});
        geom._edgesToVertices = () => {};
        const F = this.surface.faces.length;
        const V = F * 3;
        const posArr = new Float32Array(V * 3);
        const normArr = this._cornerNormals();
        for (let f = 0; f < F; f++) {
          const face = this.surface.faces[f];
          for (let k = 0; k < 3; k++) {
            const v = face.verts3[k];
            const o = (f * 3 + k) * 3;
            posArr[o] = v[0];
            posArr[o + 1] = v[1];
            posArr[o + 2] = v[2];
          }
        }
        geom.vertices = { length: V, _flatFloat32: posArr };
        geom.vertexNormals = { length: V, _flatFloat32: normArr };
        this._faceGeom = geom;
        this._faceColorsDirty = true;
      }
      if (this._faceColorsDirty) {
        const fSet = this._settings.faces;
        const F = this.surface.faces.length;
        let vc = this._faceGeom.vertexColors;
        if (!(vc instanceof Float32Array) || vc.length !== F * 12) {
          vc = new Float32Array(F * 12);
          this._faceGeom.vertexColors = vc;
        }
        const baseRgb = hexToRgb(fSet.color);
        const values = ['plain', 'custom'].includes(fSet.source) ? null : this.scalarValues(fSet.source);
        const range = values ? scalarRange(values, fSet.map, fSet.range) : null;
        let transparent = false;
        for (let f = 0; f < F; f++) {
          const face = this.surface.faces[f];
          for (let k = 0; k < 3; k++) {
            const o = (3 * f + k) * 4;
            let r = baseRgb[0], g = baseRgb[1], b = baseRgb[2], alpha = fSet.opacity;
            if (fSet.source === 'custom' && this.customColors) {
              r = this.customColors[o];
              g = this.customColors[o + 1];
              b = this.customColors[o + 2];
              alpha = this.customColors[o + 3] * fSet.opacity;
            } else if (values) {
              [r, g, b] = mappedColorRGB(values[face.vidx[k]], range, fSet.map);
            }
            vc[o] = r;
            vc[o + 1] = g;
            vc[o + 2] = b;
            vc[o + 3] = alpha;
            if (alpha < 1) transparent = true;
          }
        }
        this._faceGeom.dirtyFlags.vertexColors = true;
        this._faceGeom._hasFillTransparency = transparent;
        this._hasTransparentVertex = transparent;
        this._faceColorsDirty = false;
      }
      return this._faceGeom;
    }

    _ensureEdgeGeometry() {
      const p = this.sketch;
      const eSet = this._settings.edges;
      const key = `${eSet.mode}:${eSet.angle}:${eSet.fade}:${eSet.source}:${eSet.color}:${eSet.opacity}`;
      if (!this._edgeGeom || this._edgeGeomKey !== key) {
        if (this._edgeGeom && typeof p.freeGeometry === 'function') p.freeGeometry(this._edgeGeom);
        const baseRgb = hexToRgb(eSet.color);
        const segs = [];
        for (const edge of this.allEdges) {
          const a = edgeOpacity(edge, eSet);
          if (!a) continue;
          const color =
            eSet.source === 'angle' ? mappedColorRGB(edge.angle ?? NaN, [0, Math.PI], 'sequential') : baseRgb;
          segs.push({
            a: this.surface.vertices[edge.a].position,
            b: this.surface.vertices[edge.b].position,
            color,
            opacity: a,
          });
        }
        this._edgeGeom = this._buildLineGeometry(segs, baseRgb, eSet.opacity);
        this._edgeGeom._hasPerSegColor = true;
        this._edgeGeomKey = key;
      }
      return this._edgeGeom;
    }

    _ensureVertexGeometry() {
      const p = this.sketch;
      this._patchRendererBuffers();
      const vSet = this._settings.vertices;
      const key = `${vSet.size}:${vSet.source}:${vSet.map}:${vSet.color}:${vSet.opacity}:${JSON.stringify(vSet.range)}`;
      if (!this._vertexGeom || this._vertexGeomKey !== key) {
        if (this._vertexGeom && typeof p.freeGeometry === 'function') p.freeGeometry(this._vertexGeom);
        const V = this.surface.vertices.length;
        const totalV = V * 24;
        const r = vSet.size;
        const baseRgb = hexToRgb(vSet.color);
        const values = vSet.source === 'plain' ? null : this.scalarValues(vSet.source);
        const range = values ? scalarRange(values, vSet.map, vSet.range) : null;
        const geom = p.buildGeometry(() => {});
        geom._edgesToVertices = () => {};
        const posArr = new Float32Array(totalV * 3);
        const normArr = new Float32Array(totalV * 3);
        const vc = new Float32Array(totalV * 4);
        let vi = 0;
        for (let i = 0; i < V; i++) {
          const pos = this.surface.vertices[i].position;
          const [cr, cg, cb] = values ? mappedColorRGB(values[i], range, vSet.map) : baseRgb;
          for (let t = 0; t < 8; t++) {
            const tri = OCTA_TRIS[t];
            const nObj = OCTA_NORMALS[t];
            for (let k = 0; k < 3; k++) {
              const ov = OCTA_VERTS[tri[k]];
              const po = vi * 3;
              posArr[po] = pos[0] + ov[0] * r;
              posArr[po + 1] = pos[1] + ov[1] * r;
              posArr[po + 2] = pos[2] + ov[2] * r;
              normArr[po] = nObj.x;
              normArr[po + 1] = nObj.y;
              normArr[po + 2] = nObj.z;
              const co = vi * 4;
              vc[co] = cr;
              vc[co + 1] = cg;
              vc[co + 2] = cb;
              vc[co + 3] = vSet.opacity;
              vi++;
            }
          }
        }
        geom.vertices = { length: totalV, _flatFloat32: posArr };
        geom.vertexNormals = { length: totalV, _flatFloat32: normArr };
        geom.vertexColors = vc;
        geom.dirtyFlags.vertexColors = true;
        geom._hasFillTransparency = vSet.opacity < 1;
        this._vertexGeom = geom;
        this._vertexGeomKey = key;
      }
      return this._vertexGeom;
    }

    applyLighting() {
      const p = this.sketch;
      if (!p._renderer?._useLight) return;
      const lSet = this._settings.lights;
      p.noLights();
      const amb = Math.min(255, Math.round(lSet.ambient * 220));
      p.ambientLight(amb, amb, amb);
      // Transform observer-relative (eye-space) spotlight vectors by R^T of uViewMatrix
      // so p5's shader (which multiplies light positions/directions by uViewMatrix) keeps
      // spotlights fixed relative to the observer when rotating the object.
      const vm = p._renderer?.states?.uViewMatrix?.mat4 ?? p._renderer?.uViewMatrix?.mat4 ?? p._renderer?.uMVMatrix?.mat4;
      const toWorldFromEye = ([ex, ey, ez]) => {
        if (!vm) return [ex, ey, ez];
        // Note: in p5 WEBGL eye space, +Y is down, so negate ey so +el is observer-up
        const y = -ey;
        return [
          vm[0] * ex + vm[1] * y + vm[2] * ez,
          vm[4] * ex + vm[5] * y + vm[6] * ez,
          vm[8] * ex + vm[9] * y + vm[10] * ez,
        ];
      };
      for (const spot of computeSpotLights(lSet)) {
        const s = Math.min(1.6, spot.intensity);
        const pos = toWorldFromEye(spot.position);
        const dir = toWorldFromEye(spot.direction);
        p.spotLight(
          Math.min(255, Math.round(spot.rgb[0] * s * 255)),
          Math.min(255, Math.round(spot.rgb[1] * s * 255)),
          Math.min(255, Math.round(spot.rgb[2] * s * 255)),
          pos[0],
          pos[1],
          pos[2],
          dir[0],
          dir[1],
          dir[2],
          spot.angle,
          8,
        );
      }
    }

    _drawOverlays(showEdges, showVertices, overlay) {
      const p = this.sketch;
      const eSet = this._settings.edges;
      const renderer = p._renderer;
      p.noFill();
      if (showEdges) {
        this.drawRetainedSegments(this._ensureEdgeGeometry(), {
          stroke: eSet.color,
          strokeWidth: 0.008 * eSet.width,
          opacity: eSet.opacity,
        });
      }
      if (showVertices) {
        p.noStroke();
        p.fill(255);
        p.model(this._ensureVertexGeometry());
      }
      if (this.paths.length) {
        const prevSimple = renderer?._simpleLines;
        if (renderer) renderer._simpleLines = true;
        try {
          for (const path of this.paths) {
            p.stroke(path.stroke);
            p.strokeWeight(path.width);
            p.beginShape(p.LINES);
            for (const segment of path.segments) {
              p.vertex(...segment.a);
              p.vertex(...segment.b);
            }
            p.endShape();
          }
        } finally {
          if (renderer) renderer._simpleLines = prevSimple;
        }
      }
      if (typeof overlay === 'function') overlay();
    }

    draw({ faces, edges, vertices, overlay = null } = {}) {
      this.assertActive();
      const p = this.sketch, gl = p.drawingContext;
      if (p._renderer?.uMVMatrix?.mat4 && p._renderer?.uPMatrix?.mat4) {
        this._lastMV = Float64Array.from(p._renderer.uMVMatrix.mat4);
        this._lastP = Float64Array.from(p._renderer.uPMatrix.mat4);
      }
      const fSet = this._settings.faces;
      const eSet = this._settings.edges;
      const vSet = this._settings.vertices;
      const showFaces = (faces ?? fSet.visible) && fSet.opacity > 0;
      const showEdges = (edges ?? eSet.visible) && eSet.opacity > 0;
      const showVertices = (vertices ?? vSet.visible) && vSet.opacity > 0;

      p.push();
      try {
        this.applyLighting();
        const faceGeom = showFaces ? this._ensureFaceGeometry() : null;
        const translucent = showFaces && this._hasTransparentVertex;

        if (!translucent) {
          if (showFaces) {
            // Bias only the support's depth, not the intrinsic stroke or its seam endpoints.
            const offset = gl.isEnabled(gl.POLYGON_OFFSET_FILL);
            const factor = gl.getParameter(gl.POLYGON_OFFSET_FACTOR), units = gl.getParameter(gl.POLYGON_OFFSET_UNITS);
            gl.enable(gl.POLYGON_OFFSET_FILL);
            gl.polygonOffset(1, 1);
            try {
              p.noStroke();
              p.fill(255);
              p.model(faceGeom);
            } finally {
              gl.polygonOffset(factor, units);
              if (!offset) gl.disable(gl.POLYGON_OFFSET_FILL);
            }
          }
          this._drawOverlays(showEdges, showVertices, overlay);
        } else if (fSet.xray) {
          // X-ray: every sheet of the support is blended (no depth writes), so hidden sheets and the ink on
          // them show through each nearer layer; then the ink on the nearest sheet is redrawn untinted.
          // 1. Overlays, no depth writes (they all sit under the sheets)
          // 2. All sheets, back-facing triangles first (depthFunc LEQUAL, depthMask false)
          // 3. Nearest-sheet depth pre-pass (colorMask false, depthMask true, depthFunc LESS)
          // 4. Overlays on or in front of the nearest sheet (depthFunc LEQUAL)
          const offset = gl.isEnabled(gl.POLYGON_OFFSET_FILL);
          const factor = gl.getParameter(gl.POLYGON_OFFSET_FACTOR), units = gl.getParameter(gl.POLYGON_OFFSET_UNITS);
          const prevDepthFunc = gl.getParameter(gl.DEPTH_FUNC);
          const prevDepthMask = gl.getParameter(gl.DEPTH_WRITEMASK);
          const cull = gl.isEnabled(gl.CULL_FACE), cullSide = gl.getParameter(gl.CULL_FACE_MODE);
          const renderer = p._renderer;
          const origApplyBlend = renderer?._applyColorBlend;
          let desiredDepthMask = false;
          if (renderer && origApplyBlend) {
            renderer._applyColorBlend = function (...args) {
              const res = origApplyBlend.apply(this, args);
              gl.depthMask(desiredDepthMask);
              return res;
            };
          }
          try {
            // p5 re-enables depth writes whenever its blend state toggles; the hook keeps them off.
            gl.depthMask(false);
            this._drawOverlays(showEdges, showVertices, overlay);

            gl.depthFunc(gl.LEQUAL);
            gl.enable(gl.POLYGON_OFFSET_FILL);
            gl.polygonOffset(1, 2);
            p.noStroke();
            p.fill(255);
            gl.enable(gl.CULL_FACE);
            for (const side of [gl.FRONT, gl.BACK]) {
              gl.cullFace(side);
              p.model(faceGeom);
            }
            if (!cull) gl.disable(gl.CULL_FACE);
            gl.cullFace(cullSide);

            desiredDepthMask = true;
            gl.depthMask(true);
            gl.depthFunc(gl.LESS);
            gl.colorMask(false, false, false, false);
            p.model(faceGeom);

            gl.colorMask(true, true, true, true);
            gl.polygonOffset(factor, units);
            if (!offset) gl.disable(gl.POLYGON_OFFSET_FILL);
            gl.depthFunc(gl.LEQUAL);
            this._drawOverlays(showEdges, showVertices, overlay);
          } finally {
            if (!cull) gl.disable(gl.CULL_FACE);
            gl.cullFace(cullSide);
            if (renderer && origApplyBlend) renderer._applyColorBlend = origApplyBlend;
            gl.colorMask(true, true, true, true);
            gl.depthMask(prevDepthMask);
            gl.depthFunc(prevDepthFunc);
            gl.polygonOffset(factor, units);
            if (!offset) gl.disable(gl.POLYGON_OFFSET_FILL);
          }
        } else {
          // Nearest-shell 4-pass translucency:
          // 1. Support depth pre-pass (colorMask false, depthMask true, depthFunc LESS)
          // 2. Rear geometry pass (depthFunc GREATER, depthMask false)
          // 3. Nearest translucent support shell pass (depthFunc LEQUAL, depthMask false)
          // 4. Front geometry pass (depthFunc LEQUAL, depthMask true)
          const offset = gl.isEnabled(gl.POLYGON_OFFSET_FILL);
          const factor = gl.getParameter(gl.POLYGON_OFFSET_FACTOR), units = gl.getParameter(gl.POLYGON_OFFSET_UNITS);
          const prevDepthFunc = gl.getParameter(gl.DEPTH_FUNC);
          const prevDepthMask = gl.getParameter(gl.DEPTH_WRITEMASK);
          const renderer = p._renderer;
          const origApplyBlend = renderer?._applyColorBlend;
          let desiredDepthMask = true;
          if (renderer && origApplyBlend) {
            renderer._applyColorBlend = function (...args) {
              const res = origApplyBlend.apply(this, args);
              gl.depthMask(desiredDepthMask);
              return res;
            };
          }
          try {
            // Pass 1: Nearest surface depth pre-pass
            desiredDepthMask = true;
            gl.depthMask(true);
            gl.depthFunc(gl.LESS);
            gl.colorMask(false, false, false, false);
            gl.enable(gl.POLYGON_OFFSET_FILL);
            gl.polygonOffset(1, 2);
            p.noStroke();
            p.fill(255);
            p.model(faceGeom);

            // Pass 2: Rear overlays behind the nearest surface shell
            gl.colorMask(true, true, true, true);
            gl.polygonOffset(factor, units);
            if (!offset) gl.disable(gl.POLYGON_OFFSET_FILL);
            desiredDepthMask = false;
            gl.depthMask(false);
            gl.depthFunc(gl.GREATER);
            this._drawOverlays(showEdges, showVertices, overlay);

            // Pass 3: Shade only the nearest visible shell of the translucent surface
            desiredDepthMask = false;
            gl.depthMask(false);
            gl.depthFunc(gl.LEQUAL);
            gl.enable(gl.POLYGON_OFFSET_FILL);
            gl.polygonOffset(1, 2);
            p.noStroke();
            p.fill(255);
            p.model(faceGeom);

            // Pass 4: Front overlays on or in front of the nearest surface shell
            gl.polygonOffset(factor, units);
            if (!offset) gl.disable(gl.POLYGON_OFFSET_FILL);
            desiredDepthMask = true;
            gl.depthMask(true);
            gl.depthFunc(gl.LEQUAL);
            this._drawOverlays(showEdges, showVertices, overlay);
          } finally {
            if (renderer && origApplyBlend) renderer._applyColorBlend = origApplyBlend;
            gl.colorMask(true, true, true, true);
            gl.depthMask(prevDepthMask);
            gl.depthFunc(prevDepthFunc);
            gl.polygonOffset(factor, units);
            if (!offset) gl.disable(gl.POLYGON_OFFSET_FILL);
          }
        }
      } finally {
        p.pop();
      }
    }

    dispose() {
      this._freeGeometries();
      owners.get(this.sketch)?.delete(this);
      this.sketch = null;
      this.edges = [];
      this.allEdges = [];
      this.listeners.clear();
      super.dispose();
    }
  }

  fn.createManifoldCanvas = function (surface, options) {
    if (!this._renderer?.isP3D) throw new Error('Call createCanvas(width,height,WEBGL) before createManifoldCanvas');
    const canvas = new P5ManifoldCanvas(
      this,
      surface,
      options ?? { frame: makeFrame(surface.centroid(surface.faces[0].id)) },
    );
    if (!owners.has(this)) owners.set(this, new Set());
    owners.get(this).add(canvas);
    return canvas;
  };
  lifecycles.remove = function () {
    for (const canvas of owners.get(this) ?? []) canvas.dispose();
    owners.delete(this);
  };
}
