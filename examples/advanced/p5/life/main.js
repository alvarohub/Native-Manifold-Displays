// Game of Life on preset quad grids or triangle cells of any surface — p5.js + p5-manifold host.
import p5 from '../shared/p5Loader.js';
import { manifoldAddon } from '../../../../src/p5/index.js';
import { cellAdjacency, meshStats, orientTriangles, Surface } from '../../../../src/core/index.js';
import { appearanceControl } from '../../shared/appearance.js';
import { surfacePanel } from '../../shared/surfacePanel.js';
import { MESHES, fillMeshSelect, importMeshFile, describeImport, wireMeshImport, setCustomOption } from '../../shared/meshes.js';
import { parseLifeRule as parseRule, lifeStep, LIFE_PATTERNS as PATTERNS } from '../../../../src/physics/index.js';
import { buildLifeSurface, cellBorderEdges } from '../../shared/surfaces.js';

p5.registerAddon(manifoldAddon);

const $ = (id) => document.getElementById(id);
const ui = Object.fromEntries(
  [
    'surf',
    'subdiv',
    'nu',
    'nv',
    'nbh',
    'rule',
    'seed',
    'speed',
    'run',
    'stepOnce',
    'reset',
    'grid',
    'readout',
    'panel',
    'collapse',
    'loadMesh',
    'meshNote',
    'layoutHint',
  ].map((id) => [id, $(id)]),
);
for (const id of ['subdiv', 'nu', 'nv', 'speed']) {
  if (!ui[id]) continue;
  const sync = () => ($(id + 'Out').textContent = ui[id].value);
  ui[id].addEventListener('input', sync);
  sync();
}
ui.collapse.onclick = () => {
  ui.panel.classList.toggle('collapsed');
  ui.collapse.textContent = ui.panel.classList.contains('collapsed') ? '+' : '–';
};
if (window.innerWidth < 900) ui.collapse.click();

let customMesh = null;
fillMeshSelect(ui.surf);
ui.surf.value = 'mobius';
ui.surf.dataset.prevValue = 'mobius';

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const styles = {};
const cellStyleAnchor = ui.grid.closest('.row').nextElementSibling;
for (const [id, label, color, opacity, width] of [
  ['alive', 'Live cells', '#ffb45d', 1, null],
  ['dead', 'Dead cells', '#1b2130', 1, null],
  ['heat', 'Trail glow', '#7a3d8f', 1, null],
  ['borders', 'Cell borders', '#3a4660', 0.6, 1],
]) {
  const parent = ui.grid.closest('fieldset');
  styles[id] = appearanceControl(parent, {
    id,
    label,
    color,
    opacity,
    width,
    before: cellStyleAnchor,
    onInput: () => paint(),
  });
}

let display = null;
let mesh, adjacency, alive, next, heat, rule, nu, nv, borderSegments, borderGeom, generation, stats, orientable, cellOf, dims;
let cellColors;
let running = true;
let acc = 0;
let overPanel = false;
ui.panel.addEventListener('pointerenter', () => (overPanel = true));
ui.panel.addEventListener('pointerleave', () => (overPanel = false));

