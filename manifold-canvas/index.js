// Retained surface strokes, independent of p5, three.js and the DOM.
import { traceTurtle, imprint, closureGap } from '../manifold-ink/index.js';
import { add3, scl3 } from '../manifold-core/src/vec.js';
import { validatedFrame } from './placement.js';
export { SurfacePlacement, unprojectRay } from './placement.js';
export { surfacePatch, geodesicFilmstrip, gridRibbonPatch, projectContours } from './patch.js';

function liftPoint(surface, p, amount = 0) {
  const q = surface.to3D(p);
  if (!amount) return q;
  const n = surface.normal(p.faceId);
  return add3(q, scl3(n, amount));
}

// Imprint planar contours onto `surface` in any manifold-ink mode ('turtle', 'exp', 'fermi', 'projection'),
// retaining seam crossings for turtle traces and reporting closure gaps.
export function imprintContours(surface, inputFrame, contours, { mode = 'turtle', lift = 0 } = {}) {
  const frame = validatedFrame(surface, inputFrame);
  if (!['turtle', 'exp', 'fermi', 'projection'].includes(mode)) {
    throw new Error(`Unknown contour imprint mode: ${mode}`);
  }
  if (!Array.isArray(contours)) throw new Error('Contours must be an array');
  const segments = [];
  const gaps = [];
  const outContours = [];
  let dropped = 0;

  if (mode === 'turtle') {
    for (const c of contours) {
      if (!c || !Array.isArray(c.points) || c.points.length < 2 || typeof c.closed !== 'boolean') {
        throw new Error('Contours require finite 2D points and a boolean closed flag');
      }
      const res = traceTurtle(surface, c, frame);
      for (const trace of res.traces) {
        for (let i = 1; i < trace.polyline.length; i++) {
          const a = trace.polyline[i - 1];
          const b = trace.polyline[i];
          if (a.faceId === b.faceId && a.x === b.x && a.y === b.y) continue;
          segments.push({ faceId: a.faceId, a: liftPoint(surface, a, lift), b: liftPoint(surface, b, lift) });
        }
      }
      const pts = res.points;
      let gap = 0;
      if (c.closed && pts.length > 2) {
        gap = closureGap(surface, pts);
        gaps.push({
          a: liftPoint(surface, pts[pts.length - 1], lift + 0.004),
          b: liftPoint(surface, pts[0], lift + 0.004),
          gap,
        });
      }
      outContours.push({ points: pts, closed: false, planar: c, gap, returnsToStart: c.closed && pts.length > 2 });
    }
  } else {
    const res = imprint(surface, contours, frame, mode);
    for (const c of res.contours) {
      const pts = c.points;
      if (mode === 'projection') dropped += c.planar.points.length - pts.length;
      for (let i = 1; i < pts.length; i++) {
        segments.push({
          faceId: pts[i - 1].faceId,
          a: liftPoint(surface, pts[i - 1], lift),
          b: liftPoint(surface, pts[i], lift),
        });
      }
      if (c.closed && pts.length > 2) {
        segments.push({
          faceId: pts[pts.length - 1].faceId,
          a: liftPoint(surface, pts[pts.length - 1], lift),
          b: liftPoint(surface, pts[0], lift),
        });
      }
      outContours.push(c);
    }
  }

  const meanGap = gaps.length ? gaps.reduce((s, g) => s + g.gap, 0) / gaps.length : 0;
  return { mode, frame, segments, gaps, contours: outContours, meanGap, dropped };
}

export class ManifoldCanvas {
  constructor(surface, { frame } = {}) {
    if (!surface?.mesh || !surface.vertices) throw new Error('ManifoldCanvas requires an embedded mesh Surface');
    this.surface = surface;
    this._paths = [];
    this.disposed = false;
    this.setFrame(frame);
  }

  assertActive() {
    if (this.disposed) throw new Error('ManifoldCanvas has been disposed');
  }

  get frame() { this.assertActive(); return structuredClone(this._frame); }
  get paths() { this.assertActive(); return structuredClone(this._paths); }

  setFrame(frame) {
    this.assertActive();
    this._frame = validatedFrame(this.surface, frame);
    return this;
  }

  // Each contour is placed independently, not appended to a persistent moving pen.
  path(contour, { stroke = '#ffd27b', width = 0.025, replace = false } = {}) {
    this.assertActive();
    if (!contour || !Array.isArray(contour.points) || contour.points.length < 2 ||
      !contour.points.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)) ||
      typeof contour.closed !== 'boolean') throw new Error('A contour requires finite 2D points and a boolean closed flag');
    if (typeof stroke !== 'string' || !/^#[\da-f]{6}$/i.test(stroke) || !Number.isFinite(width) || width <= 0) {
      throw new Error('Stroke requires a hex colour and positive width in surface units');
    }
    if (typeof replace !== 'boolean') throw new Error('replace must be boolean');
    const result = traceTurtle(this.surface, contour, this._frame);
    const all = [result.placement, ...result.traces];
    const event = all.flatMap((trace) => trace.events)[0];
    if (event) throw new Error(`Pilot stroke encountered ${event.type}; boundary/vertex continuation and stalled traces are not supported`);
    const segments = [];
    for (const trace of result.traces) {
      for (let i = 1; i < trace.polyline.length; i++) {
        const a = trace.polyline[i - 1], b = trace.polyline[i];
        if (a.faceId !== b.faceId || (a.x === b.x && a.y === b.y)) continue;
        segments.push({ faceId: a.faceId, a: this.surface.to3D(a), b: this.surface.to3D(b) });
      }
    }
    const path = {
      contour: structuredClone(contour), frame: this.frame, stroke, width, segments,
      length: result.traces.reduce((sum, trace) => sum + trace.length, 0),
      crossings: result.traces.flatMap((trace) => trace.crossings),
      start: result.points[0], end: result.points.at(-1),
    };
    if (replace) this._paths = [path];
    else this._paths.push(path);
    return structuredClone(path);
  }

  clear() { this.assertActive(); this._paths = []; return this; }

  dispose() {
    this._paths = [];
    this._frame = null;
    this.surface = null;
    this.disposed = true;
  }
}
