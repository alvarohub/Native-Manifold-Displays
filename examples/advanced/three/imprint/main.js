// Imprint studio — three.js host for manifold-core + manifold-ink + manifold-canvas.
// One studio for everything that can be imprinted on a surface:
//   SOURCE    what is imprinted: curves (text, SVG path, circle, grid, fractal) or pictures (test card, webcam,
//             image / video file, equalizer, gaze, checker wave)                              → sources.js
//   MAPPING   how the flat source is carried onto the surface (dead reckoning, exponential map, geodesic unfold,
//             filmstrip, ribbon…)                                                              → mappings.js
//   PLACEMENT anchor + heading + size + slide along a geodesic + chirality (hand ±1) + overlays → this file
// URL query: ?source=fractal&mapping=exp&mesh=torus (unknown values are ignored).
import { Surface, meshStats } from '../../../../src/core/index.js';
import { frameFromPoint, rotateFrame, translateFrame, liftContour, contoursBBox } from '../../../../src/ink/index.js';
import { createViewer, pointerRay, download } from '../../../../src/three/viewer.js';
import { FatSegments } from '../../../../src/three/fatLines.js';
import { renderSurfaceScene } from '../../../../src/three/surfaceRenderer.js';
import { SurfaceView } from '../../../../src/three/surfaceView.js';
import { appearanceControl } from '../../shared/appearance.js';
import { loadFont } from '../../shared/fonts.js';
import { surfacePanel } from '../../shared/surfacePanel.js';
import {
  MESHES,
  fillMeshSelect,
  importMeshFile,
  describeImport,
  wireMeshImport,
  setCustomOption,
} from '../../shared/meshes.js';
import { SOURCES, SOURCE_GROUPS, SOURCE_ALIASES, kindOf, LSYSTEMS, buildContours, PictureFeed } from './sources.js';
import { MAPPINGS, DEFAULT_MAPPING, curveStrokes, pictureGeometry, ribbonCapable } from './mappings.js';
import { surfacePatch, geodesicFilmstrip, gridRibbonPatch, imprintContours } from '../../../../src/canvas/index.js';

