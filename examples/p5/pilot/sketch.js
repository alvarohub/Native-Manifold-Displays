// Geodesic pilot: a ship cruises over a torus along straight lines (geodesics) and paints a rainbow wake.
// Left/right turn the ship, up/down change its speed. A straight line on a torus keeps winding around the
// tube and the ring, so even without steering the wake weaves a changing pattern. V rides along: the camera
// sits behind the ship with the surface normal as "up", so the torus becomes the ground of a curved world.
const MAX_TRAIL = 720, SPACING = 0.05; // wake length (points) and distance between points
let display, surface, ship, arrow, grid, speed = 1.3, travelled = 0, chase = null, xray = 0;
const trail = [];

function hsl(h, s, l) {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(((n + h * 12) % 12) - 3, 9 - ((n + h * 12) % 12), 1));
  return [f(0), f(8), f(4)];
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(0.8, -3.0, 2.8, 0, 0, 0, 0, 1, 0);
  surface = torusSurface(1.4, 0.55, 90, 36);
  display = createManifoldCanvas(surface, { style: { faces: { color: '#1e2b40' }, edges: { visible: false } } });
  display.fitView();
  // start under a screen pixel on the top of the tube, heading screen-right and a little downwards
  ship = display.createPlacement({ x: width * 0.42, y: height * 0.25 }).rotate(0.25);
  // faint graticule so the eye can read the surface under the wake
  const P = surface.mesh.positions, NU = 90, NV = 36, id = (i, j) => (i % NU) * NV + (j % NV);
  grid = [];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    if (i % 6 === 0) grid.push({ a: P[id(i, j)], b: P[id(i, j + 1)] });
    if (j % 6 === 0) grid.push({ a: P[id(i, j)], b: P[id(i + 1, j)] });
  }
  grid = display.retainSegments(grid);
  // the ship is an ordinary p5 drawing, imprinted on the surface with its nose along the heading
  arrow = createGraphics(128, 128);
  arrow.noStroke();
  arrow.fill(255);
  arrow.triangle(122, 64, 14, 12, 44, 64);
  arrow.triangle(122, 64, 44, 64, 14, 116);
}

function steer(dt) {
  const down = (...keys) => keys.some((k) => keyIsDown(k));
  ship.rotate((down(RIGHT_ARROW, 68) - down(LEFT_ARROW, 65)) * 1.8 * dt); // positive angles turn clockwise on screen
  const target = down(UP_ARROW, 87) ? 3 : down(DOWN_ARROW, 83) ? 0.4 : 1.3;
  speed += (target - speed) * Math.min(1, 3 * dt);
  // a walk can fail where "straight ahead" is undefined (cone points, rims): bounce back
  try {
    ship.advance(speed * dt);
    travelled += speed * dt;
  } catch {
    ship.rotate(PI);
  }
}

function leaveWake() {
  const { anchor } = ship.frame, n = surface.normal(anchor.faceId);
  const p = surface.to3D(anchor).map((v, k) => v + 0.02 * n[k]);
  const last = trail.at(-1);
  if (!last || Math.hypot(p[0] - last.p[0], p[1] - last.p[1], p[2] - last.p[2]) > SPACING) trail.push({ p, hue: travelled * 0.035 });
  if (trail.length > MAX_TRAIL) trail.shift();
}

function draw() {
  steer(min(deltaTime, 50) / 1000);
  leaveWake();
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  if (chase) followShip(min(deltaTime, 50) / 1000);
  else display.orbit();
  // the wake fades and thins with age: four draw calls, one per width
  const wake = [[], [], [], []];
  trail.forEach((t, k) => {
    if (k === 0) return;
    const age = k / trail.length;
    const color = hsl(t.hue % 1, 0.9, 0.16 + 0.46 * age ** 0.8);
    wake[Math.min(3, Math.floor(4 * age))].push({ a: trail[k - 1].p, b: t.p, color });
  });
  // ink drawn in the overlay shows through the surface in x-ray (T)
  display.draw({ overlay: () => {
    display.drawRetainedSegments(grid, { stroke: '#34486a', strokeWidth: 0.004 });
    wake.forEach((segments, g) => display.drawSegments(segments, { strokeWidth: 0.016 + 0.01 * g }));
    try {
      display.imprint(arrow, { placement: ship, width: 0.34 });
    } catch {} // an imprint can fail where the patch straddles a seam; skip that frame
  } });
}

// Chase camera: behind and above the ship, looking ahead. Eye, target and up are smoothed because the
// mesh is made of flat faces and the normal jumps a little at every edge.
function followShip(dt) {
  const { anchor, heading } = ship.frame, f = surface.faceById(anchor.faceId), p = surface.to3D(anchor);
  const ahead = f.u.map((u, k) => u * heading[0] + f.v[k] * heading[1]);
  const len = Math.hypot(...ahead);
  const goal = [
    p.map((v, k) => v - (0.6 * ahead[k]) / len + 0.5 * f.n[k]), // eye
    p.map((v, k) => v + (0.45 * ahead[k]) / len), // look-at
    f.n, // up
  ];
  const k = Math.min(1, 5 * dt);
  chase = chase.length ? chase.map((v, i) => v.map((c, j) => c + (goal[i][j] - c) * k)) : goal;
  // p5's camera "up" names the direction that ends up pointing DOWN on screen, hence the minus sign
  camera(...chase[0], ...chase[1], ...chase[2].map((c) => -c));
}

function keyPressed() {
  if (key === 'v' || key === 'V') {
    chase = chase ? null : [];
    if (!chase) {
      camera(0.8, -3.0, 2.8, 0, 0, 0, 0, 1, 0);
      display.fitView();
    }
  } else if (key === 't' || key === 'T') {
    xray = (xray + 1) % 3;
    display.setOptions({ faces: { xray: xray > 0, opacity: [1, 0.5, 0.25][xray], color: xray ? '#5f7aa3' : '#1e2b40' } });
  } else return;
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  display.fitView();
}
