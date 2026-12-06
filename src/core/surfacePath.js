// Endpoint-safe connection paths. Edge routes are upper bounds, not smooth geodesics.
import { geodesicBetween, logMap, trace } from './geodesic.js';
import {
  EPS, I2, add2, add3, apply2, applyRigid, composeRigid, cross2, dot2, dot3, invertRigid, len2, len3, scl2, scl3, sub2, sub3, transpose2,
} from './vec.js';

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

// Shortest path pulled taut: a chain of faces from a to b (A* over points on the edges, see faceChain) is
// unfolded into the plane and the shortest line through it found by the funnel algorithm, like a string
// pulled tight. Where the string wraps a vertex and the angle on the other side of that vertex is under π,
// going round the other side is shorter: the chain is rerouted there and pulled again. The result is straight
// everywhere except where it wraps a saddle vertex (more than 2π of angle round it), which is how shortest
// paths on a mesh behave. Locally shortest, not certified globally shortest: another chain (say, the other
// way round a torus) may be shorter. Returns { polyline, length, bends: [{ vertex, angleSum, turn }], faces,
// method } or null when b cannot be reached.
export function tautPath(surface, a, b, { maxReroutes = 400 } = {}) {
  if (a.faceId === b.faceId) {
    return { polyline: [a, b], length: Math.hypot(b.x - a.x, b.y - a.y), bends: [], faces: [a.faceId], method: 'taut' };
  }
  if (!surface.vertices) throw new Error('tautPath requires a triangle-mesh surface');
  const chain = faceChain(surface, a, b);
  if (!chain) return null;
  let best = pullTaut(surface, a, b, chain);
  const settled = new Set();
  for (let n = 0; n < maxReroutes; n++) {
    // the bend whose far side has the least angle gains the most from going round it
    let pick = null;
    for (const bend of best.bends) {
      const info = surface.vertices[bend.vertex];
      const far = info.angleSum - (Math.PI + Math.abs(bend.turn));
      if (!info.boundary && !settled.has(bend.vertex) && far < Math.PI - 1e-9 && (!pick || far < pick.far)) pick = { ...bend, far };
    }
    if (!pick) break;
    const rerouted = goRound(surface, best.chain, pick);
    const next = rerouted && pullTaut(surface, a, b, rerouted);
    if (next && next.length < best.length - 1e-12) best = next;
    else settled.add(pick.vertex);
  }
  return {
    polyline: best.polyline,
    length: best.length,
    bends: best.bends.map(({ vertex, turn }) => ({ vertex, angleSum: surface.vertices[vertex].angleSum, turn })),
    faces: best.chain.faces,
    method: 'taut',
  };
}

// A* over "Steiner points" (`steps` evenly spaced points on every edge), moving in straight lines across one
// face at a time. Hopping between face centres instead misjudges directions on long thin triangles and can pick
// the wrong way round a hole; Steiner points stay within a few percent of the true distance in every direction.
// A state is "at point i of edge e of face f, about to cross into the next face", so the route read back is
// directly a chain of faces: { faces, exits } where exits[k] is the edge of faces[k] that leads into faces[k + 1].
const faceIndex = new WeakMap();
function faceChain(surface, a, b, steps = 4) {
  let index = faceIndex.get(surface);
  if (!index) faceIndex.set(surface, (index = new Map(surface.faces.map((f, i) => [f.id, i]))));
  const m = steps;
  const at = new Map();
  const point = (f, e, i) => {
    const key = (index.get(f.id) * 3 + e) * m + i;
    let p = at.get(key);
    if (!p) {
      const t = (i + 1) / (m + 1);
      const [p0, p1] = [f.verts2[e], f.verts2[(e + 1) % 3]];
      at.set(key, (p = surface.to3D(f, p0[0] + t * (p1[0] - p0[0]), p0[1] + t * (p1[1] - p0[1]))));
    }
    return p;
  };
  const pb = surface.to3D(b);
  const goal = (p) => len3(sub3(pb, p));
  const g = new Map();
  const prev = new Map();
  const heap = [];
  // leave face f from point `from` (cost so far d) through each of its edges except the one it came in by
  const expand = (f, from, d, entry, parent) => {
    for (let e = 0; e < 3; e++) {
      if (e === entry || !f.edges[e]) continue;
      for (let i = 0; i < m; i++) {
        const p = point(f, e, i);
        const key = (index.get(f.id) * 3 + e) * m + i;
        const nd = d + len3(sub3(p, from));
        if (nd >= (g.get(key) ?? Infinity)) continue;
        g.set(key, nd);
        prev.set(key, parent);
        push(heap, { key, f, e, p, g: nd, d: nd + goal(p) });
      }
    }
  };
  const fa = surface.faceById(a.faceId);
  expand(fa, surface.to3D(a), 0, -1, -1);
  let best = Infinity;
  let last = null;
  while (heap.length) {
    const s = pop(heap);
    if (s.d >= best) break;
    if (s.g !== g.get(s.key)) continue;
    const link = s.f.edges[s.e];
    const next = surface.faceById(link.toFaceId);
    if (next.id === b.faceId) {
      const total = s.g + goal(s.p);
      if (total < best) [best, last] = [total, s];
      continue;
    }
    expand(next, s.p, s.g, link.toEdge, s.key);
  }
  if (!last) return null;
  const faces = [];
  const exits = [];
  const ids = surface.faces;
  for (let key = last.key; key !== -1; key = prev.get(key)) {
    const e = Math.floor(key / m) % 3;
    faces.push(ids[Math.floor(key / (3 * m))].id);
    exits.push(e);
  }
  faces.reverse();
  exits.reverse();
  faces.push(b.faceId);
  return { faces, exits };
}