const $ = (id) => document.getElementById(id);
const ui = Object.fromEntries(
  [
    'source', 'sourceHint', 'sourceWarn', 'text', 'font', 'svg', 'lsys', 'lsysIter', 'lsysAngle', 'density',
    'mask', 'loadFont', 'webcamBtn', 'loadMedia', 'pauseMedia', 'preview2d', 'handBadge', 'handText', 'loopText',
    'mapping', 'mappingHint', 'mappingWarn', 'tiles', 'delay', 'stripCov', 'lineStyles',
    'size', 'aspect', 'angle', 'speed', 'nudgeL', 'nudgeR', 'nudgeU', 'nudgeD', 'animate', 'flipHand',
    'opacity', 'litPatch', 'showFrame', 'showBorder', 'showGap', 'overlayStyles',
    'mesh', 'subdiv', 'loadMesh', 'surfaceSection', 'surfaceLook',
    'exportJson', 'exportObj', 'readout', 'panel', 'collapse', 'app',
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
bindRange(ui.lsysIter);
bindRange(ui.lsysAngle, (v) => `${v}°`);
bindRange(ui.tiles);
bindRange(ui.delay, (v) => `${v}f`);
bindRange(ui.stripCov, (v) => `${Math.round(v * 100)}%`);
bindRange(ui.size, (v) => v.toFixed(2));
bindRange(ui.angle, (v) => `${v}°`);
bindRange(ui.speed, (v) => v.toFixed(2));
bindRange(ui.opacity, (v) => v.toFixed(2));
ui.collapse.onclick = () => {
  ui.panel.classList.toggle('collapsed');
  ui.collapse.textContent = ui.panel.classList.contains('collapsed') ? '+' : '–';
};
if (window.innerWidth < 900) ui.collapse.click();

// ---------------------------------------------------------------- scene
const V = createViewer(ui.app);
const { THREE, scene, camera, renderer, controls } = V;
const surfaceView = new SurfaceView(scene, renderer, { faces: { opacity: 0.92 } });
surfacePanel(ui.surfaceSection, surfaceView);
ui.surfaceLook.appendChild(ui.surfaceSection.querySelector('.surface-controls'));

const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;
const LINES = {
  turtle: { color: 0xffd27b, label: 'dead reckoning', mappings: 'turtle all' },
  exp: { color: 0x7be0ff, label: 'exponential map', mappings: 'exp all' },
  fermi: { color: 0x9dff7b, label: 'Fermi coordinates', mappings: 'fermi all' },
  projection: { color: 0xc9a0ff, label: 'normal projection', mappings: 'projection' },
};
const buffers = Object.fromEntries(
  Object.entries(LINES).map(([k, s]) => [k, new FatSegments(scene, renderer, { color: s.color, max: 60000 })]),
);
const gapBuffer = new FatSegments(scene, renderer, { color: 0xff4d4d, max: 2000 });
const frameBuffer = new FatSegments(scene, renderer, { color: 0xffffff, max: 128 });
const borderBuffer = new FatSegments(scene, renderer, { color: 0xffd27b, max: 20000 });
const topEdgeBuffer = new FatSegments(scene, renderer, { color: 0x7be0ff, max: 8000 });
const allBuffers = { ...buffers, gap: gapBuffer, frame: frameBuffer, border: borderBuffer, topEdge: topEdgeBuffer };
const anchorDot = new THREE.Mesh(
  new THREE.SphereGeometry(0.022, 12, 8),
  new THREE.MeshBasicMaterial({ color: 0xffffff }),
);
scene.add(anchorDot);

// Stroke appearance lives in the Mapping section, overlay appearance in the Placement section.
const styles = {};
const addStyle = (name, parent, { label, color, kind: forKind, mapping, free }) => {
  styles[name] = appearanceControl(parent, { id: name, label, color: hex(color), width: 1.5, before: null, onInput: () => applyLook() });
  const d = styles[name].element.dataset;
  if (forKind) d.kind = forKind;
  if (mapping) d.mapping = mapping;
  if (free) d.free = '';
};
for (const [name, s] of Object.entries(LINES)) {
  addStyle(name, ui.lineStyles, { label: s.label, color: s.color, kind: 'curve', mapping: s.mappings });
}
addStyle('gap', ui.overlayStyles, { label: 'closure gap', color: 0xff4d4d, kind: 'curve', mapping: 'turtle all' });
addStyle('frame', ui.overlayStyles, { label: 'frame gizmo', color: 0xffffff, free: true });
addStyle('border', ui.overlayStyles, { label: 'patch border', color: 0xffd27b, kind: 'picture' });
addStyle('topEdge', ui.overlayStyles, { label: 'top edge', color: 0x7be0ff, kind: 'picture' });

// ---------------------------------------------------------------- state
const feed = new PictureFeed(THREE);
const memory = { curve: { mapping: DEFAULT_MAPPING.curve, size: 1.4 }, picture: { mapping: DEFAULT_MAPPING.picture, size: 0.72 } };
let kind = 'curve'; // 'curve' | 'picture': the kind of the selected source
let surface = null;
let frame = null;
let contours = []; // planar curves, unit width, centred
let pointCount = 0;
let contoursVersion = 0;
let font = null;
const fonts = new Map(); // url → opentype font
let fontToken = 0;
let customMesh = null;
let importNote = '';
let sourceError = '';
let mappingProblem = '';
let lastError = '';
let lastResult = null; // curves: { [mode]: { contours, segments } }
let lastGaps = [];
let lastGapMean = 0;
let lastDropped = 0;
let lastMs = 0;
let lastCoverage = 1;
let ribbonOffset = 0;
let dirty = true;
let animating = false;
let baseHand = 1; // the hand that reads upright for the viewer at the last placement
let userFlip = 1; // flip L↔R toggled by the user
let prevHand = 1;
let flips = 0;
let lastAngle = parseFloat(ui.angle.value);
let previewKey = '';

const isRibbonBand = () => !!surface && ui.mapping.value === 'ribbon' && ribbonCapable(surface, ui.mesh.value, parseInt(ui.subdiv.value, 10));
// A ribbon around a whole band has no anchor, heading or size to place; every other mapping does.
const isFree = () => !isRibbonBand();

// ---------------------------------------------------------------- relevance of controls
// Elements declare when they matter: data-kind (curve | picture), data-source (keys), data-mapping (keys),
// data-free (the placement is free: not a ribbon around a whole band).
function applyRelevance() {
  const source = ui.source.value;
  const mapping = ui.mapping.value;
  const free = isFree();
  for (const el of document.querySelectorAll('[data-kind],[data-source],[data-mapping],[data-free]')) {
    const d = el.dataset;
    el.hidden = !(
      (d.kind === undefined || d.kind === kind) &&
      (d.source === undefined || d.source.split(' ').includes(source)) &&
      (d.mapping === undefined || d.mapping.split(' ').includes(mapping)) &&
      (d.free === undefined || free)
    );
  }
  ui.sourceHint.textContent = SOURCES[source].hint;
  ui.mappingHint.textContent = MAPPINGS[kind][mapping]?.hint ?? '';
  ui.mapping.title = MAPPINGS[kind][mapping]?.tip ?? '';
  refreshMessages();
  applyLook();
}

function refreshMessages() {
  const source = ui.source.value;
  let note = sourceError;
  if (!note && source === 'webcam' && feed.webcamNote.startsWith('webcam unavailable')) note = feed.webcamNote;
  if (!note && source === 'file' && !feed.file) {
    note = 'No file loaded yet, showing the test card. Use “Load image / video…” or drop a file on the page.';
  }
  ui.sourceWarn.textContent = note;
  ui.sourceWarn.hidden = !note;
  let problem = mappingProblem;
  if (!problem && ui.mapping.value === 'ribbon' && surface && !isRibbonBand()) {
    problem = 'This surface is not a quad-grid band (Möbius, torus…): the ribbon becomes a filmstrip.';
  }
  ui.mappingWarn.textContent = problem;
  ui.mappingWarn.hidden = !problem;
}

function applyLook() {
  const k = kind === 'curve' ? parseFloat(ui.opacity.value) : 1;
  for (const [name, lines] of Object.entries(allBuffers)) {
    lines.color = styles[name].color;
    lines.width = styles[name].width;
    lines.opacity = styles[name].opacity * k;
  }
}

// ---------------------------------------------------------------- source
const fillSources = () => {
  for (const [title, groupKind] of SOURCE_GROUPS) {
    const group = document.createElement('optgroup');
    group.label = title;
    for (const [key, s] of Object.entries(SOURCES)) {
      if (s.kind !== groupKind) continue;
      const o = document.createElement('option');
      o.value = key;
      o.textContent = s.label;
      group.appendChild(o);
    }
    ui.source.appendChild(group);
  }
};

function fillMappings(forKind) {
  ui.mapping.replaceChildren();
  for (const [key, m] of Object.entries(MAPPINGS[forKind])) {
    const o = document.createElement('option');
    o.value = key;
    o.textContent = m.label;
    o.title = m.tip;
    ui.mapping.appendChild(o);
  }
}

function switchKind(next) {
  memory[kind] = { mapping: ui.mapping.value, size: parseFloat(ui.size.value) };
  const carry = ui.mapping.value === 'projection' ? 'projection' : null;
  kind = next;
  fillMappings(next);
  ui.mapping.value = carry ?? memory[next].mapping;
  ui.size.value = memory[next].size;
  ui.size.dispatchEvent(new Event('input'));
  mappingProblem = '';
}

// Only the text source needs a font.
async function loadFontUrl(url) {
  if (fonts.has(url)) return fonts.get(url);
  const f = await loadFont(url);
  fonts.set(url, f);
  return f;
}

async function useSelectedFont() {
  if (ui.font.value === 'custom' && font) return rebuildContours();
  const token = ++fontToken;
  try {
    const f = await loadFontUrl(ui.font.value);
    if (token !== fontToken) return;
    font = f;
    rebuildContours();
  } catch (err) {
    if (token !== fontToken) return;
    ui.source.value = 'circle';
    onSourceChange();
    sourceError = `Font load failed (${err.message}): showing a circle instead.`;
    refreshMessages();
  }
}

function rebuildContours() {
  if (kind !== 'curve') return;
  const res = buildContours(ui.source.value, {
    font,
    text: ui.text.value,
    svg: ui.svg.value,
    density: parseInt(ui.density.value, 10),
    lsystem: ui.lsys.value,
    iterations: parseInt(ui.lsysIter.value, 10),
    angle: parseFloat(ui.lsysAngle.value),
  });
  if (res.pending) return;
  sourceError = res.error ?? '';
  refreshMessages();
  if (res.error) return; // keep the previous curves
  contours = res.contours;
  pointCount = contours.reduce((n, c) => n + c.points.length, 0);
  contoursVersion++;
  dirty = true;
}

async function startWebcam() {
  await feed.startWebcam(() => ui.source.value === 'webcam');
  refreshMessages();
}

function onSourceChange() {
  const source = ui.source.value;
  const next = kindOf(source);
  if (next !== kind) switchKind(next);
  sourceError = '';
  if (source !== 'webcam') feed.stopWebcam();
  else if (!feed.webcam) startWebcam();
  if (next === 'curve') {
    if (source === 'text' && !font) useSelectedFont();
    else rebuildContours();
  }
  previewKey = '';
  dirty = true;
  applyRelevance();
}

const setSource = (key) => {
  ui.source.value = key;
  onSourceChange();
};

// ---------------------------------------------------------------- surface and placement
const lift = (p, amount = 0) => {
  const q = surface.to3D(p);
  const n = surface.normal(p.faceId);
  return [q[0] + n[0] * amount, q[1] + n[1] * amount, q[2] + n[2] * amount];
};

const heading3 = () => {
  const f = surface.faceById(frame.anchor.faceId);
  return [0, 1, 2].map((k) => f.u[k] * frame.heading[0] + f.v[k] * frame.heading[1]);
};

// Anchor the source at `hit`. `rayDir` is the viewing ray: a surface seen from behind (or a non-orientable one
// whose local orientation is reversed there) gets hand −1, so that the imprint reads upright for the viewer.
function place(hit, heading, rayDir) {
  const n = surface.normal(hit.faceId);
  baseHand = n[0] * rayDir[0] + n[1] * rayDir[1] + n[2] * rayDir[2] > 0 ? -1 : 1;
  frame = { ...frameFromPoint(surface, hit, heading, parseFloat(ui.size.value)), hand: baseHand * userFlip };
  prevHand = frame.hand;
  flips = 0;
  dirty = true;
}

// First surface point seen from the camera, searched outwards from the screen centre (a torus has a hole there).
// When the centre misses, the hit is pushed a little further out so that the source lands inside the body, not on its rim.
function firstVisibleHit(c, right, up) {
  const o = controls.target;
  let radius = 0;
  for (const q of surface.mesh.positions) radius = Math.max(radius, Math.hypot(q[0] - o.x, q[1] - o.y, q[2] - o.z));
  const aim = (dx, dy) => {
    const t = [o.x, o.y, o.z].map((v, k) => v + right[k] * dx + up[k] * dy);
    const dir = [t[0] - c.x, t[1] - c.y, t[2] - c.z];
    const hit = surface.raycast([c.x, c.y, c.z], dir);
    return hit ? { hit, dir } : null;
  };
  const centre = aim(0, 0);
  if (centre) return centre;
  for (let r = 0.08; r <= 1.2; r += 0.08) {
    for (let a = 0; a < 16; a++) {
      const th = (a / 16) * 2 * Math.PI - Math.PI / 2;
      const at = (k) => aim(Math.cos(th) * k * radius, Math.sin(th) * k * radius);
      const found = at(r);
      if (found) return at(r + 0.2) ?? found;
    }
  }
  return null;
}

function placeAtView() {
  camera.updateMatrixWorld(true);
  const e = camera.matrixWorld.elements;
  const right = [e[0], e[1], e[2]];
  const c = camera.position;
  const found = firstVisibleHit(c, right, [e[4], e[5], e[6]]);
  const view = found ? found.dir : [-c.x, -c.y, -c.z];
  // heading = screen-right, so that the source reads left to right
  place(found ? found.hit : surface.centroid(0), right, view);
  frame = rotateFrame(frame, (parseFloat(ui.angle.value) * Math.PI) / 180);
  lastAngle = parseFloat(ui.angle.value);
}

function buildSurface() {
  const key = ui.mesh.value;
  ui.subdiv.disabled = key === 'custom' || !!MESHES[key].fixedResolution;
  const d = parseInt(ui.subdiv.value, 10);
  const mesh = key === 'custom' && customMesh ? customMesh : MESHES[key].build(d);
  surface = Surface.fromMesh(mesh, { name: key });
  surface.maxDisks = 4096;
  surfaceView.setSurface(surface);
  controls.frame(surface.mesh.positions);
  ribbonOffset = 0;
  placeAtView();
  applyRelevance();
}

function slide(dx, dy) {
  try {
    frame = translateFrame(surface, frame, dx, dy);
    dirty = true;
  } catch (err) {
    lastError = `slide stopped: ${err.message}`;
    setAnimating(false);
  }
}
const nudge = (dx, dy) => isFree() && slide(dx * frame.scale, dy * frame.scale);
const setAnimating = (on) => {
  animating = on;
  ui.animate.classList.toggle('on', on);
};

// ---------------------------------------------------------------- curve imprint
function redrawCurves() {
  for (const lines of [borderBuffer, topEdgeBuffer]) {
    lines.begin();
    lines.end();
  }
  for (const lines of Object.values(buffers)) lines.visible = false;
  lastResult = {};
  lastGaps = [];
  lastGapMean = 0;
  lastDropped = 0;
  const mapping = ui.mapping.value;
  gapBuffer.begin();
  if (contours.length) {
    const t0 = performance.now();
    const res = curveStrokes(surface, frame, contours, mapping);
    for (const layer of res.layers) {
      const buf = buffers[layer.mode];
      buf.visible = true;
      buf.begin();
      for (const s of layer.segments) buf.seg(s.a, s.b);
      buf.end();
      lastResult[layer.mode] = layer;
    }
    lastGaps = res.gaps;
    lastGapMean = res.gapMean;
    lastDropped = res.dropped;
    if (ui.showGap.checked) for (const g of res.gaps) gapBuffer.seg(g.a, g.b);
    lastMs = performance.now() - t0;
  }
  gapBuffer.end();
  gapBuffer.visible = ui.showGap.checked;
}

// ---------------------------------------------------------------- picture patches (textured decals)
const patchMeshes = [];

function configureMaterial(m) {
  const opacity = parseFloat(ui.opacity.value);
  const masked = ui.mask.value !== 'rect';
  m.opacity = opacity;
  m.transparent = masked || opacity < 1;
  m.alphaTest = masked ? 0.05 : 0;
  m.needsUpdate = true;
}

function patchMaterial(texture) {
  const shared = {
    map: texture,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
  };
  const m = ui.litPatch.checked
    ? new THREE.MeshStandardMaterial({ ...shared, roughness: 0.65, metalness: 0.05 })
    : new THREE.MeshBasicMaterial({ ...shared, toneMapped: false });
  configureMaterial(m);
  return m;
}

function setPatchMesh(slot, triangles, texture, uvPerTile) {
  const entry = (patchMeshes[slot] ??= { mesh: null, material: patchMaterial(texture) });
  entry.material.map = texture;
  const n = triangles.length;
  const pos = new Float32Array(n * 9);
  const uv = new Float32Array(n * 6);
  triangles.forEach((t, i) => {
    t.vertices.forEach((v, k) => {
      pos.set(v.position, i * 9 + k * 3);
      uv[i * 6 + k * 2] = uvPerTile ? v.uv[0] + t.tileIndex : v.uv[0];
      uv[i * 6 + k * 2 + 1] = v.uv[1];
    });
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (entry.mesh) {
    entry.mesh.geometry.dispose();
    entry.mesh.geometry = geo;
  } else {
    entry.mesh = new THREE.Mesh(geo, entry.material);
    entry.mesh.frustumCulled = false;
    scene.add(entry.mesh);
  }
}

function trimPatchMeshes(count) {
  while (patchMeshes.length > count) {
    const entry = patchMeshes.pop();
    if (entry.mesh) {
      scene.remove(entry.mesh);
      entry.mesh.geometry.dispose();
    }
    entry.material.dispose(); // the shared film textures stay alive
  }
}

function redrawPictures() {
  for (const lines of Object.values(buffers)) lines.visible = false;
  gapBuffer.begin();
  gapBuffer.end();
  const mapping = ui.mapping.value;
  const width = parseFloat(ui.size.value);
  let borders = [];
  try {
    const geo = pictureGeometry(
      surface,
      { ...frame, scale: 1 },
      {
        mapping,
        width,
        height: width / parseFloat(ui.aspect.value),
        tiles: parseInt(ui.tiles.value, 10),
        stripCoverage: parseFloat(ui.stripCov.value),
        ribbonOffset,
        meshKey: ui.mesh.value,
        detail: parseInt(ui.subdiv.value, 10),
      },
    );
    geo.pieces.forEach((p, i) => setPatchMesh(i, p.triangles, feed.texture(), geo.uvPerTile));
    trimPatchMeshes(geo.pieces.length);
    borders = geo.borders;
    lastCoverage = geo.coverage;
  } catch (err) {
    mappingProblem = err.message;
    trimPatchMeshes(0);
  }
  borderBuffer.begin();
  topEdgeBuffer.begin();
  if (ui.showBorder.checked) for (const b of borders) (b.side === 'top' ? topEdgeBuffer : borderBuffer).seg(b.a, b.b);
  borderBuffer.end();
  topEdgeBuffer.end();
  borderBuffer.visible = topEdgeBuffer.visible = ui.showBorder.checked;
}

// Filmstrip tiles show the feed a few steps earlier than the previous tile (time delay); other mappings show the live frame.
function routeTextures() {
  const delayFrames = ui.mapping.value === 'filmstrip' ? parseInt(ui.delay.value, 10) * 5 : 0;
  patchMeshes.forEach((entry, i) => (entry.material.map = feed.texture(i * delayFrames)));
}

// ---------------------------------------------------------------- redraw
function drawGizmo() {
  const show = ui.showFrame.checked && isFree();
  frameBuffer.begin();
  if (show) {
    const L = 0.25 * frame.scale;
    const hand = frame.hand ?? 1;
    for (const [dir, len] of [
      [frame.heading, L],
      [[-frame.heading[1] * hand, frame.heading[0] * hand], L * 0.5], // the source's y axis
    ]) {
      const r = surface.trace(frame.anchor, dir, len);
      for (let i = 1; i < r.polyline.length; i++) frameBuffer.seg(lift(r.polyline[i - 1], 0.008), lift(r.polyline[i], 0.008));
    }
    anchorDot.position.set(...lift(frame.anchor, 0.01));
  }
  frameBuffer.end();
  frameBuffer.visible = anchorDot.visible = show;
}

function redraw() {
  dirty = false;
  mappingProblem = '';
  try {
    if (kind === 'curve') {
      trimPatchMeshes(0);
      redrawCurves();
    } else {
      redrawPictures();
    }
    drawGizmo();
    lastError = '';
  } catch (err) {
    lastError = err.message;
    console.warn('imprint failed:', err);
  }
  refreshMessages();
}

// ---------------------------------------------------------------- interaction
let downAt = null;
const glide = (e) => {
  if (!surface || !isFree()) return;
  const { origin, dir } = pointerRay(e, renderer, camera);
  const hit = surface.raycast(origin, dir);
  // keep the heading as a 3D direction so the source does not spin when the anchor jumps
  if (hit) place(hit, heading3(), dir);
};
renderer.domElement.addEventListener('pointerdown', (e) => (downAt = [e.clientX, e.clientY, performance.now()]));
renderer.domElement.addEventListener('pointermove', (e) => e.shiftKey && glide(e));
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downAt) return;
  const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
  const dt = performance.now() - downAt[2];
  downAt = null;
  if (moved <= 6 && dt <= 400) glide(e);
});

ui.nudgeL.onclick = () => nudge(-0.15, 0);
ui.nudgeR.onclick = () => nudge(0.15, 0);
ui.nudgeU.onclick = () => nudge(0, 0.15);
ui.nudgeD.onclick = () => nudge(0, -0.15);
ui.animate.onclick = () => setAnimating(!animating);
ui.flipHand.onclick = () => {
  userFlip = -userFlip;
  frame = { ...frame, hand: -(frame.hand ?? 1) };
  prevHand = frame.hand;
  dirty = true;
};
ui.angle.addEventListener('input', () => {
  const a = parseFloat(ui.angle.value);
  frame = rotateFrame(frame, ((a - lastAngle) * Math.PI) / 180);
  lastAngle = a;
  dirty = true;
});
ui.size.addEventListener('input', () => {
  if (frame) frame = { ...frame, scale: parseFloat(ui.size.value) };
  dirty = true;
});
ui.aspect.onchange = () => (dirty = true);
for (const input of [ui.tiles, ui.delay, ui.stripCov]) input.addEventListener('input', () => (dirty = true));
ui.showGap.onchange = ui.showFrame.onchange = ui.showBorder.onchange = () => (dirty = true);
ui.opacity.addEventListener('input', () => {
  applyLook();
  for (const entry of patchMeshes) configureMaterial(entry.material);
});
ui.mask.onchange = () => {
  for (const entry of patchMeshes) configureMaterial(entry.material);
};
ui.litPatch.onchange = () => {
  trimPatchMeshes(0); // a lit patch needs another material
  dirty = true;
};
ui.mapping.onchange = () => {
  memory[kind].mapping = ui.mapping.value;
  mappingProblem = '';
  dirty = true;
  applyRelevance();
};
ui.mesh.onchange = ui.subdiv.onchange = buildSurface;
ui.source.onchange = onSourceChange;

// source controls
ui.text.addEventListener('input', rebuildContours);
ui.svg.addEventListener('input', rebuildContours);
ui.density.onchange = rebuildContours;
ui.font.onchange = useSelectedFont;
const syncLsysDefaults = () => {
  const p = LSYSTEMS[ui.lsys.value];
  ui.lsysIter.value = p.iterations;
  ui.lsysAngle.value = p.angle;
  ui.lsysIter.dispatchEvent(new Event('input'));
  ui.lsysAngle.dispatchEvent(new Event('input'));
};
for (const k of Object.keys(LSYSTEMS)) ui.lsys.appendChild(Object.assign(document.createElement('option'), { value: k, textContent: k }));
syncLsysDefaults();
ui.lsys.onchange = () => {
  syncLsysDefaults();
  rebuildContours();
};
ui.lsysIter.onchange = ui.lsysAngle.onchange = rebuildContours;
ui.webcamBtn.onclick = () => {
  feed.stopWebcam();
  startWebcam();
};
ui.pauseMedia.onclick = () => {
  feed.setPaused(!feed.paused);
  ui.pauseMedia.textContent = feed.paused ? 'Resume feed' : 'Pause feed';
};
const pickFile = (accept) => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = accept;
  input.onchange = () => input.files?.[0] && onFile(input.files[0]);
  input.click();
};
ui.loadFont.onclick = () => pickFile('.ttf,.otf');
ui.loadMedia.onclick = () => pickFile('image/*,video/*');

