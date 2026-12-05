// Demo D1 in p5.js — particles on a surface using p5-manifold + manifold-physics.
import p5 from '../shared/p5Loader.js';
import { manifoldAddon, mappedColorRGB } from '../../../p5-manifold/index.js';
import { Surface, meshStats, VertexField, surfaceConnection } from '../../../manifold-core/index.js';
import { add3, scl3 } from '../../../manifold-core/src/vec.js';
import { ParticleSystem, pairForce, uniformField } from '../../../manifold-physics/index.js';
import { adoptAppearanceControl } from '../../shared/appearance.js';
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
    'count',
    'speed',
    'readBy',
    'trails',
    'trailLen',
    'trailOpacity',
    'linkChords',
    'linkGeo',
    'linkK',
    'linkMax',
    'reseed',
    'run',
    'stepOnce',
    'repel',
    'law',
    'radius',
    'drag',
    'gravity',
    'temp',
    'anneal',
    'readout',
    'panel',
    'collapse',
    'loadMesh',
    'freeMode',
    'clearAll',
    'pStyle',
    'pSize',
    'pColorMode',
    'pColor',
    'trailW',
    'trailC',
    'trailByParticle',
    'chordW',
    'chordC',
    'geoW',
    'geoC',
  ].map((id) => [id, $(id)]),
);
const bindRange = (input, fmt = (v) => v) => {
  const out = $(input.id + 'Out');
  const sync = () => {
    out.textContent = fmt(parseFloat(input.value));
  };
  input.addEventListener('input', sync);
  sync();
};
bindRange(ui.subdiv);
bindRange(ui.count);
bindRange(ui.speed, (v) => v.toFixed(2));
bindRange(ui.trailLen);
bindRange(ui.trailOpacity, (v) => v.toFixed(2));
bindRange(ui.linkK);
bindRange(ui.linkMax, (v) => v.toFixed(2));
bindRange(ui.repel, (v) => v.toFixed(2));
bindRange(ui.radius, (v) => v.toFixed(1));
bindRange(ui.drag, (v) => v.toFixed(2));
bindRange(ui.gravity, (v) => v.toFixed(2));
bindRange(ui.temp, (v) => v.toFixed(2));
bindRange(ui.pSize, (v) => `×${v.toFixed(2)}`);
ui.collapse.onclick = () => {
  ui.panel.classList.toggle('collapsed');
  ui.collapse.textContent = ui.panel.classList.contains('collapsed') ? '+' : '–';
};
if (window.innerWidth < 900) ui.collapse.click();

let customMesh = null;
let importNote = '';
fillMeshSelect(ui.mesh);

const styles = {};
const particlePanel = ui.count.closest('fieldset');
const oldAppearance = ui.pStyle.closest('fieldset');
for (const input of [ui.pStyle, ui.pSize, ui.pColorMode]) {
  particlePanel.insertBefore(input.closest('.row'), ui.trails.closest('.row'));
}
for (const [name, label, colorInput, opacityInput, widthInput, anchor] of [
  ['particle', 'Particles', ui.pColor, null, null, ui.trails],
  ['trail', 'Trails', ui.trailC, ui.trailOpacity, ui.trailW, ui.trailLen],
  ['chord', '3D chords', ui.chordC, null, ui.chordW, ui.linkGeo],
  ['geo', 'Surface connections', ui.geoC, null, ui.geoW, ui.linkK],
]) {
  styles[name] = adoptAppearanceControl(colorInput, {
    id: name,
    label,
    opacity: 1,
    opacityInput,
    widthInput,
    parent: anchor.closest('fieldset'),
    before: anchor.closest('.row'),
  });
}
particlePanel.insertBefore(ui.trailByParticle.closest('.row'), ui.trailLen.closest('.row'));
oldAppearance.remove();

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

let display = null;
let surface = null;
let testField = null;
let sys = null;
let pair = null;
let gravityForce = null;
let running = true;
let annealing = null;
const MAX_N = 400;
const FREE_TRAIL = 2000;
let readLo = 0;
let readHi = 1;
let connectionCache = '';
let chordSegments = [];
let geoSegments = [];
let chordGeom = null;
let geoGeom = null;
let connectionStats = { shooting: 0, fallback: 0, unreachable: 0 };
let vertexHits = 0;
let frameCount = 0;
let fps = 60;
let overPanel = false;
ui.panel.addEventListener('pointerenter', () => (overPanel = true));
ui.panel.addEventListener('pointerleave', () => (overPanel = false));

