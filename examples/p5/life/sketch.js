// Life in closed worlds: Conway's Game of Life where every cell is one quad of the mesh.
// Manifold.cellAdjacency() reads the neighbours from the mesh itself (cells sharing a vertex), so how the grid
// closes up is never written in the code. On the torus a glider leaves one side and re-enters on the other;
// the Klein bottle and the Möbius band close with a flip, so a glider that goes round comes back mirrored
// (and on the band, cells along the rim simply have fewer neighbours).
// Colour: age of a living cell (yellow = newborn, magenta = veteran); the afterglow of the dead fades.
const WORLDS = [
  // name, surface, cells along u, cells along v, camera eye
  ['torus', () => torusSurface(1.4, 0.65, 56, 28), 56, 28, [0, -2.6, 1.7]],
  ['Klein bottle', () => kleinBottleSurface(96, 28), 96, 28, [0.5, -1.5, 3]],
  ['Möbius band', () => mobiusSurface(1.2, 0.7, 80, 14), 80, 14, [0.4, -2.2, 2.4]],
];
const STEPS_PER_SECOND = 8;
let display, rule, neighbours, alive, next, age, heat, colors, borders, NU, NV, world = 0;
let generation = 0, quiet = 0, clock = 0, xray = 0, press;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  rule = Manifold.parseLifeRule('B3/S23');
  display = createManifoldCanvas(torusSurface(), { customLabel: 'Life cells', style: { faces: { source: 'custom' }, edges: { visible: false } } });
  show(0);
}

function show(w) {
  world = w % WORLDS.length;
  const [name, make, nu, nv, eye] = WORLDS[world], surface = make();
  [NU, NV] = [nu, nv];
  display.setSurface(surface);
  camera(...eye, 0, 0, 0, 0, 1, 0);
  display.fitView(1.05);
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
  select('#name').html(name);
}

// A soup of random cells plus gliders flying in all eight orientations.
function reseed() {
  alive.fill(0);
  age.fill(0);
  heat.fill(0);
  generation = quiet = 0;
  const i0 = floor(random(NU)), j0 = floor(random(NV));
  for (let k = 0; k < 90; k++) stamp([[floor(random(-10, 10)), floor(random(-5, 5))]], i0, j0, 0, false);
  for (let k = 0; k < 7; k++) dropGlider(floor(random(NU)) * NV + floor(random(2, NV - 2)));
  paint();
}

function dropGlider(c) {
  stamp(Manifold.LIFE_PATTERNS.glider, floor(c / NV), c % NV, floor(random(4)), random() < 0.5);
}

// (i, j) grid offsets; the wrap here is only for seeding, the rules themselves use the mesh's own neighbours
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
  clock += (min(deltaTime, 50) / 1000) * STEPS_PER_SECOND;
  if (clock >= 1) {
    clock = 0;
    evolve();
  }
  display.draw({ overlay: () => display.drawRetainedSegments(borders, { stroke: '#0b1020', strokeWidth: 0.006, opacity: 0.85 }) });
  select('#gen').html(generation);
}

function keyPressed() {
  if (key === ' ') show(world + 1);
  else if (key === 'r' || key === 'R') reseed();
  else if (key === 't' || key === 'T') {
    xray = (xray + 1) % 3; // see the cells on the far side (and the Klein bottle's neck inside the bulb)
    display.setOptions({ faces: { xray: xray > 0, opacity: [1, 0.7, 0.45][xray] } });
  } else return;
  return false;
}

// a click (not a drag) drops a glider on the cell under the mouse
function mousePressed() {
  press = [mouseX, mouseY];
}
function mouseReleased() {
  const hit = press && dist(mouseX, mouseY, ...press) < 5 && display.pick(mouseX, mouseY);
  if (hit) dropGlider(hit.faceId >> 1), paint();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  display.fitView(1.05);
}