// Unfold the chain into a's chart plane and run the funnel algorithm through its edges ("portals").
function pullTaut(surface, a, b, chain) {
  const { faces, exits } = chain;
  const maps = [{ M: I2(), t: [0, 0] }];
  for (let k = 0; k < exits.length; k++) maps.push(composeRigid(maps[k], invertRigid(surface.faceById(faces[k]).edges[exits[k]])));
  const mid = (k) => {
    const v = surface.faceById(faces[k]).verts2;
    return applyRigid(maps[k], [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3]);
  };
  const end = applyRigid(maps[faces.length - 1], [b.x, b.y]);
  const portals = [{ L: [a.x, a.y], R: [a.x, a.y] }];
  for (let k = 0; k < exits.length; k++) {
    const face = surface.faceById(faces[k]);
    const e = exits[k];
    const p = { x: applyRigid(maps[k], face.verts2[e]), v: face.vidx[e] };
    const q = { x: applyRigid(maps[k], face.verts2[(e + 1) % 3]), v: face.vidx[(e + 1) % 3] };
    // left = the side on your left walking from this face into the next (works for mirrored gluings too)
    const left = cross2(sub2(mid(k + 1), mid(k)), sub2(p.x, scl2(add2(p.x, q.x), 0.5))) > 0;
    const [L, R] = left ? [p, q] : [q, p];
    portals.push({ L: L.x, R: R.x, vL: L.v, vR: R.v });
  }
  portals.push({ L: end, R: end });

  const same = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 1e-12;
  const path = [{ x: portals[0].L, k: 0, v: null }];
  let apex = portals[0].L;
  let left = apex;
  let right = apex;
  let li = 0;
  let ri = 0;
  for (let i = 1; i < portals.length; i++) {
    const { L, R } = portals[i];
    if (cross2(sub2(right, apex), sub2(R, apex)) >= 0) {
      if (same(apex, right) || cross2(sub2(left, apex), sub2(R, apex)) < 0) {
        right = R;
        ri = i;
      } else {
        // an edge that starts at the apex (a fan round it) just restarts the funnel there
        if (!same(left, apex)) path.push({ x: left, k: li, v: portals[li].vL });
        apex = right = left;
        ri = li;
        i = li;
        continue;
      }
    }
    if (cross2(sub2(left, apex), sub2(L, apex)) <= 0) {
      if (same(apex, left) || cross2(sub2(right, apex), sub2(L, apex)) > 0) {
        left = L;
        li = i;
      } else {
        if (!same(right, apex)) path.push({ x: right, k: ri, v: portals[ri].vR });
        apex = left = right;
        li = ri;
        i = ri;
        continue;
      }
    }
  }
  if (path[path.length - 1].k === portals.length - 1) path.pop();
  path.push({ x: end, k: portals.length - 1, v: null });

  let length = 0;
  const bends = [];
  for (let j = 1; j < path.length; j++) {
    length += len2(sub2(path[j].x, path[j - 1].x));
    if (j < path.length - 1) {
      const din = sub2(path[j].x, path[j - 1].x);
      const dout = sub2(path[j + 1].x, path[j].x);
      bends.push({ vertex: path[j].v, k: path[j].k, turn: Math.atan2(cross2(din, dout), dot2(din, dout)) });
    }
  }
  // Where the string crosses each portal.
  const polyline = [a];
  let j = 0;
  for (let s = 1; s < portals.length - 1; s++) {
    while (j < path.length - 2 && path[j + 1].k < s) j++;
    const P = path[j].x;
    const Q = path[j + 1].x;
    const { L, R } = portals[s];
    let X;
    if (path[j + 1].k === s) X = Q;
    else {
      const d = sub2(Q, P);
      const w = sub2(R, L);
      const den = cross2(d, w);
      const t = Math.abs(den) < 1e-15 ? 0 : Math.max(0, Math.min(1, cross2(sub2(L, P), d) / den));
      X = add2(L, scl2(w, t));
    }
    // the crossing once in each of the two faces, as trace() records it: every segment lies in one face
    for (const k of [s - 1, s]) {
      const [x, y] = applyRigid(invertRigid(maps[k]), X);
      polyline.push({ faceId: faces[k], x, y });
    }
  }
  polyline.push(b);
  return { polyline, length, bends, chain };
}

// The chain with its run of faces round `bend.vertex` replaced by the faces round the other side.
function goRound(surface, chain, bend) {
  const { faces, exits } = chain;
  const v = bend.vertex;
  const has = (k) => k >= 0 && k < faces.length && surface.faceById(faces[k]).vidx.includes(v);
  // portal k sits between faces k-1 and k, both of which touch v
  let i = bend.k - 1;
  let j = bend.k;
  while (has(i - 1)) i--;
  while (has(j + 1)) j++;
  const start = surface.faceById(faces[i]);
  const corner = start.vidx.indexOf(v);
  let edge = exits[i] === corner ? (corner + 2) % 3 : corner;
  const walk = [];
  const steps = [edge];
  for (let n = 0; n < 64; n++) {
    const g = surface.faceById(walk.length ? walk[walk.length - 1] : faces[i]).edges[edge];
    if (!g) return null;
    walk.push(g.toFaceId);
    if (g.toFaceId === faces[j]) break;
    const next = surface.faceById(g.toFaceId);
    const c = next.vidx.indexOf(v);
    edge = g.toEdge === c ? (c + 2) % 3 : c;
    steps.push(edge);
    if (n === 63) return null;
  }
  return {
    faces: [...faces.slice(0, i + 1), ...walk, ...faces.slice(j + 1)],
    exits: [...exits.slice(0, i), ...steps, ...exits.slice(j)],
  };
}
