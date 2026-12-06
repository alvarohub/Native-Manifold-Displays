// Endpoint-safe connection paths. Edge routes are upper bounds, not smooth geodesics.
import { geodesicBetween, logMap, trace } from './geodesic.js';
import { EPS, add3, apply2, dot3, len2, len3, scl2, scl3, sub3, transpose2 } from './vec.js';

const graphs = new WeakMap();

function vertexGraph(surface) {
  let graph = graphs.get(surface);
  if (graph) return graph;
  if (!surface.mesh) throw new Error('edgePath requires a triangle-mesh surface');
  graph = surface.mesh.positions.map(() => new Map());
  for (const face of surface.faces) {
    for (let k = 0; k < 3; k++) {
      const a = face.vidx[k];
      const b = face.vidx[(k + 1) % 3];
      const length = len3(sub3(surface.mesh.positions[a], surface.mesh.positions[b]));
      graph[a].set(b, { length, faceId: face.id });
      graph[b].set(a, { length, faceId: face.id });
    }
  }
  graphs.set(surface, graph);
  return graph;
}

function push(heap, entry) {
  let i = heap.length;
  heap.push(entry);
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (heap[p].d <= entry.d) break;
    heap[i] = heap[p];
    i = p;
  }
  heap[i] = entry;
}

function pop(heap) {
  const result = heap[0];
  const last = heap.pop();
  if (heap.length) {
    let i = 0;
    while (2 * i + 1 < heap.length) {
      let child = 2 * i + 1;
      if (child + 1 < heap.length && heap[child + 1].d < heap[child].d) child++;
      if (heap[child].d >= last.d) break;
      heap[i] = heap[child];
      i = child;
    }
    heap[i] = last;
  }
  return result;
}

// Dijkstra along mesh edges, with endpoints connected to their containing triangle's vertices.
// Every segment lies in a named triangle; no chord cuts through the object.
export function edgePath(surface, a, b) {
  const point = (faceId, v) => {
    const [x, y] = surface.toChart(faceId, surface.mesh.positions[v]);
    return { faceId, x, y };
  };
  if (a.faceId === b.faceId) {
    return { polyline: [a, b], length: Math.hypot(b.x - a.x, b.y - a.y), method: 'edge-path' };
  }
  const graph = vertexGraph(surface);
  const end = surface.faceById(b.faceId);
  const targets = new Set(end.vidx);
  const distance = new Float64Array(graph.length).fill(Infinity);
  const previous = new Int32Array(graph.length).fill(-1);
  const faceOf = new Int32Array(graph.length);
  const heap = [];
  const pa = surface.to3D(a);
  const pb = surface.to3D(b);
  for (const v of surface.faceById(a.faceId).vidx) {
    distance[v] = len3(sub3(surface.mesh.positions[v], pa));
    push(heap, { v, d: distance[v] });
  }
  let best = Infinity;
  let last = -1;
  while (heap.length) {
    const { v, d } = pop(heap);
    if (d !== distance[v]) continue;
    if (d >= best) break;
    if (targets.has(v)) {
      const total = d + len3(sub3(surface.mesh.positions[v], pb));
      if (total < best) {
        best = total;
        last = v;
      }
    }
    for (const [w, edge] of graph[v]) {
      const next = d + edge.length;
      if (next >= distance[w]) continue;
      distance[w] = next;
      previous[w] = v;
      faceOf[w] = edge.faceId;
      push(heap, { v: w, d: next });
    }
  }
  if (last < 0) return null;
  const route = [];
  for (let v = last; v >= 0; v = previous[v]) route.push(v);
  route.reverse();
  const polyline = [a, point(a.faceId, route[0])];
  for (let i = 1; i < route.length; i++) {
    const fid = faceOf[route[i]];
    polyline.push(point(fid, route[i - 1]), point(fid, route[i]));
  }
  polyline.push(point(b.faceId, last), b);
  return { polyline, length: best, method: 'edge-path' };
}

// Shooting by Newton's method on the initial vector v (direction × length in a's chart). The miss is measured
// at the end of the trace and carried back to a's frame by the trace's transport; its Jacobian comes from two
// nudged traces, so the step also works where neighbouring geodesics spread (saddles) or refocus (domes).
// Returns the closest shot reached: { r, e, local } with local = logMap from its end to b.
function newtonShot(surface, a, b, v, { iterations, tol, localR }) {
  const shoot = (v) => {
    const length = len2(v);
    if (length < EPS) return null;
    const r = trace(surface, a, scl2(v, 1 / length), length);
    if (r.events.some((e) => e.type === 'stalled' || e.type === 'boundary')) return null;
    const local = logMap(surface, r.end, b, { R: localR });
    return local && { v, r, local, e: apply2(transpose2(r.M), local.vector) };
  };
  let cur = shoot(v);
  for (let it = 0; cur && len2(cur.e) > tol && it < iterations; it++) {
    const h = 1e-6 * Math.max(1, len2(cur.v));
    const fx = shoot([cur.v[0] + h, cur.v[1]]);
    const fy = shoot([cur.v[0], cur.v[1] + h]);
    if (!fx || !fy) break;
    const [j00, j10, j01, j11] = [(fx.e[0] - cur.e[0]) / h, (fx.e[1] - cur.e[1]) / h, (fy.e[0] - cur.e[0]) / h, (fy.e[1] - cur.e[1]) / h];
    const det = j00 * j11 - j01 * j10;
    if (Math.abs(det) < EPS) break;
    const step = [-(j11 * cur.e[0] - j01 * cur.e[1]) / det, -(j00 * cur.e[1] - j10 * cur.e[0]) / det];
    let next = null;
    for (let damp = 1; damp > 1e-3 && !(next && len2(next.e) < len2(cur.e)); damp /= 2) {
      next = shoot([cur.v[0] + damp * step[0], cur.v[1] + damp * step[1]]);
    }
    if (!next || len2(next.e) >= len2(cur.e)) break;
    cur = next;
  }
  return cur;
}

