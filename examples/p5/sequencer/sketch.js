// Geodesic step sequencer: a piano roll wrapped around a torus (around the ring = time, around the tube = pitch).
// Three read-heads (Manifold.Sequence) glide along geodesics; every armed cell they enter plays a note whose
// pitch comes from the cell's latitude through a pentatonic Manifold.Band. Geodesics near the outer equator
// weave up and down the tube (Clairaut's law), so each head sweeps through a changing set of pitches.
// Click a cell to arm or silence it (display.pick finds the face under the mouse); C silences every cell.
const COLS = 24, ROWS = 10, SUB = 3, NU = COLS * SUB, NV = ROWS * SUB; // cells around ring / tube, quads per cell side
const HITS = [0, 6, 8, 7, 6, 8, 7, 6, 5, 0]; // Euclidean rhythm (hits per 24 steps) of each pitch; 0 = no head reaches it
const HEADS = [
  { row: 3, col: 0, speed: 1.6, dir: 1, wave: 'triangle', transpose: 0, hue: 0.52 },
  { row: 1, col: 9, speed: 1.3, dir: -1, wave: 'sine', transpose: 0, hue: 0.93 },
  { row: 2, col: 17, speed: 1.0, dir: 1, wave: 'sine', transpose: -12, hue: 0.13 },
];
let display, surface, band, heads, seams, faceCell, colors, palette, audio, bus, pressAt = [0, 0];
const glow = new Float32Array(COLS * ROWS), glowRgb = Array.from(glow, () => [1, 1, 1]);

const hsl = (h, s, l, c = color(`hsl(${h * 360} ${s * 100}% ${l * 100}%)`)) => [red(c), green(c), blue(c)].map((v) => v / 255);
const pitchOf = (cell) => ((cell % ROWS) + ROWS / 2) % ROWS; // pitch rises over the top of the tube
const cellOf = (faceId) => Math.floor(faceId / 2 / NV / SUB) * ROWS + Math.floor(((faceId >> 1) % NV) / SUB);
const armed = Array.from(glow, (_, cell) => ((Math.floor(cell / ROWS) + 5 * pitchOf(cell)) * HITS[pitchOf(cell)]) % COLS < HITS[pitchOf(cell)]);
// resting colour of a cell: its pitch's hue when armed, a dark checkerboard when silent
const baseOf = (cell, shade = 0.02 * ((Math.floor(cell / ROWS) + cell) % 2)) =>
  armed[cell] ? palette[pitchOf(cell)] : [0.1 + shade, 0.13 + shade, 0.19 + shade];

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(0.8, -3.0, 2.8, 0, 0, 0, 0, 1, 0);
  surface = torusSurface(1.4, 0.5, NU, NV);
  display = createManifoldCanvas(surface, { customLabel: 'cells', style: { faces: { source: 'custom' }, edges: { visible: false } } });
  display.fitView();
  faceCell = surface.faces.map((f) => cellOf(f.id));
  colors = new Float32Array(faceCell.length * 4);
  band = new Manifold.Band({ scale: 'pentatonic', root: 57 });
  palette = Array.from({ length: ROWS }, (_, lv) => hsl(((lv % 5) / 5) * 0.85, 0.7, 0.46 + 0.03 * lv));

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
  const t = audio.currentTime, env = new GainNode(audio);
  env.gain.setValueAtTime(0.0001, t);
  const osc = new OscillatorNode(audio, { type: head.spec.wave, frequency: 440 * 2 ** ((band.midiForLevel(pitchOf(cell), head.transpose) - 69) / 12) });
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
    h.pos = surface.to3D(h).map((v, k) => v + 0.03 * surface.normal(h.faceId)[k]);
    const last = h.trail.at(-1);
    if (!last || dist(...last, ...h.pos) > 0.04) h.trail.push(h.pos);
    if (h.trail.length > 40) h.trail.shift();
  }
}

function paintCells(dt) {
  const cellColor = Array.from(glow, (g, cell) => [...baseOf(cell).map((v, k) => v + ((glowRgb[cell][k] + 1) / 2 - v) * g), 1]);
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
  // comet tails: the recent path of every head, fading with age
  const tails = heads.flatMap((h) => [...h.trail, h.pos].slice(1).map((b, k) => ({ a: h.trail[k], b, color: h.rgb, opacity: (k + 1) / h.trail.length })));
  display.drawSegments(tails, { strokeWidth: 0.035 });
  display.drawMarkers(heads.map((h) => ({ position: h.pos, color: h.rgb })), { radius: 0.1 });
}

// Browsers only allow audio after a user gesture: the first click builds the audio graph.
function mousePressed() {
  pressAt = [mouseX, mouseY];
  if (!audio) {
    audio = new AudioContext();
    bus = new GainNode(audio, { gain: 0.2 });
    const echo = new DelayNode(audio, { delayTime: 0.36 }), feedback = new GainNode(audio, { gain: 0.35 });
    bus.connect(audio.destination);
    bus.connect(echo).connect(feedback).connect(echo).connect(audio.destination);
  }
  audio.resume();
}

// A click (not a drag) toggles the cell under the mouse.
function mouseReleased() {
  const hit = dist(mouseX, mouseY, ...pressAt) < 5 && display.pick();
  if (hit) armed[cellOf(hit.faceId)] = !armed[cellOf(hit.faceId)];
}

function keyPressed() {
  if (key === 'c' || key === 'C') armed.fill(false);
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); display.fitView(); }
