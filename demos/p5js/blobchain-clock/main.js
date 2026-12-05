// Milestone M8 — Spring-Chain Lettering / Blobchain Clock on a Manifold in p5.js.
// Combines manifold-ink glyph contour imprinting with manifold-physics closed particle-spring loops.
import p5 from '../shared/p5Loader.js';
import { manifoldAddon } from '../../../p5-manifold/index.js';
import { Surface, meshStats } from '../../../manifold-core/index.js';
import { add3, scl3 } from '../../../manifold-core/src/vec.js';
import {
  contoursFromCommands,
  contoursBBox,
  transformContours,
  polylineLength,
  rotateFrame,
  translateFrame,
  frameFromPoint,
  imprint,
} from '../../../manifold-ink/index.js';
import { ParticleSystem, springForce, pairForce, customForce } from '../../../manifold-physics/index.js';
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

const $ = (id) => document.getElementById(id);
const ui = Object.fromEntries(
  [
    'mesh',
    'subdiv',
    'source',
    'text',
    'font',
    'mode',
    'density',
    'size',
    'angle',
    'nudgeL',
    'nudgeR',
    'nudgeU',
    'nudgeD',
    'slide',
    'kSpring',
    'kAnchor',
    'repel',
    'drag',
    'showBeads',
    'showTarget',
    'run',
    'reset',
    'readout',
    'panel',
    'collapse',
    'loadMesh',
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
bindRange(ui.kSpring);
bindRange(ui.kAnchor, (v) => v.toFixed(1));
bindRange(ui.repel, (v) => v.toFixed(2));
bindRange(ui.drag, (v) => v.toFixed(2));

ui.collapse.onclick = () => {
  ui.panel.classList.toggle('collapsed');
  ui.collapse.textContent = ui.panel.classList.contains('collapsed') ? '+' : '–';
};
if (window.innerWidth < 900) ui.collapse.click();

let customMesh = null;
let importNote = '';
fillMeshSelect(ui.mesh);
ui.mesh.value = 'torus';
ui.mesh.dataset.prevValue = 'torus';

const styles = {
  chain: appearanceControl(ui.showBeads.closest('fieldset'), {
    id: 'chain',
    label: 'Chain contour',
    color: '#ffd27b',
    opacity: 1,
    width: 2.2,
    before: ui.showBeads.closest('.row'),
  }),
  beads: appearanceControl(ui.showBeads.closest('fieldset'), {
    id: 'beads',
    label: 'Chain beads',
    color: '#7be0ff',
    opacity: 0.95,
    before: ui.showBeads.closest('.row'),
  }),
};

let display = null;
let surface = null;
let frame = null;
let font = null;

// Font URLs are CDN-first; on network failure fall back to the pinned local copies in demos/assets/fonts/.
async function loadFontWithFallback(url) {
  const load = (u) => new Promise((res, rej) => window.opentype.load(u, (e, f) => (e ? rej(e) : res(f))));
  try {
    return await load(url);
  } catch {
    return load(`../../assets/fonts/${url.split('/').pop()}`);
  }
}
let sys = null;
let chains = []; // [{ particles: [...], planar: contour, closed: true }]
let links = [];
let outOfRegime = 0;
let currentLabel = '';
let relaxing = true;
let sliding = false;
let overPanel = false;
ui.panel.addEventListener('pointerenter', () => (overPanel = true));
ui.panel.addEventListener('pointerleave', () => (overPanel = false));

function clockText() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  if (ui.source.value === 'clockShort') return `${hh}:${mm}`;
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function activeString() {
  return ui.source.value === 'text' ? ui.text.value || ' ' : clockText();
}

function toCommands(c) {
  const cmds = [{ type: 'M', x: c.points[0][0], y: c.points[0][1] }];
  for (let i = 1; i < c.points.length; i++) cmds.push({ type: 'L', x: c.points[i][0], y: c.points[i][1] });
  if (c.closed) cmds.push({ type: 'Z' });
  return cmds;
}

function buildPlanarContours(str) {
  if (!font) return [];
  const cmds = font.getPath(str, 0, 0, 100).commands;
  const raw = contoursFromCommands(cmds, { step: 1, flipY: true, curveSegments: 8 });
  if (!raw.length) return [];
  const bb = contoursBBox(raw);
  const s = 1 / (bb.width || 1);
  const norm = transformContours(raw, { dx: -bb.cx, dy: -bb.cy, scale: s });
  const total = norm.reduce((L, c) => L + polylineLength(c.points, c.closed), 0);
  const density = parseInt(ui.density.value, 10);
  const step = total / Math.max(24, density);
  return norm.map((c) => contoursFromCommands(toCommands(c), { step })[0] ?? c).filter((c) => c.points.length >= 3);
}

// Build or retarget independent closed particle chains per glyph contour.
function syncChains({ forceRebuild = false } = {}) {
  if (!surface || !frame || !font) return;
  const label = activeString();
  currentLabel = label;
  const planar = buildPlanarContours(label);
  const imprinted = imprint(surface, planar, frame, ui.mode.value);

  const canRetarget =
    !forceRebuild &&
    sys &&
    chains.length === imprinted.contours.length &&
    chains.every((ch, idx) => ch.particles.length === imprinted.contours[idx].points.length);

  if (!canRetarget) {
    sys = new ParticleSystem(surface, {
      drag: parseFloat(ui.drag.value),
      maxSpeed: 2.5,
      trail: 0,
    });
    chains = [];
    links = [];
    imprinted.contours.forEach((c, cIdx) => {
      const pts = c.points;
      const pl = planar[cIdx].points;
      const m = pts.length;
      if (m < 3) return;
      const ring = pts.map((pt, i) =>
        sys.add(pt, [0, 0], {
          target: { faceId: pt.faceId, x: pt.x, y: pt.y },
          planar: pl[i],
        }),
      );
      for (let i = 0; i < m; i++) {
        const j = (i + 1) % m;
        const rest = Math.hypot(pl[j][0] - pl[i][0], pl[j][1] - pl[i][1]) * frame.scale;
        links.push({ a: ring[i], b: ring[j], rest });
        // Second-neighbour bending spring preserves smooth letter corners across seams
        if (m >= 5) {
          const j2 = (i + 2) % m;
          const rest2 = Math.hypot(pl[j2][0] - pl[i][0], pl[j2][1] - pl[i][1]) * frame.scale;
          links.push({ a: ring[i], b: ring[j2], rest: rest2, factor: 0.35 });
        }
      }
      chains.push({ particles: ring, closed: true, planar: planar[cIdx] });
    });
    rebuildForces();
  } else {
    // Update soft anchor targets and planar rest lengths without linking unrelated contours
    let linkIdx = 0;
    imprinted.contours.forEach((c, cIdx) => {
      const pts = c.points;
      const pl = planar[cIdx].points;
      const ring = chains[cIdx].particles;
      const m = ring.length;
      for (let i = 0; i < m; i++) {
        ring[i].target = { faceId: pts[i].faceId, x: pts[i].x, y: pts[i].y };
        ring[i].planar = pl[i];
      }
      for (let i = 0; i < m; i++) {
        const j = (i + 1) % m;
        links[linkIdx++].rest = Math.hypot(pl[j][0] - pl[i][0], pl[j][1] - pl[i][1]) * frame.scale;
        if (m >= 5) {
          const j2 = (i + 2) % m;
          links[linkIdx++].rest = Math.hypot(pl[j2][0] - pl[i][0], pl[j2][1] - pl[i][1]) * frame.scale;
        }
      }
    });
  }
}

function rebuildForces() {
  if (!sys) return;
  sys.forces = [];
  sys.drag = parseFloat(ui.drag.value);
  const kSpring = parseFloat(ui.kSpring.value);
  const kAnchor = parseFloat(ui.kAnchor.value);
  const repel = parseFloat(ui.repel.value);
  const searchR = Math.max(0.6, frame.scale * 0.8);

  if (kSpring > 0 && links.length) {
    for (const L of links) L.k = kSpring * (L.factor ?? 1);
    sys.addForce(springForce(links, { k: kSpring, searchRadius: searchR }));
  }
  if (kAnchor > 0) {
    sys.addForce(
      customForce((p) => {
        if (!p.target) return [0, 0];
        const l = surface.logMap(p, p.target, { maxR: searchR });
        if (!l) {
          outOfRegime++;
          return [0, 0];
        }
        return [kAnchor * l.distance * l.dir[0], kAnchor * l.distance * l.dir[1]];
      }),
    );
  }
  if (repel > 0) {
    sys.addForce(pairForce({ radius: 0.18 * frame.scale, strength: repel, law: 'linear' }));
  }
}

function buildSurface() {
  const key = ui.mesh.value;
  ui.subdiv.disabled = key === 'custom' || !!MESHES[key].fixedResolution;
  const d = parseInt(ui.subdiv.value, 10);
  const mesh = key === 'custom' && customMesh ? customMesh : MESHES[key].build(d);
  surface = Surface.fromMesh(mesh, { name: key });
  surface.maxDisks = 4096;
  if (display) display.setSurface(surface);
  const hit = surface.raycast([0, -3.4, 2.0], [0, 3.4, -2.0]) ?? surface.centroid(0);
  frame = frameFromPoint(surface, hit, [1, 0, 0], parseFloat(ui.size.value));
  frame = rotateFrame(frame, (parseFloat(ui.angle.value) * Math.PI) / 180);
  syncChains({ forceRebuild: true });
}

function lift(pt, amount = 0.005) {
  return add3(surface.to3D(pt), scl3(surface.normal(pt.faceId), amount));
}

function updateReadout() {
  if (!surface || !sys) return;
  const st = meshStats(surface.mesh);
  let stretchErr = 0;
  let validLinks = 0;
  for (const L of links) {
    if (L.factor) continue;
    const d = Math.hypot(
      ...surface.to3D(L.a).map((v, k) => v - surface.to3D(L.b)[k]),
    );
    stretchErr += Math.abs(d - L.rest);
    validLinks++;
  }
  const meanStretch = validLinks ? stretchErr / validLinks : 0;
  ui.readout.textContent =
    (ui.mesh.value === 'custom' && importNote ? `${importNote}\n` : '') +
    `"${currentLabel}" on ${surface.name} (F=${st.F}, χ=${st.euler})\n` +
    `${chains.length} closed contour chains, ${sys.particles.length} particles\n` +
    `mean edge stretch=${meanStretch.toFixed(4)}  KE=${sys.kineticEnergy().toFixed(4)}\n` +
    `local unfolding regime (out-of-disk skips=${outOfRegime})`;
}

const nudge = (dx, dy) => {
  frame = translateFrame(surface, frame, dx, dy);
  syncChains({ forceRebuild: false });
};
ui.nudgeL.onclick = () => nudge(-0.08, 0);
ui.nudgeR.onclick = () => nudge(0.08, 0);
ui.nudgeU.onclick = () => nudge(0, 0.08);
ui.nudgeD.onclick = () => nudge(0, -0.08);
ui.slide.onclick = () => {
  sliding = !sliding;
  ui.slide.classList.toggle('on', sliding);
};
let lastAngle = parseFloat(ui.angle.value);
ui.angle.addEventListener('input', () => {
  const a = parseFloat(ui.angle.value);
  frame = rotateFrame(frame, ((a - lastAngle) * Math.PI) / 180);
  lastAngle = a;
  syncChains({ forceRebuild: false });
});
ui.size.addEventListener('input', () => {
  frame = { ...frame, scale: parseFloat(ui.size.value) };
  syncChains({ forceRebuild: false });
  rebuildForces();
});
ui.mesh.onchange = ui.subdiv.onchange = buildSurface;
ui.source.onchange = ui.mode.onchange = ui.density.onchange = () => syncChains({ forceRebuild: true });
ui.text.addEventListener('input', () => {
  if (ui.source.value === 'text') syncChains({ forceRebuild: true });
});
ui.font.onchange = async () => {
  font = await loadFontWithFallback(ui.font.value);
  syncChains({ forceRebuild: true });
};
ui.kSpring.oninput = ui.kAnchor.oninput = ui.repel.oninput = ui.drag.oninput = rebuildForces;
ui.run.onclick = () => {
  relaxing = !relaxing;
  ui.run.classList.toggle('on', relaxing);
  ui.run.textContent = relaxing ? 'relaxing' : 'paused';
};
ui.reset.onclick = () => syncChains({ forceRebuild: true });

wireMeshImport({
  button: ui.loadMesh,
  onFile: async (file) => {
    try {
      const imported = await importMeshFile(file, 1.3);
      customMesh = imported.mesh;
      importNote = describeImport(imported);
      setCustomOption(ui.mesh, `${file.name} (${imported.report.triangles} tri)`);
      buildSurface();
    } catch (err) {
      importNote = `import failed: ${err.message}`;
      ui.readout.textContent = importNote;
    }
  },
});

loadFontWithFallback(ui.font.value)
  .then((f) => {
    font = f;
    syncChains({ forceRebuild: true });
  })
  .catch((err) => {
    ui.readout.textContent = `Font load failed: ${err.message}`;
  });

new p5((p) => {
  let downAt = null;
  let tickFrame = 0;

  p.setup = () => {
    const canvas = p.createCanvas(window.innerWidth, window.innerHeight, p.WEBGL);
    canvas.parent('app');
    p.camera(0, -3.4, 2.0, 0, 0, 0, 0, 0, 1);
    p.perspective(p.PI / 4, p.width / p.height, 0.1, 100);
    buildSurface();
    display = p.createManifoldCanvas(surface, {
      style: { faces: { color: '#2b394c', opacity: 0.94 }, edges: { visible: false } },
    });
    surfacePanel(ui.mesh.closest('fieldset'), display);

    canvas.elt.addEventListener('pointerdown', (e) => {
      downAt = [e.clientX, e.clientY];
    });
    canvas.elt.addEventListener('pointerup', (e) => {
      if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
      const r = canvas.elt.getBoundingClientRect();
      const hit = display.pick(e.clientX - r.left, e.clientY - r.top);
      if (!hit) return;
      const f = surface.faceById(frame.anchor.faceId);
      const h3 = [0, 1, 2].map((k) => f.u[k] * frame.heading[0] + f.v[k] * frame.heading[1]);
      frame = frameFromPoint(surface, hit, h3, frame.scale);
      syncChains({ forceRebuild: true });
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

    if (ui.source.value !== 'text') {
      const nextClock = clockText();
      if (nextClock !== currentLabel) syncChains({ forceRebuild: false });
    }
    const dt = Math.min(0.04, p.deltaTime / 1000);
    if (sliding) nudge(0.18 * dt, 0);
    if (relaxing && sys) {
      outOfRegime = 0;
      sys.step(1 / 60, 2);
    }

    display.draw({
      overlay: () => {
        if (!chains.length) return;
        const chainSegs = [];
        const targetSegs = [];
        for (const ch of chains) {
          const ring = ch.particles;
          const m = ring.length;
          for (let i = 0; i < m; i++) {
            const a = ring[i];
            const b = ring[(i + 1) % m];
            if (a.faceId === b.faceId) {
              chainSegs.push({ a: lift(a, 0.006), b: lift(b, 0.006) });
            } else {
              const l = surface.logMap(a, b, { maxR: 0.35 });
              if (l && l.distance > 1e-9) {
                const tr = surface.trace(a, l.dir, l.distance);
                for (let k = 0; k + 1 < tr.polyline.length; k++) {
                  chainSegs.push({ a: lift(tr.polyline[k], 0.006), b: lift(tr.polyline[k + 1], 0.006) });
                }
              } else {
                chainSegs.push({ a: lift(a, 0.006), b: lift(b, 0.006) });
              }
            }
            if (ui.showTarget.checked && a.target && b.target) {
              targetSegs.push({ a: lift(a.target, 0.003), b: lift(b.target, 0.003) });
            }
          }
        }
        if (targetSegs.length) {
          display.drawSegments(targetSegs, { stroke: '#ff6688', strokeWidth: 0.005, opacity: 0.45 });
        }
        display.drawSegments(chainSegs, {
          stroke: styles.chain.color,
          strokeWidth: 0.006 * (styles.chain.width ?? 2),
          opacity: styles.chain.opacity,
        });

        if (ui.showBeads.checked) {
          const beadMarkers = [];
          for (const ch of chains) {
            for (const pt of ch.particles) {
              beadMarkers.push({ position: lift(pt, 0.009) });
            }
          }
          display.drawMarkers(beadMarkers, {
            radius: 0.012,
            color: styles.beads.color,
            opacity: styles.beads.opacity,
          });
        }
      },
    });

    if (tickFrame++ % 12 === 0) updateReadout();
  };
});