// files (button or drop): a mesh (.obj/.stl), a font (.ttf/.otf) or an image / video
async function onFile(file) {
  const name = file.name.toLowerCase();
  try {
    if (/\.(ttf|otf)$/.test(name)) {
      font = window.opentype.parse(await file.arrayBuffer());
      let opt = ui.font.querySelector('option[value="custom"]');
      if (!opt) ui.font.appendChild((opt = Object.assign(document.createElement('option'), { value: 'custom' })));
      opt.textContent = file.name;
      ui.font.value = 'custom';
      fontToken++;
      setSource('text');
      rebuildContours();
    } else if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
      await feed.loadFile(file);
      setSource('file');
    } else {
      const imported = await importMeshFile(file, 1.3);
      customMesh = imported.mesh;
      importNote = describeImport(imported);
      setCustomOption(ui.mesh, `${file.name} (${imported.report.triangles} tri)`);
      buildSurface();
    }
  } catch (err) {
    importNote = `import failed: ${err.message}`;
    lastError = importNote;
  }
}
wireMeshImport({ button: ui.loadMesh, accept: '.obj,.stl,.ttf,.otf,image/*,video/*', onFile });

// export (curves): per-sample Darboux frames or plain polylines
const exported = () => {
  const mode = ui.mapping.value === 'all' ? 'turtle' : ui.mapping.value;
  return { mode, layer: lastResult?.[mode] };
};
ui.exportJson.onclick = () => {
  const { mode, layer } = exported();
  if (!layer) return;
  const data = {
    surface: surface.name,
    source: ui.source.value,
    mapping: mode,
    frame: { anchor: frame.anchor, heading: frame.heading, scale: frame.scale, hand: frame.hand },
    contours: layer.contours.map((c) => ({
      closed: c.closed,
      gap: c.gap,
      samples: liftContour(surface, c.points, c.closed),
    })),
  };
  download(`imprint-${mode}.json`, JSON.stringify(data, null, 1), 'application/json');
};
ui.exportObj.onclick = () => {
  const { mode, layer } = exported();
  if (!layer) return;
  let out = `# Native Manifold Displays imprint (${mode}) on ${surface.name}\n`;
  let base = 1;
  for (const c of layer.contours) {
    for (const p of c.points) out += `v ${surface.to3D(p).map((v) => v.toFixed(6)).join(' ')}\n`;
    const idx = c.points.map((_, i) => base + i);
    if (c.closed) idx.push(base);
    out += `l ${idx.join(' ')}\n`;
    base += c.points.length;
  }
  download(`imprint-${mode}.obj`, out, 'text/plain');
};

