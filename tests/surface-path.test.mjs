import { readFileSync } from 'node:fs';
import { assert, near, nearVec } from './assert.mjs';
import { Surface, importMesh, planeMesh, cubeMesh, torusMesh, icosphereMesh, geodesicBetween, geodesicSearch, edgePath, surfaceConnection, tautPath } from '../src/core/index.js';
import { ParticleSystem } from '../src/physics/index.js';

function verifyPath(s, a, b, path) {
  assert(path, 'path exists');
  nearVec(s.to3D(path.polyline[0]), s.to3D(a), 1e-9, 'starts at a');
  nearVec(s.to3D(path.polyline.at(-1)), s.to3D(b), 1e-9, 'ends at b');
  let length = 0;
  for (let i = 1; i < path.polyline.length; i++) {
    const p = path.polyline[i - 1], q = path.polyline[i];
    const P = s.to3D(p), Q = s.to3D(q);
    const d = Math.hypot(...P.map((v, k) => v - Q[k]));
    length += d;
    if (d < 1e-9) continue;
    assert(p.faceId === q.faceId, 'each nonzero segment belongs to one triangle');
    const mid = { faceId: p.faceId, x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
    assert(s.contains(mid.faceId, mid.x, mid.y, 1e-7), 'segment midpoint on surface');
  }
  near(length, path.length, 1e-7, 'reported length matches displayed path');
}

export const tests = {
  'surface paths: particle trails retain crossed edges rather than cutting through the cube'() {
    const s = Surface.fromMesh(cubeMesh(2, 1));
    const sys = new ParticleSystem(s, { drag: 0, trail: 100 });
    const p = sys.add(s.centroid(0), [1, 0.3]);
    sys.step(5);
    assert(p.trail.length > 3, 'large timestep retains intermediate crossings');
    for (let i = 1; i < p.trail.length; i++) {
      const a = p.trail[i - 1], b = p.trail[i];
      const midpoint = a.map((v, k) => (v + b[k]) / 2);
      assert(midpoint.some((v) => Math.abs(Math.abs(v) - 1) < 1e-7), 'trail segment remains on a cube face');
    }
    nearVec(p.trail.at(-1), s.to3D(p), 1e-9, 'trail ends at current particle');
    sys.trailLength = 3;
    sys.step(5);
    assert(p.trail.length === 3, 'trail point limit respected');
  },

  'surface paths: bunny failed shooting is flagged and fallback reaches actual endpoints on the mesh'() {
    const mesh = importMesh('bunny.obj', readFileSync(new URL('../assets/bunny.obj', import.meta.url), 'utf8')).mesh;
    const s = Surface.fromMesh(mesh);
    for (const [x, y] of [[0, 900], [800, 2200], [1700, 3500], [100, 2000]]) {
      const a = s.centroid(x), b = s.centroid(y);
      const shot = geodesicBetween(s, a, b, { iterations: 3 });
      assert(!shot.converged, 'known bunny pair does not converge in three corrections');
      const endpointError = Math.hypot(...s.to3D(shot.end).map((v, k) => v - s.to3D(b)[k]));
      near(shot.endpointError, endpointError, 1e-12, 'error is for the returned endpoint');
      if (Number.isFinite(shot.miss)) {
        near(shot.miss, s.logMap(shot.end, b, { R: s.maxFaceSize * 3 }).distance, 1e-12, 'miss is not stale');
      }
      const path = surfaceConnection(s, a, b, { iterations: 3 });
      assert(path.method === 'edge-path', 'approximation explicitly identified');
      verifyPath(s, a, b, path);
      const reverse = edgePath(s, b, a);
      near(reverse.length, path.length, 1e-9, 'edge-route length is symmetric');
    }
  },

  'surface paths: successful shooting reports convergence and no-iteration misses are measured'() {
    const s = Surface.fromMesh(planeMesh(3, 3, 5, 5));
    const a = s.centroid(0), b = s.centroid(43);
    const shot = geodesicBetween(s, a, b, { iterations: 0 });
    assert(shot.converged && shot.miss < 1e-9, 'initial planar guess converges without correction');
    const path = surfaceConnection(s, a, b);
    assert(path.method === 'shooting', 'keep the direct geodesic when successful');
    verifyPath(s, a, b, path);
    const cube = Surface.fromMesh(cubeMesh(2, 2));
    verifyPath(cube, cube.centroid(0), cube.centroid(0), edgePath(cube, cube.centroid(0), cube.centroid(0)));
  },

  'surface paths: geodesicSearch finds geodesics where the single disk guess aims the wrong way'() {
    const s = Surface.fromMesh(torusMesh(1.4, 0.55, 48, 24));
    for (const [x, y] of [[10, 1500], [700, 2100], [200, 1900]]) {
      const a = s.centroid(x), b = s.centroid(y);
      assert(!geodesicBetween(s, a, b).converged, 'the single shot misses on this pair');
      const path = geodesicSearch(s, a, b);
      verifyPath(s, a, b, path);
      assert(path.gap < 0.01, 'any closing hop past a vertex shadow is a small fraction of a face');
      assert(path.length < edgePath(s, a, b).length, 'shorter than the mesh-edge route');
      if (x !== 200) assert(path.converged && path.gap < 1e-6, 'a straight geodesic reaches b exactly');
    }
    const a = s.centroid(7);
    const same = geodesicSearch(s, a, { faceId: 7, x: a.x + 0.01, y: a.y });
    assert(same.converged && Math.abs(same.length - 0.01) < 1e-12, 'within one face the straight segment is the answer');
  },

  'surface paths: tautPath pulls the face corridor straight, exact on the cube and bend-free on a ball'() {
    const cube = Surface.fromMesh(cubeMesh(2, 4));
    const on = (p) => {
      for (const f of cube.faces) {
        const [x, y] = cube.toChart(f.id, p);
        if (Math.abs(cube.normal(f.id).reduce((s, c, k) => s + c * p[k], 0) - 1) < 1e-9 && cube.contains(f.id, x, y, 1e-9)) return { faceId: f.id, x, y };
      }
    };
    const top = on([0.01, 0.02, 1]);
    // unfolded across the shared edge, and across the +y side (the shortest of the four ways round)
    for (const [p, want] of [[[1, 0.02, 0.01], 1.98], [[0.01, 0.02, -1], 3.96]]) {
      const path = tautPath(cube, top, on(p));
      near(path.length, want, 1e-9, 'unfolded straight-line distance');
      assert(path.bends.length === 0, 'no vertex in the way');
      verifyPath(cube, top, on(p), path);
    }
    const ball = Surface.fromMesh(icosphereMesh(3, 1.2));
    const sys = new ParticleSystem(ball, { seed: 2 });
    sys.addRandom(16);
    for (let i = 0; i < 16; i += 2) {
      const [a, b] = [sys.particles[i], sys.particles[i + 1]];
      const path = tautPath(ball, a, b);
      verifyPath(ball, a, b, path);
      assert(path.bends.length === 0, 'shortest paths never wrap a convex vertex');
      assert(path.length <= geodesicSearch(ball, a, b).length + 1e-3, 'as short as the best straight geodesic');
    }
  },

  'surface paths: tautPath reaches points hidden from every straight geodesic by wrapping saddle vertices'() {
    const s = Surface.fromMesh(torusMesh(1.4, 0.55, 40, 18));
    const sys = new ParticleSystem(s, { seed: 3 });
    sys.addRandom(40);
    let hidden = 0;
    for (let i = 0; i < 40; i += 2) {
      const [a, b] = [sys.particles[i], sys.particles[i + 1]];
      const path = tautPath(s, a, b);
      verifyPath(s, a, b, path);
      for (const bend of path.bends) assert(bend.angleSum > 2 * Math.PI, 'only saddle vertices bend it');
      assert(path.length <= edgePath(s, a, b).length + 1e-9, 'never longer than the mesh-edge route');
      const g = geodesicSearch(s, a, b);
      if (!g?.converged) hidden++;
    }
    assert(hidden > 0, 'the sample includes pairs no straight geodesic reaches');
  },

  'surface paths: disconnected surfaces return unreachable instead of growing disks indefinitely'() {
    const mesh = {
      positions: [[0, 0, 0], [1, 0, 0], [0, 1, 0], [3, 0, 0], [4, 0, 0], [3, 1, 0]],
      triangles: [[0, 1, 2], [3, 4, 5]],
    };
    const s = Surface.fromMesh(mesh);
    const a = s.centroid(0), b = s.centroid(1);
    assert(s.logMap(a, b) === null, 'log map detects unreachable face');
    assert(edgePath(s, a, b) === null, 'no edge route');
    assert(surfaceConnection(s, a, b) === null, 'no fabricated success');
    assert(geodesicSearch(s, a, b) === null, 'no geodesic across a gap');
    assert(tautPath(s, a, b) === null, 'no corridor across a gap');
  },
};
