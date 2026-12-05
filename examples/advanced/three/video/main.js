// Live Video & Image Imprint — three.js host for manifold-core + manifold-canvas.
// A 2D live source (webcam, video/image file, or animated procedural test feeds) is clipped to a
// surface patch and texture-mapped onto it: as a movable geodesic decal, a parallel-transported
// filmstrip (time-trail) along a straightest geodesic, or a continuous ribbon around a quad-grid band.
import { Surface, meshStats } from '../../../../src/core/index.js';
import { frameFromPoint, rotateFrame, translateFrame } from '../../../../src/ink/index.js';
import { surfacePatch, geodesicFilmstrip, gridRibbonPatch } from '../../../../src/canvas/index.js';
import { createViewer, pointerRay } from '../../../../src/three/viewer.js';
import { FatSegments } from '../../../../src/three/fatLines.js';
import { renderSurfaceScene } from '../../../../src/three/surfaceRenderer.js';
import { SurfaceView } from '../../../../src/three/surfaceView.js';
import { surfacePanel } from '../../shared/surfacePanel.js';
import {
  MESHES,
  fillMeshSelect,
  importMeshFile,
  describeImport,
  wireMeshImport,
  setCustomOption,
} from '../../shared/meshes.js';

const $ = (id) => document.getElementById(id);
const ui = Object.fromEntries(
  [
    'mesh', 'subdiv', 'loadMesh',
    'source', 'mask', 'webcamBtn', 'loadMedia', 'pauseMedia', 'preview2d', 'handBadge', 'handText', 'loopText',
    'mode', 'size', 'aspect', 'angle', 'speed',
    'nudgeL', 'nudgeR', 'nudgeU', 'nudgeD', 'animate', 'flipHand',
    'tiles', 'delay', 'stripCov', 'tilesRow', 'delayRow', 'stripCovRow',
    'patchOpacity', 'litPatch', 'showBorder', 'showFrame',
    'readout', 'panel', 'collapse',
  ].map((id) => [id, $(id)]),
);
const bindRange = (input, fmt = (v) => v) => {
  const out = $(input.id + 'Out');
  const sync = () => (out.textContent = fmt(parseFloat(input.value)));
  input.addEventListener('input', sync);
  sync();
};
bindRange(ui.subdiv);
bindRange(ui.size, (v) => v.toFixed(2));
bindRange(ui.angle, (v) => `${v}°`);
bindRange(ui.speed, (v) => v.toFixed(2));
bindRange(ui.tiles);
bindRange(ui.delay, (v) => `${v}f`);
bindRange(ui.stripCov, (v) => `${Math.round(v * 100)}%`);
bindRange(ui.patchOpacity, (v) => v.toFixed(2));
ui.collapse.onclick = () => {
  ui.panel.classList.toggle('collapsed');
  ui.collapse.textContent = ui.panel.classList.contains('collapsed') ? '+' : '–';
};
if (window.innerWidth < 900) ui.collapse.click();

// ---------------------------------------------------------------- 2D live source pipeline
// Every source is rendered each frame into a ring buffer of small canvases (the "film"); the 3D
// patches then texture themselves from current or delayed frames of that buffer.
const SRC_W = 320;
const SRC_H = 240;
const HISTORY = 160;
const history = []; // { canvas, ctx, texture } allocated lazily
let head = -1;
let THREE = null; // bound after createViewer
let simTime = 0;
let paused = false;
let mediaEl = null; // live <video> (webcam/file) or <img>
let mediaKind = null; // 'webcam' | 'video' | 'image'
let mediaNote = '';

function historySlot(i) {
  while (history.length <= i) {
    const canvas = document.createElement('canvas');
    canvas.width = SRC_W;
    canvas.height = SRC_H;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    history.push({ canvas, ctx, texture });
  }
  return history[i];
}

function drawCover(ctx, el) {
  const vw = el.videoWidth || el.naturalWidth || el.width;
  const vh = el.videoHeight || el.naturalHeight || el.height;
  if (!vw || !vh) return false;
  const s = Math.max(SRC_W / vw, SRC_H / vh);
  ctx.drawImage(el, (SRC_W - vw * s) / 2, (SRC_H - vh * s) / 2, vw * s, vh * s);
  return true;
}