function buildSurface() {
  connectionCache = '';
  const key = ui.mesh.value;
  ui.subdiv.disabled = key === 'custom' || !!MESHES[key].fixedResolution;
  const d = parseInt(ui.subdiv.value, 10);
  const mesh = key === 'custom' && customMesh ? customMesh : MESHES[key].build(d);
  surface = Surface.fromMesh(mesh, { name: key });
  surface.maxDisks = 4096;
  if (display) display.setSurface(surface);
  const fieldVals = surface.vertices.map(
    ({ position: p }) => Math.sin(4 * p[0]) * Math.cos(3 * p[2]) + 0.5 * Math.sin(5 * p[1]),
  );
  testField = new VertexField(surface, fieldVals);
  rebuildParticles();
}

function applyForces() {
  if (!sys) return;
  if (pair) sys.removeForce(pair);
  if (gravityForce) sys.removeForce(gravityForce);
  pair = gravityForce = null;
  if (ui.freeMode.checked) {
    sys.drag = 0;
    sys.temperature = 0;
    return;
  }
  const strength = parseFloat(ui.repel.value);
  pair =
    strength > 0 ? sys.addForce(pairForce({ radius: parseFloat(ui.radius.value), strength, law: ui.law.value })) : null;
  const g = parseFloat(ui.gravity.value);
  gravityForce = g > 0 ? sys.addForce(uniformField([0, 0, -g])) : null;
  sys.drag = parseFloat(ui.drag.value);
  sys.temperature = parseFloat(ui.temp.value);
}

function rebuildParticles() {
  sys = new ParticleSystem(surface, {
    drag: parseFloat(ui.drag.value),
    maxSpeed: 3,
    trail: ui.trails.checked ? parseInt(ui.trailLen.value, 10) : 0,
    seed: (Math.random() * 1e9) | 0,
  });
  applyForces();
  const n = parseInt(ui.count.value, 10);
  sys.addRandom(n);
  const v0 = parseFloat(ui.speed.value);
  for (const p of sys.particles) {
    const a = sys.random() * Math.PI * 2;
    p.vx = v0 * Math.cos(a);
    p.vy = v0 * Math.sin(a);
    p.read = 0;
  }
}

function dropParticle(hit) {
  if (sys.particles.length >= MAX_N) return;
  const f = surface.faceById(hit.faceId);
  const right = hit.ray?.right ?? [1, 0, 0];
  let v = [
    right[0] * f.u[0] + right[1] * f.u[1] + right[2] * f.u[2],
    right[0] * f.v[0] + right[1] * f.v[1] + right[2] * f.v[2],
  ];
  const len = Math.hypot(v[0], v[1]) || 1;
  const speed = Math.max(1, parseFloat(ui.speed.value));
  v = [(v[0] / len) * speed, (v[1] / len) * speed];
  sys.trailLength = Math.max(sys.trailLength, FREE_TRAIL);
  sys.add({ faceId: hit.faceId, x: hit.x, y: hit.y }, v, { read: 0, dropped: true });
}

function readParticle(p) {
  switch (ui.readBy.value) {
    case 'K':
      return surface.gaussianCurvatureAt(p);
    case 'kn': {
      const sp = Math.hypot(p.vx, p.vy);
      return sp > 1e-9 ? surface.curvatureAt(p, [p.vx, p.vy]).kn : surface.curvatureAt(p).H;
    }
    case 'tau': {
      const sp = Math.hypot(p.vx, p.vy);
      return sp > 1e-9 ? surface.curvatureAt(p, [p.vx, p.vy]).tauG : 0;
    }
    case 'field':
      return testField.sample(p);
    case 'speed':
      return Math.hypot(p.vx, p.vy);
    default:
      return 0;
  }
}

function lifted(p, d) {
  return add3(surface.to3D(p), scl3(surface.normal(p.faceId), d));
}

