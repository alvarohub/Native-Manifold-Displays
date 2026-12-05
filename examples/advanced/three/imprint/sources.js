// SOURCE = what is imprinted. Two kinds:
//   curves   (vector) – Text (font), SVG path, Circle, Grid (Fermi test), Fractal (L-system)
//   pictures (raster) – Test card, Webcam, Image / video file, Spectrum equalizer, Cybernetic gaze, Checker wave
// Curves become planar contours (unit width, centred on the origin); pictures are drawn every frame into a
// ring buffer of small canvases (the "film") that the mappings texture themselves from.
import {
  parseSVGPath,
  contoursFromCommands,
  contoursBBox,
  transformContours,
  polylineLength,
  circleContour,
  LSYSTEMS,
  lsystemContours,
} from '../../../../src/ink/index.js';

export const SOURCES = {
  text: { kind: 'curve', label: 'Text (font)', hint: 'The outline of the typed text in the chosen font; each letter is a closed contour.' },
  svg: { kind: 'curve', label: 'SVG path', hint: 'Any SVG path description (the d attribute): lines, curves, arcs; several sub-paths are fine.' },
  circle: { kind: 'curve', label: 'Circle', hint: 'A closed circle: the simplest test of the closure gap.' },
  grid: { kind: 'curve', label: 'Grid (Fermi test)', hint: 'A 6 × 6 grid of straight lines, the natural test of Fermi coordinates.' },
  fractal: { kind: 'curve', label: 'Fractal (L-system)', hint: 'A turtle program (Koch, dragon, Hilbert, plant…): its corners are kept exactly, no resampling.' },
  testcard: { kind: 'picture', label: 'Test card (chirality & radar)', hint: 'Animated and deliberately asymmetric: the big R / L marks make any mirror flip obvious.' },
  webcam: { kind: 'picture', label: 'Webcam', hint: 'Your camera, live (the browser asks permission). Falls back to the test card if unavailable.' },
  file: { kind: 'picture', label: 'Image / video file', hint: 'Your own image or video: use Load image / video… or drop a file on the page.' },
  equalizer: { kind: 'picture', label: 'Spectrum equalizer', hint: 'Animated bars with a one-sided label: a lively source for sliding around a Möbius band.' },
  eyes: { kind: 'picture', label: 'Cybernetic gaze', hint: 'Two different eyes; only the right one blinks, so left and right can never be confused.' },
  checker: { kind: 'picture', label: 'Checker wave', hint: 'A rippling checkerboard with an arrow: shows how the mapping stretches and shears squares.' },
};

export const SOURCE_GROUPS = [
  ['Curves (vector)', 'curve'],
  ['Pictures (raster)', 'picture'],
];

// Spellings accepted in the ?source= query besides the keys above.
export const SOURCE_ALIASES = { lsystem: 'fractal', image: 'file', video: 'file', media: 'file', test: 'testcard' };

export const kindOf = (source) => SOURCES[source].kind;

// ---------------------------------------------------------------- curves

export { LSYSTEMS };

const toCommands = (c) => {
  const cmds = [{ type: 'M', x: c.points[0][0], y: c.points[0][1] }];
  for (let i = 1; i < c.points.length; i++) cmds.push({ type: 'L', x: c.points[i][0], y: c.points[i][1] });
  if (c.closed) cmds.push({ type: 'Z' });
  return cmds;
};

// Build the planar contours of a curve source. Returns { contours } or { error } (the caller keeps the
// previous contours on error). `opts`: { font, text, svg, density, lsystem, iterations, angle }.
export function buildContours(source, opts) {
  let raw = [];
  switch (source) {
    case 'text': {
      if (!opts.font) return { pending: true };
      const cmds = opts.font.getPath(opts.text || ' ', 0, 0, 100).commands;
      raw = contoursFromCommands(cmds, { step: 1, flipY: true, curveSegments: 10 });
      break;
    }
    case 'svg':
      try {
        raw = contoursFromCommands(parseSVGPath(opts.svg), { step: 0.01, flipY: true });
      } catch (e) {
        return { error: `SVG error: ${e.message}` };
      }
      break;
    case 'circle':
      raw = [circleContour(0.5, 256)];
      break;
    case 'fractal': {
      const p = LSYSTEMS[opts.lsystem];
      const iterations = Math.min(opts.iterations, p.maxIterations ?? 12);
      raw = lsystemContours({ ...p, iterations, angle: opts.angle });
      // guard against exponential blow-up: cap total points
      const total = raw.reduce((n, c) => n + c.points.length, 0);
      if (total > 60000) return { error: `L-system too large (${total} points) — lower the iterations` };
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
    default:
      return { error: `not a curve source: ${source}` };
  }
  if (!raw.length) return { error: 'the source has no curves' };
  // normalise: centre on the bbox, unit width; then resample to the requested total point count
  const bb = contoursBBox(raw);
  let norm = transformContours(raw, { dx: -bb.cx, dy: -bb.cy, scale: 1 / (bb.width || 1) });
  const total = norm.reduce((L, c) => L + polylineLength(c.points, c.closed), 0);
  const step = total / Math.max(10, opts.density);
  // L-systems are exact turtle programs: keep their vertices (corners) instead of resampling
  if (source !== 'fractal') norm = norm.map((c) => contoursFromCommands(toCommands(c), { step })[0] ?? c);
  return { contours: norm };
}

// ---------------------------------------------------------------- pictures

const SRC_W = 320;
const SRC_H = 240;
const HISTORY = 160;

// Animated procedural feeds (always available, no camera, no network). All are deliberately asymmetric —
// big handed "R"/"L" marks and one-sided features make a Möbius mirror flip obvious.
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
  ctx.textAlign = 'left';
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
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('MÖBIUS FM', 12, 30);
  ctx.fillStyle = '#7be0ff';
  ctx.font = '16px ui-monospace, monospace';
  ctx.fillText(`ch ${1 + (Math.floor(t / 4) % 9)} ◉`, 12, 52);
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
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('GRID →', w / 2, h / 2 + 14);
}

