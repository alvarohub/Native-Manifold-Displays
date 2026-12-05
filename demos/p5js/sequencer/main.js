// Geodesic Topological Sequencer in p5.js — moving geodesic read-heads on any manifold triggering WebAudio notes.
import p5 from '../shared/p5Loader.js';
import { manifoldAddon } from '../../../p5-manifold/index.js';
import { Surface, meshStats } from '../../../manifold-core/index.js';
import { add3, sub3, scl3, len3, dot3, norm2, lerp3 } from '../../../manifold-core/src/vec.js';
import { appearanceControl } from '../../shared/appearance.js';
import { surfacePanel } from '../../shared/surfacePanel.js';
import { MESHES, fillMeshSelect, importMeshFile, wireMeshImport, setCustomOption } from '../../shared/meshes.js';
import { buildLifeSurface, cellBorderEdges, buildCellRails } from '../../shared/surfaces.js';

p5.registerAddon(manifoldAddon);

const HEAD_COLORS = ['#7be0ff', '#ff6688', '#9dff7b', '#ffd27b', '#c792ea', '#ff9e64', '#4fd6be', '#f7768e'];
const SCALE_MIDI = [48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76, 79];

class WebSynth {
  constructor() {
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.18;
    this.master.connect(this.ctx.destination);
  }

