// Demo D2 in p5.js — drawing on a surface using p5-manifold + manifold-ink.
import p5 from '../shared/p5Loader.js';
import { manifoldAddon } from '../../../p5-manifold/index.js';
import { imprintContours } from '../../../manifold-canvas/index.js';
import { Surface, meshStats } from '../../../manifold-core/index.js';
import {
  parseSVGPath,
  contoursFromCommands,
  contoursBBox,
  transformContours,
  polylineLength,
  circleContour,
  LSYSTEMS,
  lsystemContours,
  rotateFrame,
  translateFrame,
  frameFromPoint,
  liftContour,
} from '../../../manifold-ink/index.js';
import { appearanceControl } from '../../shared/appearance.js';
import { surfacePanel } from '../../shared/surfacePanel.js';
import {
  MESHES,
  fillMeshSelect,
  importMeshFile,
  describeImport,
  wireMeshImport,
  setCustomOption,
} from '../../shared/meshes.js';

p5.registerAddon(manifoldAddon);

function download(filename, text, mime = 'text/plain') {
  const blob = new Blob([text], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const $ = (id) => document.getElementById(id);
const ui = Object.fromEntries(
  [
    'mesh',
    'subdiv',
    'source',
    'text',
    'font',
    'svg',
    'density',
    'mode',
    'size',
    'angle',
    'nudgeL',
    'nudgeR',
    'nudgeU',
    'nudgeD',
    'animate',
    'showGap',
    'showFrame',
    'lineOpacity',
    'exportJson',
    'exportObj',
    'readout',
    'panel',
    'collapse',
    'loadMesh',
    'loadFont',
    'lsys',
    'lsysIter',
    'lsysAngle',
  ].map((id) => [id, $(id)]),
);
const bindRange = (input, fmt = (v) => v) => {
  const out = $(input.id + 'Out');
  const sync = () => (out.textContent = fmt(parseFloat(input.value)));
  input.addEventListener('input', sync);
  sync();
};
bindRange(ui.subdiv);
bindRange(ui.density);
bindRange(ui.size, (v) => v.toFixed(2));
bindRange(ui.angle, (v) => `${v}°`);
bindRange(ui.lineOpacity, (v) => v.toFixed(2));
bindRange(ui.lsysIter);
bindRange(ui.lsysAngle, (v) => `${v}°`);
for (const k of Object.keys(LSYSTEMS)) {
  const o = document.createElement('option');
  o.value = k;
  o.textContent = k;
  ui.lsys.appendChild(o);
}
const syncLsysDefaults = () => {
  const p = LSYSTEMS[ui.lsys.value];
  ui.lsysIter.value = p.iterations;
  ui.lsysAngle.value = p.angle;
  ui.lsysIter.dispatchEvent(new Event('input'));
  ui.lsysAngle.dispatchEvent(new Event('input'));
};
syncLsysDefaults();
ui.collapse.onclick = () => {
  ui.panel.classList.toggle('collapsed');
  ui.collapse.textContent = ui.panel.classList.contains('collapsed') ? '+' : '–';
};
if (window.innerWidth < 900) ui.collapse.click();

let customMesh = null;
let importNote = '';
fillMeshSelect(ui.mesh);

const COLORS = { turtle: '#ffd27b', exp: '#7be0ff', fermi: '#9dff7b' };
const styles = {};
const imprintPanel = ui.mode.closest('fieldset');
for (const [name, color] of Object.entries({ ...COLORS, gap: '#ff4d4d', frame: '#ffffff' })) {
  const before =
    name === 'gap'
      ? ui.showFrame.closest('.row')
      : name === 'frame'
        ? ui.lineOpacity.closest('.row')
        : ui.size.closest('.row');
  styles[name] = appearanceControl(imprintPanel, {
    id: name,
    label: name,
    color,
    width: 1.5,
    before,
    onInput: () => {},
  });
}

let display = null;
let surface = null;
let frame = null;
let contours = [];
let font = null;
let lastResult = null;
let animating = false;
let dirty = true;
let overPanel = false;
ui.panel.addEventListener('pointerenter', () => (overPanel = true));
ui.panel.addEventListener('pointerleave', () => (overPanel = false));

function buildSurface() {
  const key = ui.mesh.value;
  ui.subdiv.disabled = key === 'custom' || !!MESHES[key].fixedResolution;
  const d = parseInt(ui.subdiv.value, 10);
  const mesh = key === 'custom' && customMesh ? customMesh : MESHES[key].build(d);
  surface = Surface.fromMesh(mesh, { name: key });
  if (display) display.setSurface(surface);
  const hit = surface.raycast([0, -3.4, 2.2], [0, 3.4, -2.2]) ?? surface.centroid(0);
  frame = frameFromPoint(surface, hit, [1, 0, 0], parseFloat(ui.size.value));
  frame = rotateFrame(frame, (parseFloat(ui.angle.value) * Math.PI) / 180);
  dirty = true;
}

// Font URLs are CDN-first; on network failure fall back to the pinned local copies in demos/assets/fonts/.
async function loadFont(url) {
  const load = (u) => new Promise((resolve, reject) => window.opentype.load(u, (err, f) => (err ? reject(err) : resolve(f))));
  try {
    return await load(url);
  } catch {
    return load(`../../assets/fonts/${url.split('/').pop()}`);
  }
}

function toCommands(c) {
  const cmds = [{ type: 'M', x: c.points[0][0], y: c.points[0][1] }];
  for (let i = 1; i < c.points.length; i++) cmds.push({ type: 'L', x: c.points[i][0], y: c.points[i][1] });
  if (c.closed) cmds.push({ type: 'Z' });
  return cmds;
}

function buildContours() {
  const density = parseInt(ui.density.value, 10);
  let raw = [];
  switch (ui.source.value) {
    case 'text': {
      if (!font) return;
      const cmds = font.getPath(ui.text.value || ' ', 0, 0, 100).commands;
      raw = contoursFromCommands(cmds, { step: 1, flipY: true, curveSegments: 10 });
      break;
    }
    case 'svg': {
      try {
        raw = contoursFromCommands(parseSVGPath(ui.svg.value), { step: 0.01, flipY: true });
      } catch (e) {
        ui.readout.textContent = `SVG error: ${e.message}`;
        return;
      }
      break;
    }
    case 'circle':
      raw = [circleContour(0.5, 256)];
      break;
    case 'lsystem': {
      const p = LSYSTEMS[ui.lsys.value];
      const iterations = Math.min(parseInt(ui.lsysIter.value, 10), p.maxIterations ?? 12);
      raw = lsystemContours({ ...p, iterations, angle: parseFloat(ui.lsysAngle.value) });
      const total = raw.reduce((n, c) => n + c.points.length, 0);
      if (total > 60000) {
        ui.readout.textContent = `L-system too large (${total} points) — lower the iterations`;
        return;
      }
      break;
    }
    case 'grid': {
      const n = 6;
      for (let i = 0; i <= n; i++) {
        const t = -0.5 + i / n;
        raw.push({ points: Array.from({ length: 41 }, (_, k) => [-0.5 + k / 40, t]), closed: false });
        raw.push({ points: Array.from({ length: 41 }, (_, k) => [t, -0.5 + k / 40]), closed: false });
      }
      break;
    }
  }
  if (!raw.length) return;
  const bb = contoursBBox(raw);
  const s = 1 / (bb.width || 1);
  let norm = transformContours(raw, { dx: -bb.cx, dy: -bb.cy, scale: s });
  const total = norm.reduce((L, c) => L + polylineLength(c.points, c.closed), 0);
  const step = total / Math.max(10, density);
  if (ui.source.value !== 'lsystem') norm = norm.map((c) => contoursFromCommands(toCommands(c), { step })[0] ?? c);
  contours = norm;
  dirty = true;
}

function recomputeImprint() {
  if (!surface || !contours.length) return;
  if (lastResult && display) {
    for (const res of Object.values(lastResult)) {
      display.freeRetainedSegments(res.geom);
      display.freeRetainedSegments(res.gapGeom);
    }
  }
  const modes = ui.mode.value === 'all' ? Object.keys(COLORS) : [ui.mode.value];
  lastResult = {};
  let gapSum = 0;
  let gapCount = 0;
  const t0 = performance.now();
  for (const mode of modes) {
    const res = imprintContours(surface, frame, contours, { mode, lift: 0.003 });
    if (display) {
      res.geom = display.retainSegments(res.segments);
      res.gapGeom = res.gaps.length ? display.retainSegments(res.gaps) : null;
    }
    lastResult[mode] = res;
    if (mode === 'turtle' && res.gaps.length) {
      gapCount = res.gaps.length;
      gapSum = res.gaps.reduce((s, g) => s + g.gap, 0);
    }
  }
  const ms = performance.now() - t0;
  const st = meshStats(surface.mesh);
  const K = surface.gaussianCurvatureAt(frame.anchor);
  ui.readout.textContent =
    (ui.mesh.value === 'custom' && importNote ? `${importNote}\n` : '') +
    `${surface.name}: F=${st.F} χ=${st.euler}   K at anchor ≈ ${Number.isFinite(K) ? K.toFixed(3) : '–'}\n` +
    `${contours.length} contours, ${contours.reduce((n, c) => n + c.points.length, 0)} points, size ${frame.scale.toFixed(2)}\n` +
    (gapCount ? `turtle closure gap: mean ${(gapSum / gapCount).toFixed(4)} over ${gapCount} closed contours\n` : '') +
    `imprint ${ms.toFixed(1)} ms`;
  dirty = false;
}

const nudge = (dx, dy) => {
  frame = translateFrame(surface, frame, dx, dy);
  dirty = true;
};
ui.nudgeL.onclick = () => nudge(-0.1, 0);
ui.nudgeR.onclick = () => nudge(0.1, 0);
ui.nudgeU.onclick = () => nudge(0, 0.1);
ui.nudgeD.onclick = () => nudge(0, -0.1);
ui.animate.onclick = () => {
  animating = !animating;
  ui.animate.classList.toggle('on', animating);
};
let lastAngle = parseFloat(ui.angle.value);
ui.angle.addEventListener('input', () => {
  const a = parseFloat(ui.angle.value);
  frame = rotateFrame(frame, ((a - lastAngle) * Math.PI) / 180);
  lastAngle = a;
  dirty = true;
});
ui.size.addEventListener('input', () => {
  frame = { ...frame, scale: parseFloat(ui.size.value) };
  dirty = true;
});
ui.mode.onchange = () => (dirty = true);
ui.showGap.onchange = ui.showFrame.onchange = () => (dirty = true);
ui.mesh.onchange = ui.subdiv.onchange = buildSurface;
ui.source.onchange = ui.density.onchange = buildContours;
ui.lsys.onchange = () => {
  syncLsysDefaults();
  buildContours();
};
ui.lsysIter.onchange = ui.lsysAngle.onchange = buildContours;
ui.text.addEventListener('input', buildContours);
ui.svg.addEventListener('input', buildContours);
ui.font.onchange = async () => {
  font = await loadFont(ui.font.value);
  buildContours();
};

ui.exportJson.onclick = () => {
  if (!lastResult) return;
  const mode = ui.mode.value === 'all' ? 'turtle' : ui.mode.value;
  const res = lastResult[mode];
  const data = {
    surface: surface.name,
    mode,
    frame: { anchor: frame.anchor, heading: frame.heading, scale: frame.scale },
    contours: res.contours.map((c) => ({
      closed: c.closed,
      gap: c.gap,
      samples: liftContour(surface, c.points, c.closed),
    })),
  };
  download(`imprint-${mode}.json`, JSON.stringify(data, null, 1), 'application/json');
};
ui.exportObj.onclick = () => {
  if (!lastResult) return;
  const mode = ui.mode.value === 'all' ? 'turtle' : ui.mode.value;
  const res = lastResult[mode];
  let out = `# Native Manifold Displays imprint (${mode}) on ${surface.name}\n`;
  let base = 1;
  for (const c of res.contours) {
    for (const p of c.points)
      out += `v ${surface
        .to3D(p)
        .map((v) => v.toFixed(6))
        .join(' ')}\n`;
    const idx = c.points.map((_, i) => base + i);
    if (c.closed) idx.push(base);
    out += `l ${idx.join(' ')}\n`;
    base += c.points.length;
  }
  download(`imprint-${mode}.obj`, out, 'text/plain');
};

async function onFile(file) {
  const name = file.name.toLowerCase();
  try {
    if (name.endsWith('.ttf') || name.endsWith('.otf')) {
      font = window.opentype.parse(await file.arrayBuffer());
      const opt = document.createElement('option');
      opt.value = 'custom';
      opt.textContent = file.name;
      ui.font.appendChild(opt);
      ui.font.value = 'custom';
      buildContours();
      return;
    }
    const imported = await importMeshFile(file, 1.3);
    customMesh = imported.mesh;
    importNote = describeImport(imported);
    setCustomOption(ui.mesh, `${file.name} (${imported.report.triangles} tri)`);
    buildSurface();
  } catch (err) {
    importNote = `import failed: ${err.message}`;
    ui.readout.textContent = importNote;
  }
}
wireMeshImport({ button: ui.loadMesh, accept: '.obj,.stl,.ttf,.otf', onFile });
ui.loadFont.onclick = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.ttf,.otf';
  input.onchange = () => input.files?.[0] && onFile(input.files[0]);
  input.click();
};

loadFont(ui.font.value)
  .then((f) => {
    font = f;
    buildContours();
  })
  .catch((err) => {
    ui.readout.textContent = `font load failed (${err.message}); using circle`;
    ui.source.value = 'circle';
    buildContours();
  });

new p5((p) => {
  let downAt = null;

  p.setup = () => {
    const canvas = p.createCanvas(window.innerWidth, window.innerHeight, p.WEBGL);
    canvas.parent('app');
    p.camera(0, -3.4, 2.2, 0, 0, 0, 0, 0, 1);
    p.perspective(p.PI / 4, p.width / p.height, 0.1, 100);
    buildSurface();
    display = p.createManifoldCanvas(surface, {
      style: { faces: { color: '#9aa6ba', opacity: 0.9 }, edges: { visible: false } },
    });
    surfacePanel(ui.mesh.closest('fieldset'), display);

    canvas.elt.addEventListener('pointerdown', (e) => {
      downAt = [e.clientX, e.clientY, performance.now()];
    });
    canvas.elt.addEventListener('pointerup', (e) => {
      if (!downAt) return;
      const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
      const dt = performance.now() - downAt[2];
      downAt = null;
      if (moved > 6 || dt > 400) return;
      const r = canvas.elt.getBoundingClientRect();
      const hit = display.pick(e.clientX - r.left, e.clientY - r.top);
      if (!hit) return;
      const f = surface.faceById(frame.anchor.faceId);
      const h3 = [0, 1, 2].map((k) => f.u[k] * frame.heading[0] + f.v[k] * frame.heading[1]);
      frame = frameFromPoint(surface, hit, h3, frame.scale);
      dirty = true;
    });
  };

  p.windowResized = () => {
    p.resizeCanvas(window.innerWidth, window.innerHeight);
    p.perspective(p.PI / 4, p.width / p.height, 0.1, 100);
  };

  p.draw = () => {
    p.background('#0a0d12');
    p.ambientLight(150);
    p.directionalLight(210, 210, 210, -0.6, 0.8, -1);
    if (!overPanel) p.orbitControl();

    const dt = Math.min(0.05, p.deltaTime / 1000);
    if (animating) nudge(0.25 * dt, 0);
    if (dirty) recomputeImprint();

    const opacityScale = Number(ui.lineOpacity.value);
    display.draw({
      overlay: () => {
        if (lastResult) {
          for (const [mode, res] of Object.entries(lastResult)) {
            if (res.geom) {
              display.drawRetainedSegments(res.geom, {
                stroke: styles[mode].color,
                strokeWidth: 0.006 * (styles[mode].width ?? 1.5),
                opacity: styles[mode].opacity * opacityScale,
              });
            }
            if (mode === 'turtle' && ui.showGap.checked && res.gapGeom) {
              display.drawRetainedSegments(res.gapGeom, {
                stroke: styles.gap.color,
                strokeWidth: 0.008 * (styles.gap.width ?? 1.5),
                opacity: styles.gap.opacity * opacityScale,
              });
            }
          }
        }
        if (ui.showFrame.checked && frame) {
          display.drawFrameGizmo(frame, {
            stroke: styles.frame.color,
            strokeWidth: 0.007 * (styles.frame.width ?? 1.5),
          });
        }
      },
    });
  };
});
