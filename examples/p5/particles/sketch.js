// Spreading out: N points that push each other away, with distance measured over the surface (never
// through the air), settle into an even spacing on ANY surface — no grid, no coordinates. It is the
// classic "spread N points as far apart as possible" problem (Thomson's problem on a ball), solved by
// physics: repulsion + heavy drag + a little heat that cools (annealing) so the points don't jam.
// Each dot is coloured by its elbow room (distance to its nearest neighbour): orange = crowded,
// teal = the even spacing a flat sheet would allow. Lines join neighbours, along the surface.
const WORLDS = [
  ['ball', () => icosphereSurface(3, 1.2)],
  ['cube', () => cubeSurface(2, 8)],
  ['torus', () => torusSurface(1.3, 0.6, 40, 18)],
  ['Klein bottle', () => kleinBottleSurface(64, 18)],
];
let display, surface, swarm, links = [], current = 0, count = 150, spacing = 1, age = 0, xray = 0;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(1.5, -2, 3, 0, 0, 0, 0, 1, 0);
  display = createManifoldCanvas(icosphereSurface(), { style: { faces: { color: '#26324a' }, edges: { visible: false } } });
  show(0);
}

function show(i) {
  current = i % WORLDS.length;
  surface = WORLDS[current][1]();
  display.setSurface(surface);
  display.fitView();
  scatter();
  select('#name').html(WORLDS[current][0]);
}

// drop `count` points at random and let them spread; `spacing` is what a flat hexagonal sheet would give
function scatter() {
  const area = surface.faces.reduce((s, f) => s + f.area, 0);
  spacing = Math.sqrt((2 * area) / (Math.sqrt(3) * count));
  swarm = new Manifold.ParticleSystem(surface, { drag: 6, maxSpeed: 2, seed: count + current });
  swarm.addRandom(count);
  swarm.addForce({ apply: repel });
  age = 0;
}

// Linear repulsion within 1.6 spacings; also records neighbour pairs (closer than 1.3 spacings) for drawing.
function repel(sys) {
  const R = 1.6 * spacing, at = new Map(sys.particles.map((p) => [p, surface.to3D(p)]));
  links = [];
  for (const p of sys.particles) p.room = R;
  sys.forEachNeighbour(R, (p, q, v, d) => {
    // A path over the surface can't be shorter than the straight line between its ends: skip such pairs
    // (on saddle-shaped regions the flat unfolding behind forEachNeighbour can fold back onto itself).
    if (dist(...at.get(p), ...at.get(q)) > d * 1.02 + 1e-6) return;
    const f = (8 * (1 - d / R)) / max(d, 1e-3);
    p.fx -= f * v[0];
    p.fy -= f * v[1];
    p.room = min(p.room, d);
    if (d < 1.3 * spacing && p.id < q.id) links.push({ p, dir: [v[0] / d, v[1] / d], d });
  });
}

function draw() {
  const dt = min(deltaTime, 50) / 1000;
  age += dt;
  swarm.temperature = 0.4 * exp(-age / 1.5); // shake hard at first, then cool down
  swarm.step(dt, 1);
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();

  const lift = (pt) => surface.to3D(pt).map((c, k) => c + 0.012 * surface.normal(pt.faceId)[k]);
  const net = [];
  for (const { p, dir, d } of links) {
    const path = surface.trace(p, dir, d).polyline.map(lift);
    for (let k = 1; k < path.length; k++) net.push({ a: path[k - 1], b: path[k] });
  }
  const dots = swarm.particles.map((p) => ({ position: lift(p), color: roomColor(p.room / spacing) }));
  // drawn in the overlay, so x-ray (T) shows the net on the far side too
  display.draw({ overlay: () => {
    display.drawSegments(net, { color: '#9fb4d8', opacity: 0.55, strokeWidth: 0.008 });
    display.drawMarkers(dots, { radius: 0.12 * spacing });
  } });
  const closest = min(swarm.particles.map((p) => p.room));
  select('#score').html(`${count} points · closest pair ${(closest / spacing).toFixed(2)} × even spacing`);
}

// crowded (≤ 0.6 of the even spacing) = orange → roomy (≥ 1) = teal
function roomColor(r) {
  const t = constrain((r - 0.6) / 0.4, 0, 1);
  return [lerp(1, 0.25, t), lerp(0.55, 0.85, t), lerp(0.2, 0.8, t)];
}

function keyPressed() {
  if (key === ' ') show(current + 1);
  else if (key === UP_ARROW) (count = min(300, count + 30)), scatter();
  else if (key === DOWN_ARROW) (count = max(30, count - 30)), scatter();
  else if (key === 'r' || key === 'R') scatter();
  else if (key === 't' || key === 'T') {
    xray = (xray + 1) % 3; // see the far side of the net through the surface
    display.setOptions({ faces: { xray: xray > 0, opacity: [1, 0.5, 0.25][xray], color: xray ? '#8fa9d0' : '#26324a' } });
  } else return;
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  display.fitView();
}
