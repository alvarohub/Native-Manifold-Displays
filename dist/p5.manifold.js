/*! p5.manifold v0.1.0 | MIT | https://github.com/alvarohub/Native-Manifold-Displays */
(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // src/index.js
  var index_exports = {};
  __export(index_exports, {
    Band: () => Band,
    EPS: () => EPS,
    FaceField: () => FaceField,
    GeodesicDisk: () => GeodesicDisk,
    I2: () => I2,
    LIFE_PATTERNS: () => LIFE_PATTERNS,
    LSYSTEMS: () => LSYSTEMS,
    ManifoldCanvas: () => ManifoldCanvas,
    NOTE_NAMES: () => NOTE_NAMES,
    P5_VERSION: () => P5_VERSION,
    ParticleSystem: () => ParticleSystem,
    SCALES: () => SCALES,
    SCALE_NAMES: () => SCALE_NAMES,
    Sequence: () => Sequence,
    Surface: () => Surface,
    SurfacePlacement: () => SurfacePlacement,
    VertexField: () => VertexField,
    add2: () => add2,
    add3: () => add3,
    angleOf2: () => angleOf2,
    angleOfMat2: () => angleOfMat2,
    apply2: () => apply2,
    applyRigid: () => applyRigid,
    cellAdjacency: () => cellAdjacency,
    circleContour: () => circleContour,
    cleanMesh: () => cleanMesh,
    closureGap: () => closureGap,
    colsToMat2: () => colsToMat2,
    composeRigid: () => composeRigid,
    coneContinuation: () => coneContinuation,
    contoursBBox: () => contoursBBox,
    contoursFromCommands: () => contoursFromCommands,
    cross2: () => cross2,
    cross3: () => cross3,
    cubeMesh: () => cubeMesh,
    curvatureAt: () => curvatureAt,
    curvatureTensor: () => curvatureTensor,
    customForce: () => customForce,
    cylinderMesh: () => cylinderMesh,
    det2: () => det2,
    develop: () => develop,
    dihedralAngles: () => dihedralAngles,
    distance: () => distance,
    dodecahedronMesh: () => dodecahedronMesh,
    dot2: () => dot2,
    dot3: () => dot3,
    edgePath: () => edgePath,
    eigen2: () => eigen2,
    elasticMobiusMesh: () => elasticMobiusMesh,
    expandLSystem: () => expandLSystem,
    faceCurvatureTensors: () => faceCurvatureTensors,
    firstExit: () => firstExit,
    frameFromPoint: () => frameFromPoint,
    fromAngle2: () => fromAngle2,
    gaussianCurvature: () => gaussianCurvature,
    gaussianCurvatureAt: () => gaussianCurvatureAt,
    geodesicBetween: () => geodesicBetween,
    geodesicFilmstrip: () => geodesicFilmstrip,
    geodesicSearch: () => geodesicSearch,
    glassKleinMesh: () => glassKleinMesh,
    gridRibbonPatch: () => gridRibbonPatch,
    holonomy: () => holonomy,
    icosphereMesh: () => icosphereMesh,
    importMesh: () => importMesh,
    imprint: () => imprint,
    imprintContours: () => imprintContours,
    imprintExp: () => imprintExp,
    imprintFermi: () => imprintFermi,
    imprintProjection: () => imprintProjection,
    imprintTurtle: () => imprintTurtle,
    invertRigid: () => invertRigid,
    kleinBottleMesh: () => kleinBottleMesh,
    len2: () => len2,
    len3: () => len3,
    lerp3: () => lerp3,
    lifeStep: () => lifeStep,
    liftContour: () => liftContour,
    logMap: () => logMap,
    lsystemContours: () => lsystemContours,
    makeFrame: () => makeFrame,
    manifoldAddon: () => manifoldAddon,
    mappedColorRGB: () => mappedColorRGB,
    mat2: () => mat2,
    matMul2: () => matMul2,
    meanCurvature: () => meanCurvature,
    meshStats: () => meshStats,
    mobiusBandMesh: () => mobiusBandMesh,
    norm2: () => norm2,
    norm3: () => norm3,
    normalAt: () => normalAt,
    normalizeMesh: () => normalizeMesh,
    octahedronMesh: () => octahedronMesh,
    orientOutward: () => orientOutward,
    orientTriangles: () => orientTriangles,
    pairForce: () => pairForce,
    paperMobiusMesh: () => paperMobiusMesh,
    parseLifeRule: () => parseLifeRule,
    parseOBJ: () => parseOBJ,
    parseSTL: () => parseSTL,
    parseSVGPath: () => parseSVGPath,
    perp2: () => perp2,
    planeMesh: () => planeMesh,
    polylineLength: () => polylineLength,
    projectContours: () => projectContours,
    raycast: () => raycast,
    rectContour: () => rectContour,
    resampleContour: () => resampleContour,
    rot2: () => rot2,
    rotateFrame: () => rotateFrame,
    scaleFrame: () => scaleFrame,
    scl2: () => scl2,
    scl3: () => scl3,
    shortestPath: () => shortestPath,
    springForce: () => springForce,
    stellatedDodecahedronMesh: () => stellatedDodecahedronMesh,
    sub2: () => sub2,
    sub3: () => sub3,
    surfaceConnection: () => surfaceConnection,
    surfaceEdges: () => surfaceEdges,
    surfacePatch: () => surfacePatch,
    tautPath: () => tautPath,
    tetrahedronMesh: () => tetrahedronMesh,
    torusMesh: () => torusMesh,
    trace: () => trace,
    traceTurtle: () => traceTurtle,
    transformContours: () => transformContours,
    translateFrame: () => translateFrame,
    transportAlong: () => transportAlong,
    transpose2: () => transpose2,
    triangleArea: () => triangleArea,
    triangleNormal: () => triangleNormal,
    turningAngles: () => turningAngles,
    twistedTriTorusMesh: () => twistedTriTorusMesh,
    uniformField: () => uniformField,
    unprojectRay: () => unprojectRay,
    vertexAreas: () => vertexAreas,
    vertexFan: () => vertexFan,
    vertexNeighbours: () => vertexNeighbours,
    vertexNormals: () => vertexNormals,
    weldVertices: () => weldVertices,
    writeBinarySTL: () => writeBinarySTL
  });

  // src/core/vec.js
  var EPS = 1e-9;
  var add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  var sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  var scl3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  var dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  var cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var len3 = (a) => Math.hypot(a[0], a[1], a[2]);
  var norm3 = (a) => {
    const n = len3(a);
    return n < EPS ? [0, 0, 0] : [a[0] / n, a[1] / n, a[2] / n];
  };
  var lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  var add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
  var sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
  var scl2 = (a, s) => [a[0] * s, a[1] * s];
  var dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
  var cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];
  var len2 = (a) => Math.hypot(a[0], a[1]);
  var perp2 = (a) => [-a[1], a[0]];
  var norm2 = (v) => {
    const n = len2(v);
    return n < EPS ? [0, 0] : [v[0] / n, v[1] / n];
  };
  var angleOf2 = (v) => Math.atan2(v[1], v[0]);
  var fromAngle2 = (a) => [Math.cos(a), Math.sin(a)];
  var mat2 = (a, b, c, d) => ({ a, b, c, d });
  var I2 = () => mat2(1, 0, 0, 1);
  var apply2 = (M, p) => [M.a * p[0] + M.b * p[1], M.c * p[0] + M.d * p[1]];
  var matMul2 = (A, B) => mat2(A.a * B.a + A.b * B.c, A.a * B.b + A.b * B.d, A.c * B.a + A.d * B.c, A.c * B.b + A.d * B.d);
  var transpose2 = (M) => mat2(M.a, M.c, M.b, M.d);
  var colsToMat2 = (e1, e2) => mat2(e1[0], e2[0], e1[1], e2[1]);
  var det2 = (M) => M.a * M.d - M.b * M.c;
  var rot2 = (angle) => {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return mat2(c, -s, s, c);
  };
  var angleOfMat2 = (M) => Math.atan2(M.c, M.a);
  var composeRigid = (outer, inner) => ({
    M: matMul2(outer.M, inner.M),
    t: add2(apply2(outer.M, inner.t), outer.t)
  });
  var invertRigid = ({ M, t }) => {
    const Mi = transpose2(M);
    return { M: Mi, t: scl2(apply2(Mi, t), -1) };
  };
  var applyRigid = ({ M, t }, p) => add2(apply2(M, p), t);

  // src/core/mesh.js
  function parseOBJ(text) {
    const positions = [];
    const uvs = [];
    const triangles = [];
    const triUvs = [];
    let hasUv = false;
    const resolve = (idx, count) => idx < 0 ? count + idx : idx - 1;
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line[0] === "#") continue;
      const parts = line.split(/\s+/);
      const tag = parts[0];
      if (tag === "v") positions.push([+parts[1], +parts[2], +parts[3]]);
      else if (tag === "vt") uvs.push([+parts[1], +(parts[2] ?? 0)]);
      else if (tag === "f") {
        const corners = parts.slice(1).map((tok) => {
          const [vi, ti] = tok.split("/");
          return { v: resolve(+vi, positions.length), t: ti ? resolve(+ti, uvs.length) : -1 };
        });
        for (let i = 1; i + 1 < corners.length; i++) {
          triangles.push([corners[0].v, corners[i].v, corners[i + 1].v]);
          if (corners[0].t >= 0) {
            hasUv = true;
            triUvs.push([corners[0].t, corners[i].t, corners[i + 1].t]);
          } else triUvs.push(null);
        }
      }
    }
    const mesh = { positions, triangles };
    if (hasUv) {
      mesh.uvs = uvs;
      mesh.triUvs = triUvs;
    }
    return mesh;
  }
  function parseSTL(data) {
    if (typeof data === "string") return parseAsciiSTL(data);
    const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const looksBinary = bytes.length >= 84 && 84 + view.getUint32(80, true) * 50 === bytes.length;
    if (!looksBinary) return parseAsciiSTL(new TextDecoder().decode(bytes));
    const count = view.getUint32(80, true);
    const positions = [];
    const triangles = [];
    let off = 84;
    for (let i = 0; i < count; i++) {
      off += 12;
      const base = positions.length;
      for (let k = 0; k < 3; k++) {
        positions.push([view.getFloat32(off, true), view.getFloat32(off + 4, true), view.getFloat32(off + 8, true)]);
        off += 12;
      }
      off += 2;
      triangles.push([base, base + 1, base + 2]);
    }
    return { positions, triangles };
  }
  function parseAsciiSTL(text) {
    const positions = [];
    const triangles = [];
    const re = /vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/g;
    let m;
    while (m = re.exec(text)) positions.push([+m[1], +m[2], +m[3]]);
    for (let i = 0; i + 2 < positions.length; i += 3) triangles.push([i, i + 1, i + 2]);
    return { positions, triangles };
  }
  function weldVertices(mesh, tol = 1e-6) {
    const map = /* @__PURE__ */ new Map();
    const remap = new Array(mesh.positions.length);
    const positions = [];
    const inv = 1 / tol;
    for (let i = 0; i < mesh.positions.length; i++) {
      const p = mesh.positions[i];
      const key = `${Math.round(p[0] * inv)},${Math.round(p[1] * inv)},${Math.round(p[2] * inv)}`;
      let id = map.get(key);
      if (id === void 0) {
        id = positions.length;
        positions.push(p);
        map.set(key, id);
      }
      remap[i] = id;
    }
    const triangles = [];
    const triUvs = mesh.triUvs ? [] : void 0;
    mesh.triangles.forEach((tri, k) => {
      const t = tri.map((i) => remap[i]);
      if (t[0] === t[1] || t[1] === t[2] || t[2] === t[0]) return;
      triangles.push(t);
      if (triUvs) triUvs.push(mesh.triUvs[k]);
    });
    const out = { positions, triangles };
    if (mesh.uvs) {
      out.uvs = mesh.uvs;
      out.triUvs = triUvs;
    }
    return out;
  }
  function orientTriangles(mesh) {
    const { triangles } = mesh;
    const edgeFaces = /* @__PURE__ */ new Map();
    const key = (a, b) => a < b ? `${a},${b}` : `${b},${a}`;
    triangles.forEach((tri, f) => {
      for (let e = 0; e < 3; e++) {
        const k = key(tri[e], tri[(e + 1) % 3]);
        if (!edgeFaces.has(k)) edgeFaces.set(k, []);
        edgeFaces.get(k).push(f);
      }
    });
    const hasDirected = (tri, a, b) => {
      for (let e = 0; e < 3; e++) if (tri[e] === a && tri[(e + 1) % 3] === b) return true;
      return false;
    };
    const seen = new Uint8Array(triangles.length);
    let flipped = 0;
    let components = 0;
    let orientable = true;
    for (let root = 0; root < triangles.length; root++) {
      if (seen[root]) continue;
      components++;
      seen[root] = 1;
      const queue = [root];
      while (queue.length) {
        const f = queue.pop();
        const tri = triangles[f];
        for (let e = 0; e < 3; e++) {
          const a = tri[e];
          const b = tri[(e + 1) % 3];
          const others = edgeFaces.get(key(a, b));
          if (others.length !== 2) continue;
          const g = others[0] === f ? others[1] : others[0];
          const consistent = hasDirected(triangles[g], b, a);
          if (!seen[g]) {
            seen[g] = 1;
            if (!consistent) {
              const t = triangles[g];
              [t[1], t[2]] = [t[2], t[1]];
              flipped++;
            }
            queue.push(g);
          } else if (!consistent) orientable = false;
        }
      }
    }
    return { flipped, components, orientable };
  }
  function cleanMesh(mesh, { tol = 1e-7 } = {}) {
    let lo = [Infinity, Infinity, Infinity];
    let hi = [-Infinity, -Infinity, -Infinity];
    for (const p of mesh.positions) {
      for (let k = 0; k < 3; k++) {
        if (p[k] < lo[k]) lo[k] = p[k];
        if (p[k] > hi[k]) hi[k] = p[k];
      }
    }
    const diag = len3(sub3(hi, lo)) || 1;
    const welded = weldVertices(mesh, diag * tol);
    const seen = /* @__PURE__ */ new Set();
    const triangles = [];
    let degenerate = 0;
    let duplicates = 0;
    const areaEps = (diag * tol) ** 2;
    for (const tri of welded.triangles) {
      const [a, b, c] = tri.map((i) => welded.positions[i]);
      if (0.5 * len3(cross3(sub3(b, a), sub3(c, a))) < areaEps) {
        degenerate++;
        continue;
      }
      const key = [...tri].sort((x, y) => x - y).join(",");
      if (seen.has(key)) {
        duplicates++;
        continue;
      }
      seen.add(key);
      triangles.push(tri);
    }
    const used = /* @__PURE__ */ new Map();
    const positions = [];
    const remapped = triangles.map(
      (tri) => tri.map((i) => {
        let j = used.get(i);
        if (j === void 0) {
          j = positions.length;
          positions.push(welded.positions[i]);
          used.set(i, j);
        }
        return j;
      })
    );
    const out = { positions, triangles: remapped };
    const orient = orientTriangles(out);
    return {
      mesh: out,
      report: {
        inputVertices: mesh.positions.length,
        inputTriangles: mesh.triangles.length,
        vertices: positions.length,
        triangles: remapped.length,
        weldedAway: mesh.positions.length - welded.positions.length,
        degenerate,
        duplicates,
        ...orient,
        ...meshStats(out)
      }
    };
  }
  function importMesh(filename, data, { radius = 1.3 } = {}) {
    const name = filename.toLowerCase();
    let raw;
    if (name.endsWith(".obj")) raw = parseOBJ(typeof data === "string" ? data : new TextDecoder().decode(data));
    else if (name.endsWith(".stl")) raw = parseSTL(data);
    else throw new Error(`unsupported mesh format: ${filename} (use .obj or .stl)`);
    if (!raw.triangles.length) throw new Error(`${filename}: no triangles found`);
    const { mesh, report } = cleanMesh(raw);
    if (radius > 0) normalizeMesh(mesh, radius);
    return { mesh, report };
  }
  function writeBinarySTL(mesh) {
    const F = mesh.triangles.length;
    const buf = new ArrayBuffer(84 + F * 50);
    const view = new DataView(buf);
    view.setUint32(80, F, true);
    let off = 84;
    for (let f = 0; f < F; f++) {
      const n = triangleNormal(mesh, f);
      view.setFloat32(off, n[0], true);
      view.setFloat32(off + 4, n[1], true);
      view.setFloat32(off + 8, n[2], true);
      off += 12;
      for (const i of mesh.triangles[f]) {
        const p = mesh.positions[i];
        view.setFloat32(off, p[0], true);
        view.setFloat32(off + 4, p[1], true);
        view.setFloat32(off + 8, p[2], true);
        off += 12;
      }
      off += 2;
    }
    return buf;
  }
  function meshStats(mesh) {
    const edges = /* @__PURE__ */ new Map();
    for (const tri of mesh.triangles) {
      for (let e = 0; e < 3; e++) {
        const a = tri[e];
        const b = tri[(e + 1) % 3];
        const k = a < b ? `${a},${b}` : `${b},${a}`;
        edges.set(k, (edges.get(k) ?? 0) + 1);
      }
    }
    let boundaryEdges = 0;
    let nonManifoldEdges = 0;
    for (const n of edges.values()) {
      if (n === 1) boundaryEdges++;
      else if (n > 2) nonManifoldEdges++;
    }
    const V = mesh.positions.length;
    const E = edges.size;
    const F = mesh.triangles.length;
    return { V, E, F, euler: V - E + F, boundaryEdges, nonManifoldEdges, closed: boundaryEdges === 0 };
  }
  function normalizeMesh(mesh, radius = 1) {
    const c = [0, 0, 0];
    for (const p of mesh.positions) {
      c[0] += p[0];
      c[1] += p[1];
      c[2] += p[2];
    }
    const n = mesh.positions.length || 1;
    c[0] /= n;
    c[1] /= n;
    c[2] /= n;
    let r = 0;
    for (const p of mesh.positions) r = Math.max(r, len3(sub3(p, c)));
    const s = radius / (r || 1);
    mesh.positions = mesh.positions.map((p) => scl3(sub3(p, c), s));
    return mesh;
  }
  function triangleNormal(mesh, f) {
    const [a, b, c] = mesh.triangles[f].map((i) => mesh.positions[i]);
    return norm3(cross3(sub3(b, a), sub3(c, a)));
  }
  function triangleArea(mesh, f) {
    const [a, b, c] = mesh.triangles[f].map((i) => mesh.positions[i]);
    return 0.5 * len3(cross3(sub3(b, a), sub3(c, a)));
  }
  function orientOutward(mesh) {
    const c = mesh.positions.reduce((acc, p) => add3(acc, p), [0, 0, 0]).map((v) => v / mesh.positions.length);
    for (let f = 0; f < mesh.triangles.length; f++) {
      const tri = mesh.triangles[f];
      const centre = scl3(add3(add3(mesh.positions[tri[0]], mesh.positions[tri[1]]), mesh.positions[tri[2]]), 1 / 3);
      if (dot3(triangleNormal(mesh, f), sub3(centre, c)) < 0) [tri[1], tri[2]] = [tri[2], tri[1]];
    }
    return mesh;
  }
  function cubeMesh(size = 2, div = 1) {
    const h = size / 2;
    const faces = [
      { n: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] },
      { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
      { n: [0, 1, 0], u: [0, 0, 1], v: [1, 0, 0] },
      { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
      { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
      { n: [0, 0, -1], u: [0, 1, 0], v: [1, 0, 0] }
    ];
    const positions = [];
    const triangles = [];
    for (const { n, u, v } of faces) {
      const base = positions.length;
      for (let j = 0; j <= div; j++) {
        for (let i = 0; i <= div; i++) {
          const a = -h + size * i / div;
          const b = -h + size * j / div;
          positions.push(add3(scl3(n, h), add3(scl3(u, a), scl3(v, b))));
        }
      }
      for (let j = 0; j < div; j++) {
        for (let i = 0; i < div; i++) {
          const p00 = base + j * (div + 1) + i;
          const p10 = p00 + 1;
          const p01 = p00 + div + 1;
          const p11 = p01 + 1;
          triangles.push([p00, p10, p11], [p00, p11, p01]);
        }
      }
    }
    return weldVertices({ positions, triangles }, size * 1e-9);
  }
  function icosphereMesh(subdivisions = 1, radius = 1) {
    const phi = (1 + Math.sqrt(5)) / 2;
    let positions = [
      [-1, phi, 0],
      [1, phi, 0],
      [-1, -phi, 0],
      [1, -phi, 0],
      [0, -1, phi],
      [0, 1, phi],
      [0, -1, -phi],
      [0, 1, -phi],
      [phi, 0, -1],
      [phi, 0, 1],
      [-phi, 0, -1],
      [-phi, 0, 1]
    ].map((p) => scl3(norm3(p), radius));
    let triangles = [
      [0, 11, 5],
      [0, 5, 1],
      [0, 1, 7],
      [0, 7, 10],
      [0, 10, 11],
      [1, 5, 9],
      [5, 11, 4],
      [11, 10, 2],
      [10, 7, 6],
      [7, 1, 8],
      [3, 9, 4],
      [3, 4, 2],
      [3, 2, 6],
      [3, 6, 8],
      [3, 8, 9],
      [4, 9, 5],
      [2, 4, 11],
      [6, 2, 10],
      [8, 6, 7],
      [9, 8, 1]
    ];
    for (let s = 0; s < subdivisions; s++) {
      const cache = /* @__PURE__ */ new Map();
      const mid = (a, b) => {
        const k = a < b ? `${a},${b}` : `${b},${a}`;
        let id = cache.get(k);
        if (id === void 0) {
          id = positions.length;
          positions.push(scl3(norm3(lerp3(positions[a], positions[b], 0.5)), radius));
          cache.set(k, id);
        }
        return id;
      };
      const next = [];
      for (const [a, b, c] of triangles) {
        const ab = mid(a, b);
        const bc = mid(b, c);
        const ca = mid(c, a);
        next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
      }
      triangles = next;
    }
    return { positions, triangles };
  }
  function torusMesh(R = 1.5, r = 0.5, nu = 32, nv = 16) {
    const positions = [];
    const triangles = [];
    for (let i = 0; i < nu; i++) {
      const a = i / nu * Math.PI * 2;
      for (let j = 0; j < nv; j++) {
        const b = j / nv * Math.PI * 2;
        positions.push([(R + r * Math.cos(b)) * Math.cos(a), (R + r * Math.cos(b)) * Math.sin(a), r * Math.sin(b)]);
      }
    }
    const id = (i, j) => (i + nu) % nu * nv + (j + nv) % nv;
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        triangles.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
      }
    }
    return { positions, triangles };
  }
  function cylinderMesh(radius = 1, height = 2, n = 24, rings = 1) {
    const positions = [];
    const triangles = [];
    for (let j = 0; j <= rings; j++) {
      const z = -height / 2 + height * j / rings;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        positions.push([radius * Math.cos(a), radius * Math.sin(a), z]);
      }
    }
    const id = (i, j) => j * n + (i + n) % n;
    for (let j = 0; j < rings; j++) {
      for (let i = 0; i < n; i++) {
        triangles.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
      }
    }
    return { positions, triangles };
  }
  function planeMesh(width = 2, height = 2, nx = 4, ny = 4) {
    const positions = [];
    const triangles = [];
    for (let j = 0; j <= ny; j++) {
      for (let i = 0; i <= nx; i++) positions.push([-width / 2 + width * i / nx, -height / 2 + height * j / ny, 0]);
    }
    const id = (i, j) => j * (nx + 1) + i;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        triangles.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
      }
    }
    return { positions, triangles };
  }
  function tetrahedronMesh(size = 1) {
    const s = size;
    const positions = [
      [s, s, s],
      [s, -s, -s],
      [-s, s, -s],
      [-s, -s, s]
    ];
    const triangles = [
      [0, 1, 2],
      [0, 3, 1],
      [0, 2, 3],
      [1, 3, 2]
    ];
    return { positions, triangles };
  }
  function octahedronMesh(radius = 1) {
    const positions = [
      [radius, 0, 0],
      [-radius, 0, 0],
      [0, radius, 0],
      [0, -radius, 0],
      [0, 0, radius],
      [0, 0, -radius]
    ];
    const triangles = [
      [0, 2, 4],
      [2, 1, 4],
      [1, 3, 4],
      [3, 0, 4],
      [2, 0, 5],
      [1, 2, 5],
      [3, 1, 5],
      [0, 3, 5]
    ];
    return { positions, triangles };
  }
  function dodecahedronMesh(radius = 1) {
    const ico = icosphereMesh(0);
    const positions = ico.triangles.map(
      (tri) => scl3(norm3(tri.map((i) => ico.positions[i]).reduce(add3, [0, 0, 0])), radius)
    );
    const triangles = [];
    ico.positions.forEach((normal, vertex) => {
      const face = ico.triangles.flatMap((tri, i) => tri.includes(vertex) ? [i] : []);
      const u = norm3(sub3(positions[face[0]], scl3(normal, dot3(positions[face[0]], normal))));
      const v = cross3(normal, u);
      face.sort(
        (a, b) => Math.atan2(dot3(positions[a], v), dot3(positions[a], u)) - Math.atan2(dot3(positions[b], v), dot3(positions[b], u))
      );
      for (let i = 1; i < face.length - 1; i++) triangles.push([face[0], face[i], face[i + 1]]);
    });
    return { positions, triangles };
  }
  function stellatedDodecahedronMesh(radius = 1.2) {
    const base = dodecahedronMesh(1);
    const positions = base.positions.map((p) => [...p]);
    const triangles = [];
    const phi = (1 + Math.sqrt(5)) / 2;
    for (let f = 0; f < 36; f += 3) {
      const ring = [
        base.triangles[f][0],
        base.triangles[f][1],
        base.triangles[f][2],
        base.triangles[f + 1][2],
        base.triangles[f + 2][2]
      ];
      const center = scl3(ring.map((i) => positions[i]).reduce(add3, [0, 0, 0]), 1 / 5);
      const normal = norm3(center);
      const edgeLen = len3(sub3(positions[ring[1]], positions[ring[0]]));
      const R5 = len3(sub3(positions[ring[0]], center));
      const h = Math.sqrt(Math.max(0, (phi * edgeLen) ** 2 - R5 ** 2));
      const apex = positions.length;
      positions.push(add3(center, scl3(normal, h)));
      for (let k = 0; k < 5; k++) triangles.push([ring[k], ring[(k + 1) % 5], apex]);
    }
    return normalizeMesh({ positions, triangles }, radius);
  }
  function twistedTriTorusMesh(R = 1.25, r = 0.48, nu = 72, nvPerSide = 6, thirdTwists = 1) {
    const nv = 3 * nvPerSide;
    const corners = [0, 1, 2].map((k) => {
      const a = 2 * Math.PI * k / 3;
      return [r * Math.cos(a), r * Math.sin(a)];
    });
    const positions = [];
    for (let i = 0; i < nu; i++) {
      const u = 2 * Math.PI * i / nu;
      const cu = Math.cos(u);
      const su = Math.sin(u);
      const twist = thirdTwists * u / 3;
      const ct = Math.cos(twist);
      const st = Math.sin(twist);
      for (let side = 0; side < 3; side++) {
        const A = corners[side];
        const B = corners[(side + 1) % 3];
        for (let s = 0; s < nvPerSide; s++) {
          const t = s / nvPerSide;
          const px = A[0] + (B[0] - A[0]) * t;
          const py = A[1] + (B[1] - A[1]) * t;
          const rad = px * ct - py * st;
          const z = px * st + py * ct;
          positions.push([(R + rad) * cu, (R + rad) * su, z]);
        }
      }
    }
    const shift = (thirdTwists * nvPerSide % nv + nv) % nv;
    const id = (i, j) => {
      const jj = (j % nv + nv) % nv;
      if (i < nu) return i * nv + jj;
      return (jj + shift) % nv;
    };
    const triangles = [];
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        triangles.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
      }
    }
    return { positions, triangles };
  }
  function mobiusBandMesh(R = 1, w = 0.5, nu = 96, nv = 8, halfTwists = 1) {
    const positions = [];
    for (let i = 0; i < nu; i++) {
      const u = i / nu * 2 * Math.PI;
      const t = halfTwists * u / 2;
      for (let j = 0; j <= nv; j++) {
        const v = -w / 2 + w * j / nv;
        positions.push([(R + v * Math.cos(t)) * Math.cos(u), (R + v * Math.cos(t)) * Math.sin(u), v * Math.sin(t)]);
      }
    }
    const cols = nv + 1;
    const id = (i, j) => {
      if (i < nu) return i * cols + j;
      return halfTwists % 2 === 1 ? nv - j : j;
    };
    const triangles = [];
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        triangles.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
      }
    }
    return { positions, triangles };
  }
  function elasticMobiusMesh(R = 1.5, w = 0.8, nu = 96, nv = 8, { iterations = 150, radius = 1.3 } = {}) {
    const P = [];
    for (let i = 0; i < nu; i++) {
      const angle = 2 * Math.PI * i / nu;
      const angleTwist = Math.PI * i / nu;
      const ux = w / 2 * Math.sin(angleTwist) * Math.cos(angle);
      const uy = w / 2 * Math.sin(angleTwist) * Math.sin(angle);
      const uz = w / 2 * Math.cos(angleTwist);
      const cx = R * Math.cos(angle);
      const cy = R * Math.sin(angle);
      P.push([cx + ux, cy + uy, uz], [cx - ux, cy - uy, -uz]);
    }
    const springs = [];
    for (let i = 0; i < nu; i++) {
      const p1 = 2 * i;
      const p2 = 2 * i + 1;
      const p3 = i + 1 < nu ? 2 * (i + 1) : 1;
      const p4 = i + 1 < nu ? 2 * (i + 1) + 1 : 0;
      const dDiag = len3(sub3(P[p3], P[p2]));
      springs.push([p1, p2, w, 0.5], [p2, p3, dDiag, 0.5], [p3, p1, 0, 0.5], [p2, p4, 0, 0.5]);
    }
    const repRadius = w / 2;
    const repScale = 2 * Math.PI * R / nu;
    for (let it = 0; it < iterations; it++) {
      for (let i = 0; i < P.length; i++) {
        for (let j = i + 1; j < P.length; j++) {
          const d = sub3(P[j], P[i]);
          const l = len3(d);
          if (l > 0 && l < repRadius) {
            const f = 0.12 * repScale * (1 - l / repRadius) / l;
            for (let k = 0; k < 3; k++) {
              P[i][k] -= f * d[k];
              P[j][k] += f * d[k];
            }
          }
        }
      }
      for (const [a, b, rest, k] of springs) {
        const d = sub3(P[b], P[a]);
        const l = len3(d) || 1;
        const delta = (l - rest) / l * 0.5 * k;
        for (let c = 0; c < 3; c++) {
          P[a][c] += delta * d[c];
          P[b][c] -= delta * d[c];
        }
      }
    }
    const positions = [];
    for (let i = 0; i < nu; i++) {
      const bot = P[2 * i + 1];
      const top = P[2 * i];
      for (let j = 0; j <= nv; j++) {
        const t = j / nv;
        positions.push([
          bot[0] + (top[0] - bot[0]) * t,
          bot[1] + (top[1] - bot[1]) * t,
          bot[2] + (top[2] - bot[2]) * t
        ]);
      }
    }
    const cols = nv + 1;
    const id = (i, j) => i < nu ? i * cols + j : nv - j;
    const triangles = [];
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        triangles.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
      }
    }
    const mesh = { positions, triangles };
    return radius > 0 ? normalizeMesh(mesh, radius) : mesh;
  }
  function rotAxis3(v, k, theta) {
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    const d = dot3(v, k);
    const cr = cross3(k, v);
    return [
      v[0] * c + cr[0] * s + k[0] * d * (1 - c),
      v[1] * c + cr[1] * s + k[1] * d * (1 - c),
      v[2] * c + cr[2] * s + k[2] * d * (1 - c)
    ];
  }
  function paperMobiusMesh(L = 7, w = 0.6, nu = 64, { nv = 1 } = {}) {
    const h = 2 * Math.PI / nu;
    const half = Math.floor(nu / 2);
    const etaAt = (i, b12, b22) => {
      if (i <= 1 || i >= nu - 1) return 0;
      const u = 2 * Math.PI * i / nu;
      return b12 * Math.sin(u / 2) + b22 * Math.sin(1.5 * u);
    };
    const evalHalf = ([a12, a22, b12, b22]) => {
      let T2 = [0, -1, 0];
      let B2 = [0, 0, 1];
      let N2 = [-1, 0, 0];
      let C2 = [0, 0, 0];
      for (let k = 0; k <= half; k++) {
        const i = half + k;
        const u = 2 * Math.PI * i / nu;
        const eta = etaAt(i, b12, b22);
        const kn = a12 * Math.sin(u / 2) + a22 * Math.sin(1.5 * u);
        const omega = add3(B2, scl3(T2, eta));
        const len = len3(omega);
        const axis = scl3(omega, 1 / len);
        const weight = k === 0 || k === half ? 0.5 : 1;
        const theta = weight * h * kn * len;
        T2 = rotAxis3(T2, axis, theta);
        B2 = rotAxis3(B2, axis, theta);
        N2 = rotAxis3(N2, axis, theta);
        if (k < half) C2 = add3(C2, scl3(T2, h));
      }
      return { res: [C2[1], C2[2], T2[0], N2[0]], T: T2, B: B2, N: N2 };
    };
    let p = [1.667129, 1.198172, 0.361624, -0.789073];
    let lam = 1e-6;
    for (let it = 0; it < 25; it++) {
      const { res: r } = evalHalf(p);
      const err = Math.hypot(...r);
      if (err < 1e-14) break;
      const n = 4;
      const eps = 1e-8;
      const J = Array.from({ length: n }, () => new Float64Array(n));
      for (let j = 0; j < n; j++) {
        const p2 = [...p];
        p2[j] += eps;
        const { res: r2 } = evalHalf(p2);
        for (let i = 0; i < n; i++) J[i][j] = (r2[i] - r[i]) / eps;
      }
      const A = Array.from(
        { length: n },
        (_, i) => Array.from({ length: n + 1 }, (_2, j) => {
          if (j === n) return -r.reduce((s2, v, k) => s2 + J[k][i] * v, 0);
          let s = i === j ? lam : 0;
          for (let k = 0; k < n; k++) s += J[k][i] * J[k][j];
          return s;
        })
      );
      for (let i = 0; i < n; i++) {
        let piv = i;
        for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[piv][i])) piv = k;
        [A[i], A[piv]] = [A[piv], A[i]];
        for (let k = i + 1; k < n; k++) {
          const fac = A[k][i] / A[i][i];
          for (let j = i; j <= n; j++) A[k][j] -= fac * A[i][j];
        }
      }
      const dp = new Float64Array(n);
      for (let i = n - 1; i >= 0; i--) {
        let s = A[i][n];
        for (let j = i + 1; j < n; j++) s -= A[i][j] * dp[j];
        dp[i] = s / A[i][i];
      }
      const pNext = p.map((v, j) => v + dp[j]);
      if (Math.hypot(...evalHalf(pNext).res) < err) {
        p = pNext;
        lam *= 0.2;
      } else lam *= 5;
    }
    const end = evalHalf(p);
    const [a1, a2, b1, b2] = p;
    const ds = L / nu;
    let T = [...end.T];
    let B = scl3(end.B, -1);
    let N = scl3(end.N, -1);
    let C = [0, 0, 0];
    const positions = [];
    for (let i = 0; i < nu; i++) {
      const u = 2 * Math.PI * i / nu;
      const eta = etaAt(i, b1, b2);
      const kn = a1 * Math.sin(u / 2) + a2 * Math.sin(1.5 * u);
      const omega = add3(B, scl3(T, eta));
      const len = len3(omega);
      const axis = scl3(omega, 1 / len);
      const theta = h * kn * len;
      T = rotAxis3(T, axis, theta);
      B = rotAxis3(B, axis, theta);
      N = rotAxis3(N, axis, theta);
      const spoke = add3(B, scl3(T, eta));
      for (let j = 0; j <= nv; j++) {
        const v = -w / 2 + w * j / nv;
        positions.push(add3(C, scl3(spoke, v)));
      }
      C = add3(C, scl3(T, ds));
    }
    const mean = positions.reduce((a, q) => add3(a, q), [0, 0, 0]).map((v) => v / positions.length);
    for (const q of positions) {
      q[0] -= mean[0];
      q[1] -= mean[1];
      q[2] -= mean[2];
    }
    const cols = nv + 1;
    const id = (i, j) => i < nu ? i * cols + j : nv - j;
    const triangles = [];
    let maxErr = 0;
    for (let i = 0; i < nu; i++) {
      const eta0 = etaAt(i, b1, b2);
      const eta1 = etaAt(i + 1, b1, b2);
      for (let j = 0; j < nv; j++) {
        const v0 = -w / 2 + w * j / nv;
        const v1 = -w / 2 + w * (j + 1) / nv;
        const flat = [
          [i * ds + v0 * eta0, v0],
          [(i + 1) * ds + v0 * eta1, v0],
          [(i + 1) * ds + v1 * eta1, v1],
          [i * ds + v1 * eta0, v1]
        ];
        const idx = [id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)];
        for (const [a, b] of [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 0],
          [0, 2],
          [1, 3]
        ]) {
          const d3 = len3(sub3(positions[idx[a]], positions[idx[b]]));
          const d2 = Math.hypot(flat[a][0] - flat[b][0], flat[a][1] - flat[b][1]);
          maxErr = Math.max(maxErr, Math.abs(d3 - d2) / d2);
        }
        triangles.push([idx[0], idx[1], idx[2]], [idx[0], idx[2], idx[3]]);
      }
    }
    return { positions, triangles, isometryError: maxErr };
  }
  function kleinBottleMesh(R = 1, r = 0.4, nu = 64, nv = 24) {
    const positions = [];
    for (let i = 0; i < nu; i++) {
      const u = i / nu * 2 * Math.PI;
      for (let j = 0; j < nv; j++) {
        const v = (j + 0.5) / nv * 2 * Math.PI;
        const w = R + r * Math.cos(u / 2) * Math.sin(v) - r * Math.sin(u / 2) * Math.sin(2 * v);
        positions.push([
          w * Math.cos(u),
          w * Math.sin(u),
          r * Math.sin(u / 2) * Math.sin(v) + r * Math.cos(u / 2) * Math.sin(2 * v)
        ]);
      }
    }
    const id = (i, j) => {
      let ii = i;
      let jj = (j % nv + nv) % nv;
      if (ii >= nu) {
        ii -= nu;
        jj = nv - 1 - jj;
      }
      return ii * nv + jj;
    };
    const triangles = [];
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        triangles.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
      }
    }
    return { positions, triangles };
  }
  function glassKleinMesh(nu = 144, nv = 36, { radius = 1.4, seam = 1.75 * Math.PI } = {}) {
    const point = (u, v) => {
      u = (u % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
      const r = 4 * (1 - Math.cos(u) / 2);
      const cx = 6 * Math.cos(u) * (1 + Math.sin(u));
      if (u < Math.PI) return [cx + r * Math.cos(u) * Math.cos(v), -(16 * Math.sin(u) + r * Math.sin(u) * Math.cos(v)), r * Math.sin(v)];
      return [cx - r * Math.cos(v), -16 * Math.sin(u), r * Math.sin(v)];
    };
    const positions = [];
    for (let i = 0; i < nu; i++) {
      const u = seam + i / nu * 2 * Math.PI;
      const wrapped = u >= 2 * Math.PI;
      for (let j = 0; j < nv; j++) {
        const v = (j + 0.5) / nv * 2 * Math.PI;
        positions.push(point(u, wrapped ? Math.PI - v : v));
      }
    }
    const id = (i, j) => {
      let jj = (j % nv + nv) % nv;
      if (i >= nu) {
        i -= nu;
        jj = ((nv / 2 - 1 - jj) % nv + nv) % nv;
      }
      return i * nv + jj;
    };
    const triangles = [];
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        triangles.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
      }
    }
    return normalizeMesh({ positions, triangles }, radius);
  }
  function cellAdjacency(mesh, cellOfTriangle, { by = "vertex" } = {}) {
    const nCells = Math.max(...cellOfTriangle) + 1;
    const sets = Array.from({ length: nCells }, () => /* @__PURE__ */ new Set());
    const owners = /* @__PURE__ */ new Map();
    mesh.triangles.forEach((tri, t) => {
      const keys = by === "edge" ? [0, 1, 2].map((k) => edgeKey(tri[k], tri[(k + 1) % 3])) : tri;
      for (const key of keys) {
        let s = owners.get(key);
        if (!s) owners.set(key, s = /* @__PURE__ */ new Set());
        s.add(cellOfTriangle[t]);
      }
    });
    for (const s of owners.values()) for (const a of s) for (const b of s) if (a !== b) sets[a].add(b);
    return sets.map((s) => [...s]);
  }
  var edgeKey = (a, b) => a < b ? `${a},${b}` : `${b},${a}`;

  // src/core/geodesic.js
  var VERTEX_TOL = 1e-7;
  function trace(surface, point, dir, length, { maxSteps = 4096 } = {}) {
    let faceId = point.faceId;
    let p = [point.x, point.y];
    let d = norm2(dir);
    let M = I2();
    let remaining = length;
    let skipEdge = -1;
    const polyline = [{ faceId, x: p[0], y: p[1] }];
    const crossings = [];
    const events = [];
    let steps = 0;
    while (remaining > 0 && steps++ < maxSteps) {
      const face = surface.faceById(faceId);
      const hit = firstExit(face, p, d, remaining, skipEdge);
      if (!hit) {
        p = add2(p, scl2(d, remaining));
        remaining = 0;
        break;
      }
      p = add2(p, scl2(d, hit.t));
      remaining -= hit.t;
      polyline.push({ faceId, x: p[0], y: p[1] });
      if (hit.vertex >= 0 && surface.vertices) {
        const corner = hit.vertex;
        const out = coneContinuation(surface, faceId, corner, d);
        events.push({
          type: "vertex",
          vertex: face.vidx ? face.vidx[corner] : null,
          faceId,
          corner,
          deficit: out.deficit,
          boundary: out.boundary
        });
        if (out.boundary) {
          d = reflectAtEdge(face, hit.edge, d);
          skipEdge = hit.edge;
          continue;
        }
        M = matMul2(out.M, M);
        faceId = out.faceId;
        p = out.point;
        d = out.dir;
        p = add2(p, scl2(d, 1e-9 * surface.faceById(faceId).size));
        skipEdge = -1;
        polyline.push({ faceId, x: p[0], y: p[1] });
        continue;
      }
      const gluing = face.edges[hit.edge];
      if (!gluing) {
        d = reflectAtEdge(face, hit.edge, d);
        skipEdge = hit.edge;
        events.push({ type: "boundary", faceId, edge: hit.edge });
        continue;
      }
      p = applyRigid(gluing, p);
      const dst = surface.faceById(gluing.toFaceId);
      if (dst && dst.su != null && dst.sv != null) {
        const hu = dst.su / 2;
        const hv = dst.sv / 2;
        p = [Math.max(-hu, Math.min(hu, p[0])), Math.max(-hv, Math.min(hv, p[1]))];
      }
      d = apply2(gluing.M, d);
      M = matMul2(gluing.M, M);
      crossings.push({ faceFrom: faceId, edge: hit.edge, toFace: gluing.toFaceId, toEdge: gluing.toEdge });
      faceId = gluing.toFaceId;
      skipEdge = gluing.toEdge;
      polyline.push({ faceId, x: p[0], y: p[1] });
    }
    if (remaining > 0) events.push({ type: "stalled", remaining });
    polyline.push({ faceId, x: p[0], y: p[1] });
    return {
      end: { faceId, x: p[0], y: p[1] },
      dir: d,
      M,
      length: length - Math.max(0, remaining),
      polyline,
      crossings,
      events
    };
  }
  function reflectAtEdge(face, edgeIdx, d) {
    const a = face.verts2[edgeIdx];
    const b = face.verts2[(edgeIdx + 1) % face.verts2.length];
    const tangent = norm2(sub2(b, a));
    const along = dot2(d, tangent);
    return [2 * along * tangent[0] - d[0], 2 * along * tangent[1] - d[1]];
  }
  function firstExit(face, p, d, limit, skipEdge = -1) {
    const verts = face.verts2;
    const n = verts.length;
    let best = null;
    for (let i = 0; i < n; i++) {
      if (i === skipEdge) continue;
      const a = verts[i];
      const edge = sub2(verts[(i + 1) % n], a);
      const denom = cross2(edge, d);
      if (denom >= -EPS * face.size) continue;
      const value = cross2(edge, sub2(p, a));
      const t = -value / denom;
      if (t <= limit + EPS * face.size && (!best || t < best.t)) {
        const q = add2(p, scl2(d, Math.max(0, t)));
        const s = dot2(sub2(q, a), edge) / dot2(edge, edge);
        let vertex = -1;
        if (s < VERTEX_TOL) vertex = i;
        else if (s > 1 - VERTEX_TOL) vertex = (i + 1) % n;
        best = { t: Math.max(0, t), edge: i, vertex };
      }
    }
    return best;
  }
  function vertexFan(surface, faceId, corner) {
    const fan = [];
    let fid = faceId;
    let c = corner;
    let boundary = false;
    for (let guard = 0; guard < 1024; guard++) {
      const face = surface.faceById(fid);
      const n = face.verts2.length;
      const angle = cornerAngle(face.verts2, c);
      const gluing = face.edges[(c + n - 1) % n];
      fan.push({ faceId: fid, corner: c, angle, gluing });
      if (!gluing) {
        boundary = true;
        break;
      }
      fid = gluing.toFaceId;
      c = gluing.toEdge;
      if (fid === faceId && c === corner) break;
    }
    const total = fan.reduce((s, f) => s + f.angle, 0);
    return { fan, total, boundary, deficit: (boundary ? Math.PI : 2 * Math.PI) - total };
  }
  function holonomy(surface, faceId, corner) {
    const { fan, deficit, boundary } = vertexFan(surface, faceId, corner);
    if (boundary) return { M: null, angle: null, deficit, boundary };
    let M = I2();
    for (const f of fan) M = matMul2(f.gluing.M, M);
    return { M, angle: angleOfMat2(M), deficit, boundary };
  }
  function coneContinuation(surface, faceId, corner, dIn) {
    const { fan, total, boundary, deficit } = vertexFan(surface, faceId, corner);
    if (boundary) return { boundary: true, deficit };
    const face0 = surface.faceById(faceId);
    const v0 = face0.verts2[corner];
    const s0 = sub2(face0.verts2[(corner + 1) % face0.verts2.length], v0);
    const back = scl2(dIn, -1);
    let psi = ccwAngle(s0, back);
    if (psi > fan[0].angle) psi = fan[0].angle;
    let remaining = psi + total / 2;
    let M = I2();
    for (let i = 0; i < fan.length; i++) {
      const f = fan[i];
      if (remaining <= f.angle + 1e-12 || i === fan.length - 1) {
        const face = surface.faceById(f.faceId);
        const v = face.verts2[f.corner];
        const s = norm2(sub2(face.verts2[(f.corner + 1) % face.verts2.length], v));
        const dir = apply2(rot2(Math.min(remaining, f.angle)), s);
        return { boundary: false, faceId: f.faceId, point: [v[0], v[1]], dir, M, deficit };
      }
      remaining -= f.angle;
      M = matMul2(f.gluing.M, M);
    }
    return { boundary: true, deficit };
  }
  function ccwAngle(from, to) {
    const a = Math.atan2(cross2(from, to), dot2(from, to));
    return a < 0 ? a + 2 * Math.PI : a;
  }
  function cornerAngle(verts2, c) {
    const n = verts2.length;
    const p = verts2[c];
    const e1 = sub2(verts2[(c + 1) % n], p);
    const e2 = sub2(verts2[(c + n - 1) % n], p);
    return Math.abs(Math.atan2(cross2(e1, e2), dot2(e1, e2)));
  }
  function transportAlong(surface, crossings, vec) {
    let v = [vec[0], vec[1]];
    for (const c of crossings) v = apply2(surface.faceById(c.faceFrom).edges[c.edge].M, v);
    return v;
  }
  var GeodesicDisk = class {
    constructor(surface, faceId, R, { straight = false } = {}) {
      this.surface = surface;
      this.faceId = faceId;
      this.R = R;
      this.straight = straight;
      this.maps = /* @__PURE__ */ new Map();
      this.order = [];
      this.build();
    }
    build() {
      const { surface, faceId, R, straight } = this;
      const halfFace = straight ? 0.5 * (surface.maxFaceSize ?? (surface.maxFaceSize = Math.max(...surface.faces.map((f) => f.size)))) : 0;
      const c = surface.centroid(faceId);
      const centre = [c.x, c.y];
      const root = { faceId, map: { M: I2(), t: scl2(centre, -1) }, wedge: null };
      const heap = [{ ...root, dist: 0 }];
      const push2 = (item) => {
        heap.push(item);
        let i = heap.length - 1;
        while (i > 0) {
          const p = i - 1 >> 1;
          if (heap[p].dist <= item.dist) break;
          heap[i] = heap[p];
          i = p;
        }
        heap[i] = item;
      };
      const pop2 = () => {
        const top = heap[0];
        const last = heap.pop();
        if (heap.length > 0) {
          let i = 0;
          const n = heap.length;
          while ((i << 1) + 1 < n) {
            let left = (i << 1) + 1;
            const right = left + 1;
            if (right < n && heap[right].dist < heap[left].dist) left = right;
            if (last.dist <= heap[left].dist) break;
            heap[i] = heap[left];
            i = left;
          }
          heap[i] = last;
        }
        return top;
      };
      const best = /* @__PURE__ */ new Map([[faceId, 0]]);
      while (heap.length) {
        const cur = pop2();
        if (this.maps.has(cur.faceId)) continue;
        this.maps.set(cur.faceId, cur.map);
        this.order.push(cur.faceId);
        const face = surface.faceById(cur.faceId);
        const V = straight ? face.verts2.map((v) => applyRigid(cur.map, v)) : null;
        face.edges.forEach((g, i) => {
          if (!g || this.maps.has(g.toFaceId)) return;
          const wedge = straight ? rayWedge(V, i, cur.wedge, halfFace + 0.2 * cur.dist) : null;
          if (straight && !wedge) return;
          const map = composeRigid(cur.map, invertRigid(g));
          const dist2 = polygonDistance(surface.faceById(g.toFaceId).verts2.map((v) => applyRigid(map, v)));
          if (dist2 > R) return;
          const prev = best.get(g.toFaceId);
          if (prev !== void 0 && prev <= dist2) return;
          best.set(g.toFaceId, dist2);
          push2({ faceId: g.toFaceId, map, dist: dist2, wedge });
        });
      }
    }
    has(faceId) {
      return this.maps.has(faceId);
    }
    // chart point -> disk-plane coordinates (null if the face is outside the disk)
    toPlane(point) {
      const map = this.maps.get(point.faceId);
      return map ? applyRigid(map, [point.x, point.y]) : null;
    }
    // disk-plane vector -> the same vector expressed in `faceId`'s chart frame
    toChartDir(faceId, v) {
      const map = this.maps.get(faceId);
      return map ? apply2(transpose2(map.M), v) : null;
    }
  };
  function polygonDistance(verts) {
    const n = verts.length;
    let inside = true;
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      const a = verts[i];
      const b = verts[(i + 1) % n];
      const e = sub2(b, a);
      if (cross2(e, scl2(a, -1)) < 0) inside = false;
      const t = Math.max(0, Math.min(1, -dot2(a, e) / dot2(e, e)));
      best = Math.min(best, len2(add2(a, scl2(e, t))));
    }
    return inside ? 0 : best;
  }
  function rayWedge(V, i, wedge, slack) {
    const a = V[i];
    const b = V[(i + 1) % V.length];
    const e = sub2(b, a);
    if (wedge) {
      const centroid = scl2(V.reduce(add2, [0, 0]), 1 / V.length);
      if (cross2(e, scl2(a, -1)) * cross2(e, sub2(centroid, a)) < 0) return null;
    }
    const [p0, p1] = cross2(a, b) < 0 ? [b, a] : [a, b];
    const ext = scl2(sub2(p1, p0), slack / len2(e));
    const p = sub2(p0, ext);
    const q = add2(p1, ext);
    if (!wedge) return [p, q];
    const inArc = (x, [r, l]) => cross2(r, x) >= 0 && cross2(x, l) >= 0;
    const right = inArc(p, wedge) ? p : inArc(wedge[0], [p, q]) ? wedge[0] : null;
    const left = inArc(q, wedge) ? q : inArc(wedge[1], [p, q]) ? wedge[1] : null;
    return right && left && cross2(right, left) > 0 ? [right, left] : null;
  }
  function develop(surface, faceId, R, { straight = false } = {}) {
    surface._disks ?? (surface._disks = /* @__PURE__ */ new Map());
    surface._diskEntries ?? (surface._diskEntries = 0);
    const key = `${faceId}:${R}${straight ? ":straight" : ""}`;
    let disk = surface._disks.get(key);
    if (!disk) {
      disk = new GeodesicDisk(surface, faceId, R, { straight });
      const cap = surface.maxDisks ?? 2048;
      const maxEntries = surface.maxDiskEntries ?? 12e4;
      while (surface._disks.size > 0 && (surface._disks.size >= cap || surface._diskEntries + disk.order.length > maxEntries)) {
        const oldestKey = surface._disks.keys().next().value;
        const oldest = surface._disks.get(oldestKey);
        surface._diskEntries -= oldest.order.length;
        surface._disks.delete(oldestKey);
      }
      surface._disks.set(key, disk);
      surface._diskEntries += disk.order.length;
    }
    return disk;
  }
  function logMap(surface, a, b, { R = null, maxR = Infinity, straight = true } = {}) {
    const faceA = surface.faceById(a.faceId);
    const reach = surface.maxUnfoldRadius ?? (surface.maxUnfoldRadius = surface.faces.reduce((sum, f) => sum + f.size, 0));
    let radius = R ?? faceA.size * 2;
    let disk = develop(surface, a.faceId, radius, { straight });
    while (!disk.has(b.faceId)) {
      if (R !== null || radius * 2 > maxR || radius > reach) {
        return straight ? logMap(surface, a, b, { R, maxR, straight: false }) : null;
      }
      radius *= 2;
      disk = develop(surface, a.faceId, radius, { straight });
    }
    const pa = disk.toPlane(a);
    const pb = disk.toPlane(b);
    const v = sub2(pb, pa);
    const dist2 = len2(v);
    return { dir: dist2 < EPS ? [1, 0] : scl2(v, 1 / dist2), distance: dist2, vector: v, disk };
  }
  function distance(surface, a, b, opts) {
    const l = logMap(surface, a, b, opts);
    return l ? l.distance : Infinity;
  }
  function shortestPath(surface, a, b, opts) {
    const error = new Error("shortestPath is not implemented: exact global surface paths are deferred; see docs/GEODESIC_MOTION.md, Part III.");
    error.code = "ERR_NOT_IMPLEMENTED";
    throw error;
  }
  function geodesicBetween(surface, a, b, { iterations = 4, tol = 1e-6, R = null, maxR = Infinity } = {}) {
    const l0 = logMap(surface, a, b, { R, maxR });
    if (!l0) return null;
    let dir = l0.dir;
    let len = l0.distance;
    let r = trace(surface, a, dir, len);
    let miss = Infinity;
    let it = 0;
    const localR = (surface.maxFaceSize ?? (surface.maxFaceSize = Math.max(...surface.faces.map((f) => f.size)))) * 3;
    for (; it <= iterations; it++) {
      const le = logMap(surface, r.end, b, { R: localR });
      miss = le ? le.distance : Infinity;
      const endpointError = len3(sub3(surface.to3D(r.end), surface.to3D(b)));
      if (miss <= tol && endpointError <= tol && !r.events.some((e) => e.type === "stalled")) {
        return { ...r, miss, endpointError, converged: true, iterations: it };
      }
      if (!le || it === iterations) break;
      const c = apply2(transpose2(r.M), le.vector);
      const nv = [dir[0] * len + c[0], dir[1] * len + c[1]];
      len = len2(nv);
      if (len < EPS) break;
      dir = [nv[0] / len, nv[1] / len];
      r = trace(surface, a, dir, len);
    }
    return {
      ...r,
      miss,
      endpointError: len3(sub3(surface.to3D(r.end), surface.to3D(b))),
      converged: false,
      iterations: it
    };
  }

  // src/core/curvature.js
  function surfaceEdges(surface) {
    if (!surface.mesh || !surface.vertices) throw new Error("surfaceEdges requires an embedded mesh surface");
    const edges = /* @__PURE__ */ new Map();
    for (const face of surface.faces) {
      for (let e = 0; e < face.vidx.length; e++) {
        const from = face.vidx[e], to = face.vidx[(e + 1) % face.vidx.length];
        const a = Math.min(from, to), b = Math.max(from, to), key = `${a}:${b}`;
        if (!edges.has(key)) edges.set(key, { a, b, sides: [] });
        edges.get(key).sides.push({ faceId: face.id, edge: e, from, to });
      }
    }
    return [...edges.values()].map(({ a, b, sides }) => {
      let angle = null;
      if (sides.length === 2) {
        const [A, B] = sides;
        const orientation = A.from === B.from ? -1 : 1;
        const nA = surface.faceById(A.faceId).n, nB = surface.faceById(B.faceId).n;
        angle = Math.atan2(len3(cross3(nA, nB)), orientation * dot3(nA, nB));
      }
      return { a, b, sides, angle, boundary: sides.length === 1, nonManifold: sides.length > 2 };
    });
  }
  function vertexAreas(surface) {
    const A = new Float64Array(surface.vertices.length);
    for (const f of surface.faces) for (const vi of f.vidx) A[vi] += f.area / 3;
    return A;
  }
  function vertexNormals(surface) {
    const N = surface.vertices.map(() => [0, 0, 0]);
    for (const f of surface.faces) {
      for (let c = 0; c < 3; c++) {
        const w = cornerAngle3(f.verts3, c);
        const vi = f.vidx[c];
        N[vi] = add3(N[vi], scl3(f.n, w));
      }
    }
    return N.map(norm3);
  }
  function cornerAngle3(verts3, c) {
    const p = verts3[c];
    const e1 = sub3(verts3[(c + 1) % 3], p);
    const e2 = sub3(verts3[(c + 2) % 3], p);
    return Math.acos(Math.max(-1, Math.min(1, dot3(e1, e2) / (len3(e1) * len3(e2)))));
  }
  function gaussianCurvature(surface) {
    const A = vertexAreas(surface);
    const K = new Float64Array(surface.vertices.length);
    surface.vertices.forEach((v, i) => {
      K[i] = v.corners.length === 0 || v.boundary ? NaN : (2 * Math.PI - v.angleSum) / A[i];
    });
    return K;
  }
  function dihedralAngles(surface) {
    const out = /* @__PURE__ */ new Map();
    for (const f of surface.faces) {
      f.edges.forEach((g, e) => {
        if (!g) return;
        const B = surface.faceById(g.toFaceId);
        const cosT = Math.max(-1, Math.min(1, dot3(f.n, B.n)));
        const convex = dot3(sub3(B.C, f.C), f.n) < 0;
        out.set(`${f.id}:${e}`, (convex ? 1 : -1) * Math.acos(cosT));
      });
    }
    return out;
  }
  function meanCurvature(surface) {
    const A = vertexAreas(surface);
    const H = new Float64Array(surface.vertices.length);
    const theta = dihedralAngles(surface);
    for (const f of surface.faces) {
      f.edges.forEach((g, e) => {
        if (!g) return;
        if (g.toFaceId < f.id) return;
        const a = f.vidx[e];
        const b = f.vidx[(e + 1) % 3];
        const contrib = g.length * theta.get(`${f.id}:${e}`);
        H[a] += contrib / 4;
        H[b] += contrib / 4;
      });
    }
    for (let i = 0; i < H.length; i++) H[i] = surface.vertices[i].boundary ? NaN : H[i] / A[i];
    return H;
  }
  function rotateCoordSys(u, v, nOld) {
    let nNew = cross3(u, v);
    const ndot = dot3(nNew, nOld);
    if (ndot <= -1) return [scl3(u, -1), scl3(v, -1)];
    const perpOld = sub3(nOld, scl3(nNew, ndot));
    const dperp = scl3(add3(nNew, nOld), 1 / (1 + ndot));
    return [sub3(u, scl3(dperp, dot3(u, perpOld))), sub3(v, scl3(dperp, dot3(v, perpOld)))];
  }
  function projectTensor(T, uOld, vOld, nOld, uNew, vNew) {
    const [ru, rv] = rotateCoordSys(uNew, vNew, nOld);
    const u1 = dot3(ru, uOld);
    const v1 = dot3(ru, vOld);
    const u2 = dot3(rv, uOld);
    const v2 = dot3(rv, vOld);
    return {
      a: T.a * u1 * u1 + 2 * T.b * u1 * v1 + T.c * v1 * v1,
      b: T.a * u1 * u2 + T.b * (u1 * v2 + u2 * v1) + T.c * v1 * v2,
      c: T.a * u2 * u2 + 2 * T.b * u2 * v2 + T.c * v2 * v2
    };
  }
  function faceCurvatureTensors(surface, normals = vertexNormals(surface)) {
    return surface.faces.map((f) => {
      let m00 = 0, m01 = 0, m02 = 0, m11 = 0, m12 = 0, m22 = 0;
      let r0 = 0, r1 = 0, r2 = 0;
      for (let e = 0; e < 3; e++) {
        const i = f.vidx[e];
        const j = f.vidx[(e + 1) % 3];
        const E = sub3(f.verts3[(e + 1) % 3], f.verts3[e]);
        const dN = sub3(normals[j], normals[i]);
        const eu = dot3(E, f.u);
        const ev = dot3(E, f.v);
        const nu = dot3(dN, f.u);
        const nv = dot3(dN, f.v);
        m00 += eu * eu;
        m01 += eu * ev;
        m11 += ev * ev;
        r0 += eu * nu;
        r1 += ev * nu;
        m11 += eu * eu;
        m12 += eu * ev;
        m22 += ev * ev;
        r1 += eu * nv;
        r2 += ev * nv;
      }
      const [a, b, c] = solve3Sym(m00, m01, m02, m11, m12, m22, r0, r1, r2);
      return { a, b, c };
    });
  }
  function solve3Sym(m00, m01, m02, m11, m12, m22, r0, r1, r2) {
    const det = m00 * (m11 * m22 - m12 * m12) - m01 * (m01 * m22 - m12 * m02) + m02 * (m01 * m12 - m11 * m02);
    if (Math.abs(det) < 1e-30) return [0, 0, 0];
    const i00 = (m11 * m22 - m12 * m12) / det;
    const i01 = (m02 * m12 - m01 * m22) / det;
    const i02 = (m01 * m12 - m02 * m11) / det;
    const i11 = (m00 * m22 - m02 * m02) / det;
    const i12 = (m02 * m01 - m00 * m12) / det;
    const i22 = (m00 * m11 - m01 * m01) / det;
    return [i00 * r0 + i01 * r1 + i02 * r2, i01 * r0 + i11 * r1 + i12 * r2, i02 * r0 + i12 * r1 + i22 * r2];
  }
  function curvatureTensor(surface) {
    if (surface._curvature) return surface._curvature;
    const normals = vertexNormals(surface);
    const faceT = faceCurvatureTensors(surface, normals);
    const acc = surface.vertices.map(() => ({ a: 0, b: 0, c: 0, w: 0 }));
    const frames = surface.vertices.map((v, i) => {
      const n = normals[i];
      const seed = v.corners.length ? surface.faceById(v.corners[0].faceId).u : [1, 0, 0];
      let u = sub3(seed, scl3(n, dot3(seed, n)));
      if (len3(u) < 1e-9) u = sub3([0, 1, 0], scl3(n, n[1]));
      u = norm3(u);
      return { u, v: cross3(n, u), n };
    });
    for (const f of surface.faces) {
      const T = faceT[f.id];
      for (let c = 0; c < 3; c++) {
        const vi = f.vidx[c];
        const fr = frames[vi];
        const P = projectTensor(T, f.u, f.v, f.n, fr.u, fr.v);
        const w = cornerAngle3(f.verts3, c);
        const A = acc[vi];
        A.a += w * P.a;
        A.b += w * P.b;
        A.c += w * P.c;
        A.w += w;
      }
    }
    const result = acc.map((A, i) => {
      const fr = frames[i];
      if (A.w === 0) return { ...fr, a: 0, b: 0, c: 0, k1: 0, k2: 0, dir1: fr.u, dir2: fr.v };
      const T = { a: A.a / A.w, b: A.b / A.w, c: A.c / A.w };
      const { k1, k2, e1, e2 } = eigen2(T);
      return {
        ...T,
        ...fr,
        k1,
        k2,
        dir1: add3(scl3(fr.u, e1[0]), scl3(fr.v, e1[1])),
        dir2: add3(scl3(fr.u, e2[0]), scl3(fr.v, e2[1]))
      };
    });
    surface._curvature = { normals, faceT, vertex: result, frames };
    return surface._curvature;
  }
  function eigen2({ a, b, c }) {
    const tr = a + c;
    const d = Math.sqrt(Math.max(0, ((a - c) / 2) ** 2 + b * b));
    const k1 = tr / 2 + d;
    const k2 = tr / 2 - d;
    let e1;
    if (Math.abs(b) > 1e-14) e1 = [k1 - c, b];
    else e1 = a >= c ? [1, 0] : [0, 1];
    const n = Math.hypot(e1[0], e1[1]);
    e1 = [e1[0] / n, e1[1] / n];
    return { k1, k2, e1, e2: [-e1[1], e1[0]] };
  }
  function normalAt(surface, point) {
    const { normals } = curvatureTensor(surface);
    const f = surface.faceById(point.faceId);
    const l = surface.barycentric(point.faceId, point.x, point.y);
    return norm3(
      add3(add3(scl3(normals[f.vidx[0]], l[0]), scl3(normals[f.vidx[1]], l[1])), scl3(normals[f.vidx[2]], l[2]))
    );
  }
  function curvatureAt(surface, point, dir = null) {
    const C = curvatureTensor(surface);
    const f = surface.faceById(point.faceId);
    C.faceVertexT ?? (C.faceVertexT = /* @__PURE__ */ new Map());
    let VT = C.faceVertexT.get(f.id);
    if (!VT) {
      VT = f.vidx.map((vi) => {
        const T = C.vertex[vi];
        return projectTensor(T, T.u, T.v, T.n, f.u, f.v);
      });
      C.faceVertexT.set(f.id, VT);
    }
    const l = surface.barycentric(point.faceId, point.x, point.y);
    const II = {
      a: l[0] * VT[0].a + l[1] * VT[1].a + l[2] * VT[2].a,
      b: l[0] * VT[0].b + l[1] * VT[1].b + l[2] * VT[2].b,
      c: l[0] * VT[0].c + l[1] * VT[1].c + l[2] * VT[2].c
    };
    const { k1, k2, e1, e2 } = eigen2(II);
    const out = { II, k1, k2, dir1: e1, dir2: e2, H: (k1 + k2) / 2, K: k1 * k2 };
    if (dir) {
      const n = Math.hypot(dir[0], dir[1]) || 1;
      const d = [dir[0] / n, dir[1] / n];
      out.kn = II.a * d[0] * d[0] + 2 * II.b * d[0] * d[1] + II.c * d[1] * d[1];
      const cosP = d[0] * e1[0] + d[1] * e1[1];
      const sinP = d[0] * e2[0] + d[1] * e2[1];
      out.tauG = (k2 - k1) * sinP * cosP;
    }
    return out;
  }
  function gaussianCurvatureAt(surface, point) {
    surface._K ?? (surface._K = gaussianCurvature(surface));
    const f = surface.faceById(point.faceId);
    const l = surface.barycentric(point.faceId, point.x, point.y);
    let K = 0;
    let w = 0;
    for (let i = 0; i < 3; i++) {
      const k = surface._K[f.vidx[i]];
      if (Number.isNaN(k)) continue;
      K += l[i] * k;
      w += l[i];
    }
    return w > 0 ? K / w : NaN;
  }

  // src/core/raycast.js
  function raycast(surface, origin, dir, { tMin = 0, tMax = Infinity, backfaces = true } = {}) {
    let best = null;
    for (const f of surface.faces) {
      if (!f.verts3) continue;
      const [a, b, c] = f.verts3;
      const e1 = sub3(b, a);
      const e2 = sub3(c, a);
      const p = cross3(dir, e2);
      const det = dot3(e1, p);
      if (Math.abs(det) < 1e-14) continue;
      if (!backfaces && det < 0) continue;
      const inv = 1 / det;
      const s = sub3(origin, a);
      const u = dot3(s, p) * inv;
      if (u < -1e-12 || u > 1 + 1e-12) continue;
      const q = cross3(s, e1);
      const v = dot3(dir, q) * inv;
      if (v < -1e-12 || u + v > 1 + 1e-12) continue;
      const t = dot3(e2, q) * inv;
      if (t < tMin || t > tMax) continue;
      if (!best || t < best.t) best = { faceId: f.id, t, u, v };
    }
    if (!best) return null;
    const point = add3(origin, scl3(dir, best.t));
    const [x, y] = surface.toChart(best.faceId, point);
    return { faceId: best.faceId, x, y, t: best.t, point };
  }

  // src/core/surface.js
  var Surface = class _Surface {
    constructor({ faces, name = "surface", vertices = null, mesh = null, ...meta }) {
      this.name = name;
      this.faces = faces;
      this.vertices = vertices;
      this.mesh = mesh;
      Object.assign(this, meta);
      this._byId = new Map(faces.map((f) => [f.id, f]));
    }
    // ------------------------------------------------------------ builders
    // mesh: { positions, triangles }. Winding defines the chart orientation (u, v, n right-handed).
    static fromMesh(mesh, { name = "mesh", tolerance = 1e-9 } = {}) {
      const { positions, triangles } = mesh;
      const faces = [];
      let degenerate = 0;
      triangles.forEach((tri, id) => {
        const f = triangleChart(id, tri, positions);
        if (f.area > 0 && Number.isFinite(f.n[0]) && Number.isFinite(f.u[0])) faces.push(f);
        else degenerate++;
      });
      const edgeMap = /* @__PURE__ */ new Map();
      for (const face of faces) {
        for (let e = 0; e < 3; e++) {
          const a = face.vidx[e];
          const b = face.vidx[(e + 1) % 3];
          const key = a < b ? `${a},${b}` : `${b},${a}`;
          if (!edgeMap.has(key)) edgeMap.set(key, []);
          edgeMap.get(key).push({ faceId: face.id, edge: e });
        }
      }
      let boundaryEdges = 0;
      let nonManifoldEdges = 0;
      let orientationConsistent = true;
      for (const users of edgeMap.values()) {
        if (users.length === 1) {
          boundaryEdges++;
          continue;
        }
        if (users.length > 2) {
          nonManifoldEdges++;
          continue;
        }
        const [A, B] = users.map((u) => faces[u.faceId]);
        const [ea, eb] = users.map((u) => u.edge);
        if (A.vidx[ea] !== B.vidx[(eb + 1) % 3]) orientationConsistent = false;
        const P0 = positions[A.vidx[ea]];
        const P1 = positions[A.vidx[(ea + 1) % 3]];
        A.edges[ea] = transition(A, ea, B, eb, [P0, P1]);
        B.edges[eb] = transition(B, eb, A, ea, [P0, P1]);
      }
      const vertices = positions.map((position) => ({ position, corners: [], angleSum: 0, boundary: false }));
      for (const face of faces) {
        for (let c = 0; c < 3; c++) {
          const vtx = vertices[face.vidx[c]];
          vtx.corners.push({ faceId: face.id, corner: c });
          vtx.angleSum += cornerAngle(face.verts2, c);
          if (!face.edges[c]) vtx.boundary = true;
          if (!face.edges[(c + 2) % 3]) vtx.boundary = true;
        }
      }
      return new _Surface({
        name,
        faces,
        vertices,
        mesh,
        kind: "mesh",
        boundaryEdges,
        nonManifoldEdges,
        edgeCount: edgeMap.size,
        orientationConsistent,
        degenerateFaces: degenerate,
        tolerance
      });
    }
    // faces: [{ id, verts2, edges: [{toFaceId, toEdge, M, t} | null], C?, u?, v?, n? }] already glued.
    static fromCharts(faces, meta = {}) {
      for (const face of faces) {
        face.C ?? (face.C = [0, 0, 0]);
        face.u ?? (face.u = [1, 0, 0]);
        face.v ?? (face.v = [0, 1, 0]);
        face.n ?? (face.n = [0, 0, 1]);
        face.edges = (face.edges || []).map((e) => e && e.toFaceId != null ? e : null);
        face.size ?? (face.size = chartSize(face.verts2));
      }
      return new _Surface({ faces, kind: "charts", ...meta });
    }
    // Build an embedded polygonal-chart surface and compute its edge transition maps
    // automatically by matching 3D boundary segments across charts.
    // Each chart has { id, C, u, v, verts2 } (or { su, sv } for a centred rectangle).
    static fromEmbeddedCharts(faces, { name = "embedded-charts", tolerance = 1e-6, ...meta } = {}) {
      for (const face of faces) {
        face.C ?? (face.C = [0, 0, 0]);
        face.u ?? (face.u = [1, 0, 0]);
        face.v ?? (face.v = [0, 1, 0]);
        face.n = cross3(face.u, face.v);
        if (!face.verts2 && face.su != null && face.sv != null) {
          face.verts2 = rectVerts2(face.su / 2, face.sv / 2);
        }
        face.size = chartSize(face.verts2);
        face.edges = new Array(face.verts2.length).fill(null);
      }
      const surface = new _Surface({ faces, name, kind: "charts", tolerance, ...meta });
      surface.rebuildEmbeddedGluings(tolerance);
      return surface;
    }
    // Recompute chart sizes, vertices (for rectangular su×sv charts) and 3D-matched edge
    // transitions in place so callers holding references to `surface` or `surface.faces`
    // stay valid after live resizing.
    rebuildEmbeddedGluings(tol = this.tolerance ?? 1e-6) {
      for (const f of this.faces) {
        f.n = cross3(f.u, f.v);
        if (f.su != null && f.sv != null) f.verts2 = rectVerts2(f.su / 2, f.sv / 2);
        f.size = chartSize(f.verts2);
        f.edges = new Array(f.verts2.length).fill(null);
      }
      const edge3D = this.faces.map((f) => {
        const n = f.verts2.length;
        return f.verts2.map((a, i) => {
          const b = f.verts2[(i + 1) % n];
          return [add3(f.C, add3(scl3(f.u, a[0]), scl3(f.v, a[1]))), add3(f.C, add3(scl3(f.u, b[0]), scl3(f.v, b[1])))];
        });
      });
      const same = (P, Q) => len3(sub3(P, Q)) < tol;
      const edgesMatch = (e1, e2) => same(e1[0], e2[0]) && same(e1[1], e2[1]) || same(e1[0], e2[1]) && same(e1[1], e2[0]);
      this.faces.forEach((A, ai) => {
        for (let i = 0; i < A.verts2.length; i++) {
          if (A.edges[i]) continue;
          for (let bi = 0; bi < this.faces.length; bi++) {
            if (bi === ai) continue;
            const B = this.faces[bi];
            for (let j = 0; j < B.verts2.length; j++) {
              if (edgesMatch(edge3D[ai][i], edge3D[bi][j])) {
                A.edges[i] = transition(A, i, B, j, edge3D[ai][i]);
                break;
              }
            }
            if (A.edges[i]) break;
          }
        }
      });
      return this;
    }
    // ------------------------------------------------------------ queries
    faceById(id) {
      return this._byId.get(id);
    }
    // Accepts either to3D({ faceId, x, y }) or to3D(faceOrId, x, y).
    to3D(pointOrFace, x, y) {
      if (x !== void 0) {
        const f2 = typeof pointOrFace === "object" ? pointOrFace : this.faceById(pointOrFace);
        return add3(f2.C, add3(scl3(f2.u, x), scl3(f2.v, y)));
      }
      const f = this.faceById(pointOrFace.faceId);
      return add3(f.C, add3(scl3(f.u, pointOrFace.x), scl3(f.v, pointOrFace.y)));
    }
    normal(faceId) {
      return this.faceById(faceId).n;
    }
    // 3D point (assumed on the face plane) -> chart coordinates
    toChart(faceOrId, p) {
      const f = typeof faceOrId === "object" ? faceOrId : this.faceById(faceOrId);
      const d = sub3(p, f.C);
      return [dot3(d, f.u), dot3(d, f.v)];
    }
    to2D(faceOrId, p) {
      return this.toChart(faceOrId, p);
    }
    // barycentric coordinates w.r.t. the chart's polygon (triangles only)
    barycentric(faceId, x, y) {
      const [a, b, c] = this.faceById(faceId).verts2;
      const det = cross2(sub2(b, a), sub2(c, a));
      const l1 = cross2(sub2([x, y], a), sub2(c, a)) / det;
      const l2 = cross2(sub2(b, a), sub2([x, y], a)) / det;
      return [1 - l1 - l2, l1, l2];
    }
    fromBarycentric(faceId, l) {
      const [a, b, c] = this.faceById(faceId).verts2;
      return { faceId, x: l[0] * a[0] + l[1] * b[0] + l[2] * c[0], y: l[0] * a[1] + l[1] * b[1] + l[2] * c[1] };
    }
    contains(faceId, x, y, tol = 1e-9) {
      const verts = this.faceById(faceId).verts2;
      for (let i = 0; i < verts.length; i++) {
        const a = verts[i];
        const b = verts[(i + 1) % verts.length];
        if (cross2(sub2(b, a), sub2([x, y], a)) < -tol) return false;
      }
      return true;
    }
    centroid(faceId) {
      const verts = this.faceById(faceId).verts2;
      const s = verts.reduce((acc, p) => [acc[0] + p[0], acc[1] + p[1]], [0, 0]);
      return { faceId, x: s[0] / verts.length, y: s[1] / verts.length };
    }
    // ------------------------------------------------------------ curvature (intrinsic, exact)
    // Angle deficit per vertex: 2π − Σ angles (interior) or π − Σ angles (boundary = turning angle).
    vertexCones() {
      if (!this.vertices) return [];
      return this.vertices.map((v, index) => ({
        vertex: index,
        position: v.position,
        boundary: v.boundary,
        angleSum: v.angleSum,
        deficit: (v.boundary ? Math.PI : 2 * Math.PI) - v.angleSum,
        valence: v.corners.length
      })).filter((c) => c.valence > 0);
    }
    // Σ deficits (interior) + Σ boundary turning = 2πχ (Gauss–Bonnet, discrete form).
    totalDeficit() {
      return this.vertexCones().reduce((s, c) => s + c.deficit, 0);
    }
    eulerCharacteristic() {
      if (!this.vertices) return null;
      const V = this.vertices.filter((v) => v.corners.length > 0).length;
      return V - this.edgeCount + this.faces.length;
    }
    // ------------------------------------------------------------ geodesics (see geodesic.js)
    trace(point, dir, length, opts) {
      return trace(this, point, dir, length, opts);
    }
    vertexFan(faceId, corner) {
      return vertexFan(this, faceId, corner);
    }
    holonomy(faceId, corner) {
      return holonomy(this, faceId, corner);
    }
    coneContinuation(faceId, corner, dir) {
      return coneContinuation(this, faceId, corner, dir);
    }
    develop(faceId, R, opts) {
      return develop(this, faceId, R, opts);
    }
    logMap(a, b, opts) {
      return logMap(this, a, b, opts);
    }
    distance(a, b, opts) {
      return distance(this, a, b, opts);
    }
    // Reserved exact endpoint query: currently throws ERR_NOT_IMPLEMENTED, with no approximate fallback.
    shortestPath(a, b, opts) {
      return shortestPath(this, a, b, opts);
    }
    transportAlong(crossings, vec) {
      return transportAlong(this, crossings, vec);
    }
    clearDisks() {
      this._disks = /* @__PURE__ */ new Map();
    }
    // ------------------------------------------------------------ smooth estimators (see curvature.js)
    curvatureAt(point, dir) {
      return curvatureAt(this, point, dir);
    }
    normalAt(point) {
      return normalAt(this, point);
    }
    gaussianCurvatureAt(point) {
      return gaussianCurvatureAt(this, point);
    }
    curvatureTensor() {
      return curvatureTensor(this);
    }
    raycast(origin, dir, opts) {
      return raycast(this, origin, dir, opts);
    }
    // ------------------------------------------------------------ motion
    // Advance head {faceId, x, y, vx, vy} by dt along its straightest geodesic (speed preserved).
    // Returns the trace's events with crossings as { type: 'edge', ... }.
    stepHead(head, dt, opts) {
      const speed = Math.hypot(head.vx, head.vy);
      if (speed < EPS || dt <= 0) return [];
      const r = trace(this, head, [head.vx / speed, head.vy / speed], speed * dt, opts);
      head.faceId = r.end.faceId;
      head.x = r.end.x;
      head.y = r.end.y;
      head.vx = r.dir[0] * speed;
      head.vy = r.dir[1] * speed;
      return [
        ...r.crossings.map((c) => ({ type: "edge", ...c, ball: head, sequence: head })),
        ...r.events.map((e) => ({ ...e, faceFrom: e.faceId, ball: head, sequence: head }))
      ];
    }
  };
  function triangleChart(id, vidx, positions) {
    const [a, b, c] = vidx.map((i) => positions[i]);
    const n = norm3(cross3(sub3(b, a), sub3(c, a)));
    const u = norm3(sub3(b, a));
    const v = cross3(n, u);
    const C = scl3(add3(add3(a, b), c), 1 / 3);
    const to2 = (p) => [dot3(sub3(p, C), u), dot3(sub3(p, C), v)];
    const verts2 = [to2(a), to2(b), to2(c)];
    return {
      id,
      vidx: [...vidx],
      C,
      u,
      v,
      n,
      verts3: [a, b, c],
      verts2,
      edges: [null, null, null],
      size: chartSize(verts2),
      area: 0.5 * len3(cross3(sub3(b, a), sub3(c, a)))
    };
  }
  function chartSize(verts2) {
    let m = 0;
    for (let i = 0; i < verts2.length; i++) m = Math.max(m, len2(sub2(verts2[(i + 1) % verts2.length], verts2[i])));
    return m;
  }
  function rectVerts2(halfU, halfV) {
    return [
      [halfU, -halfV],
      [halfU, halfV],
      [-halfU, halfV],
      [-halfU, -halfV]
    ];
  }
  function transition(A, edgeA, B, edgeB, [P0, P1]) {
    const to2D = (face, p) => [dot3(sub3(p, face.C), face.u), dot3(sub3(p, face.C), face.v)];
    const aA = to2D(A, P0);
    const bA = to2D(A, P1);
    const aB = to2D(B, P0);
    const bB = to2D(B, P1);
    const e1A = norm2(sub2(bA, aA));
    const e2A = [-e1A[1], e1A[0]];
    const e1B = norm2(sub2(bB, aB));
    const e2B = [-e1B[1], e1B[0]];
    const invA = transpose2(colsToMat2(e1A, e2A));
    const Mpres = matMul2(colsToMat2(e1B, e2B), invA);
    const Mrev = matMul2(colsToMat2(e1B, [-e2B[0], -e2B[1]]), invA);
    const tFor = (M2) => {
      const img = apply2(M2, aA);
      return [aB[0] - img[0], aB[1] - img[1]];
    };
    const tPres = tFor(Mpres);
    const tRev = tFor(Mrev);
    const midA = [(aA[0] + bA[0]) / 2, (aA[1] + bA[1]) / 2];
    const midB = [(aB[0] + bB[0]) / 2, (aB[1] + bB[1]) / 2];
    const edgeLen = len2(sub2(bA, aA));
    const outA = norm2(midA);
    const inB = norm2([-midB[0], -midB[1]]);
    const probe = [midA[0] + 1e-3 * edgeLen * outA[0], midA[1] + 1e-3 * edgeLen * outA[1]];
    const score = (M2, t) => {
      const p = apply2(M2, probe);
      return (p[0] + t[0] - midB[0]) * inB[0] + (p[1] + t[1] - midB[1]) * inB[1];
    };
    const useRev = score(Mrev, tRev) > score(Mpres, tPres);
    const M = useRev ? Mrev : Mpres;
    return { toFaceId: B.id, toEdge: edgeB, M, t: useRev ? tRev : tPres, length: edgeLen, reflects: det2(M) < 0 };
  }

  // src/core/fields.js
  var VertexField = class _VertexField {
    // values: array indexed by vertex (numbers or equal-length arrays for vector/colour fields)
    constructor(surface, values) {
      this.surface = surface;
      this.values = values;
      this.dim = Array.isArray(values[0]) ? values[0].length : 0;
    }
    static from(surface, fn) {
      return new _VertexField(
        surface,
        surface.vertices.map((v, i) => fn(v.position, i, v))
      );
    }
    sample(point) {
      const f = this.surface.faceById(point.faceId);
      const l = this.surface.barycentric(point.faceId, point.x, point.y);
      const [a, b, c] = f.vidx.map((i) => this.values[i]);
      if (this.dim === 0) return l[0] * a + l[1] * b + l[2] * c;
      const out = new Array(this.dim);
      for (let k = 0; k < this.dim; k++) out[k] = l[0] * a[k] + l[1] * b[k] + l[2] * c[k];
      return out;
    }
    // Chart-frame gradient of a scalar field on the face (constant per face: the field is linear there).
    gradient(faceId) {
      const f = this.surface.faceById(faceId);
      const [p0, p1, p2] = f.verts2;
      const [v0, v1, v2] = f.vidx.map((i) => this.values[i]);
      const det = cross2(sub2(p1, p0), sub2(p2, p0));
      const g1 = [(p2[1] - p0[1]) / det, (p0[0] - p2[0]) / det];
      const g2 = [(p0[1] - p1[1]) / det, (p1[0] - p0[0]) / det];
      return [(v1 - v0) * g1[0] + (v2 - v0) * g2[0], (v1 - v0) * g1[1] + (v2 - v0) * g2[1]];
    }
    // Smooth one Laplacian step (umbrella weights) — cheap diffusion for noisy estimators.
    smoothed(iterations = 1, lambda = 0.5) {
      let vals = this.values.slice();
      const nbrs = vertexNeighbours(this.surface);
      for (let it = 0; it < iterations; it++) {
        const next = vals.slice();
        for (let i = 0; i < vals.length; i++) {
          const nb = nbrs[i];
          if (!nb.length) continue;
          if (this.dim === 0) {
            let s = 0;
            for (const j of nb) s += vals[j];
            next[i] = vals[i] + lambda * (s / nb.length - vals[i]);
          } else {
            next[i] = vals[i].map((x, k) => {
              let s = 0;
              for (const j of nb) s += vals[j][k];
              return x + lambda * (s / nb.length - x);
            });
          }
        }
        vals = next;
      }
      return new _VertexField(this.surface, vals);
    }
  };
  var FaceField = class _FaceField {
    constructor(surface, values) {
      this.surface = surface;
      this.values = values;
    }
    static from(surface, fn) {
      return new _FaceField(
        surface,
        surface.faces.map((f) => fn(f))
      );
    }
    sample(point) {
      return this.values[point.faceId];
    }
  };
  function vertexNeighbours(surface) {
    if (surface._vertexNeighbours) return surface._vertexNeighbours;
    const sets = surface.vertices.map(() => /* @__PURE__ */ new Set());
    for (const f of surface.faces) {
      for (let e = 0; e < 3; e++) {
        const a = f.vidx[e];
        const b = f.vidx[(e + 1) % 3];
        sets[a].add(b);
        sets[b].add(a);
      }
    }
    surface._vertexNeighbours = sets.map((s) => [...s]);
    return surface._vertexNeighbours;
  }

  // src/core/surfacePath.js
  var graphs = /* @__PURE__ */ new WeakMap();
  function vertexGraph(surface) {
    let graph = graphs.get(surface);
    if (graph) return graph;
    if (!surface.mesh) throw new Error("edgePath requires a triangle-mesh surface");
    graph = surface.mesh.positions.map(() => /* @__PURE__ */ new Map());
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
      const p = i - 1 >> 1;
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
  function edgePath(surface, a, b) {
    const point = (faceId, v) => {
      const [x, y] = surface.toChart(faceId, surface.mesh.positions[v]);
      return { faceId, x, y };
    };
    if (a.faceId === b.faceId) {
      return { polyline: [a, b], length: Math.hypot(b.x - a.x, b.y - a.y), method: "edge-path" };
    }
    const graph = vertexGraph(surface);
    const end = surface.faceById(b.faceId);
    const targets = new Set(end.vidx);
    const distance2 = new Float64Array(graph.length).fill(Infinity);
    const previous = new Int32Array(graph.length).fill(-1);
    const faceOf = new Int32Array(graph.length);
    const heap = [];
    const pa = surface.to3D(a);
    const pb = surface.to3D(b);
    for (const v of surface.faceById(a.faceId).vidx) {
      distance2[v] = len3(sub3(surface.mesh.positions[v], pa));
      push(heap, { v, d: distance2[v] });
    }
    let best = Infinity;
    let last = -1;
    while (heap.length) {
      const { v, d } = pop(heap);
      if (d !== distance2[v]) continue;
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
        if (next >= distance2[w]) continue;
        distance2[w] = next;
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
    return { polyline, length: best, method: "edge-path" };
  }
  function newtonShot(surface, a, b, v, { iterations, tol, localR }) {
    const shoot = (v2) => {
      const length = len2(v2);
      if (length < EPS) return null;
      const r = trace(surface, a, scl2(v2, 1 / length), length);
      if (r.events.some((e) => e.type === "stalled" || e.type === "boundary")) return null;
      const local = logMap(surface, r.end, b, { R: localR });
      return local && { v: v2, r, local, e: apply2(transpose2(r.M), local.vector) };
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
  function geodesicSearch(surface, a, b, { rays, iterations = 8, tol = 1e-6, accept } = {}) {
    if (a.faceId === b.faceId) {
      return { polyline: [a, b], length: Math.hypot(b.x - a.x, b.y - a.y), gap: 0, converged: true, candidates: 0, method: "geodesic-search" };
    }
    const near = 2 * Math.max(surface.meanFaceSize ?? (surface.meanFaceSize = surface.faces.reduce((sum, f) => sum + f.size, 0) / surface.faces.length), surface.faceById(b.faceId).size);
    accept ?? (accept = near / 20);
    const options = { iterations, tol, localR: near * 1.5 };
    const seeds = [];
    const bound = edgePath(surface, a, b)?.length;
    rays ?? (rays = Math.min(256, Math.max(64, Math.ceil(2 * Math.PI * bound / near))));
    const target = surface.to3D(b);
    const minima = [];
    for (let k = 0; bound && k < rays; k++) {
      const dir = [Math.cos(2 * Math.PI * k / rays), Math.sin(2 * Math.PI * k / rays)];
      minima[k] = [];
      const points = trace(surface, a, dir, bound * 1.05).polyline.map((q) => surface.to3D(q));
      const approach = [];
      let s = 0;
      for (let i = 1; i < points.length; i++) {
        const seg = sub3(points[i], points[i - 1]);
        const L = len3(seg);
        const t = L > 0 ? Math.max(0, Math.min(1, dot3(sub3(target, points[i - 1]), seg) / (L * L))) : 0;
        approach.push({ d: len3(sub3(add3(points[i - 1], scl3(seg, t)), target)), s: s + t * L });
        s += L;
      }
      approach.forEach(({ d, s: s2 }, i) => {
        if (d < near && d <= (approach[i - 1]?.d ?? Infinity) && d < (approach[i + 1]?.d ?? Infinity)) minima[k].push({ v: scl2(dir, s2), s: s2, d });
      });
    }
    minima.forEach((list, k) => {
      const twins = [...minima[(k + rays - 1) % rays] ?? [], ...minima[(k + 1) % rays] ?? []];
      for (const m of list) if (!twins.some((o) => Math.abs(o.s - m.s) < near && o.d < m.d)) seeds.push(m.v);
    });
    const guess = logMap(surface, a, b);
    const order = [...guess ? [scl2(guess.dir, guess.distance)] : [], ...seeds.sort((p, q) => len2(p) - len2(q))];
    let best = null;
    let tried = 0;
    for (const v of order) {
      if (best && len2(v) > best.length + near) break;
      tried++;
      const shot2 = newtonShot(surface, a, b, v, options);
      const gap2 = shot2 ? shot2.local.distance : Infinity;
      if (gap2 <= accept && (!best || shot2.r.length + gap2 < best.length)) best = { shot: shot2, gap: gap2, length: shot2.r.length + gap2 };
    }
    if (!best) return null;
    const { shot, gap } = best;
    const polyline = shot.r.polyline.slice(0, -1);
    if (gap > tol) polyline.push(...trace(surface, shot.r.end, shot.local.dir, gap).polyline.slice(0, -1));
    polyline.push(b);
    return { polyline, length: best.length, gap, converged: gap <= tol, candidates: tried, method: "geodesic-search" };
  }
  function surfaceConnection(surface, a, b, opts = {}) {
    const shot = geodesicBetween(surface, a, b, opts);
    if (shot?.converged) return { ...shot, method: "shooting" };
    const path = edgePath(surface, a, b);
    return path ? { ...path, converged: false, shootingMiss: shot?.miss ?? Infinity } : null;
  }
  function tautPath(surface, a, b, { maxReroutes = 400 } = {}) {
    if (a.faceId === b.faceId) {
      return { polyline: [a, b], length: Math.hypot(b.x - a.x, b.y - a.y), bends: [], faces: [a.faceId], method: "taut" };
    }
    if (!surface.vertices) throw new Error("tautPath requires a triangle-mesh surface");
    const chain = faceChain(surface, a, b);
    if (!chain) return null;
    let best = pullTaut(surface, a, b, chain);
    const settled = /* @__PURE__ */ new Set();
    for (let n = 0; n < maxReroutes; n++) {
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
      method: "taut"
    };
  }
  var faceIndex = /* @__PURE__ */ new WeakMap();
  function faceChain(surface, a, b, steps = 4) {
    let index = faceIndex.get(surface);
    if (!index) faceIndex.set(surface, index = new Map(surface.faces.map((f, i) => [f.id, i])));
    const m = steps;
    const at = /* @__PURE__ */ new Map();
    const point = (f, e, i) => {
      const key = (index.get(f.id) * 3 + e) * m + i;
      let p = at.get(key);
      if (!p) {
        const t = (i + 1) / (m + 1);
        const [p0, p1] = [f.verts2[e], f.verts2[(e + 1) % 3]];
        at.set(key, p = surface.to3D(f, p0[0] + t * (p1[0] - p0[0]), p0[1] + t * (p1[1] - p0[1])));
      }
      return p;
    };
    const pb = surface.to3D(b);
    const goal = (p) => len3(sub3(pb, p));
    const g = /* @__PURE__ */ new Map();
    const prev = /* @__PURE__ */ new Map();
    const heap = [];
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
      const left2 = cross2(sub2(mid(k + 1), mid(k)), sub2(p.x, scl2(add2(p.x, q.x), 0.5))) > 0;
      const [L, R] = left2 ? [p, q] : [q, p];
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
    for (let j2 = 1; j2 < path.length; j2++) {
      length += len2(sub2(path[j2].x, path[j2 - 1].x));
      if (j2 < path.length - 1) {
        const din = sub2(path[j2].x, path[j2 - 1].x);
        const dout = sub2(path[j2 + 1].x, path[j2].x);
        bends.push({ vertex: path[j2].v, k: path[j2].k, turn: Math.atan2(cross2(din, dout), dot2(din, dout)) });
      }
    }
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
      for (const k of [s - 1, s]) {
        const [x, y] = applyRigid(invertRigid(maps[k]), X);
        polyline.push({ faceId: faces[k], x, y });
      }
    }
    polyline.push(b);
    return { polyline, length, bends, chain };
  }
  function goRound(surface, chain, bend) {
    const { faces, exits } = chain;
    const v = bend.vertex;
    const has = (k) => k >= 0 && k < faces.length && surface.faceById(faces[k]).vidx.includes(v);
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
      exits: [...exits.slice(0, i), ...steps, ...exits.slice(j)]
    };
  }

  // src/core/sequencer.js
  var SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11],
    // ionian
    dorian: [0, 2, 3, 5, 7, 9, 10],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11],
    mixolydian: [0, 2, 4, 5, 7, 9, 10],
    minor: [0, 2, 3, 5, 7, 8, 10],
    // aeolian (natural minor)
    locrian: [0, 1, 3, 5, 6, 8, 10],
    pentatonic: [0, 2, 4, 7, 9],
    // major pentatonic
    minPentatonic: [0, 3, 5, 7, 10],
    blues: [0, 3, 5, 6, 7, 10],
    chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  };
  var SCALE_NAMES = Object.keys(SCALES);
  var NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  var Band = class {
    constructor({
      id = 0,
      name = "axis",
      scale = "pentatonic",
      root = 60,
      tonic = void 0,
      instrument = 0,
      program = 0,
      channel = 0,
      running = true,
      muted = false,
      bpm = null
    } = {}) {
      this.id = id;
      this.name = name;
      this.scale = scale;
      this.root = tonic !== void 0 ? tonic : root;
      this.instrument = instrument;
      this.program = program;
      this.channel = channel;
      this.running = running;
      this.muted = muted;
      this.bpm = bpm;
    }
    get tonic() {
      return this.root;
    }
    set tonic(v) {
      this.root = v;
    }
    get intervals() {
      return SCALES[this.scale] || SCALES.pentatonic;
    }
    midiForLevel(level, transpose = 0) {
      const offs = this.intervals;
      const n = offs.length;
      const oct = Math.floor(level / n);
      const idx = (level % n + n) % n;
      return this.root + 12 * oct + offs[idx] + transpose;
    }
  };
  var Sequence = class {
    constructor({
      index = 0,
      faceId = 0,
      x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      color = "#fff",
      kind = "X",
      instrument = 0,
      band = null,
      degree = 0,
      transpose = 0,
      note = 60,
      rate = 4,
      running = true,
      muted = false
    } = {}) {
      this.index = index;
      this.faceId = faceId;
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.color = color;
      this.kind = kind;
      this.instrument = instrument;
      this.band = band;
      this.track = degree;
      this.transpose = transpose;
      this.note = note;
      this.running = running;
      this.muted = muted;
      this.solo = false;
      this.rate = rate;
      this.speedMultiplier = 1;
      this._stepAcc = 0;
      this._stepTime = 0;
      this.shift = 0;
      this.home = { faceId, x, y, vx, vy, kind };
      this.flash = 0;
      this.cellFace = -1;
      this.cellI = -1;
      this.cellJ = -1;
    }
    get degree() {
      return this.track ?? 0;
    }
    set degree(v) {
      this.track = v;
    }
    movingAxis() {
      return Math.abs(this.vx) >= Math.abs(this.vy) ? "x" : "y";
    }
    /**
     * Advance the geodesic reading head by `dt` seconds on `surface` (`manifold-core` Surface).
     * Integrates tangential acceleration `acc` and `damping`, then transports position and
     * velocity along the straightest geodesic across any number of chart seams via `surface.stepHead`.
     */
    step(surface, dt, acc = null, damping = 0, maxSpeed = Infinity) {
      if (acc) {
        this.vx += acc[0] * dt;
        this.vy += acc[1] * dt;
      }
      if (damping > 0) {
        const f = Math.max(0, 1 - damping * dt);
        this.vx *= f;
        this.vy *= f;
      }
      const sp = Math.hypot(this.vx, this.vy);
      if (sp > maxSpeed) {
        const k = maxSpeed / sp;
        this.vx *= k;
        this.vy *= k;
      }
      return surface.stepHead(this, dt, { maxSteps: 32 });
    }
  };

  // src/ink/curves.js
  function parseSVGPath(d) {
    const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
    const cmds = [];
    let i = 0;
    let cmd = null;
    let cx = 0;
    let cy = 0;
    let sx = 0;
    let sy = 0;
    let lastCtrl = null;
    const num = () => parseFloat(tokens[i++]);
    const isNum = () => i < tokens.length && !/[a-zA-Z]/.test(tokens[i]);
    while (i < tokens.length) {
      if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
      const rel = cmd === cmd.toLowerCase();
      const C = cmd.toUpperCase();
      const px = () => rel ? cx : 0;
      const py = () => rel ? cy : 0;
      switch (C) {
        case "M": {
          cx = px() + num();
          cy = py() + num();
          sx = cx;
          sy = cy;
          cmds.push({ type: "M", x: cx, y: cy });
          cmd = rel ? "l" : "L";
          lastCtrl = null;
          break;
        }
        case "L": {
          cx = px() + num();
          cy = py() + num();
          cmds.push({ type: "L", x: cx, y: cy });
          lastCtrl = null;
          break;
        }
        case "H": {
          cx = px() + num();
          cmds.push({ type: "L", x: cx, y: cy });
          lastCtrl = null;
          break;
        }
        case "V": {
          cy = py() + num();
          cmds.push({ type: "L", x: cx, y: cy });
          lastCtrl = null;
          break;
        }
        case "C": {
          const x1 = px() + num(), y1 = py() + num(), x2 = px() + num(), y2 = py() + num();
          cx = px() + num();
          cy = py() + num();
          cmds.push({ type: "C", x1, y1, x2, y2, x: cx, y: cy });
          lastCtrl = [x2, y2];
          break;
        }
        case "S": {
          const x1 = lastCtrl ? 2 * cx - lastCtrl[0] : cx;
          const y1 = lastCtrl ? 2 * cy - lastCtrl[1] : cy;
          const x2 = px() + num(), y2 = py() + num();
          cx = px() + num();
          cy = py() + num();
          cmds.push({ type: "C", x1, y1, x2, y2, x: cx, y: cy });
          lastCtrl = [x2, y2];
          break;
        }
        case "Q": {
          const x1 = px() + num(), y1 = py() + num();
          cx = px() + num();
          cy = py() + num();
          cmds.push({ type: "Q", x1, y1, x: cx, y: cy });
          lastCtrl = [x1, y1];
          break;
        }
        case "T": {
          const x1 = lastCtrl ? 2 * cx - lastCtrl[0] : cx;
          const y1 = lastCtrl ? 2 * cy - lastCtrl[1] : cy;
          cx = px() + num();
          cy = py() + num();
          cmds.push({ type: "Q", x1, y1, x: cx, y: cy });
          lastCtrl = [x1, y1];
          break;
        }
        case "A": {
          num();
          num();
          num();
          num();
          num();
          cx = px() + num();
          cy = py() + num();
          cmds.push({ type: "L", x: cx, y: cy });
          lastCtrl = null;
          break;
        }
        case "Z": {
          cmds.push({ type: "Z" });
          cx = sx;
          cy = sy;
          lastCtrl = null;
          break;
        }
        default:
          throw new Error(`unsupported SVG path command ${cmd}`);
      }
      if (C === "Z" && isNum()) cmd = rel ? "l" : "L";
    }
    return cmds;
  }
  function contoursFromCommands(commands, { step = 1, flipY = false, curveSegments = 12 } = {}) {
    const contours = [];
    let cur = null;
    const push2 = (x, y) => cur.points.push([x, flipY ? -y : y]);
    const flush = () => {
      if (cur && cur.points.length > 1) contours.push(cur);
      cur = null;
    };
    let last = [0, 0];
    for (const c of commands) {
      switch (c.type) {
        case "M":
          flush();
          cur = { points: [], closed: false };
          push2(c.x, c.y);
          last = [c.x, c.y];
          break;
        case "L":
          if (!cur) cur = { points: [[last[0], flipY ? -last[1] : last[1]]], closed: false };
          push2(c.x, c.y);
          last = [c.x, c.y];
          break;
        case "C":
          for (let k = 1; k <= curveSegments; k++) {
            const t = k / curveSegments;
            const p = cubic(last, [c.x1, c.y1], [c.x2, c.y2], [c.x, c.y], t);
            push2(p[0], p[1]);
          }
          last = [c.x, c.y];
          break;
        case "Q":
          for (let k = 1; k <= curveSegments; k++) {
            const t = k / curveSegments;
            const p = quadratic(last, [c.x1, c.y1], [c.x, c.y], t);
            push2(p[0], p[1]);
          }
          last = [c.x, c.y];
          break;
        case "Z":
          if (cur) {
            cur.closed = true;
            flush();
          }
          break;
        default:
          break;
      }
    }
    flush();
    return contours.map((ct) => resampleContour(ct, step)).filter((ct) => ct.points.length > 1);
  }
  function cubic(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
    ];
  }
  function quadratic(p0, p1, p2, t) {
    const u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
  }
  function polylineLength(points, closed = false) {
    let L = 0;
    for (let i = 1; i < points.length; i++)
      L += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    if (closed && points.length > 1) {
      const a = points[points.length - 1];
      const b = points[0];
      L += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    return L;
  }
  function resampleContour({ points, closed }, step) {
    const pts = dedupe(points);
    if (pts.length < 2) return { points: pts, closed };
    const src = closed ? [...pts, pts[0]] : pts;
    const L = polylineLength(src);
    const n = Math.max(closed ? 3 : 2, Math.round(L / step));
    const h = L / (closed ? n : n - 1);
    const out = [src[0]];
    let seg = 0;
    let acc = 0;
    let segLen = dist(src[0], src[1]);
    const count = closed ? n : n - 1;
    for (let k = 1; k <= count; k++) {
      let remaining = h;
      while (remaining > segLen - acc - 1e-12 && seg < src.length - 2) {
        remaining -= segLen - acc;
        seg++;
        acc = 0;
        segLen = dist(src[seg], src[seg + 1]);
      }
      acc += remaining;
      const t = segLen > 0 ? Math.min(1, acc / segLen) : 1;
      const a = src[seg];
      const b = src[seg + 1];
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    if (closed) out.pop();
    return { points: out, closed };
  }
  function dedupe(points) {
    const out = [];
    for (const p of points) {
      const q = out[out.length - 1];
      if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-12) out.push(p);
    }
    return out;
  }
  function dist(a, b) {
    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  function contoursBBox(contours) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const c of contours)
      for (const [x, y] of c.points) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    return {
      minX,
      minY,
      maxX,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2
    };
  }
  function transformContours(contours, { dx = 0, dy = 0, scale = 1 } = {}) {
    return contours.map((c) => ({
      closed: c.closed,
      points: c.points.map(([x, y]) => [(x + dx) * scale, (y + dy) * scale])
    }));
  }
  function turningAngles(points, closed = false) {
    const n = points.length;
    const out = [];
    const dirAt = (i) => {
      const a = points[i];
      const b = points[(i + 1) % n];
      return Math.atan2(b[1] - a[1], b[0] - a[0]);
    };
    const upto = closed ? n : n - 2;
    for (let i = 0; i < upto; i++) {
      const d0 = dirAt(i);
      const d1 = dirAt((i + 1) % n);
      let dt = d1 - d0;
      while (dt > Math.PI) dt -= 2 * Math.PI;
      while (dt < -Math.PI) dt += 2 * Math.PI;
      out.push(dt);
    }
    return out;
  }
  function circleContour(radius, n = 64, cx = 0, cy = 0) {
    const points = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * 2 * Math.PI;
      points.push([cx + radius * Math.cos(a), cy + radius * Math.sin(a)]);
    }
    return { points, closed: true };
  }
  function rectContour(w, h, cx = 0, cy = 0) {
    return {
      points: [
        [cx - w / 2, cy - h / 2],
        [cx + w / 2, cy - h / 2],
        [cx + w / 2, cy + h / 2],
        [cx - w / 2, cy + h / 2]
      ],
      closed: true
    };
  }
  var LSYSTEMS = {
    koch: { axiom: "F", rules: { F: "F+F-F-F+F" }, angle: 90, iterations: 3 },
    snowflake: { axiom: "F--F--F", rules: { F: "F+F--F+F" }, angle: 60, iterations: 3 },
    dragon: { axiom: "F", rules: { F: "F+G", G: "F-G" }, angle: 90, iterations: 10 },
    hilbert: { axiom: "A", rules: { A: "+BF-AFA-FB+", B: "-AF+BFB+FA-" }, angle: 90, iterations: 4 },
    gosper: { axiom: "F", rules: { F: "F+G++G-F--FF-G+", G: "-F+GG++G+F--F-G" }, angle: 60, iterations: 3 },
    sierpinski: { axiom: "F-G-G", rules: { F: "F-G+F+G-F", G: "GG" }, angle: 120, iterations: 4 },
    plant: { axiom: "X", rules: { X: "F+[[X]-X]-F[-FX]+X", F: "FF" }, angle: 25, iterations: 4 },
    bush: { axiom: "F", rules: { F: "FF-[-F+F+F]+[+F-F-F]" }, angle: 22.5, iterations: 3 }
  };
  function expandLSystem(axiom, rules, iterations) {
    let s = axiom;
    for (let i = 0; i < iterations; i++) {
      let next = "";
      for (const ch of s) next += rules[ch] ?? ch;
      s = next;
    }
    return s;
  }
  function lsystemContours({ axiom, rules, angle, iterations, step = 1, startAngle = 0 }) {
    const s = expandLSystem(axiom, rules, iterations);
    const a = angle * Math.PI / 180;
    const contours = [];
    const stack = [];
    let x = 0;
    let y = 0;
    let h = startAngle * Math.PI / 180;
    let cur = [[x, y]];
    const flush = () => {
      if (cur.length > 1) contours.push({ points: cur, closed: false });
      cur = [[x, y]];
    };
    for (const ch of s) {
      switch (ch) {
        case "F":
        case "G":
          x += step * Math.cos(h);
          y += step * Math.sin(h);
          cur.push([x, y]);
          break;
        case "f":
          x += step * Math.cos(h);
          y += step * Math.sin(h);
          flush();
          break;
        case "+":
          h += a;
          break;
        case "-":
          h -= a;
          break;
        case "|":
          h += Math.PI;
          break;
        case "[":
          stack.push([x, y, h]);
          break;
        case "]":
          [x, y, h] = stack.pop() ?? [x, y, h];
          flush();
          break;
        default:
          break;
      }
    }
    flush();
    return contours;
  }

  // src/ink/imprint.js
  function makeFrame(anchor, heading = [1, 0], scale = 1, hand = 1) {
    return { anchor: { faceId: anchor.faceId, x: anchor.x, y: anchor.y }, heading: norm2(heading), scale, hand };
  }
  var handOf = (M) => det2(M) < 0 ? -1 : 1;
  function frameVector(frame, x, y) {
    const h = frame.heading;
    const p = perp2(h);
    const s = frame.hand ?? 1;
    const v = [x * h[0] + s * y * p[0], x * h[1] + s * y * p[1]];
    const len = Math.hypot(v[0], v[1]) * frame.scale;
    return { dir: len > 0 ? norm2(v) : [h[0], h[1]], len };
  }
  function rotateFrame(frame, angle) {
    return { ...frame, heading: apply2(rot2((frame.hand ?? 1) * angle), frame.heading) };
  }
  function scaleFrame(frame, factor) {
    return { ...frame, scale: frame.scale * factor };
  }
  function translateFrame(surface, frame, dx, dy) {
    const { dir, len } = frameVector(frame, dx, dy);
    if (len === 0) return frame;
    const r = surface.trace(frame.anchor, dir, len);
    const hand = (frame.hand ?? 1) * handOf(r.M);
    let heading;
    if (r.events.some((e) => e.type === "boundary")) {
      const cosA = dir[0] * frame.heading[0] + dir[1] * frame.heading[1];
      const sinA = (frame.hand ?? 1) * (dir[0] * frame.heading[1] - dir[1] * frame.heading[0]);
      heading = norm2([r.dir[0] * cosA - hand * r.dir[1] * sinA, r.dir[1] * cosA + hand * r.dir[0] * sinA]);
    } else {
      heading = norm2(apply2(r.M, frame.heading));
    }
    return {
      anchor: r.end,
      heading,
      scale: frame.scale,
      hand
    };
  }
  function frameFromPoint(surface, point, heading3 = [1, 0, 0], scale = 1) {
    const f = surface.faceById(point.faceId);
    let h = [dot3(heading3, f.u), dot3(heading3, f.v)];
    if (Math.hypot(h[0], h[1]) < 1e-9) h = [1, 0];
    return makeFrame(point, h, scale);
  }
  function imprint(surface, contours, frame, mode = "turtle", opts = {}) {
    const fn = { turtle: imprintTurtle, exp: imprintExp, fermi: imprintFermi, projection: imprintProjection }[mode];
    if (!fn) throw new Error(`unknown imprint mode ${mode}`);
    const out = contours.map((c) => {
      const points = fn(surface, c, frame, opts).filter(Boolean);
      if (mode === "turtle" && c.closed && points.length > 2) {
        return { points, closed: false, planar: c, gap: closureGap(surface, points), returnsToStart: true };
      }
      return { points, closed: c.closed, planar: c, gap: 0 };
    });
    return { mode, frame, contours: out };
  }
  function imprintTurtle(surface, contour, frame) {
    return traceTurtle(surface, contour, frame).points;
  }
  function traceTurtle(surface, contour, frame) {
    const pts = contour.points;
    if (pts.length === 0) return { points: [], traces: [], placement: null };
    const first = frameVector(frame, pts[0][0], pts[0][1]);
    const r0 = surface.trace(frame.anchor, first.dir, first.len);
    const out = [r0.end];
    const traces = [];
    if (pts.length < 2) return { points: out, traces, placement: r0 };
    let hand = (frame.hand ?? 1) * handOf(r0.M);
    const h = norm2(apply2(r0.M, frame.heading));
    const seg0 = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]];
    const a0 = Math.atan2(seg0[1], seg0[0]);
    let dir = apply2(rot2(hand * a0), h);
    const closedPts = contour.closed ? [...pts, pts[0]] : pts;
    const turns = turningAngles(pts, contour.closed);
    let cur = r0.end;
    for (let i = 1; i < closedPts.length; i++) {
      const a = closedPts[i - 1];
      const b = closedPts[i];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) * frame.scale;
      const r = surface.trace(cur, dir, len);
      traces.push(r);
      cur = r.end;
      dir = r.dir;
      hand *= handOf(r.M);
      out.push(cur);
      const turn = turns[i - 1];
      if (turn !== void 0) dir = apply2(rot2(hand * turn), dir);
    }
    return { points: out, traces, placement: r0 };
  }
  function imprintExp(surface, contour, frame) {
    return contour.points.map(([x, y]) => {
      const { dir, len } = frameVector(frame, x, y);
      return surface.trace(frame.anchor, dir, len).end;
    });
  }
  function imprintFermi(surface, contour, frame) {
    const cache = /* @__PURE__ */ new Map();
    return contour.points.map(([x, y]) => {
      const key = x.toFixed(9);
      let base = cache.get(key);
      if (!base) {
        const sx = Math.sign(x) || 1;
        const r1 = surface.trace(
          frame.anchor,
          sx > 0 ? frame.heading : [-frame.heading[0], -frame.heading[1]],
          Math.abs(x) * frame.scale
        );
        const H = sx > 0 ? r1.dir : [-r1.dir[0], -r1.dir[1]];
        base = { point: r1.end, heading: H, hand: (frame.hand ?? 1) * handOf(r1.M) };
        cache.set(key, base);
      }
      if (y === 0) return base.point;
      const p = perp2(base.heading);
      const d = y * base.hand > 0 ? p : [-p[0], -p[1]];
      return surface.trace(base.point, d, Math.abs(y) * frame.scale).end;
    });
  }
  function imprintProjection(surface, contour, frame, { direction = null, offset = null } = {}) {
    const f = surface.faceById(frame.anchor.faceId);
    const P0 = surface.to3D(frame.anchor);
    const N = f.n;
    const e1 = norm3(add3(scl3(f.u, frame.heading[0]), scl3(f.v, frame.heading[1])));
    const e2 = scl3(cross3(N, e1), frame.hand ?? 1);
    const dir = direction ? norm3(direction) : scl3(N, -1);
    const back = offset ?? 4 * (surface.boundingRadius ?? (surface.boundingRadius = boundingRadius(surface)));
    return contour.points.map(([x, y]) => {
      const onPlane = add3(P0, add3(scl3(e1, x * frame.scale), scl3(e2, y * frame.scale)));
      const origin = sub3(onPlane, scl3(dir, back));
      const hit = surface.raycast(origin, dir);
      return hit ? { faceId: hit.faceId, x: hit.x, y: hit.y } : null;
    });
  }
  function boundingRadius(surface) {
    let r = 0;
    for (const f of surface.faces) for (const v of f.verts3 ?? []) r = Math.max(r, len3(v));
    return r || 1;
  }
  function closureGap(surface, points) {
    const a = points[points.length - 1];
    const b = points[0];
    const d = surface.distance(a, b, {
      maxR: 8 * (surface.maxFaceSize ?? (surface.maxFaceSize = Math.max(...surface.faces.map((f) => f.size))))
    });
    if (Number.isFinite(d)) return d;
    return len3(sub3(surface.to3D(a), surface.to3D(b)));
  }
  function liftContour(surface, points, closed = false) {
    const n = points.length;
    const out = [];
    for (let i = 0; i < n; i++) {
      const p = points[i];
      const prev = i > 0 ? points[i - 1] : closed ? points[n - 1] : null;
      const next = i < n - 1 ? points[i + 1] : closed ? points[0] : null;
      const pos = surface.to3D(p);
      const normal = surface.normalAt(p);
      let tangent2 = null;
      let kappaG = 0;
      let lenPrev = 0;
      let lenNext = 0;
      const lNext = next ? surface.logMap(p, next) : null;
      const lPrev = prev ? surface.logMap(p, prev) : null;
      if (lNext) {
        tangent2 = lNext.dir;
        lenNext = lNext.distance;
      }
      if (lPrev) {
        lenPrev = lPrev.distance;
        if (!tangent2) tangent2 = [-lPrev.dir[0], -lPrev.dir[1]];
      }
      if (lNext && lPrev) {
        const inDir = [-lPrev.dir[0], -lPrev.dir[1]];
        const turn = Math.atan2(
          inDir[0] * lNext.dir[1] - inDir[1] * lNext.dir[0],
          inDir[0] * lNext.dir[0] + inDir[1] * lNext.dir[1]
        );
        kappaG = turn / (0.5 * (lenPrev + lenNext) || 1);
      }
      let kappaN = 0;
      let tauG = 0;
      let T = [0, 0, 0];
      if (tangent2) {
        const c = surface.curvatureAt(p, tangent2);
        kappaN = c.kn;
        tauG = c.tauG;
        const f = surface.faceById(p.faceId);
        T = norm3(add3(scl3(f.u, tangent2[0]), scl3(f.v, tangent2[1])));
      }
      out.push({ point: p, position: pos, normal, tangent: T, kappaG, kappaN, tauG });
    }
    return out;
  }

  // src/physics/particles.js
  var ParticleSystem = class {
    constructor(surface, { drag = 0.1, maxSpeed = Infinity, temperature = 0, trail = 0, seed = 1 } = {}) {
      this.surface = surface;
      this.particles = [];
      this.forces = [];
      this.drag = drag;
      this.maxSpeed = maxSpeed;
      this.temperature = temperature;
      this.trailLength = trail;
      this.time = 0;
      this._rng = mulberry32(seed);
      this._nextId = 0;
    }
    random() {
      return this._rng();
    }
    add(point, velocity = [0, 0], props = {}) {
      const p = {
        id: this._nextId++,
        faceId: point.faceId,
        x: point.x,
        y: point.y,
        vx: velocity[0],
        vy: velocity[1],
        m: 1,
        fx: 0,
        fy: 0,
        trail: [],
        ...props
      };
      this.particles.push(p);
      return p;
    }
    // n particles uniformly by area (face picked ∝ area, uniform barycentric point)
    addRandom(n, props = {}) {
      const faces = this.surface.faces;
      const cum = [];
      let total = 0;
      for (const f of faces) {
        total += f.area ?? 1;
        cum.push(total);
      }
      const out = [];
      for (let k = 0; k < n; k++) {
        const r = this.random() * total;
        let lo = 0;
        let hi = cum.length - 1;
        while (lo < hi) {
          const mid = lo + hi >> 1;
          if (cum[mid] < r) lo = mid + 1;
          else hi = mid;
        }
        let a = this.random();
        let b = this.random();
        if (a + b > 1) {
          a = 1 - a;
          b = 1 - b;
        }
        const pt = this.surface.fromBarycentric(faces[lo].id, [1 - a - b, a, b]);
        out.push(this.add(pt, [0, 0], props));
      }
      return out;
    }
    clear() {
      this.particles.length = 0;
    }
    addForce(force) {
      this.forces.push(force);
      return force;
    }
    removeForce(force) {
      this.forces = this.forces.filter((f) => f !== force);
    }
    // faceId -> particles currently on it (rebuilt each step; pair forces use it)
    bucketByFace() {
      const map = /* @__PURE__ */ new Map();
      for (const p of this.particles) {
        let arr = map.get(p.faceId);
        if (!arr) map.set(p.faceId, arr = []);
        arr.push(p);
      }
      this.buckets = map;
      return map;
    }
    step(dt, substeps = 1) {
      const h = dt / substeps;
      for (let s = 0; s < substeps; s++) this._substep(h);
    }
    _substep(h) {
      const ps = this.particles;
      for (const p of ps) {
        p.fx = 0;
        p.fy = 0;
      }
      this.bucketByFace();
      for (const force of this.forces) force.apply(this, h);
      const kick = this.temperature * Math.sqrt(h);
      const keep = Math.exp(-this.drag * h);
      for (const p of ps) {
        if (p.fixed) continue;
        p.vx = (p.vx + p.fx / p.m * h) * keep;
        p.vy = (p.vy + p.fy / p.m * h) * keep;
        if (kick > 0) {
          p.vx += kick * gauss(this._rng);
          p.vy += kick * gauss(this._rng);
        }
        const sp = Math.hypot(p.vx, p.vy);
        if (sp > this.maxSpeed) {
          p.vx *= this.maxSpeed / sp;
          p.vy *= this.maxSpeed / sp;
        }
        if (sp < 1e-14) continue;
        const r = this.surface.trace(p, [p.vx / sp, p.vy / sp], sp * h);
        p.faceId = r.end.faceId;
        p.x = r.end.x;
        p.y = r.end.y;
        p.vx = r.dir[0] * sp;
        p.vy = r.dir[1] * sp;
        p.lastEvents = r.events.length ? r.events : null;
        if (this.trailLength > 0) {
          for (const point of r.polyline) {
            const q = this.surface.to3D(point);
            const last = p.trail.at(-1);
            if (!last || Math.hypot(q[0] - last[0], q[1] - last[1], q[2] - last[2]) > 1e-12) p.trail.push(q);
          }
          if (p.trail.length > this.trailLength) p.trail.splice(0, p.trail.length - this.trailLength);
        }
      }
      this.time += h;
    }
    // k-nearest-neighbour graph by SURFACE distance within maxDist. Returns [{ a, b, d, dir }] with one record
    // per unordered pair, oriented from the lower id (dir = unit vector a->b in a's chart frame).
    neighbourGraph(k, maxDist) {
      const ps = this.particles;
      const cand = new Map(ps.map((p) => [p.id, []]));
      this.bucketByFace();
      this.forEachNeighbour(maxDist, (p, q, v, d) => {
        cand.get(p.id).push({ q, d, v });
      });
      const pairs = /* @__PURE__ */ new Map();
      for (const p of ps) {
        const list = cand.get(p.id).sort((x, y) => x.d - y.d).slice(0, k);
        for (const { q, d, v } of list) {
          const key = p.id < q.id ? `${p.id}:${q.id}` : `${q.id}:${p.id}`;
          const prev = pairs.get(key);
          if (!prev || prev.a.id > prev.b.id && p.id < q.id)
            pairs.set(key, { a: p, b: q, d, dir: [v[0] / d, v[1] / d] });
        }
      }
      return [...pairs.values()];
    }
    kineticEnergy() {
      let e = 0;
      for (const p of this.particles) e += 0.5 * p.m * (p.vx * p.vx + p.vy * p.vy);
      return e;
    }
    // For every particle, neighbours within geodesic radius R with the separation vector in the
    // particle's chart frame: callback(p, q, vec, dist). Uses the geodesic disk around p's face, keeping only
    // faces reached by straight rays (develop's `straight` option), so a disk that curls back on a saddle
    // cannot report far-away particles as close.
    forEachNeighbour(R, callback) {
      const buckets = this.buckets ?? this.bucketByFace();
      const S = this.surface;
      S.maxFaceSize ?? (S.maxFaceSize = Math.max(...S.faces.map((f) => f.size)));
      const dense = S.faces.length > 3e3;
      const effR = dense ? Math.min(R, 1.6) : R;
      const diskR = effR + S.maxFaceSize + (dense ? 0.18 : 0);
      for (const p of this.particles) {
        let disk = dense ? p._disk : null;
        let pp = disk && disk.R === diskR ? disk.toPlane(p) : null;
        if (!pp || Math.hypot(pp[0], pp[1]) > 0.18) {
          disk = S.develop(p.faceId, diskR, { straight: true });
          if (dense) p._disk = disk;
          pp = disk.toPlane(p);
        }
        const sameRoot = disk.faceId === p.faceId;
        for (const fid of disk.order) {
          const arr = buckets.get(fid);
          if (!arr) continue;
          for (const q of arr) {
            if (q === p) continue;
            const qq = disk.toPlane(q);
            const vx = qq[0] - pp[0];
            const vy = qq[1] - pp[1];
            const d = Math.hypot(vx, vy);
            if (d <= effR) {
              const vec = sameRoot ? [vx, vy] : disk.toChartDir(p.faceId, [vx, vy]);
              if (vec) callback(p, q, vec, d, disk);
            }
          }
        }
      }
    }
  };
  function pairForce({ radius = 1, strength = 1, law = "inverseSquare", soft = 1e-3 } = {}) {
    const mag = {
      inverseSquare: (d) => 1 / (d * d),
      inverse: (d) => 1 / d,
      linear: (d) => Math.max(0, 1 - d / radius)
    }[law];
    return {
      kind: "pair",
      radius,
      strength,
      law,
      apply(sys) {
        sys.forEachNeighbour(radius, (p, q, v, d) => {
          const dd = Math.max(d, soft);
          const f = strength * mag(dd) / dd;
          p.fx -= f * v[0];
          p.fy -= f * v[1];
        });
      }
    };
  }
  function springForce(links, { k = 1, searchRadius = null } = {}) {
    return {
      kind: "spring",
      links,
      apply(sys) {
        const S = sys.surface;
        for (const L of links) {
          const { a, b } = L;
          const l = S.logMap(a, b, searchRadius ? { maxR: searchRadius } : {});
          if (!l) continue;
          const stretch = l.distance - L.rest;
          const kk = L.k ?? k;
          const f = kk * stretch;
          a.fx += f * l.dir[0];
          a.fy += f * l.dir[1];
          const db = l.disk.toChartDir(b.faceId, l.dir);
          if (db) {
            b.fx -= f * db[0];
            b.fy -= f * db[1];
          }
        }
      }
    };
  }
  function uniformField(g3) {
    return {
      kind: "uniform",
      g3,
      apply(sys) {
        for (const p of sys.particles) {
          const f = sys.surface.faceById(p.faceId);
          p.fx += p.m * (g3[0] * f.u[0] + g3[1] * f.u[1] + g3[2] * f.u[2]);
          p.fy += p.m * (g3[0] * f.v[0] + g3[1] * f.v[1] + g3[2] * f.v[2]);
        }
      }
    };
  }
  function customForce(fn) {
    return {
      kind: "custom",
      apply(sys, h) {
        for (const p of sys.particles) {
          const f = fn(p, sys.surface, h);
          if (!f) continue;
          p.fx += f[0];
          p.fy += f[1];
        }
      }
    };
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = a + 1831565813 >>> 0;
      let t = a;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function gauss(rng) {
    const u = 1 - rng();
    const v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  // src/physics/life.js
  function parseLifeRule(text) {
    const m = /^\s*B(\d*)\s*\/\s*S(\d*)\s*$/i.exec(text);
    if (!m) return null;
    const set = (s) => new Set([...s].map(Number));
    return { born: set(m[1]), survive: set(m[2]), text: `B${m[1]}/S${m[2]}` };
  }
  function lifeStep(alive, adjacency, rule, out = new Uint8Array(alive.length)) {
    for (let c = 0; c < alive.length; c++) {
      let n = 0;
      for (const d of adjacency[c]) n += alive[d];
      out[c] = alive[c] ? rule.survive.has(n) ? 1 : 0 : rule.born.has(n) ? 1 : 0;
    }
    return out;
  }
  var LIFE_PATTERNS = {
    // lightweight spaceship travelling towards +i (period 4, 2 cells per period)
    lwss: [
      [0, 0],
      [3, 0],
      [4, 1],
      [0, 2],
      [4, 2],
      [1, 3],
      [2, 3],
      [3, 3],
      [4, 3]
    ],
    glider: [
      [1, 0],
      [2, 1],
      [0, 2],
      [1, 2],
      [2, 2]
    ],
    rpentomino: [
      [1, 0],
      [2, 0],
      [0, 1],
      [1, 1],
      [1, 2]
    ]
  };

  // src/canvas/placement.js
  function validatedFrame(surface, frame) {
    const anchor = frame?.anchor, heading = frame?.heading;
    if (!anchor || !surface.faceById(anchor.faceId) || !Number.isFinite(anchor.x) || !Number.isFinite(anchor.y) || !surface.contains(anchor.faceId, anchor.x, anchor.y)) {
      throw new Error("A placement anchor inside a surface face is required");
    }
    if (!Array.isArray(heading) || heading.length !== 2 || !heading.every(Number.isFinite) || !Number.isFinite(Math.hypot(...heading)) || Math.hypot(...heading) === 0 || !Number.isFinite(frame.scale) || frame.scale <= 0 || ![1, -1].includes(frame.hand ?? 1)) throw new Error("Placement requires a nonzero heading, positive scale and hand \xB11");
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
      m[r],
      m[4 + r],
      m[8 + r],
      m[12 + r],
      ...r === 0 ? [1, 0, 0, 0] : r === 1 ? [0, 1, 0, 0] : r === 2 ? [0, 0, 1, 0] : [0, 0, 0, 1]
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
  function unprojectRay(mvMatrix, pMatrix, ndcX, ndcY) {
    if (!mvMatrix || !pMatrix || mvMatrix.length < 16 || pMatrix.length < 16) {
      throw new Error("unprojectRay requires 4x4 ModelView and Projection matrices");
    }
    if (!Number.isFinite(ndcX) || !Number.isFinite(ndcY)) {
      throw new Error("unprojectRay requires finite NDC coordinates");
    }
    const invPM = inv4(mul4(pMatrix, mvMatrix));
    if (!invPM) throw new Error("Singular camera/projection matrix in unprojectRay");
    const near = unprojectPoint(invPM, ndcX, ndcY, -1);
    const far = unprojectPoint(invPM, ndcX, ndcY, 1);
    const rightPt = unprojectPoint(invPM, ndcX + 0.1, ndcY, -1);
    const upPt = unprojectPoint(invPM, ndcX, ndcY + 0.1, -1);
    return {
      origin: near,
      direction: norm3(sub3(far, near)),
      right: norm3(sub3(rightPt, near)),
      up: norm3(sub3(upPt, near))
    };
  }
  var SurfacePlacement = class _SurfacePlacement {
    constructor(surface, frame) {
      this.surface = surface;
      this._frame = validatedFrame(surface, frame);
    }
    static fromRay(surface, { origin, direction, heading = [1, 0, 0], scale = 1 }) {
      for (const vector of [origin, direction, heading]) {
        if (!Array.isArray(vector) || vector.length !== 3 || !vector.every(Number.isFinite) || !Number.isFinite(Math.hypot(...vector))) throw new Error("Placement ray and heading require finite 3-vectors");
      }
      if (!Math.hypot(...direction) || !Math.hypot(...heading)) throw new Error("Placement directions must be nonzero");
      const hit = surface.raycast(origin, direction);
      if (!hit) throw new Error("Placement ray missed the surface");
      const face = surface.faceById(hit.faceId);
      if (Math.hypot(dot3(heading, face.u), dot3(heading, face.v)) <= 1e-12 * Math.hypot(...heading)) {
        throw new Error("Placement heading has no tangent component at the ray hit");
      }
      const frame = frameFromPoint(surface, hit, heading, scale);
      frame.hand = dot3(face.n, direction) > 0 ? -1 : 1;
      return new _SurfacePlacement(surface, frame);
    }
    static fromHit(surface, hit, { heading = [1, 0, 0], scale = 1 } = {}) {
      if (!hit || !surface.faceById(hit.faceId)) throw new Error("A valid surface raycast hit is required");
      return new _SurfacePlacement(surface, frameFromPoint(surface, hit, heading, scale));
    }
    get frame() {
      return structuredClone(this._frame);
    }
    // Handedness of the frame (±1): flips after an odd number of orientation-reversing seam
    // crossings (Möbius band, Klein bottle) — mirrored content when -1.
    get hand() {
      return this._frame.hand ?? 1;
    }
    advance(distance2) {
      if (!Number.isFinite(distance2)) throw new Error("Motion distance must be finite");
      const frame = this._frame;
      const sign = distance2 < 0 ? -1 : 1;
      const result = this.surface.trace(frame.anchor, frame.heading.map((v) => sign * v), Math.abs(distance2));
      if (result.events.length) throw new Error(`Placement motion encountered ${result.events[0].type}; state was not advanced`);
      this._frame = validatedFrame(this.surface, {
        ...frame,
        anchor: result.end,
        heading: apply2(result.M, frame.heading),
        hand: frame.hand * (det2(result.M) < 0 ? -1 : 1)
      });
      return this;
    }
    translate(dx, dy) {
      if (!Number.isFinite(dx) || !Number.isFinite(dy)) throw new Error("Translation offsets must be finite");
      this._frame = validatedFrame(this.surface, translateFrame(this.surface, this._frame, dx, dy));
      return this;
    }
    rotate(angle) {
      if (!Number.isFinite(angle)) throw new Error("Rotation angle must be finite");
      this._frame = validatedFrame(this.surface, rotateFrame(this._frame, angle));
      return this;
    }
    setScale(scale) {
      if (!Number.isFinite(scale) || scale <= 0) throw new Error("Placement scale must be positive and finite");
      this._frame = validatedFrame(this.surface, { ...this._frame, scale });
      return this;
    }
  };

  // src/canvas/patch.js
  function clip(polygon, value) {
    const out = [];
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i], b = polygon[(i + 1) % polygon.length];
      const da = value(a), db = value(b);
      if (da >= 0) out.push(a);
      if (da < 0 !== db < 0) {
        const t = da / (da - db);
        out.push({
          uv: a.uv.map((v, k) => v + t * (b.uv[k] - v)),
          position: a.position.map((v, k) => v + t * (b.position[k] - v)),
          depth: a.depth + t * (b.depth - a.depth)
        });
      }
    }
    return out;
  }
  var area = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
  function collectBorderSegments(polygon, faceId, out) {
    const eps = 1e-6;
    for (let i = 0; i < polygon.length; i++) {
      const A = polygon[i], B = polygon[(i + 1) % polygon.length];
      let side = null;
      if (Math.abs(A.uv[1]) < eps && Math.abs(B.uv[1]) < eps) side = "top";
      else if (Math.abs(1 - A.uv[1]) < eps && Math.abs(1 - B.uv[1]) < eps) side = "bottom";
      else if (Math.abs(A.uv[0]) < eps && Math.abs(B.uv[0]) < eps) side = "left";
      else if (Math.abs(1 - A.uv[0]) < eps && Math.abs(1 - B.uv[0]) < eps) side = "right";
      if (side && Math.hypot(...sub3(B.position, A.position)) > 1e-7) {
        out.push({ faceId, side, a: [...A.position], b: [...B.position] });
      }
    }
  }
  function surfacePatch(surface, inputFrame, { width, height = width, mode = "unfold", depth = width / 2 } = {}) {
    const frame = validatedFrame(surface, inputFrame);
    if (![width, height, depth].every((v) => Number.isFinite(v) && v > 0)) throw new Error("Patch dimensions and depth must be positive finite surface lengths");
    const isGeodesic = mode === "geodesic" || mode === "unfold-relaxed";
    if (!["unfold", "projection"].includes(mode) && !isGeodesic) {
      throw new Error("Image patches support unfold or projection (or geodesic) mapping");
    }
    const root = surface.faceById(frame.anchor.faceId);
    const center = surface.to3D(frame.anchor), h = frame.heading, hand = frame.hand;
    const xAxis = add3(scl3(root.u, h[0]), scl3(root.v, h[1]));
    const yAxis = scl3(add3(scl3(root.u, -h[1]), scl3(root.v, h[0])), hand);
    const disk = mode === "unfold" || isGeodesic ? surface.develop(root.id, Math.hypot(width, height) + root.size) : null;
    const triangles = [], borderSegments = [], vertexUV = /* @__PURE__ */ new Map();
    const candidates = disk ? disk.order.map((id) => surface.faceById(id)) : surface.faces;
    for (const face of candidates) {
      if (mode === "projection" && dot3(face.n, root.n) <= 1e-6) continue;
      const mapped = face.verts3.map((position, i) => {
        let x, y;
        if (disk) {
          const p = applyRigid(disk.maps.get(face.id), face.verts2[i]);
          const a = disk.toPlane(frame.anchor), dx = p[0] - a[0], dy = p[1] - a[1];
          x = dx * h[0] + dy * h[1];
          y = hand * (-dx * h[1] + dy * h[0]);
        } else {
          const d = sub3(position, center);
          x = dot3(d, xAxis);
          y = dot3(d, yAxis);
        }
        return { position: [...position], uv: [0.5 + x / width, 0.5 - y / height], depth: dot3(sub3(position, center), root.n) };
      });
      let polygon = mapped;
      for (const boundary of [(v) => v.uv[0], (v) => 1 - v.uv[0], (v) => v.uv[1], (v) => 1 - v.uv[1]]) polygon = clip(polygon, boundary);
      if (!disk) for (const boundary of [(v) => depth - v.depth, (v) => depth + v.depth]) polygon = clip(polygon, boundary);
      if (polygon.length < 3) continue;
      const pieces = [];
      for (let i = 1; i < polygon.length - 1; i++) {
        const vertices = [polygon[0], polygon[i], polygon[i + 1]];
        if (area(...vertices.map((v) => v.uv)) > 1e-12) pieces.push({ faceId: face.id, normal: face.n, vertices });
      }
      if (!pieces.length) continue;
      collectBorderSegments(polygon, face.id, borderSegments);
      if (mode === "unfold") {
        face.vidx.forEach((id, i) => {
          const uv = mapped[i].uv, previous = vertexUV.get(id), vertex = surface.vertices[id];
          if (uv.every((v) => v > 1e-8 && v < 1 - 1e-8) && (vertex.boundary || Math.abs(2 * Math.PI - vertex.angleSum) > 1e-7)) {
            throw new Error("Unfold patch contains a boundary or cone vertex; shrink it or use projection");
          }
          if (previous && Math.hypot(previous[0] - uv[0], previous[1] - uv[1]) > 1e-7) {
            throw new Error("Unfold patch crosses an inconsistent chart cut; shrink it or use projection");
          }
          vertexUV.set(id, uv);
        });
      }
      triangles.push(...pieces);
    }
    const coverage = triangles.reduce((sum, t) => sum + area(...t.vertices.map((v) => v.uv)), 0);
    if (!isGeodesic) {
      if (Math.abs(coverage - 1) > 1e-6) throw new Error(`Patch is not a complete single local sheet (UV coverage ${coverage.toFixed(6)}); shrink it or adjust projection depth`);
      const faces = new Set(triangles.map((t) => t.faceId)), reached = /* @__PURE__ */ new Set(), queue = [root.id];
      while (queue.length) {
        const id = queue.pop();
        if (reached.has(id) || !faces.has(id)) continue;
        reached.add(id);
        for (const edge of surface.faceById(id).edges) if (edge) queue.push(edge.toFaceId);
      }
      if (reached.size !== faces.size) throw new Error("Patch includes disconnected surface pieces; shrink it or adjust projection depth");
      for (let i = 0; i < triangles.length; i++) {
        const A = triangles[i].vertices;
        for (let j = i + 1; j < triangles.length; j++) {
          const B = triangles[j].vertices;
          if ([0, 1].some((k) => Math.max(...A.map((v) => v.uv[k])) <= Math.min(...B.map((v) => v.uv[k])) + 1e-10 || Math.max(...B.map((v) => v.uv[k])) <= Math.min(...A.map((v) => v.uv[k])) + 1e-10)) continue;
          const cross = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
          const sign = Math.sign(cross(B[0].uv, B[1].uv, B[2].uv));
          let overlap = A;
          for (let k = 0; k < 3; k++) overlap = clip(overlap, (v) => sign * cross(B[k].uv, B[(k + 1) % 3].uv, v.uv));
          let overlapArea = 0;
          for (let k = 1; k < overlap.length - 1; k++) overlapArea += area(overlap[0].uv, overlap[k].uv, overlap[k + 1].uv);
          if (overlapArea > 1e-8) throw new Error("Patch overlaps multiple surface sheets; shrink it or adjust projection depth");
        }
      }
    }
    return { triangles, borderSegments, mode, width, height, coverage };
  }
  function geodesicFilmstrip(surface, inputFrame, { count = 6, width = 0.5, height = width, gap = 0.04, mode = "geodesic" } = {}) {
    let cur = validatedFrame(surface, inputFrame);
    const n = Math.max(1, Math.min(64, Math.floor(count)));
    const step = width + Math.max(0, gap);
    const patchMode = mode === "projection" ? "projection" : "geodesic";
    const patches = [];
    const triangles = [];
    const borderSegments = [];
    for (let i = 0; i < n; i++) {
      let patch;
      try {
        patch = surfacePatch(surface, cur, { width, height, mode: patchMode });
      } catch {
        patch = surfacePatch(surface, cur, { width, height, mode: "geodesic" });
      }
      patches.push({ index: i, frame: structuredClone(cur), patch });
      for (const t of patch.triangles) triangles.push({ ...t, tileIndex: i, hand: cur.hand });
      for (const b of patch.borderSegments) borderSegments.push({ ...b, tileIndex: i, hand: cur.hand });
      if (i + 1 < n) cur = translateFrame(surface, cur, step, 0);
    }
    return { patches, triangles, borderSegments, count: n, width, height, gap };
  }
  function gridRibbonPatch(surface, {
    nu = 0,
    nv = 0,
    tilesU = 4,
    uOffset = 0,
    vCoverage = 0.85,
    flipV = false,
    fallbackFrame = null,
    fallbackWidth = 0.65,
    fallbackHeight = 0.5
  } = {}) {
    const nTiles = Math.max(1, tilesU);
    const vCov = Math.max(0.05, Math.min(1, vCoverage));
    if (!nu || !nv || surface.faces.length !== 2 * nu * nv) {
      const startFrame = fallbackFrame ?? validatedFrame(surface, {
        anchor: surface.centroid(surface.faces[0].id),
        heading: [1, 0],
        scale: 1,
        hand: 1
      });
      return geodesicFilmstrip(surface, startFrame, {
        count: Math.round(nTiles),
        width: fallbackWidth,
        height: fallbackHeight * vCov,
        gap: 0,
        mode: "geodesic"
      });
    }
    const vMin = 0.5 * (1 - vCov);
    const triangles = [];
    const borderSegments = [];
    const cornerOffsets = [
      [[0, 0], [1, 0], [1, 1]],
      [[0, 0], [1, 1], [0, 1]]
    ];
    for (let i = 0; i < nu; i++) {
      const u0Raw = i / nu * nTiles - uOffset;
      const uBase = Math.floor(u0Raw);
      for (let j = 0; j < nv; j++) {
        for (let k = 0; k < 2; k++) {
          const faceId = 2 * (i * nv + j) + k;
          const face = surface.faces[faceId];
          if (!face) continue;
          const offs = cornerOffsets[k];
          const baseMapped = face.verts3.map((position, c) => {
            const ii = i + offs[c][0];
            const jj = j + offs[c][1];
            const u = ii / nu * nTiles - uOffset - uBase;
            const s = (jj / nv - vMin) / vCov;
            const v = flipV ? s : 1 - s;
            return { position: [...position], uv: [u, v], depth: 0 };
          });
          const maxU = Math.max(...baseMapped.map((v) => v.uv[0]));
          const passes = maxU > 1 + 1e-9 ? [0, 1] : [0];
          for (const shiftU of passes) {
            let polygon = baseMapped.map((v) => ({
              position: v.position,
              uv: [v.uv[0] - shiftU, v.uv[1]],
              depth: 0
            }));
            for (const boundary of [(v) => v.uv[0], (v) => 1 - v.uv[0], (v) => v.uv[1], (v) => 1 - v.uv[1]]) {
              polygon = clip(polygon, boundary);
            }
            if (polygon.length < 3) continue;
            const tileIndex = ((uBase + shiftU) % Math.round(nTiles) + Math.round(nTiles)) % Math.round(nTiles);
            for (let p = 1; p < polygon.length - 1; p++) {
              const vertices = [polygon[0], polygon[p], polygon[p + 1]];
              if (area(...vertices.map((v) => v.uv)) > 1e-12) {
                triangles.push({ faceId: face.id, normal: face.n, tileIndex, vertices });
              }
            }
            const eps = 1e-6;
            for (let p = 0; p < polygon.length; p++) {
              const A = polygon[p], B = polygon[(p + 1) % polygon.length];
              let side = null;
              if (Math.abs(A.uv[1]) < eps && Math.abs(B.uv[1]) < eps) side = "top";
              else if (Math.abs(1 - A.uv[1]) < eps && Math.abs(1 - B.uv[1]) < eps) side = "bottom";
              if (side && Math.hypot(...sub3(B.position, A.position)) > 1e-7) {
                borderSegments.push({ faceId: face.id, side, tileIndex, a: [...A.position], b: [...B.position] });
              }
            }
          }
        }
      }
    }
    return { triangles, borderSegments, mode: "ribbon", count: Math.round(nTiles) };
  }
  function projectContours(surface, frame, contours, options) {
    const patch = surfacePatch(surface, frame, { ...options, mode: "projection" });
    const segments = [];
    for (const contour of contours) {
      if (!Array.isArray(contour.points) || contour.points.length < 2 || !contour.points.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)) || typeof contour.closed !== "boolean") throw new Error("Contours require finite 2D points and a boolean closed flag");
      const points = contour.closed ? [...contour.points, contour.points[0]] : contour.points;
      for (let i = 1; i < points.length; i++) {
        const a = [0.5 + points[i - 1][0] / patch.width, 0.5 - points[i - 1][1] / patch.height];
        const b = [0.5 + points[i][0] / patch.width, 0.5 - points[i][1] / patch.height];
        if ([...a, ...b].some((v) => v < -1e-9 || v > 1 + 1e-9)) throw new Error("Vector contour exceeds its projection patch");
        for (const triangle of patch.triangles) {
          const [A, B, C] = triangle.vertices;
          const barycentric = (p) => {
            const u = B.uv.map((v2, k) => v2 - A.uv[k]), v = C.uv.map((x, k) => x - A.uv[k]);
            const q = p.map((x, k) => x - A.uv[k]), d = u[0] * v[1] - u[1] * v[0];
            const y = (q[0] * v[1] - q[1] * v[0]) / d, z = (u[0] * q[1] - u[1] * q[0]) / d;
            return [1 - y - z, y, z];
          };
          const ba = barycentric(a), bb = barycentric(b);
          let low = 0, high = 1;
          for (let k = 0; k < 3; k++) {
            const d = bb[k] - ba[k];
            if (Math.abs(d) < 1e-14) {
              if (ba[k] < -1e-10) high = -1;
            } else if (d > 0) low = Math.max(low, -ba[k] / d);
            else high = Math.min(high, -ba[k] / d);
          }
          if (high - low <= 1e-10) continue;
          const position = (t) => {
            const weights = ba.map((v, k) => v + t * (bb[k] - v));
            return A.position.map((_, k) => weights.reduce((sum, w, j) => sum + w * triangle.vertices[j].position[k], 0));
          };
          segments.push({ faceId: triangle.faceId, a: position(low), b: position(high) });
        }
      }
    }
    return segments;
  }

  // src/canvas/index.js
  function liftPoint(surface, p, amount = 0) {
    const q = surface.to3D(p);
    if (!amount) return q;
    const n = surface.normal(p.faceId);
    return add3(q, scl3(n, amount));
  }
  function imprintContours(surface, inputFrame, contours, { mode = "turtle", lift = 0 } = {}) {
    const frame = validatedFrame(surface, inputFrame);
    if (!["turtle", "exp", "fermi", "projection"].includes(mode)) {
      throw new Error(`Unknown contour imprint mode: ${mode}`);
    }
    if (!Array.isArray(contours)) throw new Error("Contours must be an array");
    const segments = [];
    const gaps = [];
    const outContours = [];
    let dropped = 0;
    if (mode === "turtle") {
      for (const c of contours) {
        if (!c || !Array.isArray(c.points) || c.points.length < 2 || typeof c.closed !== "boolean") {
          throw new Error("Contours require finite 2D points and a boolean closed flag");
        }
        const res = traceTurtle(surface, c, frame);
        for (const trace2 of res.traces) {
          for (let i = 1; i < trace2.polyline.length; i++) {
            const a = trace2.polyline[i - 1];
            const b = trace2.polyline[i];
            if (a.faceId === b.faceId && a.x === b.x && a.y === b.y) continue;
            segments.push({ faceId: a.faceId, a: liftPoint(surface, a, lift), b: liftPoint(surface, b, lift) });
          }
        }
        const pts = res.points;
        let gap = 0;
        if (c.closed && pts.length > 2) {
          gap = closureGap(surface, pts);
          gaps.push({
            a: liftPoint(surface, pts[pts.length - 1], lift + 4e-3),
            b: liftPoint(surface, pts[0], lift + 4e-3),
            gap
          });
        }
        outContours.push({ points: pts, closed: false, planar: c, gap, returnsToStart: c.closed && pts.length > 2 });
      }
    } else {
      const res = imprint(surface, contours, frame, mode);
      for (const c of res.contours) {
        const pts = c.points;
        if (mode === "projection") dropped += c.planar.points.length - pts.length;
        for (let i = 1; i < pts.length; i++) {
          segments.push({
            faceId: pts[i - 1].faceId,
            a: liftPoint(surface, pts[i - 1], lift),
            b: liftPoint(surface, pts[i], lift)
          });
        }
        if (c.closed && pts.length > 2) {
          segments.push({
            faceId: pts[pts.length - 1].faceId,
            a: liftPoint(surface, pts[pts.length - 1], lift),
            b: liftPoint(surface, pts[0], lift)
          });
        }
        outContours.push(c);
      }
    }
    const meanGap = gaps.length ? gaps.reduce((s, g) => s + g.gap, 0) / gaps.length : 0;
    return { mode, frame, segments, gaps, contours: outContours, meanGap, dropped };
  }
  var ManifoldCanvas = class {
    constructor(surface, { frame } = {}) {
      if (!surface?.mesh || !surface.vertices) throw new Error("ManifoldCanvas requires an embedded mesh Surface");
      this.surface = surface;
      this._paths = [];
      this.disposed = false;
      this.setFrame(frame);
    }
    assertActive() {
      if (this.disposed) throw new Error("ManifoldCanvas has been disposed");
    }
    get frame() {
      this.assertActive();
      return structuredClone(this._frame);
    }
    get paths() {
      this.assertActive();
      return structuredClone(this._paths);
    }
    setFrame(frame) {
      this.assertActive();
      this._frame = validatedFrame(this.surface, frame);
      return this;
    }
    // Each contour is placed independently, not appended to a persistent moving pen.
    path(contour, { stroke = "#ffd27b", width = 0.025, replace = false } = {}) {
      this.assertActive();
      if (!contour || !Array.isArray(contour.points) || contour.points.length < 2 || !contour.points.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)) || typeof contour.closed !== "boolean") throw new Error("A contour requires finite 2D points and a boolean closed flag");
      if (typeof stroke !== "string" || !/^#[\da-f]{6}$/i.test(stroke) || !Number.isFinite(width) || width <= 0) {
        throw new Error("Stroke requires a hex colour and positive width in surface units");
      }
      if (typeof replace !== "boolean") throw new Error("replace must be boolean");
      const result = traceTurtle(this.surface, contour, this._frame);
      const all = [result.placement, ...result.traces];
      const event = all.flatMap((trace2) => trace2.events)[0];
      if (event) throw new Error(`Pilot stroke encountered ${event.type}; boundary/vertex continuation and stalled traces are not supported`);
      const segments = [];
      for (const trace2 of result.traces) {
        for (let i = 1; i < trace2.polyline.length; i++) {
          const a = trace2.polyline[i - 1], b = trace2.polyline[i];
          if (a.faceId !== b.faceId || a.x === b.x && a.y === b.y) continue;
          segments.push({ faceId: a.faceId, a: this.surface.to3D(a), b: this.surface.to3D(b) });
        }
      }
      const path = {
        contour: structuredClone(contour),
        frame: this.frame,
        stroke,
        width,
        segments,
        length: result.traces.reduce((sum, trace2) => sum + trace2.length, 0),
        crossings: result.traces.flatMap((trace2) => trace2.crossings),
        start: result.points[0],
        end: result.points.at(-1)
      };
      if (replace) this._paths = [path];
      else this._paths.push(path);
      return structuredClone(path);
    }
    clear() {
      this.assertActive();
      this._paths = [];
      return this;
    }
    dispose() {
      this._paths = [];
      this._frame = null;
      this.surface = null;
      this.disposed = true;
    }
  };

  // src/style/surfaceStyle.js
  var FACE_SOURCES = {
    plain: "Fixed colour",
    K: "Gaussian curvature K",
    H: "Mean curvature H",
    deficit: "Interior angle deficit",
    field: "Procedural stripes (scalar field)"
  };
  var VERTEX_SOURCES = { plain: "Fixed colour", deficit: "Interior angle deficit", K: "Gaussian curvature K" };
  var defaults = {
    faces: { visible: true, color: "#9aa6ba", opacity: 1, xray: false, source: "plain", map: "diverging", range: null },
    edges: { visible: false, color: "#6f84aa", opacity: 0.45, width: 1, mode: "all", angle: 1, fade: 0, source: "plain" },
    vertices: { visible: false, color: "#ffd27b", opacity: 0.8, size: 0.015, source: "deficit", map: "diverging", range: null },
    lights: { visible: true, color: "#fff4e0", opacity: 1, count: 2, intensity: 1.4, angle: 42, azimuth: 35, ambient: 0.55 }
  };
  function surfaceSettings(patch = {}, current = defaults) {
    const result = structuredClone(current);
    for (const [part, values] of Object.entries(patch)) {
      if (!Object.hasOwn(defaults, part) || !values || typeof values !== "object") throw new Error(`Unknown surface representation: ${part}`);
      for (const [key, value] of Object.entries(values)) {
        if (!Object.hasOwn(defaults[part], key)) throw new Error(`Unknown surface setting: ${part}.${key}`);
        result[part][key] = value;
      }
    }
    for (const [part, settings] of Object.entries(result)) {
      if (typeof settings.visible !== "boolean") throw new Error(`${part}.visible must be boolean`);
      if (!/^#[\da-f]{6}$/i.test(settings.color)) throw new Error(`${part}.color must be a six-digit hex colour`);
      if (!Number.isFinite(settings.opacity) || settings.opacity < 0 || settings.opacity > 1) throw new Error(`${part}.opacity must be in [0,1]`);
      if (part === "edges") {
        if (!["all", "feature"].includes(settings.mode) || !["plain", "angle"].includes(settings.source)) throw new Error("Invalid edge mode or colour source");
        for (const key of ["angle", "fade"]) {
          if (!Number.isFinite(settings[key]) || settings[key] < 0 || settings[key] > 180) throw new Error(`edges.${key} must be in [0,180] degrees`);
        }
        if (!Number.isFinite(settings.width) || settings.width < 0.5 || settings.width > 8) throw new Error("edges.width must be in [0.5,8] pixels");
      } else if (part === "lights") {
        if (!Number.isInteger(settings.count) || settings.count < 1 || settings.count > 3) throw new Error("lights.count must be 1, 2 or 3");
        if (!Number.isFinite(settings.intensity) || settings.intensity < 0 || settings.intensity > 5) throw new Error("lights.intensity must be in [0,5]");
        if (!Number.isFinite(settings.angle) || settings.angle < 10 || settings.angle > 90) throw new Error("lights.angle must be in [10,90] degrees");
        if (!Number.isFinite(settings.azimuth) || settings.azimuth < -180 || settings.azimuth > 180) throw new Error("lights.azimuth must be in [-180,180] degrees");
        if (!Number.isFinite(settings.ambient) || settings.ambient < 0 || settings.ambient > 2) throw new Error("lights.ambient must be in [0,2]");
      } else {
        const sources = part === "faces" ? { ...FACE_SOURCES, custom: "Demo colours" } : VERTEX_SOURCES;
        if (!Object.hasOwn(sources, settings.source)) throw new Error(`Invalid ${part} colour source`);
        if (!["diverging", "sequential"].includes(settings.map)) throw new Error(`Invalid ${part} colour map`);
        if (settings.range !== null && (!Array.isArray(settings.range) || settings.range.length !== 2 || !settings.range.every(Number.isFinite) || settings.range[0] >= settings.range[1])) throw new Error(`${part}.range must be null or [min,max] with min < max`);
      }
    }
    if (typeof result.faces.xray !== "boolean") throw new Error("faces.xray must be boolean");
    if (!Number.isFinite(result.vertices.size) || result.vertices.size <= 0 || result.vertices.size > 1) throw new Error("vertices.size must be in (0,1] surface units");
    return structuredClone(result);
  }
  function computeSpotLights(lights = defaults.lights) {
    if (!lights?.visible || lights.opacity <= 0 || lights.intensity <= 0) return [];
    const baseAz = lights.azimuth * Math.PI / 180;
    const coneRad = lights.angle * Math.PI / 180;
    const scale = lights.intensity * lights.opacity;
    const specs = [
      { dAz: 0, el: 0.52, dist: 4.6, color: lights.color, mult: 1 },
      { dAz: -1.25, el: 0.25, dist: 4.6, color: "#8fb4ff", mult: 0.75 },
      { dAz: 2.2, el: -0.35, dist: 4.6, color: "#ffb0d8", mult: 0.65 }
    ];
    return specs.slice(0, lights.count).map(({ dAz, el, dist: dist2, color, mult }) => {
      const az = baseAz + dAz;
      const ce = Math.cos(el);
      const position = [dist2 * ce * Math.sin(az), dist2 * Math.sin(el), dist2 * ce * Math.cos(az)];
      const len = Math.hypot(...position) || 1;
      const direction = [-position[0] / len, -position[1] / len, -position[2] / len];
      const hex = parseInt(color.slice(1), 16);
      const rgb = [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255];
      return { position, direction, color, rgb, angle: coneRad, intensity: scale * mult };
    });
  }
  function scalarRange(values, map, range = null) {
    if (range) return [...range];
    const finite = Array.from(values).filter(Number.isFinite).sort((a, b) => a - b);
    if (!finite.length) return null;
    const low = finite[Math.floor((finite.length - 1) * 0.02)];
    const high = finite[Math.ceil((finite.length - 1) * 0.98)];
    if (map === "diverging") {
      const scale = Math.max(Math.abs(low), Math.abs(high), 1e-9);
      return [-scale, scale];
    }
    return high > low ? [low, high] : [low - 0.5, high + 0.5];
  }
  function edgeOpacity(edge, settings) {
    if (edge.angle === null || settings.mode === "all") return 1;
    const degrees = edge.angle * 180 / Math.PI;
    if (degrees <= settings.angle + 1e-7) return 0;
    if (!settings.fade) return 1;
    const t = Math.min(1, (degrees - settings.angle) / settings.fade);
    return t * t * (3 - 2 * t);
  }

  // src/p5/index.js
  var P5_VERSION = "2.3.4";
  var p5Frame = (frame) => ({ ...frame, hand: -(frame.hand ?? 1) });
  var OCTA_VERTS = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1]
  ];
  var OCTA_TRIS = [
    [0, 2, 4],
    [2, 1, 4],
    [1, 3, 4],
    [3, 0, 4],
    [2, 0, 5],
    [1, 2, 5],
    [3, 1, 5],
    [0, 3, 5]
  ];
  var OCTA_NORMALS = OCTA_TRIS.map(([a, b, c]) => {
    const nx = (OCTA_VERTS[a][0] + OCTA_VERTS[b][0] + OCTA_VERTS[c][0]) / Math.sqrt(3);
    const ny = (OCTA_VERTS[a][1] + OCTA_VERTS[b][1] + OCTA_VERTS[c][1]) / Math.sqrt(3);
    const nz = (OCTA_VERTS[a][2] + OCTA_VERTS[b][2] + OCTA_VERTS[c][2]) / Math.sqrt(3);
    return { x: nx, y: ny, z: nz };
  });
  var BALL = (() => {
    const t = (1 + Math.sqrt(5)) / 2;
    const v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
    const f = [
      [0, 11, 5],
      [0, 5, 1],
      [0, 1, 7],
      [0, 7, 10],
      [0, 10, 11],
      [1, 5, 9],
      [5, 11, 4],
      [11, 10, 2],
      [10, 7, 6],
      [7, 1, 8],
      [3, 9, 4],
      [3, 4, 2],
      [3, 2, 6],
      [3, 6, 8],
      [3, 8, 9],
      [4, 9, 5],
      [2, 4, 11],
      [6, 2, 10],
      [8, 6, 7],
      [9, 8, 1]
    ];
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
  var BALL_CORNERS = BALL.length / 3;
  function hslToRgb(h, s, l) {
    const a = s * Math.min(l, 1 - l);
    const f = (n) => {
      const k = (n + h * 12) % 12;
      return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    };
    return [f(0), f(8), f(4)];
  }
  function mappedColorRGB(value, range, map) {
    if (!Number.isFinite(value) || !range) return [127 / 255, 138 / 255, 156 / 255];
    const t = Math.max(0, Math.min(1, (value - range[0]) / (range[1] - range[0])));
    if (map === "sequential") return hslToRgb(0.66 * (1 - t), 0.85, 0.3 + 0.4 * t);
    const x = 2 * t - 1;
    return x < 0 ? [1 + 0.45 * x, 1 + 0.38 * x, 1] : [1, 1 - 0.75 * x, 1 - 0.9 * x];
  }
  function rgbStyle([r, g, b]) {
    return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
  }
  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  var P5_DEFAULT_STYLE = {
    faces: { visible: true, color: "#34465c", opacity: 1, xray: false, source: "plain", map: "diverging", range: null },
    edges: { visible: true, color: "#8196b1", opacity: 1, width: 1, mode: "feature", angle: 20, fade: 10, source: "plain" },
    vertices: { visible: false, color: "#ffd27b", opacity: 0.8, size: 0.015, source: "deficit", map: "diverging", range: null },
    lights: { visible: true, color: "#fff4e0", opacity: 1, count: 2, intensity: 1.4, angle: 42, azimuth: 35, ambient: 0.55 }
  };
  function manifoldAddon(p5, fn, lifecycles) {
    if (!String(p5.VERSION).startsWith("2.")) {
      throw new Error(`p5.manifold needs p5 2.x (tested with ${P5_VERSION}); received ${p5.VERSION}`);
    }
    const owners = /* @__PURE__ */ new WeakMap();
    fn.cubeSurface = (size = 2, div = 1) => Surface.fromMesh(cubeMesh(size, div), { name: "cube" });
    fn.torusSurface = (major = 1.4, minor = 0.5, nu = 64, nv = 32) => Surface.fromMesh(torusMesh(major, minor, nu, nv), { name: "torus" });
    fn.icosphereSurface = (subdivisions = 5, radius = 1.2) => Surface.fromMesh(icosphereMesh(subdivisions, radius), { name: "icosphere" });
    fn.tetrahedronSurface = (size = 1.1) => Surface.fromMesh(tetrahedronMesh(size), { name: "tetra" });
    fn.dodecahedronSurface = (radius = 1.2) => Surface.fromMesh(dodecahedronMesh(radius), { name: "dodeca" });
    fn.stellatedDodecahedronSurface = (radius = 1.2) => Surface.fromMesh(stellatedDodecahedronMesh(radius), { name: "stellated" });
    fn.twistedTriTorusSurface = (R = 1.2, r = 0.46, nu = 72, nvPerSide = 6, thirdTwists = 1) => Surface.fromMesh(twistedTriTorusMesh(R, r, nu, nvPerSide, thirdTwists), { name: "twistedTriTorus" });
    fn.mobiusSurface = (R = 1.1, w = 0.5, nu = 96, nv = 8) => Surface.fromMesh(mobiusBandMesh(R, w, nu, nv, 1), { name: "mobius" });
    fn.elasticMobiusSurface = (R = 1.5, w = 0.8, nu = 96, nv = 8) => Surface.fromMesh(elasticMobiusMesh(R, w, nu, nv), { name: "mobiusElastic" });
    fn.paperMobiusSurface = (L = 7, w = 0.6, nu = 64) => Surface.fromMesh(paperMobiusMesh(L, w, nu), { name: "mobiusPaper" });
    fn.kleinBottleSurface = (nu = 144, nv = 36, options) => Surface.fromMesh(glassKleinMesh(nu, nv, options), { name: "klein" });
    fn.figure8KleinSurface = (R = 1, r = 0.4, nu = 96, nv = 36) => Surface.fromMesh(kleinBottleMesh(R, r, nu, nv), { name: "kleinFigure8" });
    fn.importSurface = (filename, data, options) => {
      const { mesh, report } = importMesh(filename, data, options);
      return { surface: Surface.fromMesh(mesh, { name: filename }), mesh, report };
    };
    fn.loadSurface = async (url, options) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
      const filename = decodeURIComponent(new URL(url, document.baseURI).pathname.split("/").pop());
      return fn.importSurface(filename, await response.arrayBuffer(), options);
    };
    fn.svgContours = (path, { width = 1 } = {}) => {
      if (!Number.isFinite(width) || width <= 0) throw new Error("SVG contour width must be positive");
      const commands = parseSVGPath(path);
      const xs = commands.flatMap((c) => ["x", "x1", "x2"].filter((k) => Number.isFinite(c[k])).map((k) => c[k]));
      const span = Math.max(...xs) - Math.min(...xs);
      if (!(span > 0) || !Number.isFinite(span)) throw new Error("SVG path must have finite nonzero width");
      const contours = contoursFromCommands(commands, { step: span / 80, flipY: true, curveSegments: 12 });
      if (!contours.length) throw new Error("SVG path contains no contours");
      const bounds = contoursBBox(contours);
      if (!(bounds.width > 0)) throw new Error("SVG path must have nonzero width");
      return transformContours(contours, { dx: -bounds.cx, dy: -bounds.cy, scale: width / bounds.width });
    };
    class P5ManifoldCanvas extends ManifoldCanvas {
      constructor(sketch, surface, options = {}) {
        const frame = options.frame ?? makeFrame(surface.centroid(surface.faces[0].id));
        super(surface, { frame });
        this.sketch = sketch;
        this.customLabel = options.customLabel ?? null;
        this._settings = surfaceSettings(options.style ?? {}, P5_DEFAULT_STYLE);
        this._smoothAngle = options.smooth === false ? 0 : Number.isFinite(options.smooth) ? options.smooth : 35;
        if (this._settings.faces.source === "custom" && !this.customLabel) {
          throw new Error("This surface view has no demo colour provider");
        }
        this.listeners = /* @__PURE__ */ new Set();
        this._lastMV = null;
        this._lastP = null;
        this._initSurfaceState(surface);
      }
      _initSurfaceState(surface) {
        this._freeGeometries();
        this.allEdges = surfaceEdges(surface);
        this.edges = this.allEdges.filter((e) => e.angle === null || e.angle > 1e-7);
        this.fields = /* @__PURE__ */ new Map();
        this.customColors = null;
        this._faceGeom = null;
        this._faceColorsDirty = true;
        this._edgeGeom = null;
        this._edgeGeomKey = "";
        this._vertexGeom = null;
        this._vertexGeomKey = "";
        this._faceIndexById = new Map(surface.faces.map((f, i) => [f.id, i]));
      }
      _freeGeometries() {
        const p = this.sketch;
        if (typeof p?.freeGeometry === "function") {
          if (this._faceGeom) p.freeGeometry(this._faceGeom);
          if (this._edgeGeom) p.freeGeometry(this._edgeGeom);
          if (this._vertexGeom) p.freeGeometry(this._vertexGeom);
          if (this._markerGeom) p.freeGeometry(this._markerGeom);
        }
        this._faceGeom = null;
        this._edgeGeom = null;
        this._vertexGeom = null;
        if (this._dynLineGeom && typeof p?.freeGeometry === "function") p.freeGeometry(this._dynLineGeom);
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
        if (next.faces.source === "custom" && !this.customLabel) {
          throw new Error("This surface view has no demo colour provider");
        }
        if (patch.faces) this._faceColorsDirty = true;
        if (patch.edges) this._edgeGeomKey = "";
        if (patch.vertices) this._vertexGeomKey = "";
        this._settings = next;
        this.notify();
        return this;
      }
      setSurface(surface, { frame } = {}) {
        this.assertActive();
        if (!surface?.mesh || !surface.vertices) throw new Error("ManifoldCanvas requires an embedded mesh Surface");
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
            case "K":
              values = gaussianCurvature(s);
              break;
            case "H":
              values = s.orientationConsistent ? meanCurvature(s) : new Float64Array(s.vertices.length).fill(NaN);
              break;
            case "deficit":
              values = s.vertices.map((v) => v.boundary ? NaN : 2 * Math.PI - v.angleSum);
              break;
            case "field":
              values = s.vertices.map(
                ({ position: p }) => Math.sin(4 * p[0]) * Math.cos(3 * p[2]) + 0.5 * Math.sin(5 * p[1])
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
        if (!this.surface || ["plain", "custom"].includes(settings.source)) return null;
        const values = this.scalarValues(settings.source);
        return {
          range: scalarRange(values, settings.map, settings.range),
          missing: Array.from(values).filter((v) => !Number.isFinite(v)).length,
          colors: Array.from({ length: 17 }, (_, i) => rgbStyle(mappedColorRGB(i / 16, [0, 1], settings.map)))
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
          this.customLabel = "Custom face colours";
          this.setOptions({ faces: { source: "custom" } });
        }
        return this;
      }
      _storeFaceColors(colors) {
        this.assertActive();
        const F = this.surface.faces.length;
        if (!colors) throw new Error("Face colours are required");
        if (colors.length === F * 12) {
          for (let i = 0; i < colors.length; i++) {
            const v = colors[i];
            if (!Number.isFinite(v) || i % 4 === 3 && (v < 0 || v > 1)) {
              throw new Error("Demo face colours must contain finite RGBA per triangle corner (alpha in [0,1])");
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
              throw new Error("Per-face RGBA colours must be finite with alpha in [0,1]");
            }
            for (let k = 0; k < 3; k++) out.set([r, g, b, a], 12 * f + 4 * k);
          }
          this.customColors = out;
          this._faceColorsDirty = true;
          return this;
        }
        if (colors.length === F && typeof colors[0] === "string") {
          const out = new Float32Array(F * 12);
          for (let f = 0; f < F; f++) {
            if (!/^#[\da-f]{6}$/i.test(colors[f])) throw new Error("Hex face colour must be #rrggbb");
            const [r, g, b] = hexToRgb(colors[f]);
            for (let k = 0; k < 3; k++) out.set([r, g, b, 1], 12 * f + 4 * k);
          }
          this.customColors = out;
          this._faceColorsDirty = true;
          return this;
        }
        throw new Error("Demo face colours must contain finite RGBA per triangle corner (alpha in [0,1])");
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
        const dist2 = (r || 1) / Math.sin(fovY / 2) * margin;
        p.perspective(fovY, p.width / p.height, dist2 / 100, dist2 * 100);
        p.camera(
          c[0] + dir[0] * dist2,
          c[1] + dir[1] * dist2,
          c[2] + dir[2] * dist2,
          c[0],
          c[1],
          c[2],
          cam?.upX ?? 0,
          cam?.upY ?? 1,
          cam?.upZ ?? 0
        );
        return this;
      }
      placementFrame(placement) {
        this.assertActive();
        if (!(placement instanceof SurfacePlacement) || placement.surface !== this.surface) {
          throw new Error("Placement belongs to a different surface");
        }
        return p5Frame(placement.frame);
      }
      pickRay(px = this.sketch.mouseX, py = this.sketch.mouseY) {
        this.assertActive();
        const p = this.sketch;
        const w = p.width || p._renderer?.width || 1;
        const h = p.height || p._renderer?.height || 1;
        if (!Number.isFinite(px) || !Number.isFinite(py)) throw new Error("pick requires finite pixel coordinates");
        const mv = this._lastMV ?? p._renderer?.uMVMatrix?.mat4 ?? p._renderer?.uViewMatrix?.mat4;
        const proj = this._lastP ?? p._renderer?.uPMatrix?.mat4;
        const ndcX = 2 * px / w - 1;
        const ndcY = 1 - 2 * py / h;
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
          ray
        };
      }
      imprint(image, { placement, width, height, mode = "geodesic", depth } = {}) {
        const frame = this.placementFrame(placement);
        if (!image || !Number.isFinite(image.width) || !Number.isFinite(image.height) || image.width <= 0 || image.height <= 0) {
          throw new Error("Imprint requires a p5 image or graphics buffer with positive dimensions");
        }
        height ?? (height = width * image.height / image.width);
        const patch = surfacePatch(this.surface, frame, { width, height, mode, depth });
        const p = this.sketch, gl = p.drawingContext;
        const writeDepth = gl.getParameter(gl.DEPTH_WRITEMASK);
        p.push();
        try {
          p.noLights();
          p.noStroke();
          p.fill("#ffffff");
          p.noTint();
          p.textureMode(p.NORMAL);
          p.texture(image);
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
      contours(contours, {
        placement,
        frame: inputFrame,
        mode = "patch",
        width,
        height = width,
        depth,
        lift = 3e-3,
        stroke = "#7be0ff",
        strokeWidth = 0.015,
        opacity = 1,
        showGap = false,
        gapStroke = "#ff4d4d"
      } = {}) {
        if (typeof stroke !== "string" || !/^#[\da-f]{6}$/i.test(stroke) || !Number.isFinite(strokeWidth) || strokeWidth <= 0) {
          throw new Error("Contour style requires a hex stroke and positive surface-unit width");
        }
        const frame = inputFrame ? p5Frame(validatedFrame(this.surface, inputFrame)) : this.placementFrame(placement);
        if (["turtle", "exp", "fermi", "projection"].includes(mode)) {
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
            buff.map = (src) => src?._flatFloat32 ? src._flatFloat32 : origMap(src);
          }
        }
      }
      _buildLineGeometry(segments, defaultRgb, defaultOpacity = 1) {
        const p = this.sketch;
        this._patchRendererBuffers();
        const geom = p.buildGeometry(() => {
        });
        geom._edgesToVertices = () => {
        };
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
          lv[vo] = ax;
          lv[vo + 1] = ay;
          lv[vo + 2] = az;
          lv[vo + 3] = bx;
          lv[vo + 4] = by;
          lv[vo + 5] = bz;
          lv[vo + 6] = ax;
          lv[vo + 7] = ay;
          lv[vo + 8] = az;
          lv[vo + 9] = bx;
          lv[vo + 10] = by;
          lv[vo + 11] = bz;
          lv[vo + 12] = bx;
          lv[vo + 13] = by;
          lv[vo + 14] = bz;
          lv[vo + 15] = ax;
          lv[vo + 16] = ay;
          lv[vo + 17] = az;
          for (let k = 0; k < 6; k++) {
            const to = vo + k * 3;
            ltIn[to] = dx;
            ltIn[to + 1] = dy;
            ltIn[to + 2] = dz;
            ltOut[to] = dx;
            ltOut[to + 1] = dy;
            ltOut[to + 2] = dz;
          }
          const so = i * 6;
          ls[so] = 1;
          ls[so + 1] = 1;
          ls[so + 2] = -1;
          ls[so + 3] = 1;
          ls[so + 4] = -1;
          ls[so + 5] = -1;
          const c = seg.color ? Array.isArray(seg.color) ? seg.color : hexToRgb(seg.color) : defaultRgb;
          const alpha = seg.opacity !== void 0 ? seg.opacity * defaultOpacity : defaultOpacity;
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
      retainSegments(segments, { stroke = "#ffffff", opacity = 1 } = {}) {
        this.assertActive();
        const p = this.sketch;
        if (!segments?.length || typeof p.buildGeometry !== "function") return null;
        return this._buildLineGeometry(segments, hexToRgb(stroke), opacity);
      }
      drawRetainedSegments(geometry, { stroke = "#ffffff", strokeWidth = 0.012, opacity = 1 } = {}) {
        this.assertActive();
        if (!geometry || opacity <= 0) return;
        const p = this.sketch;
        const [sr, sg, sb] = hexToRgb(stroke);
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
        if (geometry && typeof this.sketch?.freeGeometry === "function") {
          this.sketch.freeGeometry(geometry);
        }
      }
      drawSegments(segments, { stroke = "#ffffff", strokeWidth = 0.012, opacity = 1 } = {}) {
        this.assertActive();
        if (!segments?.length || opacity <= 0) return;
        const p = this.sketch;
        if (typeof p.buildGeometry === "function") {
          if (!this._dynLineGeom) {
            this._dynLineGeom = p.buildGeometry(() => {
            });
            this._dynLineGeom._edgesToVertices = () => {
            };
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
      drawMarkers(markers, { radius = 0.02, color = "#ffffff", opacity = 1 } = {}) {
        this.assertActive();
        if (!markers?.length || opacity <= 0) return;
        const p = this.sketch;
        this._patchRendererBuffers();
        const N = markers.length;
        const V = N * BALL_CORNERS;
        if (!this._markerGeom || this._markerGeomCount !== N) {
          if (this._markerGeom && typeof p.freeGeometry === "function") p.freeGeometry(this._markerGeom);
          const geom2 = p.buildGeometry(() => {
          });
          geom2._edgesToVertices = () => {
          };
          const normArr = new Float32Array(V * 3);
          for (let i = 0; i < N; i++) normArr.set(BALL, i * BALL.length);
          geom2.vertices = { length: V, _flatFloat32: new Float32Array(V * 3) };
          geom2.vertexNormals = { length: V, _flatFloat32: normArr };
          geom2.vertexColors = new Float32Array(V * 4);
          this._markerGeom = geom2;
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
          const c = m.color ? Array.isArray(m.color) ? m.color : hexToRgb(m.color) : defRgb;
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
      drawFrameGizmo(frameOrPlacement, { size = 0.25, lift = 8e-3, stroke = "#ffffff", strokeWidth = 0.012 } = {}) {
        this.assertActive();
        const frame = frameOrPlacement instanceof SurfacePlacement ? this.placementFrame(frameOrPlacement) : validatedFrame(this.surface, frameOrPlacement ?? this._frame);
        const L = size * frame.scale;
        const segments = [];
        const liftPt = (pt) => add3(this.surface.to3D(pt), scl3(this.surface.normal(pt.faceId), lift));
        const h = frame.heading;
        const hand = frame.hand ?? 1;
        for (const [dir, len] of [
          [h, L],
          [[hand * -h[1], hand * h[0]], L * 0.5]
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
        const cosLimit = this._smoothAngle > 0 ? Math.cos(this._smoothAngle * Math.PI / 180) : 2;
        const around = /* @__PURE__ */ new Map();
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
          const geom = p.buildGeometry(() => {
          });
          geom._edgesToVertices = () => {
          };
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
          const values = ["plain", "custom"].includes(fSet.source) ? null : this.scalarValues(fSet.source);
          const range = values ? scalarRange(values, fSet.map, fSet.range) : null;
          let transparent = false;
          for (let f = 0; f < F; f++) {
            const face = this.surface.faces[f];
            for (let k = 0; k < 3; k++) {
              const o = (3 * f + k) * 4;
              let r = baseRgb[0], g = baseRgb[1], b = baseRgb[2], alpha = fSet.opacity;
              if (fSet.source === "custom" && this.customColors) {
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
          if (this._edgeGeom && typeof p.freeGeometry === "function") p.freeGeometry(this._edgeGeom);
          const baseRgb = hexToRgb(eSet.color);
          const segs = [];
          for (const edge of this.allEdges) {
            const a = edgeOpacity(edge, eSet);
            if (!a) continue;
            const color = eSet.source === "angle" ? mappedColorRGB(edge.angle ?? NaN, [0, Math.PI], "sequential") : baseRgb;
            segs.push({
              a: this.surface.vertices[edge.a].position,
              b: this.surface.vertices[edge.b].position,
              color,
              opacity: a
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
          if (this._vertexGeom && typeof p.freeGeometry === "function") p.freeGeometry(this._vertexGeom);
          const V = this.surface.vertices.length;
          const totalV = V * 24;
          const r = vSet.size;
          const baseRgb = hexToRgb(vSet.color);
          const values = vSet.source === "plain" ? null : this.scalarValues(vSet.source);
          const range = values ? scalarRange(values, vSet.map, vSet.range) : null;
          const geom = p.buildGeometry(() => {
          });
          geom._edgesToVertices = () => {
          };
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
        const vm = p._renderer?.states?.uViewMatrix?.mat4 ?? p._renderer?.uViewMatrix?.mat4 ?? p._renderer?.uMVMatrix?.mat4;
        const toWorldFromEye = ([ex, ey, ez]) => {
          if (!vm) return [ex, ey, ez];
          const y = -ey;
          return [
            vm[0] * ex + vm[1] * y + vm[2] * ez,
            vm[4] * ex + vm[5] * y + vm[6] * ez,
            vm[8] * ex + vm[9] * y + vm[10] * ez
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
            8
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
            strokeWidth: 8e-3 * eSet.width,
            opacity: eSet.opacity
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
        if (typeof overlay === "function") overlay();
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
            const offset = gl.isEnabled(gl.POLYGON_OFFSET_FILL);
            const factor = gl.getParameter(gl.POLYGON_OFFSET_FACTOR), units = gl.getParameter(gl.POLYGON_OFFSET_UNITS);
            const prevDepthFunc = gl.getParameter(gl.DEPTH_FUNC);
            const prevDepthMask = gl.getParameter(gl.DEPTH_WRITEMASK);
            const cull = gl.isEnabled(gl.CULL_FACE), cullSide = gl.getParameter(gl.CULL_FACE_MODE);
            const renderer = p._renderer;
            const origApplyBlend = renderer?._applyColorBlend;
            let desiredDepthMask = false;
            if (renderer && origApplyBlend) {
              renderer._applyColorBlend = function(...args) {
                const res = origApplyBlend.apply(this, args);
                gl.depthMask(desiredDepthMask);
                return res;
              };
            }
            try {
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
            const offset = gl.isEnabled(gl.POLYGON_OFFSET_FILL);
            const factor = gl.getParameter(gl.POLYGON_OFFSET_FACTOR), units = gl.getParameter(gl.POLYGON_OFFSET_UNITS);
            const prevDepthFunc = gl.getParameter(gl.DEPTH_FUNC);
            const prevDepthMask = gl.getParameter(gl.DEPTH_WRITEMASK);
            const renderer = p._renderer;
            const origApplyBlend = renderer?._applyColorBlend;
            let desiredDepthMask = true;
            if (renderer && origApplyBlend) {
              renderer._applyColorBlend = function(...args) {
                const res = origApplyBlend.apply(this, args);
                gl.depthMask(desiredDepthMask);
                return res;
              };
            }
            try {
              desiredDepthMask = true;
              gl.depthMask(true);
              gl.depthFunc(gl.LESS);
              gl.colorMask(false, false, false, false);
              gl.enable(gl.POLYGON_OFFSET_FILL);
              gl.polygonOffset(1, 2);
              p.noStroke();
              p.fill(255);
              p.model(faceGeom);
              gl.colorMask(true, true, true, true);
              gl.polygonOffset(factor, units);
              if (!offset) gl.disable(gl.POLYGON_OFFSET_FILL);
              desiredDepthMask = false;
              gl.depthMask(false);
              gl.depthFunc(gl.GREATER);
              this._drawOverlays(showEdges, showVertices, overlay);
              desiredDepthMask = false;
              gl.depthMask(false);
              gl.depthFunc(gl.LEQUAL);
              gl.enable(gl.POLYGON_OFFSET_FILL);
              gl.polygonOffset(1, 2);
              p.noStroke();
              p.fill(255);
              p.model(faceGeom);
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
    fn.createManifoldCanvas = function(surface, options) {
      if (!this._renderer?.isP3D) throw new Error("Call createCanvas(width,height,WEBGL) before createManifoldCanvas");
      const canvas = new P5ManifoldCanvas(
        this,
        surface,
        options ?? { frame: makeFrame(surface.centroid(surface.faces[0].id)) }
      );
      if (!owners.has(this)) owners.set(this, /* @__PURE__ */ new Set());
      owners.get(this).add(canvas);
      return canvas;
    };
    lifecycles.remove = function() {
      for (const canvas of owners.get(this) ?? []) canvas.dispose();
      owners.delete(this);
    };
  }

  // src/browser.js
  globalThis.Manifold = index_exports;
  if (globalThis.p5 && typeof globalThis.p5.registerAddon === "function") {
    globalThis.p5.registerAddon(manifoldAddon);
  } else {
    console.warn("p5.manifold: p5 was not found; load p5.js (2.x) before p5.manifold.js");
  }
})();
//# sourceMappingURL=p5.manifold.js.map