const PROCEDURAL = { testcard: drawTestcard, equalizer: drawEqualizer, eyes: drawEyes, checker: drawChecker };

// Frame masks: 'rect' keeps the full picture; 'circle' and 'cinema' punch alpha holes in it.
function applyMask(ctx, mask) {
  const w = SRC_W, h = SRC_H;
  if (mask === 'circle') {
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.48, 0, 2 * Math.PI);
    ctx.fill();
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

function drawCover(ctx, el) {
  const vw = el.videoWidth || el.naturalWidth || el.width;
  const vh = el.videoHeight || el.naturalHeight || el.height;
  if (!vw || !vh) return false;
  const s = Math.max(SRC_W / vw, SRC_H / vh);
  ctx.drawImage(el, (SRC_W - vw * s) / 2, (SRC_H - vh * s) / 2, vw * s, vh * s);
  return true;
}

// The picture feed: renders the current picture source into the next slot of the ring buffer each frame,
// so that mappings can texture themselves from the current frame or from a delayed one (filmstrip).
export class PictureFeed {
  constructor(THREE) {
    this.THREE = THREE;
    this.slots = [];
    this.head = -1;
    this.filled = 0;
    this.time = 0;
    this.paused = false;
    this.webcam = null;
    this.file = null;
    this.fileKind = null;
    this.webcamNote = '';
    this.fileNote = '';
  }

  slot(i) {
    while (this.slots.length <= i) {
      const canvas = document.createElement('canvas');
      canvas.width = SRC_W;
      canvas.height = SRC_H;
      const texture = new this.THREE.CanvasTexture(canvas);
      texture.colorSpace = this.THREE.SRGBColorSpace;
      texture.wrapS = this.THREE.RepeatWrapping;
      // The library's picture coordinates follow image convention (v = 0 is the top edge).
      texture.flipY = false;
      this.slots.push({ canvas, ctx: canvas.getContext('2d'), texture });
    }
    return this.slots[i];
  }

  get canvas() {
    return this.slot(Math.max(0, this.head)).canvas;
  }

  // Render `source` (with frame `mask`) into the next slot.
  draw(source, dt, mask) {
    if (!this.paused) this.time += dt;
    this.head = (this.head + 1) % HISTORY;
    this.filled = Math.min(HISTORY, this.filled + 1);
    const slot = this.slot(this.head);
    const { ctx } = slot;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, SRC_W, SRC_H);
    const media = source === 'webcam' ? this.webcam : source === 'file' ? this.file : null;
    if (media) {
      ctx.fillStyle = '#0a0d12';
      ctx.fillRect(0, 0, SRC_W, SRC_H);
      drawCover(ctx, media);
    } else (PROCEDURAL[source] ?? drawTestcard)(ctx, this.time);
    applyMask(ctx, mask);
    ctx.restore();
    slot.texture.needsUpdate = true;
  }

  // Texture of the frame drawn `offsetFrames` ago (older than the film holds: the oldest frame).
  texture(offsetFrames = 0) {
    if (this.head < 0) return this.slot(0).texture;
    const back = Math.max(0, Math.min(Math.round(offsetFrames), this.filled - 1));
    return this.slot((this.head - back + HISTORY) % HISTORY).texture;
  }

  // Resolves true when the webcam is live; `wanted()` lets the caller cancel while the permission prompt is open.
  async startWebcam(wanted = () => true) {
    if (this.webcam) return true;
    try {
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.srcObject = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      if (!wanted()) {
        for (const track of video.srcObject.getTracks()) track.stop();
        return false;
      }
      await video.play();
      this.webcam = video;
      this.webcamNote = 'webcam live';
      return true;
    } catch (err) {
      this.webcamNote = `webcam unavailable (${err.name}) — using test card`;
      return false;
    }
  }

  stopWebcam() {
    if (this.webcam?.srcObject) for (const track of this.webcam.srcObject.getTracks()) track.stop();
    this.webcam = null;
  }

  async loadFile(file) {
    const url = URL.createObjectURL(file);
    let el;
    let kind;
    try {
      if (file.type.startsWith('video/')) {
        el = document.createElement('video');
        Object.assign(el, { muted: true, loop: true, playsInline: true, src: url });
        await el.play();
        kind = 'video';
      } else if (file.type.startsWith('image/')) {
        el = new Image();
        el.src = url;
        await el.decode();
        kind = 'image';
      } else {
        throw new Error(`unsupported media type: ${file.type || file.name}`);
      }
    } catch (err) {
      URL.revokeObjectURL(url);
      throw err;
    }
    if (this.file?.src) URL.revokeObjectURL(this.file.src);
    this.file = el;
    this.fileKind = kind;
    this.fileNote = `${file.name} (${kind})`;
    if (this.paused && kind === 'video') el.pause();
  }

  setPaused(on) {
    this.paused = on;
    for (const el of [this.webcam, this.file]) {
      if (el && el.tagName === 'VIDEO') on ? el.pause() : el.play();
    }
  }
}