// Animated procedural feeds (always available, no camera, no network). All are deliberately
// asymmetric — big handed "R"/"L" marks and one-sided features make the Möbius mirror flip obvious.
function drawTestcard(ctx, t) {
  const w = SRC_W, h = SRC_H;
  const bars = ['#c8c8c8', '#c8c800', '#00c8c8', '#00c800', '#c800c8', '#c80000', '#0000c8'];
  bars.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect((i * w) / 7, 0, w / 7 + 1, h * 0.45);
  });
  ctx.fillStyle = '#101018';
  ctx.fillRect(0, h * 0.45, w, h * 0.55);
  // radar sweep
  const cx = w * 0.5, cy = h * 0.72, r = h * 0.24;
  ctx.strokeStyle = '#3aff8c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 2 * Math.PI);
  ctx.stroke();
  const a = t * 1.4;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r, a - 0.9, a);
  ctx.closePath();
  ctx.fillStyle = 'rgba(58,255,140,0.35)';
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
  ctx.strokeStyle = '#b8ffd9';
  ctx.stroke();
  // chirality marks
  ctx.fillStyle = '#ffd27b';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('R', 18, h * 0.62);
  ctx.fillStyle = '#7be0ff';
  ctx.textAlign = 'right';
  ctx.fillText('L', w - 18, h * 0.62);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px ui-monospace, monospace';
  ctx.fillText('▶ NMD LIVE', w * 0.5, h * 0.34);
  const secs = Math.floor(t % 60).toString().padStart(2, '0');
  const mins = Math.floor((t / 60) % 60).toString().padStart(2, '0');
  ctx.font = '20px ui-monospace, monospace';
  ctx.fillStyle = '#9dff7b';
  ctx.fillText(`00:${mins}:${secs}`, w * 0.5, h * 0.13);
  // one-sided blinking marker (never symmetric)
  if (t % 1 < 0.55) {
    ctx.fillStyle = '#ff4d4d';
    ctx.beginPath();
    ctx.arc(w * 0.09, h * 0.12, 7, 0, 2 * Math.PI);
    ctx.fill();
  }
}

function drawEqualizer(ctx, t) {
  const w = SRC_W, h = SRC_H;
  ctx.fillStyle = '#0a0f1a';
  ctx.fillRect(0, 0, w, h);
  const N = 28;
  for (let i = 0; i < N; i++) {
    const f = i / N;
    const v =
      0.25 +
      0.35 * Math.abs(Math.sin(t * 1.7 + i * 0.55)) * Math.abs(Math.sin(t * 0.43 + i * 0.21)) +
      0.3 * Math.max(0, Math.sin(t * 2.3 + f * 9));
    const bh = v * h * 0.72;
    const x = (i + 0.15) * (w / N), bw = (w / N) * 0.7;
    const hue = 190 - f * 160;
    ctx.fillStyle = `hsl(${hue}, 90%, ${35 + 25 * v}%)`;
    ctx.fillRect(x, h - bh, bw, bh);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, h - bh - 4, bw, 2);
  }
  ctx.fillStyle = '#ffd27b';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MÖBIUS FM', 12, 30);
  ctx.fillStyle = '#7be0ff';
  ctx.font = '16px ui-monospace, monospace';
  ctx.fillText(`ch ${(1 + Math.floor(t / 4) % 9)} ◉`, 12, 52);
}