function build() {
  nu = parseInt(ui.nu.value, 10);
  nv = parseInt(ui.nv.value, 10);
  const detail = parseInt(ui.subdiv?.value ?? '2', 10);
  const key = ui.surf.value;
  ({ mesh, cellOf, dims } = buildLifeSurface(key, nu, nv, customMesh, detail));
  if (ui.subdiv) {
    ui.subdiv.disabled = key === 'custom' || !!dims || !!MESHES[key]?.fixedResolution;
  }
  adjacency = cellAdjacency(mesh, cellOf, { by: ui.nbh.value });
  stats = meshStats(mesh);
  orientable = orientTriangles(structuredClone(mesh)).orientable;
  const n = adjacency.length;
  alive = new Uint8Array(n);
  next = new Uint8Array(n);
  heat = new Float32Array(n);

  ui.nu.disabled = !dims;
  ui.nv.disabled = !dims || ui.surf.value === 'cube';
  for (const option of ui.seed.options) option.disabled = !dims && !!PATTERNS[option.value];
  if (!dims && PATTERNS[ui.seed.value]) ui.seed.value = 'random';
  ui.nbh.options[0].textContent = dims ? 'share a corner (Moore-like)' : 'share a vertex (variable degree)';
  ui.nbh.options[1].textContent = dims ? 'share an edge (von Neumann-like)' : 'share an edge (3 on closed triangles)';
  ui.layoutHint.textContent = dims
    ? 'Preset quad cells: neighbours come from mesh connectivity, not a Fermi frame. Cube uses only "cells around".'
    : 'One triangle = one cell; fixed preset resolution or uploaded mesh resolution. B3/S23 runs on this graph.';

  const surface = Surface.fromMesh(mesh, { name: ui.surf.value });
  borderSegments = cellBorderEdges(mesh, cellOf).map(([a, b]) => ({
    a: mesh.positions[a],
    b: mesh.positions[b],
  }));
  if (display) {
    display.freeRetainedSegments(borderGeom);
    display.setSurface(surface);
    borderGeom = display.retainSegments(borderSegments);
  }
  cellColors = new Float32Array(surface.faces.length * 12);
  seed();
}

function seed() {
  alive.fill(0);
  heat.fill(0);
  generation = 0;
  const kind = ui.seed.value;
  if (kind === 'random') {
    for (let c = 0; c < alive.length; c++) alive[c] = Math.random() < 0.3 ? 1 : 0;
  } else if (PATTERNS[kind] && dims) {
    const nCells = adjacency.length;
    const j0 = Math.max(0, Math.floor(dims[1] / 2) - 2);
    for (const [di, dj] of PATTERNS[kind]) {
      const j = j0 + dj;
      if (j < 0 || j >= dims[1]) continue;
      const c = Math.floor((di % Math.max(1, Math.floor(nCells / dims[1]))) * dims[1] + j);
      if (c < nCells) alive[c] = 1;
    }
  }
  setRule();
  paint();
}

function setRule() {
  const r = parseRule(ui.rule.value);
  ui.rule.style.borderColor = r ? '' : '#d9534f';
  if (r) rule = r;
}

function step() {
  lifeStep(alive, adjacency, rule, next);
  for (let c = 0; c < alive.length; c++) heat[c] = next[c] ? 1 : heat[c] * 0.82;
  [alive, next] = [next, alive];
  generation++;
}

function paint() {
  if (!display || !cellColors) return;
  const aliveRgb = hexToRgb(styles.alive.color);
  const deadRgb = hexToRgb(styles.dead.color);
  const glowRgb = hexToRgb(styles.heat.color);
  const faces = display.surface.faces;
  for (let f = 0; f < faces.length; f++) {
    const t = faces[f].id;
    const c = cellOf[t];
    const fade = Math.min(1, heat[c] * 0.9);
    let r, g, b, alpha;
    if (alive[c]) {
      [r, g, b] = aliveRgb;
      alpha = styles.alive.opacity;
    } else {
      r = deadRgb[0] + (glowRgb[0] - deadRgb[0]) * fade;
      g = deadRgb[1] + (glowRgb[1] - deadRgb[1]) * fade;
      b = deadRgb[2] + (glowRgb[2] - deadRgb[2]) * fade;
      alpha = styles.dead.opacity * (1 - fade) + styles.heat.opacity * fade;
    }
    for (let k = 0; k < 3; k++) {
      const o = (3 * f + k) * 4;
      cellColors[o] = r;
      cellColors[o + 1] = g;
      cellColors[o + 2] = b;
      cellColors[o + 3] = alpha;
    }
  }
  display.setFaceColors(cellColors);
  readout();
}