// ---------------------------------------------------------------- preview and readout
function updatePreview(mirrored) {
  const pc = ui.preview2d.getContext('2d');
  const W = ui.preview2d.width;
  const H = ui.preview2d.height;
  if (kind === 'curve') {
    const key = `${contoursVersion}|${mirrored}`;
    if (key === previewKey) return;
    previewKey = key;
  }
  pc.setTransform(1, 0, 0, 1, 0, 0);
  pc.fillStyle = '#080a0f';
  pc.fillRect(0, 0, W, H);
  if (mirrored) pc.setTransform(-1, 0, 0, 1, W, 0);
  if (kind === 'picture') {
    pc.drawImage(feed.canvas, 0, 0, W, H);
    return;
  }
  if (!contours.length) return;
  const bb = contoursBBox(contours);
  const s = Math.min((W * 0.88) / (bb.width || 1), (H * 0.88) / (bb.height || 1));
  pc.strokeStyle = '#ffd27b';
  pc.lineWidth = 1.2;
  pc.beginPath();
  for (const c of contours) {
    c.points.forEach(([x, y], i) => {
      const px = W / 2 + (x - bb.cx) * s;
      const py = H / 2 - (y - bb.cy) * s;
      if (i) pc.lineTo(px, py);
      else pc.moveTo(px, py);
    });
    if (c.closed) pc.closePath();
  }
  pc.stroke();
}

