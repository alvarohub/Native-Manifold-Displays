import { triangleNormal } from '../../manifold-core/index.js';
import { add3, sub3, scl3, len3, dot3, cross3, norm3 } from '../../manifold-core/src/vec.js';
import { MESHES } from './meshes.js';

// Merge pairs of triangles sharing a coplanar/near-coplanar diagonal into quad cells,
// suppressing the internal diagonal edge in cellBorderEdges and cellAdjacency.
export function pairCoplanarQuads(mesh, maxAngleDeg = 20) {
  const F = mesh.triangles.length;
  const normals = Array.from({ length: F }, (_, f) => triangleNormal(mesh, f));
  const triMaxLen = mesh.triangles.map((t) =>
    Math.max(
      len3(sub3(mesh.positions[t[0]], mesh.positions[t[1]])),
      len3(sub3(mesh.positions[t[1]], mesh.positions[t[2]])),
      len3(sub3(mesh.positions[t[2]], mesh.positions[t[0]])),
    ),
  );
  const edgeMap = new Map();
  const candidates = [];
  mesh.triangles.forEach((tri, f) => {
    for (let k = 0; k < 3; k++) {
      const a = tri[k];
      const b = tri[(k + 1) % 3];
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      const first = edgeMap.get(key);
      if (first === undefined) edgeMap.set(key, f);
      else if (first >= 0) {
        edgeMap.set(key, -1);
        const f0 = first;
        const f1 = f;
        const n0 = normals[f0];
        const n1 = normals[f1];
        const angleDeg = (Math.atan2(len3(cross3(n0, n1)), Math.abs(dot3(n0, n1))) * 180) / Math.PI;
        if (angleDeg <= maxAngleDeg) {
          const len = len3(sub3(mesh.positions[a], mesh.positions[b]));
          const isLongestBoth = len >= triMaxLen[f0] * (1 - 1e-5) && len >= triMaxLen[f1] * (1 - 1e-5);
          const isConsecutive = Math.abs(f0 - f1) === 1 && Math.min(f0, f1) % 2 === 0;
          const ratio = len / Math.max(triMaxLen[f0], triMaxLen[f1]);
          const score = angleDeg - (isLongestBoth ? 20 : 0) - (isConsecutive ? 10 : 0) - 5 * ratio;
          candidates.push({ f0, f1, score });
        }
      }
    }
  });
  candidates.sort((x, y) => x.score - y.score);
  const cellOf = new Array(F).fill(-1);
  let cells = 0;
  for (const { f0, f1 } of candidates) {
    if (cellOf[f0] !== -1 || cellOf[f1] !== -1) continue;
    cellOf[f0] = cellOf[f1] = cells++;
  }
  for (let f = 0; f < F; f++) if (cellOf[f] === -1) cellOf[f] = cells++;
  return cellOf;
}

export function buildLifeSurface(key, nu, nv, customMesh = null, detail = 2) {
  const preset = MESHES[key];
  if (key === 'custom' && !customMesh) throw new Error('No imported mesh is available');
  const grid = key === 'custom' ? null : preset.life;
  const mesh = key === 'custom' ? customMesh : grid ? grid.build(nu, nv) : preset.build(detail);
  const dims = grid ? grid.dims(nu, nv) : null;
  const cellOf = mesh.cellOf ?? mesh.triangles.map((_, t) => (dims ? t >> 1 : t));
  return { mesh, dims, cellOf };
}

// Combinatorial cell-rail graph for "railed" sequencer heads (moving parallel to cell borders).
// Uses undirected edge keys so orientation-reversing seams (Möbius band, Klein bottle) glue seamlessly.
export function buildCellRails(mesh, cellOf) {
  const nCells = Math.max(...cellOf) + 1;
  const pos = mesh.positions;
  const uKey = (a, b) => (a < b ? `${a},${b}` : `${b},${a}`);
  const edgeUsers = new Map();
  mesh.triangles.forEach((tri, f) => {
    for (let k = 0; k < 3; k++) {
      const a = tri[k];
      const b = tri[(k + 1) % 3];
      const key = uKey(a, b);
      let list = edgeUsers.get(key);
      if (!list) edgeUsers.set(key, (list = []));
      list.push({ faceId: f, cell: cellOf[f], a, b });
    }
  });

  const rawSides = Array.from({ length: nCells }, () => []);
  const cellTris = Array.from({ length: nCells }, () => []);
  mesh.triangles.forEach((tri, f) => {
    const c = cellOf[f];
    cellTris[c].push(f);
    for (let k = 0; k < 3; k++) {
      const a = tri[k];
      const b = tri[(k + 1) % 3];
      const key = uKey(a, b);
      const users = edgeUsers.get(key);
      const other = users.find((u) => u.faceId !== f);
      if (other && other.cell === c) continue;
      rawSides[c].push({
        a,
        b,
        key,
        faceId: f,
        nextCell: other ? other.cell : -1,
      });
    }
  });

  const rails = new Array(nCells);
  for (let c = 0; c < nCells; c++) {
    const list = rawSides[c];
    const ordered = [];
    if (list.length) {
      const used = new Uint8Array(list.length);
      ordered.push(list[0]);
      used[0] = 1;
      while (ordered.length < list.length) {
        const lastB = ordered[ordered.length - 1].b;
        let found = -1;
        for (let i = 0; i < list.length; i++) {
          if (!used[i] && (list[i].a === lastB || list[i].b === lastB)) {
            if (list[i].b === lastB) {
              const tmp = list[i].a;
              list[i].a = list[i].b;
              list[i].b = tmp;
            }
            found = i;
            break;
          }
        }
        if (found === -1) {
          found = list.findIndex((_, i) => !used[i]);
        }
        used[found] = 1;
        ordered.push(list[found]);
      }
    }
    const f0 = cellTris[c][0] ?? 0;
    const normal = triangleNormal(mesh, f0);
    const lift = (p, d = 0.009) => add3(p, scl3(normal, d));
    const sides = ordered.map((s) => ({
      ...s,
      mid3: lift(scl3(add3(pos[s.a], pos[s.b]), 0.5)),
      nextSide: -1,
    }));
    const center3 = sides.length
      ? scl3(
          sides.reduce((acc, s) => add3(acc, s.mid3), [0, 0, 0]),
          1 / sides.length,
        )
      : lift(pos[mesh.triangles[f0][0]]);
    const corners3 = ordered.map((s) => lift(pos[s.a], 0.012));
    rails[c] = { cell: c, faceId: f0, normal, center3, sides, corners3 };
  }

  for (let c = 0; c < nCells; c++) {
    for (const s of rails[c].sides) {
      if (s.nextCell >= 0) {
        const nb = rails[s.nextCell];
        s.nextSide = nb.sides.findIndex((ns) => ns.key === s.key);
      }
    }
  }
  return rails;
}

export function cellBorderEdges(mesh, cellOf) {
  const edges = new Map();
  mesh.triangles.forEach((tri, t) => {
    for (let k = 0; k < 3; k++) {
      const a = tri[k];
      const b = tri[(k + 1) % 3];
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      const edge = edges.get(key);
      if (edge) {
        edge.count++;
        if (edge.cell !== cellOf[t]) edge.border = true;
      } else edges.set(key, { a, b, cell: cellOf[t], count: 1, border: false });
    }
  });
  return [...edges.values()].filter((e) => e.count === 1 || e.border).map(({ a, b }) => [a, b]);
}
