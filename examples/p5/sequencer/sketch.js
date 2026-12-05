// Geodesic step sequencer: a piano roll wrapped around a torus (around the ring = time, around the tube = pitch).
// Three read-heads (Manifold.Sequence) glide along geodesics; every armed cell they enter plays a note whose
// pitch comes from the cell's latitude through a pentatonic Manifold.Band. Geodesics near the outer equator
// weave up and down the tube (Clairaut's law), so each head sweeps through a changing set of pitches.
const COLS = 24, ROWS = 10, SUB = 3; // cells around the ring / the tube, mesh quads per cell side
const NU = COLS * SUB, NV = ROWS * SUB;
const HITS = [0, 6, 8, 7, 6, 8, 7, 6, 5, 0]; // Euclidean rhythm (hits per 24 steps) of each pitch; 0 = no head reaches it
const HEADS = [
  { row: 3, col: 0, speed: 1.6, dir: 1, wave: 'triangle', transpose: 0, hue: 0.52 },
  { row: 1, col: 9, speed: 1.3, dir: -1, wave: 'sine', transpose: 0, hue: 0.93 },
  { row: 2, col: 17, speed: 1.0, dir: 1, wave: 'sine', transpose: -12, hue: 0.13 },
];
let display, surface, band, heads, seams, faceCell, colors, audio, bus;
const glow = new Float32Array(COLS * ROWS);
const glowRgb = Array.from(glow, () => [1, 1, 1]);

const hsl = (h, s, l, c = color(`hsl(${h * 360} ${s * 100}% ${l * 100}%)`)) => [red(c), green(c), blue(c)].map((v) => v / 255);
const pitchOf = (cell) => ((cell % ROWS) + ROWS / 2) % ROWS; // pitch rises over the top of the tube
const cellOf = (faceId) => Math.floor(faceId / 2 / NV / SUB) * ROWS + Math.floor(((faceId >> 1) % NV) / SUB);
const armed = Array.from(glow, (_, cell) => ((Math.floor(cell / ROWS) + 5 * pitchOf(cell)) * HITS[pitchOf(cell)]) % COLS < HITS[pitchOf(cell)]);
let cellBase; // resting colour of each cell, built in setup (needs p5's color())

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(0.8, -3.0, 2.8, 0, 0, 0, 0, 1, 0);
  surface = torusSurface(1.4, 0.5, NU, NV);
  display = createManifoldCanvas(surface, { customLabel: 'cells', style: { faces: { source: 'custom' }, edges: { visible: false } } });
  display.fitView();
  faceCell = surface.faces.map((f) => cellOf(f.id));
  colors = new Float32Array(faceCell.length * 4);
  band = new Manifold.Band({ scale: 'pentatonic', root: 57 });
  cellBase = Array.from(glow, (g, cell) => {
    const lv = pitchOf(cell), shade = 0.02 * ((Math.floor(cell / ROWS) + cell) % 2);
    return armed[cell] ? hsl(((lv % 5) / 5) * 0.85, 0.7, 0.46 + 0.03 * lv) : [0.1 + shade, 0.13 + shade, 0.19 + shade];
  });

  // Each head starts tangent to a parallel; the geodesic then oscillates around that latitude.
  heads = HEADS.map((spec, index) => {
    const start = surface.centroid(2 * (spec.col * SUB * NV + spec.row * SUB + 1));
    const head = new Manifold.Sequence({ index, ...start, vx: spec.dir * spec.speed, band, transpose: spec.transpose });
    return Object.assign(head, { spec, rgb: hsl(spec.hue, 0.9, 0.62), trail: [], cell: -1 });
  });

  // thin dark seams between the cells, built once from the mesh grid lines
  const P = surface.mesh.positions, id = (i, j) => (i % NU) * NV + (j % NV);
  seams = [];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    if (i % SUB === 0) seams.push({ a: P[id(i, j)], b: P[id(i, j + 1)] });
    if (j % SUB === 0) seams.push({ a: P[id(i, j)], b: P[id(i + 1, j)] });
  }
  seams = display.retainSegments(seams);
}

function play(head, cell) {
  glow[cell] = 1;
  glowRgb[cell] = head.rgb;
  if (!audio) return;
  const t = audio.currentTime, osc = audio.createOscillator(), env = audio.createGain();
  osc.type = head.spec.wave;
  osc.frequency.value = 440 * 2 ** ((band.midiForLevel(pitchOf(cell), head.transpose) - 69) / 12);
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(0.5, t + 0.01);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
  osc.connect(env).connect(bus);
  osc.start(t);
  osc.stop(t + 0.75);
}

function stepHeads(dt) {
  for (const h of heads) {
    // every seam crossing reports the face we entered; a new armed cell means a note
    for (const e of h.step(surface, dt)) {
      const cell = e.type === 'edge' ? cellOf(e.toFace) : h.cell;
      if (cell !== h.cell && armed[cell]) play(h, cell);
      h.cell = cell;
    }
    const n = surface.normal(h.faceId);
    h.pos = surface.to3D(h).map((v, k) => v + 0.03 * n[k]);
    const last = h.trail.at(-1);
    if (!last || dist(...last, ...h.pos) > 0.04) h.trail.push(h.pos);
    if (h.trail.length > 40) h.trail.shift();
  }
}

function paintCells(dt) {
  const cellColor = Array.from(glow, (g, cell) => [...cellBase[cell].map((v, k) => v + ((glowRgb[cell][k] + 1) / 2 - v) * g), 1]);
  faceCell.forEach((cell, f) => colors.set(cellColor[cell], 4 * f));
  display.setFaceColors(colors);
  glow.forEach((g, c) => (glow[c] = g > 0.002 ? g * Math.exp(-3 * dt) : 0));
}

function draw() {
  const dt = min(deltaTime, 50) / 1000;
  stepHeads(dt);
  paintCells(dt);
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();
  display.draw();
  display.drawRetainedSegments(seams, { stroke: '#0b0e14', strokeWidth: 0.006, opacity: 0.9 });
  // comet tails taper: the older the segment, the thinner the line (one draw call per width)
  const tails = [[], [], [], []];
  for (const h of heads) {
    const pts = [...h.trail, h.pos];
    pts.slice(1).forEach((b, k) => tails[Math.floor((4 * k) / (pts.length - 1))].push({ a: pts[k], b, color: h.rgb }));
  }
  tails.forEach((segments, w) => display.drawSegments(segments, { strokeWidth: 0.02 + 0.012 * w }));
  display.drawMarkers(heads.map((h) => ({ position: h.pos, color: h.rgb })), { radius: 0.1 });
}

// Browsers only allow audio after a user gesture: the first click builds the audio graph.
function mousePressed() {
  if (!audio) {
    audio = new AudioContext();
    bus = audio.createGain();
    bus.gain.value = 0.2;
    const echo = audio.createDelay(), feedback = audio.createGain();
    echo.delayTime.value = 0.36;
    feedback.gain.value = 0.35;
    bus.connect(audio.destination);
    bus.connect(echo).connect(feedback).connect(echo);
    echo.connect(audio.destination);
  }
  audio.resume();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  display.fitView();
}