function updateBadge() {
  const hand = frame.hand ?? 1;
  const band = isRibbonBand();
  const mirrored = !band && hand !== baseHand;
  ui.handBadge.className = `hand-badge ${mirrored ? 'mirrored' : 'upright'}`;
  ui.handText.textContent = band
    ? ui.mesh.value === 'mobius'
      ? 'ribbon wraps the band: mirrored after 1 tour'
      : 'ribbon wraps the band'
    : `hand ${hand > 0 ? '+1' : '−1'} · ${mirrored ? 'MIRRORED' : 'upright'}`;
  ui.loopText.textContent = `flips: ${flips}`;
  return mirrored;
}

let fps = 60;
function updateReadout() {
  const st = meshStats(surface.mesh);
  const K = surface.gaussianCurvatureAt(frame.anchor);
  const source = ui.source.value;
  const mapping = ui.mapping.value;
  const lines = [];
  if (ui.mesh.value === 'custom' && importNote) lines.push(importNote);
  lines.push(
    `${surface.name}: F=${st.F} χ=${st.euler}${st.closed ? '' : ' (open)'}   K at anchor ≈ ${Number.isFinite(K) ? K.toFixed(3) : '–'}`,
    `${SOURCES[source].label} → ${MAPPINGS[kind][mapping].label}`,
  );
  if (kind === 'curve') {
    lines.push(`${contours.length} contours, ${pointCount} points, size ${frame.scale.toFixed(2)}`);
    if (lastGaps.length) lines.push(`dead reckoning closure gap: mean ${lastGapMean.toFixed(4)} over ${lastGaps.length} closed contours`);
    if (lastDropped) lines.push(`normal projection: ${lastDropped} points missed the surface`);
    lines.push(`imprint ${lastMs.toFixed(1)} ms`);
  } else {
    lines.push(
      isRibbonBand()
        ? `${ui.tiles.value} tiles × strip ${Math.round(parseFloat(ui.stripCov.value) * 100)}%, offset ${ribbonOffset.toFixed(2)}`
        : mapping === 'filmstrip'
          ? `${ui.tiles.value} tiles, ${parseInt(ui.delay.value, 10) * 5} frames delay per tile`
          : `size ${frame.scale.toFixed(2)}, UV coverage ${(lastCoverage * 100).toFixed(1)}%${lastCoverage > 1.005 ? ' (the patch overlaps itself)' : ''}`,
    );
    const note = source === 'webcam' ? feed.webcamNote : source === 'file' ? feed.fileNote : '';
    if (note) lines.push(`source: ${note}`);
  }
  const problem = lastError || mappingProblem;
  if (problem) lines.push(`⚠ ${problem}`);
  lines.push(`${fps.toFixed(0)} fps`);
  ui.readout.textContent = lines.join('\n');
}

