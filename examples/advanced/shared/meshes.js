// Built-in surfaces shared by the demos, plus the file-import glue (file picker + drag & drop) that hands
// files to the library's importMesh. Demo-side: knows about DOM and files, not about geometry.
import {
  cubeMesh,
  icosphereMesh,
  torusMesh,
  twistedTriTorusMesh,
  cylinderMesh,
  planeMesh,
  tetrahedronMesh,
  octahedronMesh,
  dodecahedronMesh,
  stellatedDodecahedronMesh,
  kleinBottleMesh,
  mobiusBandMesh,
  elasticMobiusMesh,
  paperMobiusMesh,
  importMesh,
  triangleNormal,
} from '../../../src/core/index.js';
import { sub3, len3, dot3, cross3 } from '../../../src/core/vec.js';

let bunny = null;
let bunnyLoad = null;
let klein = null;
let kleinLoad = null;

function pairMeshQuads(mesh, maxAngleDeg = 20) {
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

function loadBunny() {
  if (!bunnyLoad) {
    bunnyLoad = (async () => {
      const response = await fetch(new URL('../../../assets/bunny.obj', import.meta.url));
      if (!response.ok) throw new Error(`bunny.obj: HTTP ${response.status}`);
      const { mesh, report } = importMesh('bunny.obj', await response.text());
      if (report.nonManifoldEdges || !mesh.triangles.length) throw new Error('bunny.obj: invalid surface mesh');
      bunny = mesh;
    })().catch((err) => {
      bunnyLoad = null;
      throw err;
    });
  }
  return bunnyLoad;
}

function loadKlein() {
  if (!kleinLoad) {
    kleinLoad = (async () => {
      const response = await fetch(new URL('../../../assets/models/Klein_Bottle.stl', import.meta.url));
      if (!response.ok) throw new Error(`Klein_Bottle.stl: HTTP ${response.status}`);
      const { mesh, report } = importMesh('Klein_Bottle.stl', await response.arrayBuffer());
      if (report.nonManifoldEdges || !mesh.triangles.length) throw new Error('Klein_Bottle.stl: invalid surface mesh');
      mesh.cellOf = pairMeshQuads(mesh);
      klein = mesh;
    })().catch((err) => {
      kleinLoad = null;
      throw err;
    });
  }
  return kleinLoad;
}

export const MENU_GROUPS = [
  ['icosphere', 'tetra', 'cube', 'dodeca', 'stellated', 'bunny'],
  ['torus', 'twistedTriTorus'],
  ['mobius', 'mobiusElastic', 'klein'],
];

export const MESHES = {
  icosphere: { label: 'Icosphere', fixedResolution: true, build: () => icosphereMesh(5, 1.2) },
  tetra: { label: 'Tetrahedron (4 faces)', fixedResolution: true, build: () => tetrahedronMesh(1.1) },
  cube: {
    label: 'Cube',
    build: (d) => cubeMesh(2, 1 + d),
    life: {
      build: (nu) => cubeMesh(2, Math.max(2, Math.round(nu / 10))),
      dims: (nu) => {
        const n = Math.max(2, Math.round(nu / 10));
        return [6 * n, n];
      },
    },
  },
  dodeca: { label: 'Dodecahedron (12 pentagonal faces)', fixedResolution: true, build: () => dodecahedronMesh(1.2) },
  stellated: {
    label: 'Stellated dodecahedron',
    fixedResolution: true,
    build: () => stellatedDodecahedronMesh(1.2),
  },
  bunny: {
    label: 'Stanford bunny (3,674 triangles)',
    fixedResolution: true,
    load: loadBunny,
    build: () => {
      if (!bunny) throw new Error('Stanford bunny is not loaded yet');
      return structuredClone(bunny);
    },
  },
  torus: {
    label: 'Torus',
    build: (d) => torusMesh(1.1, 0.45, 12 * (d + 1), 6 * (d + 1)),
    life: {
      build: (nu, nv) => torusMesh(1.3, Math.min(0.75, (1.3 * nv) / nu), nu, nv),
      dims: (nu, nv) => [nu, nv],
    },
  },
  twistedTriTorus: {
    label: 'Triangular section torus (twisted)',
    build: (d) => twistedTriTorusMesh(1.2, 0.46, 18 * (d + 1), 2 * (d + 1), 1),
    life: {
      build: (nu, nv) => twistedTriTorusMesh(1.2, 0.46, nu, Math.max(2, Math.round(nv / 3)), 1),
      dims: (nu, nv) => [nu, 3 * Math.max(2, Math.round(nv / 3))],
    },
  },
  mobius: {
    label: 'Möbius band',
    build: (d) => mobiusBandMesh(1.1, 0.5, 24 * (d + 1), 2 * (d + 1)),
    life: {
      build: (nu, nv) => mobiusBandMesh(1.1, 0.5, nu, nv),
      dims: (nu, nv) => [nu, nv],
    },
  },
  mobiusElastic: {
    label: 'Möbius band (spring-relaxed)',
    build: (d) => elasticMobiusMesh(1.5, 0.8, 24 * (d + 1), 2 * (d + 1)),
    life: {
      build: (nu, nv) => elasticMobiusMesh(1.5, 0.8, nu, nv),
      dims: (nu, nv) => [nu, nv],
    },
  },
  klein: {
    label: 'Klein bottle',
    fixedResolution: true,
    load: loadKlein,
    build: () => {
      if (!klein) throw new Error('Klein bottle is not loaded yet');
      return structuredClone(klein);
    },
  },
  // Additional library presets kept for programmatic/test access:
  octa: { label: 'Octahedron (8 faces)', fixedResolution: true, build: () => octahedronMesh(1.2) },
  icosa: { label: 'Icosahedron (20 faces)', fixedResolution: true, build: () => icosphereMesh(0, 1.2) },
  mobiusPaper: {
    label: 'Möbius band (developable)',
    build: (d) => paperMobiusMesh(7, 0.6, 16 * (d + 1)),
  },
  mobius3: {
    label: 'Band with 3 half-twists',
    build: (d) => mobiusBandMesh(1.1, 0.45, 32 * (d + 1), 2 * (d + 1), 3),
  },
  kleinGrid: {
    label: 'Klein bottle (parametric grid)',
    build: (d) => kleinBottleMesh(0.9, 0.35, 16 * (d + 1), 6 * (d + 1)),
    life: {
      build: (nu, nv) => kleinBottleMesh(1, 0.4, nu, nv),
      dims: (nu, nv) => [nu, nv],
    },
  },
  cylinder: {
    label: 'Open cylinder',
    build: (d) => cylinderMesh(0.9, 2.2, 8 * (d + 1), 2 * (d + 1)),
    life: {
      build: (nu, nv) => cylinderMesh(1, Math.min(3, (2 * Math.PI * nv) / nu), nu, nv),
      dims: (nu, nv) => [nu, nv],
    },
  },
  plane: {
    label: 'Flat square',
    build: (d) => planeMesh(2.4, 2.4, 2 * (d + 1), 2 * (d + 1)),
    life: {
      build: (nu, nv) => planeMesh(Math.min(3, (2 * nu) / nv), 2, nu, nv),
      dims: (nu, nv) => [nu, nv],
    },
  },
};

export function fillMeshSelect(select) {
  MENU_GROUPS.forEach((group, groupIndex) => {
    if (groupIndex > 0) select.appendChild(document.createElement('hr'));
    for (const k of group) {
      const m = MESHES[k];
      const o = document.createElement('option');
      o.value = k;
      o.textContent = m.label;
      select.appendChild(o);
      if (m.load) {
        o.disabled = true;
        o.textContent = `${m.label} (loading...)`;
        m.load().then(
          () => {
            o.disabled = false;
            o.textContent = m.label;
          },
          (err) => {
            o.textContent = `${m.label} (load failed)`;
            const message = document.createElement('div');
            message.className = 'hint';
            message.setAttribute('role', 'alert');
            message.textContent = `Mesh load failed: ${err.message}. Reload the page to retry.`;
            select.parentElement.after(message);
            console.error('Mesh preset load failed', err);
          },
        );
      }
    }
  });
  select.appendChild(document.createElement('hr'));
  const importOpt = document.createElement('option');
  importOpt.value = 'import';
  importOpt.textContent = 'Load .obj / .stl…';
  select.appendChild(importOpt);
  select.dataset.prevValue = select.value;
  select.addEventListener(
    'change',
    (e) => {
      if (select.value === 'import') {
        e.stopImmediatePropagation();
        select.value = select.dataset.prevValue || MENU_GROUPS[0][0];
        const fileInput = document.querySelector('input[type="file"]');
        fileInput?.click();
      } else {
        select.dataset.prevValue = select.value;
      }
    },
    true,
  );
}

// Read a File and import it through the library. Returns { mesh, report, name }.
export async function importMeshFile(file, radius = 1.3) {
  const name = file.name.toLowerCase();
  const data = name.endsWith('.obj') ? await file.text() : await file.arrayBuffer();
  const { mesh, report } = importMesh(file.name, data, { radius });
  return { mesh, report, name: file.name };
}

export function describeImport({ name, report }) {
  const flags = [];
  if (!report.orientable) flags.push('non-orientable');
  if (!report.closed) flags.push(`${report.boundaryEdges} boundary edges`);
  if (report.nonManifoldEdges) flags.push(`${report.nonManifoldEdges} non-manifold edges`);
  if (report.components > 1) flags.push(`${report.components} components`);
  return (
    `${name}: ${report.triangles} triangles, ${report.vertices} vertices, χ=${report.euler}` +
    (flags.length ? ` (${flags.join(', ')})` : '') +
    `\ncleaned: ${report.weldedAway} welded, ${report.degenerate} degenerate, ${report.duplicates} duplicates` +
    (report.flipped ? `, ${report.flipped} triangles re-wound` : '')
  );
}

// Wire a "Load mesh…" button (hidden <input type=file>) and window drag & drop to one handler.
export function wireMeshImport({ button, accept = '.obj,.stl', onFile }) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = accept;
  input.style.display = 'none';
  document.body.appendChild(input);
  button.onclick = () => input.click();
  input.onchange = () => {
    if (input.files?.[0]) onFile(input.files[0]);
    input.value = '';
  };
  window.addEventListener('dragover', (e) => {
    e.preventDefault();
    document.body.classList.add('dragging');
  });
  window.addEventListener('dragleave', () => document.body.classList.remove('dragging'));
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    document.body.classList.remove('dragging');
    const file = e.dataTransfer?.files?.[0];
    if (file) onFile(file);
  });
}

// Add/replace the "custom" option in a mesh <select>.
export function setCustomOption(select, label) {
  let opt = select.querySelector('option[value="custom"]');
  if (!opt) {
    opt = document.createElement('option');
    opt.value = 'custom';
    const importOpt = select.querySelector('option[value="import"]');
    if (importOpt) select.insertBefore(opt, importOpt);
    else select.appendChild(opt);
  }
  opt.textContent = label;
  select.value = 'custom';
  select.dataset.prevValue = 'custom';
}