function updateConnections() {
  const wantChords = ui.linkChords.checked;
  const wantGeo = ui.linkGeo.checked;
  if (!wantChords && !wantGeo) {
    chordSegments = [];
    geoSegments = [];
    if (display) {
      display.freeRetainedSegments(chordGeom);
      display.freeRetainedSegments(geoGeom);
    }
    chordGeom = geoGeom = null;
    return;
  }
  const key =
    `${wantChords}:${wantGeo}:${ui.linkK.value}:${ui.linkMax.value}:` +
    sys.particles.map((p) => `${p.id},${p.faceId},${p.x},${p.y}`).join(';');
  if (connectionCache === key) return;
  connectionCache = key;
  connectionStats = { shooting: 0, fallback: 0, unreachable: 0 };
  chordSegments = [];
  geoSegments = [];
  const pairs = sys.neighbourGraph(parseInt(ui.linkK.value, 10), parseFloat(ui.linkMax.value));
  if (wantChords) {
    for (const { a, b } of pairs) chordSegments.push({ a: surface.to3D(a), b: surface.to3D(b) });
  }
  if (wantGeo) {
    for (const pair of pairs) {
      const [a, b] = pair.a.id < pair.b.id ? [pair.a, pair.b] : [pair.b, pair.a];
      const r = surfaceConnection(surface, a, b, { iterations: 3, tol: 1e-5 });
      if (!r) {
        connectionStats.unreachable++;
        continue;
      }
      if (r.method === 'shooting') connectionStats.shooting++;
      else connectionStats.fallback++;
      const pl = r.polyline;
      for (let i = 0; i + 1 < pl.length; i++) {
        geoSegments.push({ a: lifted(pl[i], 0.004), b: lifted(pl[i + 1], 0.004) });
      }
    }
  }
  if (display) {
    display.freeRetainedSegments(chordGeom);
    display.freeRetainedSegments(geoGeom);
    chordGeom = chordSegments.length ? display.retainSegments(chordSegments) : null;
    geoGeom = geoSegments.length ? display.retainSegments(geoSegments) : null;
  }
}

function updateReadout() {
  const st = meshStats(surface.mesh);
  const P = sys.particles.map((p) => surface.to3D(p));
  let nnSum = 0;
  if (P.length > 1) {
    for (let i = 0; i < P.length; i++) {
      let m = Infinity;
      for (let j = 0; j < P.length; j++) {
        if (i === j) continue;
        const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]);
        if (d < m) m = d;
      }
      nnSum += m;
    }
    nnSum /= P.length;
  }
  const gb = surface.totalDeficit() / (2 * Math.PI);
  ui.readout.textContent =
    (ui.mesh.value === 'custom' && importNote ? `${importNote}\n` : '') +
    `${surface.name}: V=${st.V} E=${st.E} F=${st.F}  χ=${st.euler}  Σδ/2π=${gb.toFixed(4)}\n` +
    `N=${sys.particles.length}  KE=${sys.kineticEnergy().toFixed(4)}  mean 3D NN=${nnSum.toFixed(3)}\n` +
    `read [${readLo.toFixed(2)}, ${readHi.toFixed(2)}]  cone hits=${vertexHits}  ${fps.toFixed(0)} fps`;
}

ui.mesh.onchange = ui.subdiv.onchange = buildSurface;
ui.count.onchange = ui.speed.onchange = ui.reseed.onclick = rebuildParticles;
ui.repel.oninput = ui.law.onchange = ui.radius.oninput = ui.drag.oninput = ui.gravity.oninput = ui.temp.oninput = applyForces;
ui.freeMode.onchange = () => {
  applyForces();
  if (ui.freeMode.checked) {
    ui.trails.checked = true;
    sys.trailLength = Math.max(sys.trailLength, FREE_TRAIL);
  }
};
ui.clearAll.onclick = () => {
  sys.clear();
  connectionCache = '';
};
ui.trails.onchange = ui.trailLen.oninput = () => {
  sys.trailLength = ui.trails.checked ? parseInt(ui.trailLen.value, 10) : 0;
  if (!ui.trails.checked) for (const p of sys.particles) p.trail.length = 0;
};
ui.run.onclick = () => {
  running = !running;
  ui.run.classList.toggle('on', running);
  ui.run.textContent = running ? 'running' : 'paused';
};
ui.stepOnce.onclick = () => {
  sys.step(1 / 60, 2);
  connectionCache = '';
};
ui.anneal.onclick = () => {
  annealing = { start: performance.now(), duration: 8000, T0: Math.max(0.8, parseFloat(ui.temp.value)) };
};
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