function drawEyes(ctx, t) {
  const w = SRC_W, h = SRC_H;
  ctx.fillStyle = '#131020';
  ctx.fillRect(0, 0, w, h);
  const lookX = Math.sin(t * 0.9) * 0.5 + Math.sin(t * 0.37) * 0.2;
  const lookY = Math.cos(t * 0.6) * 0.3;
  const blink = t % 3.7 > 3.5 ? 0.12 : 1; // only the RIGHT eye blinks — asymmetric on purpose
  for (const side of [0, 1]) {
    const cx = w * (side ? 0.72 : 0.28), cy = h * 0.48, R = h * 0.3;
    const open = side ? blink : 1;
    ctx.fillStyle = '#e8ecf4';
    ctx.beginPath();
    ctx.ellipse(cx, cy, R, R * 0.62 * open, 0, 0, 2 * Math.PI);
    ctx.fill();
    if (open > 0.5) {
      ctx.fillStyle = side ? '#ff8c42' : '#38c6ff';
      ctx.beginPath();
      ctx.arc(cx + lookX * R * 0.45, cy + lookY * R * 0.4, R * 0.3, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = '#0a0a12';
      ctx.beginPath();
      ctx.arc(cx + lookX * R * 0.5, cy + lookY * R * 0.45, R * 0.13, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  ctx.strokeStyle = '#ffd27b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.86);
  ctx.quadraticCurveTo(w * 0.5, h * (0.94 + 0.03 * Math.sin(t * 2)), w * 0.92, h * 0.86);
  ctx.stroke();
}

function drawChecker(ctx, t) {
  const w = SRC_W, h = SRC_H;
  ctx.fillStyle = '#0b1020';
  ctx.fillRect(0, 0, w, h);
  const n = 12, m = 9;
  for (let j = 0; j < m; j++) {
    for (let i = 0; i < n; i++) {
      const wave = Math.sin(t * 2 + (i + j) * 0.7) * 3;
      const on = (i + j) % 2 === 0;
      ctx.fillStyle = on ? '#e8ecf4' : '#2b5fd9';
      ctx.fillRect((i * w) / n + wave, (j * h) / m - wave, w / n - 2, h / m - 2);
    }
  }
  ctx.fillStyle = '#ff4d4d';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GRID →', w / 2, h / 2 + 14);
}

const PROCEDURAL = { testcard: drawTestcard, equalizer: drawEqualizer, eyes: drawEyes, checker: drawChecker };

function applyMask(ctx, mask) {
  const w = SRC_W, h = SRC_H;
  if (mask === 'circle') {
    ctx.globalCompositeOperation = 'destination-in';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.48, 0, 2 * Math.PI);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  } else if (mask === 'cinema') {
    ctx.globalCompositeOperation = 'destination-out';
    const bh = h * 0.085, hole = h * 0.055;
    for (const y of [bh * 0.5, h - bh * 0.5]) {
      for (let i = 0; i < 8; i++) {
        const x = (i + 0.5) * (w / 8);
        ctx.beginPath();
        ctx.roundRect(x - hole, y - hole * 0.7, hole * 2, hole * 1.4, 3);
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(8,10,14,0.88)';
    ctx.fillRect(0, 0, w, bh * 0.16);
    ctx.fillRect(0, h - bh * 0.16, w, bh * 0.16);
  }
}

// Render the current source into the next history slot; returns its texture.
function drawSourceFrame(dt) {
  if (!paused) simTime += dt;
  head = (head + 1) % HISTORY;
  const slot = historySlot(head);
  const { ctx } = slot;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, SRC_W, SRC_H);
  const proc = PROCEDURAL[ui.source.value];
  if (mediaEl && !proc) {
    ctx.fillStyle = '#0a0d12';
    ctx.fillRect(0, 0, SRC_W, SRC_H);
    drawCover(ctx, mediaEl);
  } else (proc ?? drawTestcard)(ctx, simTime);
  applyMask(ctx, ui.mask.value);
  slot.texture.needsUpdate = true;
  return slot.texture;
}

async function startWebcam() {
  try {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.srcObject = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
    await video.play();
    stopMedia();
    mediaEl = video;
    mediaKind = 'webcam';
    mediaNote = 'webcam live';
    ui.source.value = 'webcam';
  } catch (err) {
    mediaNote = `webcam unavailable (${err.name}) — using test card`;
    ui.source.value = 'testcard';
  }
}

function stopMedia() {
  if (mediaEl?.srcObject) for (const track of mediaEl.srcObject.getTracks()) track.stop();
  if (mediaEl?.src && mediaKind !== 'webcam') URL.revokeObjectURL(mediaEl.src);
  mediaEl = null;
  mediaKind = null;
}

async function loadMediaFile(file) {
  stopMedia();
  const url = URL.createObjectURL(file);
  if (file.type.startsWith('video/')) {
    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.src = url;
    await video.play();
    mediaEl = video;
    mediaKind = 'video';
  } else if (file.type.startsWith('image/')) {
    const img = new Image();
    img.src = url;
    await img.decode();
    mediaEl = img;
    mediaKind = 'image';
  } else {
    URL.revokeObjectURL(url);
    throw new Error(`unsupported media type: ${file.type || file.name}`);
  }
  mediaNote = `${file.name} (${mediaKind})`;
  ui.source.value = 'webcam'; // any non-procedural value routes to mediaEl
  dirty = true;
}

// ---------------------------------------------------------------- three.js scene
const V = createViewer($('app'));
THREE = V.THREE;
const { scene, camera, renderer, controls } = V;
const borderBuffer = new FatSegments(scene, renderer, { color: 0xffd27b, max: 20000 });
const topEdgeBuffer = new FatSegments(scene, renderer, { color: 0x7be0ff, max: 8000 });
const frameBuffer = new FatSegments(scene, renderer, { color: 0xffffff, max: 128 });
const anchorDot = new THREE.Mesh(
  new THREE.SphereGeometry(0.022, 12, 8),
  new THREE.MeshBasicMaterial({ color: 0xffffff }),
);
scene.add(anchorDot);

let surface = null;
const surfaceView = new SurfaceView(scene, renderer, { faces: { opacity: 0.92 } });
surfacePanel(ui.mesh.closest('fieldset'), surfaceView);
let frame = null;
let dirty = true;
let customMesh = null;
let importNote = '';
let flips = 0;
let prevHand = 1;
let lastError = '';

// Grid (nu, nv) of each ribbon-capable preset, matching its generator's layout (faces = 2·nu·nv).
const RIBBON_DIMS = {
  torus: (d) => [12 * (d + 1), 6 * (d + 1)],
  twistedTriTorus: (d) => [18 * (d + 1), 6 * (d + 1)],
  mobius: (d) => [24 * (d + 1), 2 * (d + 1)],
};

// ---------------------------------------------------------------- patch meshes (textured decals)
let patchMeshes = [];

function patchMaterial(texture) {
  const opacity = parseFloat(ui.patchOpacity.value);
  const masked = ui.mask.value !== 'rect' || opacity < 1;
  const shared = {
    map: texture,
    side: THREE.DoubleSide,
    transparent: masked,
    alphaTest: ui.mask.value === 'rect' ? 0 : 0.05,
    opacity,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
  };
  if (ui.litPatch.checked) {
    return new THREE.MeshStandardMaterial({ ...shared, roughness: 0.65, metalness: 0.05 });
  }
  return new THREE.MeshBasicMaterial({ ...shared, toneMapped: false });
}

function setPatchMesh(slot, triangles, texture, uvPerTile = false) {
  let entry = patchMeshes[slot];
  if (!entry) {
    entry = patchMeshes[slot] = { mesh: null, material: patchMaterial(texture) };
  }
  entry.material.map = texture;
  entry.material.opacity = parseFloat(ui.patchOpacity.value);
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
    entry.material.dispose(); // the shared history textures stay alive
  }
  for (const entry of patchMeshes) if (entry.mesh) entry.mesh.visible = true;
}

const lift = (p, amount = 0.008) => {
  const q = surface.to3D(p);
  const n = surface.normal(p.faceId);
  return [q[0] + n[0] * amount, q[1] + n[1] * amount, q[2] + n[2] * amount];
};

function currentTexture(offsetFrames = 0) {
  const i = (((head - offsetFrames) % HISTORY) + HISTORY) % HISTORY;
  return historySlot(i).texture;
}

// Rebuild patch geometry from the current frame + mapping mode. Only runs when `dirty`.
function rebuildPatches() {
  const mode = ui.mode.value;
  const width = parseFloat(ui.size.value);
  const height = width / parseFloat(ui.aspect.value);
  const tiles = parseInt(ui.tiles.value, 10);
  const delayFrames = parseInt(ui.delay.value, 10) * 5;
  let borders = [];
  lastError = '';
  try {
    if (mode === 'filmstrip') {
      const strip = geodesicFilmstrip(surface, frame, { count: tiles, width, height, gap: 0.04, mode: 'geodesic' });
      for (let i = 0; i < strip.patches.length; i++) {
        const tris = strip.triangles.filter((t) => t.tileIndex === i);
        setPatchMesh(i, tris, currentTexture(i * delayFrames));
      }
      trimPatchMeshes(strip.patches.length);
      borders = strip.borderSegments;
    } else if (mode === 'ribbon') {
      const key = ui.mesh.value;
      const d = parseInt(ui.subdiv.value, 10);
      const dims = RIBBON_DIMS[key]?.(d) ?? [0, 0];
      const ribbon = gridRibbonPatch(surface, {
        nu: dims[0],
        nv: dims[1],
        tilesU: tiles,
        uOffset: ribbonOffset,
        vCoverage: parseFloat(ui.stripCov.value),
        fallbackFrame: frame,
        fallbackWidth: width,
        fallbackHeight: height,
      });
      if (ribbon.mode === 'ribbon') {
        setPatchMesh(0, ribbon.triangles, currentTexture(), true);
        trimPatchMeshes(1);
      } else {
        // not a quad-grid surface: contiguous geodesic filmstrip instead
        for (let i = 0; i < ribbon.patches.length; i++) {
          const tris = ribbon.triangles.filter((t) => t.tileIndex === i);
          setPatchMesh(i, tris, currentTexture(i * delayFrames));
        }
        trimPatchMeshes(ribbon.patches.length);
      }
      borders = ribbon.borderSegments;
    } else {
      const patch = surfacePatch(surface, frame, { width, height, mode });
      setPatchMesh(0, patch.triangles, currentTexture());
      trimPatchMeshes(1);
      borders = patch.borderSegments;
      lastCoverage = patch.coverage;
    }
  } catch (err) {
    lastError = err.message;
    trimPatchMeshes(0);
    borders = [];
  }
  borderBuffer.begin();
  topEdgeBuffer.begin();
  if (ui.showBorder.checked) {
    for (const b of borders) {
      const buf = b.side === 'top' ? topEdgeBuffer : borderBuffer;
      buf.seg(b.a, b.b);
    }
  }
  borderBuffer.end();
  topEdgeBuffer.end();
  borderBuffer.visible = topEdgeBuffer.visible = ui.showBorder.checked;
  frameBuffer.begin();
  if (ui.showFrame.checked && mode !== 'ribbon') {
    const L = 0.25 * width;
    for (const [dir, len] of [
      [frame.heading, L],
      [[-frame.heading[1], frame.heading[0]], L * 0.5],
    ]) {
      const r = surface.trace(frame.anchor, dir, len);
      for (let i = 1; i < r.polyline.length; i++) frameBuffer.seg(lift(r.polyline[i - 1]), lift(r.polyline[i]));
    }
  }
  frameBuffer.end();
  frameBuffer.visible = ui.showFrame.checked && mode !== 'ribbon';
  anchorDot.visible = frameBuffer.visible;
  if (mode !== 'ribbon') anchorDot.position.set(...lift(frame.anchor, 0.01));
  dirty = false;
}

let ribbonOffset = 0;
let lastCoverage = 1;

// ---------------------------------------------------------------- surface
function buildSurface() {
  const key = ui.mesh.value;
  ui.subdiv.disabled = key === 'custom' || !!MESHES[key].fixedResolution;
  const d = parseInt(ui.subdiv.value, 10);
  const mesh = key === 'custom' && customMesh ? customMesh : MESHES[key].build(d);
  surface = Surface.fromMesh(mesh, { name: key });
  surface.maxDisks = 4096;
  surfaceView.setSurface(surface);
  controls.frame(mesh.positions);
  ribbonOffset = 0;
  const c = camera.position;
  const view = [-c.x, -c.y, -c.z];
  const right = [view[1], -view[0], 0];
  const hit = surface.raycast([c.x, c.y, c.z], view) ?? surface.centroid(0);
  frame = frameFromPoint(surface, hit, right, 1);
  prevHand = frame.hand;
  dirty = true;
}

function moveAnchorTo(hit) {
  const f = surface.faceById(frame.anchor.faceId);
  const h3 = [0, 1, 2].map((k) => f.u[k] * frame.heading[0] + f.v[k] * frame.heading[1]);
  frame = frameFromPoint(surface, hit, h3, 1);
  dirty = true;
}

// ---------------------------------------------------------------- interaction
let downAt = null;
renderer.domElement.addEventListener('pointerdown', (e) => (downAt = [e.clientX, e.clientY, performance.now()]));
renderer.domElement.addEventListener('pointermove', (e) => {
  if (!e.shiftKey || ui.mode.value === 'ribbon') return;
  const { origin, dir } = pointerRay(e, renderer, camera);
  const hit = surface.raycast(origin, dir);
  if (hit) moveAnchorTo(hit);
});
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downAt) return;
  const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
  const dt = performance.now() - downAt[2];
  downAt = null;
  if (moved > 6 || dt > 400 || ui.mode.value === 'ribbon') return;
  const { origin, dir } = pointerRay(e, renderer, camera);
  const hit = surface.raycast(origin, dir);
  if (hit) moveAnchorTo(hit);
});

