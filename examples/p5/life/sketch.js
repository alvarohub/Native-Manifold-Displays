// Life on a bagel: Conway's Game of Life where each cell is one quad of a torus mesh.
// Manifold.cellAdjacency() reads the neighbours from the mesh itself (shared vertices), so the wrap-around is
// automatic. Colour: age of a living cell (yellow = newborn, magenta = veteran); the afterglow of the dead fades.
const NU = 56, NV = 28; // cells around the ring and around the tube
const STEPS_PER_SECOND = 8;
let display, rule, neighbours, alive, next, age, heat, colors, borders;
let generation = 0, quiet = 0, clock = 0, spin = 0;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(3, -2.3, 3.5, 0, 0, 0, 0, 1, 0);
  const surface = torusSurface(1.4, 0.65, NU, NV);
  display = createManifoldCanvas(surface, { customLabel: 'Life cells', style: { faces: { source: 'custom' }, edges: { visible: false } } });
  display.fitView(1.05);

  rule = Manifold.parseLifeRule('B3/S23');
  const cellOf = surface.mesh.triangles.map((_, t) => t >> 1); // triangles come in pairs: cell = triangle >> 1
  neighbours = Manifold.cellAdjacency(surface.mesh, cellOf, { by: 'vertex' });
  alive = new Uint8Array(NU * NV);
  next = new Uint8Array(NU * NV);
  age = new Uint16Array(NU * NV);
  heat = new Float32Array(NU * NV);
  colors = new Float32Array(surface.faces.length * 4);

  // Cell borders: the first two edges of every quad cover the whole grid exactly once.
  const { positions: P, triangles: T } = surface.mesh;
  const grid = [];
  for (let c = 0; c < NU * NV; c++) {
    grid.push({ a: P[T[2 * c][0]], b: P[T[2 * c][1]] }, { a: P[T[2 * c][0]], b: P[T[2 * c + 1][2]] });
  }
  borders = display.retainSegments(grid);
  reseed();
  paint();
}

// A soup of random cells plus gliders flying in all eight orientations.
function reseed() {
  alive.fill(0);
  age.fill(0);
  heat.fill(0);
  generation = quiet = 0;
  const i0 = floor(random(NU)), j0 = floor(random(NV));
  for (let k = 0; k < 90; k++) stamp([[floor(random(-10, 10)), floor(random(-6, 6))]], i0, j0, 0, false);
  for (let k = 0; k < 7; k++) stamp(Manifold.LIFE_PATTERNS.glider, floor(random(NU)), floor(random(NV)), floor(random(4)), random() < 0.5);
}

function stamp(cells, i0, j0, turns, mirror) {
  for (let [di, dj] of cells) {
    if (mirror) di = -di;
    for (let t = 0; t < turns; t++) [di, dj] = [-dj, di];
    const i = (i0 + di + NU) % NU, j = (j0 + dj + NV) % NV;
    alive[i * NV + j] = 1;
  }
}

function evolve() {
  Manifold.lifeStep(alive, neighbours, rule, next);
  let flips = 0;
  for (let c = 0; c < alive.length; c++) {
    flips += next[c] ^ alive[c];
    age[c] = next[c] ? age[c] + 1 : 0;
    heat[c] = next[c] ? 1 : heat[c] * 0.82;
  }
  [alive, next] = [next, alive];
  generation++;
  quiet = flips < 24 ? quiet + 1 : 0; // a few gliders drifting about count as "nothing happens"
  if (quiet > 40 || generation > 800) reseed();
  paint();
}

function paint() {
  const faces = display.surface.faces;
  for (let f = 0; f < faces.length; f++) {
    const c = faces[f].id >> 1;
    const rgb = alive[c]
      ? hsl(48 - min(age[c], 40) * 2, 0.95, 0.6)
      : [0.09 + 0.35 * heat[c], 0.12 + 0.1 * heat[c], 0.2 + 0.3 * heat[c]];
    colors.set([...rgb, 1], 4 * f);
  }
  display.setFaceColors(colors);
}

function hsl(h, s, l) {
  const a = s * min(l, 1 - l);
  const f = (n) => l - a * max(-1, min(((n + h / 30 + 12) % 12) - 3, 9 - ((n + h / 30 + 12) % 12), 1));
  return [f(0), f(8), f(4)];
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();
  const dt = min(deltaTime, 50) / 1000;
  spin += dt * 0.07;
  rotateY(0.74); // stand the torus up and tip it towards the viewer...
  rotateX(1.37);
  rotateZ(spin); // ...then turn it slowly about its own axis

  clock += dt * STEPS_PER_SECOND;
  if (clock >= 1) {
    clock = 0;
    evolve();
  }
  display.draw();
  display.drawRetainedSegments(borders, { stroke: '#0b1020', strokeWidth: 0.006, opacity: 0.85 });
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  display.fitView(1.05);
}
