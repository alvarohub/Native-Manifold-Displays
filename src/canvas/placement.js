import { makeFrame, frameFromPoint, rotateFrame, translateFrame } from '../ink/index.js';
import { apply2, det2, dot3, sub3, norm3 } from '../core/vec.js';

export function validatedFrame(surface, frame) {
  const anchor = frame?.anchor, heading = frame?.heading;
  if (!anchor || !surface.faceById(anchor.faceId) ||
    !Number.isFinite(anchor.x) || !Number.isFinite(anchor.y) ||
    !surface.contains(anchor.faceId, anchor.x, anchor.y)) {
    throw new Error('A placement anchor inside a surface face is required');
  }
  if (!Array.isArray(heading) || heading.length !== 2 || !heading.every(Number.isFinite) ||
    !Number.isFinite(Math.hypot(...heading)) || Math.hypot(...heading) === 0 ||
    !Number.isFinite(frame.scale) || frame.scale <= 0 ||
    ![1, -1].includes(frame.hand ?? 1)) throw new Error('Placement requires a nonzero heading, positive scale and hand ±1');
  return makeFrame(anchor, heading, frame.scale, frame.hand ?? 1);
}

function mul4(P, M) {
  const out = new Float64Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += P[k * 4 + row] * M[col * 4 + k];
      out[col * 4 + row] = s;
    }
  }
  return out;
}

function inv4(m) {
  const a = Array.from({ length: 4 }, (_, r) => [
    m[r], m[4 + r], m[8 + r], m[12 + r],
    ...(r === 0 ? [1, 0, 0, 0] : r === 1 ? [0, 1, 0, 0] : r === 2 ? [0, 0, 1, 0] : [0, 0, 0, 1]),
  ]);
  for (let i = 0; i < 4; i++) {
    let piv = i;
    for (let k = i + 1; k < 4; k++) if (Math.abs(a[k][i]) > Math.abs(a[piv][i])) piv = k;
    if (Math.abs(a[piv][i]) < 1e-14) return null;
    [a[i], a[piv]] = [a[piv], a[i]];
    const div = a[i][i];
    for (let j = i; j < 8; j++) a[i][j] /= div;
    for (let k = 0; k < 4; k++) {
      if (k === i) continue;
      const fac = a[k][i];
      for (let j = i; j < 8; j++) a[k][j] -= fac * a[i][j];
    }
  }
  const out = new Float64Array(16);
  for (let col = 0; col < 4; col++) for (let row = 0; row < 4; row++) out[col * 4 + row] = a[row][4 + col];
  return out;
}

function unprojectPoint(invPM, x, y, z) {
  const v = [0, 1, 2, 3].map((r) => invPM[r] * x + invPM[4 + r] * y + invPM[8 + r] * z + invPM[12 + r]);
  const w = v[3] || 1;
  return [v[0] / w, v[1] / w, v[2] / w];
}

// Unproject Normalized Device Coordinates (ndcX, ndcY in [-1, 1]) through column-major 4x4 ModelView and Projection matrices.
export function unprojectRay(mvMatrix, pMatrix, ndcX, ndcY) {
  if (!mvMatrix || !pMatrix || mvMatrix.length < 16 || pMatrix.length < 16) {
    throw new Error('unprojectRay requires 4x4 ModelView and Projection matrices');
  }
  if (!Number.isFinite(ndcX) || !Number.isFinite(ndcY)) {
    throw new Error('unprojectRay requires finite NDC coordinates');
  }
  const invPM = inv4(mul4(pMatrix, mvMatrix));
  if (!invPM) throw new Error('Singular camera/projection matrix in unprojectRay');
  const near = unprojectPoint(invPM, ndcX, ndcY, -1);
  const far = unprojectPoint(invPM, ndcX, ndcY, 1);
  const rightPt = unprojectPoint(invPM, ndcX + 0.1, ndcY, -1);
  const upPt = unprojectPoint(invPM, ndcX, ndcY + 0.1, -1);
  return {
    origin: near,
    direction: norm3(sub3(far, near)),
    right: norm3(sub3(rightPt, near)),
    up: norm3(sub3(upPt, near)),
  };
}

export class SurfacePlacement {
  constructor(surface, frame) {
    this.surface = surface;
    this._frame = validatedFrame(surface, frame);
  }

  static fromRay(surface, { origin, direction, heading = [1, 0, 0], scale = 1 }) {
    for (const vector of [origin, direction, heading]) {
      if (!Array.isArray(vector) || vector.length !== 3 || !vector.every(Number.isFinite) ||
        !Number.isFinite(Math.hypot(...vector))) throw new Error('Placement ray and heading require finite 3-vectors');
    }
    if (!Math.hypot(...direction) || !Math.hypot(...heading)) throw new Error('Placement directions must be nonzero');
    const hit = surface.raycast(origin, direction);
    if (!hit) throw new Error('Placement ray missed the surface');
    const face = surface.faceById(hit.faceId);
    if (Math.hypot(dot3(heading, face.u), dot3(heading, face.v)) <= 1e-12 * Math.hypot(...heading)) {
      throw new Error('Placement heading has no tangent component at the ray hit');
    }
    const frame = frameFromPoint(surface, hit, heading, scale);
    // Anchor on the side the ray actually hit, even if the triangle winds away from the viewer.
    frame.hand = dot3(face.n, direction) > 0 ? -1 : 1;
    return new SurfacePlacement(surface, frame);
  }

  static fromHit(surface, hit, { heading = [1, 0, 0], scale = 1 } = {}) {
    if (!hit || !surface.faceById(hit.faceId)) throw new Error('A valid surface raycast hit is required');
    return new SurfacePlacement(surface, frameFromPoint(surface, hit, heading, scale));
  }

  get frame() { return structuredClone(this._frame); }

  // Handedness of the frame (±1): flips after an odd number of orientation-reversing seam
  // crossings (Möbius band, Klein bottle) — mirrored content when -1.
  get hand() { return this._frame.hand ?? 1; }

  advance(distance) {
    if (!Number.isFinite(distance)) throw new Error('Motion distance must be finite');
    const frame = this._frame;
    const sign = distance < 0 ? -1 : 1;
    const result = this.surface.trace(frame.anchor, frame.heading.map(v => sign * v), Math.abs(distance));
    if (result.events.length) throw new Error(`Placement motion encountered ${result.events[0].type}; state was not advanced`);
    this._frame = validatedFrame(this.surface, {
      ...frame, anchor: result.end, heading: apply2(result.M, frame.heading),
      hand: frame.hand * (det2(result.M) < 0 ? -1 : 1),
    });
    return this;
  }

  translate(dx, dy) {
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) throw new Error('Translation offsets must be finite');
    this._frame = validatedFrame(this.surface, translateFrame(this.surface, this._frame, dx, dy));
    return this;
  }

  rotate(angle) {
    if (!Number.isFinite(angle)) throw new Error('Rotation angle must be finite');
    this._frame = validatedFrame(this.surface, rotateFrame(this._frame, angle));
    return this;
  }

  setScale(scale) {
    if (!Number.isFinite(scale) || scale <= 0) throw new Error('Placement scale must be positive and finite');
    this._frame = validatedFrame(this.surface, { ...this._frame, scale });
    return this;
  }
}