const nudge = (dx, dy) => {
  frame = translateFrame(surface, frame, dx, dy);
  dirty = true;
};
ui.nudgeL.onclick = () => nudge(-0.12, 0);
ui.nudgeR.onclick = () => nudge(0.12, 0);
ui.nudgeU.onclick = () => nudge(0, 0.12);
ui.nudgeD.onclick = () => nudge(0, -0.12);
ui.animate.onclick = () => {
  ui.animate.classList.toggle('on');
};
ui.flipHand.onclick = () => {
  frame = { ...frame, hand: -(frame.hand ?? 1) };
  prevHand = frame.hand;
  dirty = true;
};
let lastAngle = 0;
ui.angle.addEventListener('input', () => {
  const a = parseFloat(ui.angle.value);
  frame = rotateFrame(frame, ((a - lastAngle) * Math.PI) / 180);
  lastAngle = a;
  dirty = true;
});
ui.size.addEventListener('input', () => (dirty = true));
ui.aspect.onchange = () => (dirty = true);
ui.mask.onchange = () => {
  trimPatchMeshes(0);
  dirty = true;
};
ui.litPatch.onchange = ui.mask.onchange;
ui.tiles.onchange = ui.delay.onchange = ui.stripCov.onchange = () => (dirty = true);
ui.patchOpacity.addEventListener('input', () => (dirty = true));
ui.showBorder.onchange = ui.showFrame.onchange = () => (dirty = true);
ui.mode.onchange = () => {
  const m = ui.mode.value;
  ui.tilesRow.style.display = m === 'filmstrip' || m === 'ribbon' ? '' : 'none';
  ui.delayRow.style.display = m === 'filmstrip' ? '' : 'none';
  ui.stripCovRow.style.display = m === 'ribbon' ? '' : 'none';
  for (const el of [ui.size, ui.aspect, ui.angle]) el.disabled = m === 'ribbon';
  dirty = true;
};
ui.mesh.onchange = ui.subdiv.onchange = buildSurface;
ui.source.onchange = () => {
  if (ui.source.value === 'webcam' && mediaKind !== 'webcam') startWebcam();
  else if (PROCEDURAL[ui.source.value]) mediaNote = '';
};
ui.webcamBtn.onclick = startWebcam;
ui.pauseMedia.onclick = () => {
  paused = !paused;
  if (mediaEl?.paused !== undefined && mediaKind !== 'image') {
    if (paused) mediaEl.pause();
    else mediaEl.play();
  }
  ui.pauseMedia.textContent = paused ? 'Resume feed' : 'Pause feed';
};
ui.loadMedia.onclick = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*,video/*';
  input.onchange = async () => {
    if (!input.files?.[0]) return;
    try {
      await loadMediaFile(input.files[0]);
    } catch (err) {
      mediaNote = `media load failed: ${err.message}`;
    }
  };
  input.click();
};
wireMeshImport({
  button: ui.loadMesh,
  accept: '.obj,.stl,image/*,video/*',
  onFile: async (file) => {
    const name = file.name.toLowerCase();
    try {
      if (name.endsWith('.obj') || name.endsWith('.stl')) {
        const imported = await importMeshFile(file, 1.3);
        customMesh = imported.mesh;
        importNote = describeImport(imported);
        setCustomOption(ui.mesh, `${file.name} (${imported.report.triangles} tri)`);
        buildSurface();
      } else {
        await loadMediaFile(file);
      }
    } catch (err) {
      importNote = `import failed: ${err.message}`;
    }
  },
});

// ---------------------------------------------------------------- loop
let last = performance.now();
let fps = 60;
let frameCount = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  fps += (1 / Math.max(1e-3, dt) - fps) * 0.05;
  drawSourceFrame(dt);
  const animating = ui.animate.classList.contains('on');
  const mode = ui.mode.value;
  if (animating) {
    if (mode === 'ribbon') {
      ribbonOffset += parseFloat(ui.speed.value) * dt * 0.4;
      dirty = true;
    } else {
      frame = translateFrame(surface, frame, parseFloat(ui.speed.value) * dt, 0);
      dirty = true;
    }
  }
  const hand = frame?.hand ?? 1;
  if (hand !== prevHand) {
    flips++;
    prevHand = hand;
  }
  if (dirty) rebuildPatches();
  // live texture routing: filmstrip tiles show delayed frames
  if (mode === 'filmstrip' || (mode === 'ribbon' && patchMeshes.length > 1)) {
    const delayFrames = parseInt(ui.delay.value, 10) * 5;
    patchMeshes.forEach((entry, i) => (entry.material.map = currentTexture(i * delayFrames)));
  } else if (patchMeshes[0]) {
    patchMeshes[0].material.map = currentTexture();
  }
  // preview + hand badge
  const pc = ui.preview2d.getContext('2d');
  pc.setTransform(1, 0, 0, 1, 0, 0);
  pc.clearRect(0, 0, ui.preview2d.width, ui.preview2d.height);
  const mirrored = mode !== 'ribbon' && hand < 0;
  if (mirrored) pc.setTransform(-1, 0, 0, 1, ui.preview2d.width, 0);
  pc.drawImage(historySlot(head).canvas, 0, 0, ui.preview2d.width, ui.preview2d.height);
  ui.handBadge.className = `hand-badge ${mirrored ? 'mirrored' : 'upright'}`;
  ui.handText.textContent =
    mode === 'ribbon'
      ? 'ribbon: mirrored after 1 tour'
      : `hand = ${hand > 0 ? '+1 (right-handed)' : '−1 (MIRRORED)'}`;
  ui.loopText.textContent = `flips: ${flips}`;
  controls.update();
  for (const lines of [borderBuffer, topEdgeBuffer, frameBuffer]) lines.fitResolution();
  surfaceView.fitResolution();
  renderSurfaceScene(renderer, scene, camera, [surfaceView.solid]);
  if (frameCount++ % 15 === 0) updateReadout();
}

function updateReadout() {
  const st = meshStats(surface.mesh);
  const K = surface.gaussianCurvatureAt(frame.anchor);
  const mode = ui.mode.value;
  ui.readout.textContent =
    (ui.mesh.value === 'custom' && importNote ? `${importNote}\n` : '') +
    `${surface.name}: F=${st.F} χ=${st.euler}${st.closed ? '' : ' (open)'}  ` +
    `K at anchor ≈ ${Number.isFinite(K) ? K.toFixed(3) : '–'}\n` +
    `mapping: ${ui.mode.options[ui.mode.selectedIndex].text}\n` +
    (mode === 'ribbon'
      ? `tiles ${ui.tiles.value} × strip ${Math.round(parseFloat(ui.stripCov.value) * 100)}%, offset ${ribbonOffset.toFixed(2)}\n`
      : mode === 'filmstrip'
        ? `${ui.tiles.value} tiles, ${parseInt(ui.delay.value, 10) * 5} frames delay per tile\n`
        : `UV coverage ${(lastCoverage * 100).toFixed(1)}%\n`) +
    (mediaNote ? `source: ${mediaNote}\n` : '') +
    (lastError ? `⚠ ${lastError}\n` : '') +
    `${fps.toFixed(0)} fps`;
}

// ---------------------------------------------------------------- boot
fillMeshSelect(ui.mesh);
ui.mesh.value = 'mobius';
ui.mode.dispatchEvent(new Event('change'));
buildSurface();
requestAnimationFrame(loop);
window.__nmd = {
  surfaceView,
  get surface() {
    return surface;
  },
  get frame() {
    return frame;
  },
  get patchMeshes() {
    return patchMeshes;
  },
  surfacePatch,
  geodesicFilmstrip,
  gridRibbonPatch,
};