  resume() {
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  playNote(midi, dur = 0.2, wave = 'triangle', gain = 0.45) {
    this.resume();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(440 * Math.pow(2, (midi - 69) / 12), now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  triggerCell(cellIndex, headIndex, mode = 'pentatonic') {
    const midi = SCALE_MIDI[(cellIndex + 3 * headIndex) % SCALE_MIDI.length];
    if (mode === 'drums' && headIndex % 2 === 1) {
      this.playNote(36 + (cellIndex % 5) * 3, 0.14, 'sine', 0.65);
    } else {
      this.playNote(midi, 0.22, headIndex % 2 === 0 ? 'triangle' : 'sine', 0.42);
    }
  }
}

const $ = (id) => document.getElementById(id);
const ui = Object.fromEntries(
  [
    'surf',
    'subdiv',
    'motion',
    'nu',
    'nv',
    'heads',
    'speed',
    'voice',
    'pattern',
    'sound',
    'run',
    'reset',
    'grid',
    'trails',
    'readout',
    'panel',
    'collapse',
    'loadMesh',
  ].map((id) => [id, $(id)]),
);
for (const id of ['subdiv', 'nu', 'nv', 'heads', 'speed']) {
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
ui.surf.value = 'twistedTriTorus';
ui.surf.dataset.prevValue = 'twistedTriTorus';

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const styles = {
  armed: appearanceControl(ui.grid.closest('fieldset'), {
    id: 'armed',
    label: 'Armed cells',
    color: '#ffd27b',
    opacity: 1,
    before: ui.grid.closest('.row'),
    onInput: () => paint(),
  }),
  base: appearanceControl(ui.grid.closest('fieldset'), {
    id: 'base',
    label: 'Unarmed cells',
    color: '#1b2434',
    opacity: 1,
    before: ui.grid.closest('.row'),
    onInput: () => paint(),
  }),
  borders: appearanceControl(ui.grid.closest('fieldset'), {
    id: 'borders',
    label: 'Cell borders',
    color: '#3a4a66',
    opacity: 0.55,
    width: 1,
    before: ui.grid.closest('.row'),
  }),
};

let display = null;
let surface = null;
let mesh, cellOf, dims, nCells, cellRails;
let armed, glow, glowColor;
let cellColors;
let borderGeom = null;
let heads = [];
let running = true;
let soundOn = false;
let synth = null;
let totalTriggers = 0;
let overPanel = false;
ui.panel.addEventListener('pointerenter', () => (overPanel = true));
ui.panel.addEventListener('pointerleave', () => (overPanel = false));

function build() {
  const nu = parseInt(ui.nu.value, 10);
  const nv = parseInt(ui.nv.value, 10);
  const detail = parseInt(ui.subdiv?.value ?? '2', 10);
  const key = ui.surf.value;
  ({ mesh, cellOf, dims } = buildLifeSurface(key, nu, nv, customMesh, detail));
  ui.nu.disabled = !dims;
  ui.nv.disabled = !dims || key === 'cube';
  if (ui.subdiv) {
    ui.subdiv.disabled = key === 'custom' || !!dims || !!MESHES[key]?.fixedResolution;
  }
  surface = Surface.fromMesh(mesh, { name: key });
  nCells = Math.max(...cellOf) + 1;
  cellRails = buildCellRails(mesh, cellOf);
  armed = new Uint8Array(nCells);
  glow = new Float32Array(nCells);
  glowColor = Array.from({ length: nCells }, () => [1, 0.85, 0.4]);
  cellColors = new Float32Array(surface.faces.length * 12);

  const borderSegments = cellBorderEdges(mesh, cellOf).map(([a, b]) => ({
    a: mesh.positions[a],
    b: mesh.positions[b],
  }));
  if (display) {
    display.freeRetainedSegments(borderGeom);
    display.setSurface(surface);
    borderGeom = display.retainSegments(borderSegments);
  }
  seedScore();
  seedHeads();
  paint();
}

function seedScore() {
  armed.fill(0);
  glow.fill(0);
  const kind = ui.pattern.value;
  if (kind === 'random') {
    for (let c = 0; c < nCells; c++) armed[c] = Math.random() < 0.15 ? 1 : 0;
  } else if (kind === 'euclidean') {
    for (let c = 0; c < nCells; c++) {
      if ((c * 5) % 16 === 0 || (c * 3) % 23 === 0) armed[c] = 1;
    }
  }
}

function oppositeRailSide(rail, inSide, parity = 0) {
  const m = rail.sides.length;
  if (m === 0) return 0;
  if (m === 4) return (inSide + 2) % 4;
  if (m === 3) return (inSide + 1 + (parity & 1)) % 3;
  return (inSide + Math.floor(m / 2)) % m;
}

function railedPosition3D(h) {
  const rail = cellRails[h.cell];
  if (!rail || !rail.sides.length) return lifted(h.point, 0.012);
  const pIn = rail.sides[h.inSide % rail.sides.length].mid3;
  const pOut = rail.sides[h.outSide % rail.sides.length].mid3;
  return h.progress < 0.5
    ? lerp3(pIn, rail.center3, h.progress * 2)
    : lerp3(rail.center3, pOut, (h.progress - 0.5) * 2);
}

function syncHeadFromRail(h) {
  const rail = cellRails[h.cell];
  if (!rail || !rail.sides.length) return;
  const pos3 = railedPosition3D(h);
  const faceId = rail.faceId;
  const [x, y] = surface.toChart(faceId, pos3);
  h.point = { faceId, x, y };
  const pIn = rail.sides[h.inSide % rail.sides.length].mid3;
  const pOut = rail.sides[h.outSide % rail.sides.length].mid3;
  const tang3 = sub3(pOut, pIn);
  const f = surface.faceById(faceId);
  h.dir = norm2([dot3(tang3, f.u), dot3(tang3, f.v)]);
}

function snapHeadToRail(h) {
  const c = cellOf[h.point.faceId] ?? h.cell;
  h.cell = c;
  const rail = cellRails[c];
  if (!rail || !rail.sides.length) return;
  const f = surface.faceById(h.point.faceId);
  const vel3 = add3(scl3(f.u, h.dir[0]), scl3(f.v, h.dir[1]));
  let bestOut = 0;
  let bestDot = -Infinity;
  rail.sides.forEach((s, idx) => {
    const dir3 = sub3(s.mid3, rail.center3);
    const d = dot3(dir3, vel3);
    if (d > bestDot) {
      bestDot = d;
      bestOut = idx;
    }
  });
  const m = rail.sides.length;
  h.outSide = bestOut;
  h.inSide = m === 4 ? (bestOut + 2) % 4 : (bestOut + 1) % m;
  h.progress = 0.5;
}

function triggerCellIfArmed(c, h) {
  if (!armed[c]) return false;
  glow[c] = 1.0;
  glowColor[c] = h.rgb;
  totalTriggers++;
  if (soundOn) {
    synth ??= new WebSynth();
    synth.triggerCell(c, h.id, ui.voice.value);
  }
  return true;
}

function seedHeads() {
  heads = [];
  const count = parseInt(ui.heads.value, 10);
  for (let i = 0; i < count; i++) {
    // Spread heads across different rows/lanes (j) and columns (i)
    const c = dims
      ? Math.floor(((i + 0.5) / count) * dims[0]) * dims[1] + (i % dims[1])
      : Math.floor(((i + 0.5) / count) * nCells);
    const rail = cellRails[c];
    const pt = surface.centroid(rail.faceId);
    const m = Math.max(1, rail.sides.length);
    // On quad grids (sides 1 and 3 cross the spoke edges along the band/torus loop),
    // start heads along the longitudinal rail (inSide = 3 -> outSide = 1) so they loop around the band!
    const inSide = m === 4 ? 3 : i % m;
    const outSide = oppositeRailSide(rail, inSide, i);
    const pIn = rail.sides[inSide].mid3;
    const pOut = rail.sides[outSide].mid3;
    const tang3 = sub3(pOut, pIn);
    const f = surface.faceById(rail.faceId);
    const dir = norm2([dot3(tang3, f.u), dot3(tang3, f.v)]);
    const h = {
      id: i,
      point: pt,
      dir,
      cell: c,
      inSide,
      outSide,
      progress: 0.5,
      stepParity: i,
      speedScale: 0.75 + 0.25 * (i % 3),
      color: HEAD_COLORS[i % HEAD_COLORS.length],
      rgb: hexToRgb(HEAD_COLORS[i % HEAD_COLORS.length]),
      trail: [],
      pos3: rail.center3,
    };
    h.pos3 = ui.motion.value === 'railed' ? railedPosition3D(h) : lifted(pt, 0.012);
    h.trail.push(h.pos3);
    heads.push(h);
  }
  paint();
}

function lifted(pt, d = 0.012) {
  return add3(surface.to3D(pt), scl3(surface.normal(pt.faceId), d));
}

function stepHeads(dt) {
  const baseSpeed = parseFloat(ui.speed.value);
  const railed = ui.motion.value === 'railed';
  let dirty = false;
  for (let c = 0; c < nCells; c++) {
    if (glow[c] > 0.005) {
      glow[c] *= Math.exp(-3.6 * dt);
      dirty = true;
    } else if (glow[c] > 0) {
      glow[c] = 0;
      dirty = true;
    }
  }
  for (const h of heads) {
    // Keep armed cell brightly lit while head is sitting on top of it
    if (armed[h.cell] && glow[h.cell] < 0.95) {
      glow[h.cell] = 1.0;
      glowColor[h.cell] = h.rgb;
      dirty = true;
    }
    const dist = baseSpeed * h.speedScale * dt;
    if (railed) {
      const rail = cellRails[h.cell];
      if (!rail || !rail.sides.length) continue;
      const pIn = rail.sides[h.inSide % rail.sides.length].mid3;
      const pOut = rail.sides[h.outSide % rail.sides.length].mid3;
      const cellLen = Math.max(0.02, len3(sub3(rail.center3, pIn)) + len3(sub3(pOut, rail.center3)));
      h.progress += dist / cellLen;
      let safety = 0;
      while (h.progress >= 1 && safety++ < 16) {
        h.progress -= 1;
        const exitSide = rail.sides[h.outSide % rail.sides.length];
        h.trail.push(exitSide.mid3);
        if (exitSide.nextCell >= 0 && exitSide.nextSide >= 0) {
          h.cell = exitSide.nextCell;
          h.inSide = exitSide.nextSide;
          h.stepParity++;
          const nextRail = cellRails[h.cell];
          h.outSide = oppositeRailSide(nextRail, h.inSide, h.stepParity);
          if (triggerCellIfArmed(h.cell, h)) dirty = true;
        } else {
          // Bounce at open boundary rim
          const tmp = h.inSide;
          h.inSide = h.outSide;
          h.outSide = tmp;
        }
      }
      h.pos3 = railedPosition3D(h);
      const prev = h.trail.at(-1);
      if (!prev || len3(sub3(h.pos3, prev)) > 1e-5) h.trail.push(h.pos3);
    } else {
      const r = surface.trace(h.point, h.dir, dist);
      h.point = r.end;
      h.dir = norm2(r.dir);
      for (const sample of r.polyline) {
        const q = lifted(sample, 0.012);
        const prev = h.trail.at(-1);
        if (!prev || Math.hypot(q[0] - prev[0], q[1] - prev[1], q[2] - prev[2]) > 1e-6) {
          h.trail.push(q);
        }
        const c = cellOf[sample.faceId];
        if (c !== h.cell) {
          h.cell = c;
          if (triggerCellIfArmed(c, h)) dirty = true;
        }
      }
      h.pos3 = lifted(h.point, 0.012);
    }
    if (h.trail.length > 90) h.trail.splice(0, h.trail.length - 90);
  }
  if (dirty) paint();
}

function paint() {
  if (!display || !cellColors) return;
  const armedRgb = hexToRgb(styles.armed.color);
  const baseRgb = hexToRgb(styles.base.color);
  const faces = surface.faces;
  const headCells = new Set(heads.map((h) => h.cell));
  for (let f = 0; f < faces.length; f++) {
    const c = cellOf[faces[f].id];
    const isUnderHead = headCells.has(c);
    const gVal = isUnderHead && armed[c] ? 1.0 : glow[c];
    const gCol = glowColor[c];
    const src = armed[c] ? armedRgb : baseRgb;
    let r = src[0] * (1 - gVal) + gCol[0] * gVal;
    let g = src[1] * (1 - gVal) + gCol[1] * gVal;
    let b = src[2] * (1 - gVal) + gCol[2] * gVal;
    if (armed[c] && gVal > 0.01) {
      // Vivid emissive flash when head passes over an armed cell
      const flash = Math.pow(gVal, 0.65) * 0.75;
      r = Math.min(1, r + flash);
      g = Math.min(1, g + flash);
      b = Math.min(1, b + flash);
    } else if (isUnderHead && !armed[c]) {
      // Subtle cursor highlight on unarmed cell under head
      r = Math.min(1, r + 0.14);
      g = Math.min(1, g + 0.18);
      b = Math.min(1, b + 0.24);
    }
    const a = armed[c] ? styles.armed.opacity : styles.base.opacity;
    for (let k = 0; k < 3; k++) {
      const o = (3 * f + k) * 4;
      cellColors[o] = r;
      cellColors[o + 1] = g;
      cellColors[o + 2] = b;
      cellColors[o + 3] = a;
    }
  }
  display.setFaceColors(cellColors);
}

function updateReadout() {
  if (!surface) return;
  const st = meshStats(mesh);
  let nArmed = 0;
  for (const a of armed) nArmed += a;
  ui.readout.textContent =
    `${surface.name}: F=${st.F} χ=${st.euler}  (${nCells} cells, ${nArmed} armed)\n` +
    `mode: ${ui.motion.value === 'railed' ? 'railed (parallel to cells)' : 'unrailed (free geodesic)'}\n` +
    `${heads.length} heads   triggers=${totalTriggers}   audio: ${soundOn ? 'ON' : 'OFF'}`;
}

ui.surf.onchange = ui.nu.onchange = ui.nv.onchange = build;
if (ui.subdiv) ui.subdiv.onchange = build;
ui.motion.onchange = () => {
  for (const h of heads) {
    if (ui.motion.value === 'railed') snapHeadToRail(h);
    else syncHeadFromRail(h);
  }
  updateReadout();
};
ui.heads.onchange = ui.reset.onclick = seedHeads;
ui.pattern.onchange = () => {
  seedScore();
  paint();
};
ui.sound.onclick = () => {
  soundOn = !soundOn;
  if (soundOn) {
    synth ??= new WebSynth();
    synth.resume();
  }
  ui.sound.classList.toggle('on', soundOn);
  ui.sound.textContent = soundOn ? 'sound on' : 'sound off (click to enable)';
};
ui.run.onclick = () => {
  running = !running;
  ui.run.classList.toggle('on', running);
  ui.run.textContent = running ? 'running' : 'paused';
};

wireMeshImport({
  button: ui.loadMesh,
  onFile: async (file) => {
    try {
      const imported = await importMeshFile(file, 1.3);
      customMesh = imported.mesh;
      setCustomOption(ui.surf, `${file.name} (${imported.report.triangles} tri)`);
      build();
    } catch (err) {
      ui.readout.textContent = `Import failed: ${err.message}`;
    }
  },
});

new p5((p) => {
  let downAt = null;
  let frameTick = 0;

  p.setup = () => {
    const canvas = p.createCanvas(window.innerWidth, window.innerHeight, p.WEBGL);
    canvas.parent('app');
    p.camera(0, -3.5, 2.5, 0, 0, 0, 0, 0, 1);
    p.perspective(p.PI / 4, p.width / p.height, 0.1, 100);
    build();
    display = p.createManifoldCanvas(surface, {
      customLabel: 'Sequencer cells',
      style: { faces: { source: 'custom' }, edges: { visible: false } },
    });
    const borderSegments = cellBorderEdges(mesh, cellOf).map(([a, b]) => ({
      a: mesh.positions[a],
      b: mesh.positions[b],
    }));
    borderGeom = display.retainSegments(borderSegments);
    surfacePanel(ui.surf.closest('fieldset'), display);
    paint();

    canvas.elt.addEventListener('pointerdown', (e) => {
      downAt = [e.clientX, e.clientY, e.shiftKey];
    });
    canvas.elt.addEventListener('pointerup', (e) => {
      if (!downAt) return;
      const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
      const shift = downAt[2] || e.shiftKey;
      downAt = null;
      if (moved > 5) return;
      const r = canvas.elt.getBoundingClientRect();
      const hit = display.pick(e.clientX - r.left, e.clientY - r.top);
      if (!hit) return;
      if (shift) {
        const idx = heads.length;
        const col = HEAD_COLORS[idx % HEAD_COLORS.length];
        const c = cellOf[hit.faceId];
        const rail = cellRails[c];
        const m = Math.max(1, rail.sides.length);
        const inSide = 0;
        const outSide = oppositeRailSide(rail, inSide, idx);
        const pt = { faceId: hit.faceId, x: hit.x, y: hit.y };
        const h = {
          id: idx,
          point: pt,
          dir: [1, 0.25],
          cell: c,
          inSide,
          outSide,
          progress: 0.5,
          stepParity: idx,
          speedScale: 1,
          color: col,
          rgb: hexToRgb(col),
          pos3: ui.motion.value === 'railed' ? rail.center3 : lifted(pt, 0.012),
          trail: [],
        };
        h.trail.push(h.pos3);
        heads.push(h);
        paint();
      } else {
        const c = cellOf[hit.faceId];
        armed[c] ^= 1;
        glow[c] = armed[c] ? 0.9 : 0;
        paint();
      }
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

    const dt = Math.min(0.04, p.deltaTime / 1000);
    if (running) stepHeads(dt);

    display.draw({
      overlay: () => {
        if (ui.grid.checked && borderGeom) {
          display.drawRetainedSegments(borderGeom, {
            stroke: styles.borders.color,
            strokeWidth: 0.004 * (styles.borders.width ?? 1),
            opacity: styles.borders.opacity,
          });
        }
        // Highlight armed cells currently being triggered with a bright glowing outline
        const flashSegs = [];
        for (let c = 0; c < nCells; c++) {
          if (armed[c] && glow[c] > 0.15) {
            const corners = cellRails[c]?.corners3;
            if (corners && corners.length >= 3) {
              for (let k = 0; k < corners.length; k++) {
                flashSegs.push({
                  a: corners[k],
                  b: corners[(k + 1) % corners.length],
                  color: [1, 1, 1],
                  opacity: glow[c],
                });
              }
            }
          }
        }
        if (flashSegs.length) {
          display.drawSegments(flashSegs, { stroke: '#ffffff', strokeWidth: 0.014, opacity: 1 });
        }

        const trailSegs = [];
        const headMarkers = [];
        for (const h of heads) {
          const pos = h.pos3 ?? lifted(h.point, 0.02);
          headMarkers.push({ position: pos, radius: 0.032, color: h.rgb, opacity: 1 });
          if (ui.trails.checked && h.trail.length > 1) {
            for (let k = 0; k + 1 < h.trail.length; k++) {
              trailSegs.push({ a: h.trail[k], b: h.trail[k + 1], color: h.rgb });
            }
          }
        }
        if (headMarkers.length) {
          display.drawMarkers(headMarkers, { radius: 0.032 });
        }
        if (trailSegs.length) {
          display.drawSegments(trailSegs, { strokeWidth: 0.009, opacity: 0.85 });
        }
      },
    });

    if (frameTick++ % 10 === 0) updateReadout();
  };
});