// ---------------------------------------------------------------- loop
let last = performance.now();
let frameCount = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  fps += (1 / Math.max(1e-3, dt) - fps) * 0.05;
  if (kind === 'picture') feed.draw(ui.source.value, dt, ui.mask.value);
  if (animating) {
    const v = parseFloat(ui.speed.value) * dt;
    if (isRibbonBand()) {
      ribbonOffset += v * 0.4;
      dirty = true;
    } else {
      slide(v / frame.scale, 0); // `speed` is a surface length per second
    }
  }
  if ((frame.hand ?? 1) !== prevHand) {
    flips++;
    prevHand = frame.hand ?? 1;
  }
  if (dirty) redraw();
  if (kind === 'picture') routeTextures();
  updatePreview(updateBadge());
  controls.update();
  for (const lines of Object.values(allBuffers)) lines.fitResolution();
  surfaceView.fitResolution();
  renderSurfaceScene(renderer, scene, camera, [surfaceView.solid]);
  if (frameCount++ % 15 === 0) updateReadout();
}

// ---------------------------------------------------------------- boot
// URL query: ?source=…&mapping=…&mesh=… (aliases accepted for the source; unknown values are ignored)
async function boot() {
  const q = new URLSearchParams(location.search);
  const word = (name) => q.get(name)?.trim().toLowerCase() || null;
  const lookup = (table, key) => (key && Object.hasOwn(table, key) ? key : null);
  const rawSource = word('source');
  const querySource = lookup(SOURCES, rawSource && Object.hasOwn(SOURCE_ALIASES, rawSource) ? SOURCE_ALIASES[rawSource] : rawSource);
  const queryMapping = word('mapping');
  const meshKeys = Array.from(ui.mesh.options).map((o) => o.value).filter((v) => v !== 'import' && v !== 'custom');
  const meshWanted = meshKeys.find((k) => k.toLowerCase() === word('mesh')) ?? null;

  // no source given: a picture-only mapping implies a picture, otherwise start with text
  let source = querySource;
  if (!source) source = queryMapping && !Object.hasOwn(MAPPINGS.curve, queryMapping) && Object.hasOwn(MAPPINGS.picture, queryMapping) ? 'testcard' : 'text';
  const startKind = kindOf(source);
  const pictureStart = startKind === 'picture';

  let meshKey = meshWanted ?? (pictureStart ? 'mobius' : 'icosphere');
  if (MESHES[meshKey].load) {
    try {
      await MESHES[meshKey].load();
    } catch {
      meshKey = pictureStart ? 'mobius' : 'icosphere';
    }
  }
  ui.mesh.value = ui.mesh.dataset.prevValue = meshKey;
  ui.subdiv.value = pictureStart ? 2 : 3;
  ui.subdiv.dispatchEvent(new Event('input'));

  fillSources();
  fillMappings('curve');
  ui.size.value = memory.curve.size;
  ui.size.dispatchEvent(new Event('input'));
  ui.source.value = source;
  onSourceChange();
  if (queryMapping && Object.hasOwn(MAPPINGS[kind], queryMapping)) {
    ui.mapping.value = queryMapping;
    memory[kind].mapping = queryMapping;
  }
  setAnimating(pictureStart && !!querySource);
  buildSurface();
  requestAnimationFrame(loop);
}

fillMeshSelect(ui.mesh);
boot();
window.__nmd = {
  surfaceView,
  feed,
  patchMeshes,
  get surface() {
    return surface;
  },
  get frame() {
    return frame;
  },
  get kind() {
    return kind;
  },
  get contours() {
    return contours;
  },
  get result() {
    return lastResult;
  },
  imprintContours,
  surfacePatch,
  geodesicFilmstrip,
  gridRibbonPatch,
  liftContour,
};