function readout() {
  if (!alive || !rule) return;
  let pop = 0;
  for (const a of alive) pop += a;
  const hist = {};
  for (const a of adjacency) hist[a.length] = (hist[a.length] ?? 0) + 1;
  const label = ui.surf.options[ui.surf.selectedIndex]?.text ?? ui.surf.value;
  ui.readout.textContent =
    `${label}: χ=${stats.euler}  ${stats.closed ? 'closed' : 'open'}  ` +
    `${orientable ? 'orientable' : 'NON-orientable'}\n` +
    `${dims ? `${dims[0]}×${dims[1]} = ${alive.length} quad cells` : alive.length < mesh.triangles.length ? `${alive.length} quad cells (coplanar diagonals merged)` : `${alive.length} triangle cells`}   neighbour counts: ${Object.entries(hist)
      .map(([k, v]) => `${k}×${v}`)
      .join('  ')}\n` +
    `rule ${rule.text}   generation ${generation}   population ${pop}`;
}

ui.surf.onchange = ui.nu.onchange = ui.nv.onchange = ui.nbh.onchange = build;
if (ui.subdiv) ui.subdiv.onchange = build;
wireMeshImport({
  button: ui.loadMesh,
  onFile: async (file) => {
    try {
      const imported = await importMeshFile(file);
      if (imported.report.nonManifoldEdges || !imported.mesh.triangles.length) {
        throw new Error('Use a surface with triangles and no non-manifold edges.');
      }
      customMesh = imported.mesh;
      setCustomOption(ui.surf, `${file.name} (${imported.report.triangles} tri)`);
      ui.meshNote.textContent = describeImport(imported);
      build();
    } catch (err) {
      ui.meshNote.textContent = `Import failed: ${err.message}`;
    }
  },
});
ui.seed.onchange = seed;
ui.rule.oninput = setRule;
ui.reset.onclick = seed;
ui.run.onclick = () => {
  running = !running;
  ui.run.classList.toggle('on', running);
  ui.run.textContent = running ? 'running' : 'paused';
};
ui.stepOnce.onclick = () => {
  step();
  paint();
};

new p5((p) => {
  let downAt = null;

  p.setup = () => {
    const canvas = p.createCanvas(window.innerWidth, window.innerHeight, p.WEBGL);
    canvas.parent('app');
    p.camera(0.4, -3.4, 3.0, 0, 0, 0, 0, 0, 1);
    p.perspective(p.PI / 4, p.width / p.height, 0.1, 100);
    build();
    display = p.createManifoldCanvas(Surface.fromMesh(mesh, { name: ui.surf.value }), {
      customLabel: 'Life cell states',
      style: { faces: { source: 'custom' }, edges: { visible: false } },
    });
    borderGeom = display.retainSegments(borderSegments);
    surfacePanel(ui.surf.closest('fieldset'), display);
    paint();

    canvas.elt.addEventListener('pointerdown', (e) => {
      downAt = [e.clientX, e.clientY];
    });
    canvas.elt.addEventListener('pointerup', (e) => {
      if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
      const r = canvas.elt.getBoundingClientRect();
      const hit = display.pick(e.clientX - r.left, e.clientY - r.top);
      if (!hit) return;
      const c = cellOf[hit.faceId];
      alive[c] ^= 1;
      heat[c] = alive[c];
      paint();
    });
  };

  p.windowResized = () => {
    p.resizeCanvas(window.innerWidth, window.innerHeight);
    p.perspective(p.PI / 4, p.width / p.height, 0.1, 100);
  };

  p.draw = () => {
    p.background('#0a0d12');
    p.ambientLight(155);
    p.directionalLight(210, 210, 210, -0.6, 0.8, -1);
    if (!overPanel) p.orbitControl();

    const dt = Math.min(0.1, p.deltaTime / 1000);
    if (running) {
      acc += dt * parseFloat(ui.speed.value);
      let stepped = false;
      while (acc >= 1) {
        step();
        acc -= 1;
        stepped = true;
      }
      if (stepped) paint();
    }

    display.draw({
      overlay: () => {
        if (ui.grid.checked && borderGeom) {
          display.drawRetainedSegments(borderGeom, {
            stroke: styles.borders.color,
            strokeWidth: 0.004 * (styles.borders.width ?? 1),
            opacity: styles.borders.opacity,
          });
        }
      },
    });
  };
});