new p5((p) => {
  let downAt = null;

  p.setup = () => {
    const canvas = p.createCanvas(window.innerWidth, window.innerHeight, p.WEBGL);
    canvas.parent('app');
    p.camera(0, -3.4, 2.2, 0, 0, 0, 0, 0, 1);
    p.perspective(p.PI / 4, p.width / p.height, 0.1, 100);
    buildSurface();
    display = p.createManifoldCanvas(surface, {
      style: { faces: { source: 'K' }, edges: { visible: false } },
    });
    surfacePanel(ui.mesh.closest('fieldset'), display);

    canvas.elt.addEventListener('pointerdown', (e) => {
      downAt = [e.clientX, e.clientY, e.shiftKey];
    });
    canvas.elt.addEventListener('pointerup', (e) => {
      if (!downAt) return;
      const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
      const shift = downAt[2] || e.shiftKey;
      downAt = null;
      if (moved > 5 || !shift) return;
      const r = canvas.elt.getBoundingClientRect();
      const hit = display.pick(e.clientX - r.left, e.clientY - r.top);
      if (hit) dropParticle(hit);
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

    const now = performance.now();
    const dt = Math.min(0.05, p.deltaTime / 1000);
    fps += (1 / Math.max(1e-3, dt) - fps) * 0.05;
    if (annealing) {
      const t = (now - annealing.start) / annealing.duration;
      const T = t >= 1 ? 0 : annealing.T0 * (1 - t) ** 2;
      if (t >= 1) annealing = null;
      ui.temp.value = T.toFixed(2);
      ui.temp.dispatchEvent(new Event('input'));
    }
    if (running) {
      sys.step(1 / 60, 2);
      for (const pt of sys.particles) {
        if (pt.lastEvents) vertexHits += pt.lastEvents.filter((e) => e.type === 'vertex').length;
      }
    }

    updateConnections();
    const ps = sys.particles;
    const reads = ps.map((pt) => (pt.read = readParticle(pt)));
    const finite = reads.filter(Number.isFinite).sort((a, b) => a - b);
    if (finite.length) {
      const lo = finite[Math.floor(0.05 * (finite.length - 1))];
      const hi = finite[Math.floor(0.95 * (finite.length - 1))];
      readLo += (lo - readLo) * 0.1;
      readHi += (hi - readHi) * 0.1;
    }
    const span = Math.max(1e-9, readHi - readLo);
    const fixedRgb = hexToRgb(ui.pColor.value);
    const trailRgb = hexToRgb(ui.trailC.value);
    const style = ui.pStyle.value;
    const r = (0.02 + 0.03 / Math.sqrt(Math.max(1, ps.length / 12))) * parseFloat(ui.pSize.value);

    display.draw({
      overlay: () => {
        const trailSegments = [];
        const sphereMarkers = [];
        p.push();
        p.noStroke();
        for (const pt of ps) {
          const rgb =
            ui.pColorMode.value === 'fixed'
              ? fixedRgb
              : mappedColorRGB((pt.read - readLo) / span, [0, 1], 'sequential');
          if (style === 'sphere') {
            sphereMarkers.push({
              position: lifted(pt, r * 0.6),
              radius: r,
              color: rgb,
              opacity: styles.particle.opacity,
            });
          } else if (style === 'disk') {
            const K = 14;
            const c = lifted(pt, 0.003);
            p.fill(rgb[0] * 255, rgb[1] * 255, rgb[2] * 255, styles.particle.opacity * 255);
            p.beginShape(p.TRIANGLES);
            for (let k = 0; k < K; k++) {
              const a0 = (2 * Math.PI * k) / K;
              const a1 = (2 * Math.PI * (k + 1)) / K;
              const q0 = lifted(surface.trace(pt, [Math.cos(a0), Math.sin(a0)], r).end, 0.003);
              const q1 = lifted(surface.trace(pt, [Math.cos(a1), Math.sin(a1)], r).end, 0.003);
              p.vertex(...c);
              p.vertex(...q0);
              p.vertex(...q1);
            }
            p.endShape();
          }
          if (ui.trails.checked && pt.trail.length > 1) {
            const tCol = ui.trailByParticle.checked ? (pt.dropped ? [1, 0.82, 0.48] : rgb) : trailRgb;
            for (let k = 0; k + 1 < pt.trail.length; k++) {
              trailSegments.push({ a: pt.trail[k], b: pt.trail[k + 1], color: tCol });
            }
          }
        }
        p.pop();

        if (sphereMarkers.length) {
          display.drawMarkers(sphereMarkers, { radius: r, opacity: styles.particle.opacity });
        }

        if (trailSegments.length) {
          display.drawSegments(trailSegments, {
            stroke: ui.trailC.value,
            strokeWidth: 0.005 * parseFloat(ui.trailW.value),
            opacity: parseFloat(ui.trailOpacity.value),
          });
        }
        if (chordGeom) {
          display.drawRetainedSegments(chordGeom, {
            stroke: ui.chordC.value,
            strokeWidth: 0.005 * parseFloat(ui.chordW.value),
            opacity: styles.chord.opacity,
          });
        }
        if (geoGeom) {
          display.drawRetainedSegments(geoGeom, {
            stroke: ui.geoC.value,
            strokeWidth: 0.005 * parseFloat(ui.geoW.value),
            opacity: styles.geo.opacity,
          });
        }
      },
    });

    if (frameCount++ % 10 === 0) updateReadout();
  };
});