// Multi-start shooting for a short geodesic from a to b. geodesicBetween() aims one shot through one
// unfolding of the faces around a, which can wrap round a curved mesh and aim the wrong way. This also fires
// `rays` geodesics from a, out to the mesh-edge route length (an upper bound on the shortest path), restarts
// Newton shooting wherever one passes close to b, and keeps the shortest result.
// On a polyhedral mesh a straight geodesic cannot reach every point: each vertex with an angle deficit casts
// a thin shadow behind it. A shot that ends within `accept` (default: a tenth of a typical face near b) is
// closed with a straight hop to b; `gap` is that hop's length and `converged` is true only when it is below `tol`.
// Not a certified global minimum: rays can miss a narrow corridor, and the shortest path may bend round a
// saddle vertex. Slower than geodesicBetween (milliseconds): meant for a query, not for every frame.
// Returns { polyline, length, gap, converged, candidates } with the polyline ending exactly at b, or null.
export function geodesicSearch(surface, a, b, { rays, iterations = 8, tol = 1e-6, accept } = {}) {
  if (a.faceId === b.faceId) {
    // A straight segment inside one flat face is as short as the 3D chord: globally shortest.
    return { polyline: [a, b], length: Math.hypot(b.x - a.x, b.y - a.y), gap: 0, converged: true, candidates: 0, method: 'geodesic-search' };
  }
  const near = 2 * Math.max((surface.meanFaceSize ??= surface.faces.reduce((sum, f) => sum + f.size, 0) / surface.faces.length), surface.faceById(b.faceId).size);
  accept ??= near / 20;
  const options = { iterations, tol, localR: near * 1.5 };
  const seeds = [];
  const bound = edgePath(surface, a, b)?.length;
  rays ??= Math.min(256, Math.max(64, Math.ceil((2 * Math.PI * bound) / near)));
  const target = surface.to3D(b);
  const minima = [];
  for (let k = 0; bound && k < rays; k++) {
    const dir = [Math.cos((2 * Math.PI * k) / rays), Math.sin((2 * Math.PI * k) / rays)];
    minima[k] = [];
    const points = trace(surface, a, dir, bound * 1.05).polyline.map((q) => surface.to3D(q));
    // Closest approach of each straight piece to b; keep the local minima that come near.
    const approach = [];
    let s = 0;
    for (let i = 1; i < points.length; i++) {
      const seg = sub3(points[i], points[i - 1]);
      const L = len3(seg);
      const t = L > 0 ? Math.max(0, Math.min(1, dot3(sub3(target, points[i - 1]), seg) / (L * L))) : 0;
      approach.push({ d: len3(sub3(add3(points[i - 1], scl3(seg, t)), target)), s: s + t * L });
      s += L;
    }
    approach.forEach(({ d, s }, i) => {
      if (d < near && d <= (approach[i - 1]?.d ?? Infinity) && d < (approach[i + 1]?.d ?? Infinity)) minima[k].push({ v: scl2(dir, s), s, d });
    });
  }
  // Neighbouring rays that pass b at about the same distance aim at the same geodesic: restart only the closest.
  minima.forEach((list, k) => {
    const twins = [...(minima[(k + rays - 1) % rays] ?? []), ...(minima[(k + 1) % rays] ?? [])];
    for (const m of list) if (!twins.some((o) => Math.abs(o.s - m.s) < near && o.d < m.d)) seeds.push(m.v);
  });
  // geodesicBetween's first guess goes first, then the ray seeds from the shortest.
  const guess = logMap(surface, a, b);
  const order = [...(guess ? [scl2(guess.dir, guess.distance)] : []), ...seeds.sort((p, q) => len2(p) - len2(q))];
  let best = null;
  let tried = 0;
  for (const v of order) {
    if (best && len2(v) > best.length + near) break;
    tried++;
    const shot = newtonShot(surface, a, b, v, options);
    const gap = shot ? shot.local.distance : Infinity;
    if (gap <= accept && (!best || shot.r.length + gap < best.length)) best = { shot, gap, length: shot.r.length + gap };
  }
  if (!best) return null;
  const { shot, gap } = best;
  const polyline = shot.r.polyline.slice(0, -1);
  if (gap > tol) polyline.push(...trace(surface, shot.r.end, shot.local.dir, gap).polyline.slice(0, -1));
  polyline.push(b);
  return { polyline, length: best.length, gap, converged: gap <= tol, candidates: tried, method: 'geodesic-search' };
}

export function surfaceConnection(surface, a, b, opts = {}) {
  const shot = geodesicBetween(surface, a, b, opts);
  if (shot?.converged) return { ...shot, method: 'shooting' };
  const path = edgePath(surface, a, b);
  return path ? { ...path, converged: false, shootingMiss: shot?.miss ?? Infinity } : null;
}
