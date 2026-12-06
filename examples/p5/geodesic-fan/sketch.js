// A straight line on a curved world: 56 geodesics leave one point in every direction.
// Where curvature is positive (sphere, outside of the torus) neighbouring geodesics bend toward each
// other and refocus; on saddles (inside of the torus) they spread apart; on the cube and dodecahedron
// they run straight over edges and split only at the corners (cone points).
// Click: fire from there. Space: next world. T: x-ray. The worlds cycle on their own until you interact.
const RAYS = 56;
const GROW = 5.5; // seconds spent growing the fan
const HOLD = 2.5; // seconds spent admiring it before the next world
const WORLDS = [
  { name: 'sphere', make: () => icosphereSurface(3, 1.2), length: 4.8 },
  { name: 'torus', make: () => torusSurface(1.4, 0.55, 48, 24), length: 9, pose: () => { rotateY(0.74); rotateX(1.37); rotateZ(spin); } },
  { name: 'cube', make: () => cubeSurface(2, 3), length: 6.5 },
  { name: 'dodecahedron', make: () => dodecahedronSurface(1.2), length: 6 },
  { name: 'Klein bottle', make: () => kleinBottleSurface(96, 24), length: 4.5 },
];
let display, surface, world = 0, clock = 0, spin = 0, fan = null, start, auto = true, xray = 0, pressAt = [0, 0];

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(3, -2.3, 3.5, 0, 0, 0, 0, 1, 0);
  display = createManifoldCanvas(WORLDS[0].make(), { style: { faces: { color: '#2a3c57' }, edges: { color: '#6f86a6' } } });
  showWorld(0);
}

function showWorld(i) {
  world = i;
  surface = WORLDS[world].make();
  display.setSurface(surface);
  display.fitView(1.05);
  fan = null;
  clock = spin = 0;
  document.getElementById('name').textContent = WORLDS[world].name;
}

// One geodesic per direction, traced once as a polyline of lifted 3D points with their arc length.
function shootFan(anchor) {
  start = anchor;
  clock = 0;
  fan = [];
  for (let k = 0; k < RAYS; k++) {
    const a = (k / RAYS) * TWO_PI;
    try {
      let s = 0, prev = null;
      const pts = surface.trace(anchor, [cos(a), sin(a)], WORLDS[world].length).polyline.map((q) => {
        const n = surface.normal(q.faceId);
        const p = surface.to3D(q).map((c, i) => c + n[i] * 0.008);
        if (prev) s += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
        prev = p;
        return { p, s };
      });
      fan.push({ pts, color: hsl((360 * k) / RAYS, 0.85, 0.62) });
    } catch { /* a ray that dies on a singular vertex is simply dropped */ }
  }
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();
  const dt = min(deltaTime, 50) / 1000;
  if (auto) spin += dt * 0.12;
  clock += dt;
  (WORLDS[world].pose ?? (() => rotateY(spin)))();

  const reach = min(clock / GROW, 1) * WORLDS[world].length;
  const segments = [], heads = [], dots = [];
  for (const { pts, color } of fan ?? []) {
    let i = 1;
    for (; i < pts.length && pts[i].s <= reach; i++) segments.push({ a: pts[i - 1].p, b: pts[i].p, color });
    if (i < pts.length && pts[i].s > pts[i - 1].s) {
      const t = (reach - pts[i - 1].s) / (pts[i].s - pts[i - 1].s);
      const head = pts[i - 1].p.map((c, d) => c + t * (pts[i].p[d] - c));
      segments.push({ a: pts[i - 1].p, b: head, color });
      heads.push({ position: head, color });
    }
  }
  if (fan) dots.push({ position: surface.to3D(start).map((c, i) => c + surface.normal(start.faceId)[i] * 0.02), color: '#ffffff' });
  const fade = auto ? constrain((GROW + HOLD - clock) / 0.8, 0, 1) : 1;
  display.draw({
    overlay: () => {
      display.drawSegments(segments, { strokeWidth: 0.012, opacity: fade });
      display.drawMarkers(heads, { radius: 0.024, opacity: fade });
      display.drawMarkers(dots, { radius: 0.06 });
    },
  });
  // The first fan starts at whatever the middle of the screen is looking at.
  if (!fan) shootFan(display.pick(width / 2, height * 0.6) ?? display.pick(width / 2, height / 2) ?? surface.centroid(surface.faces[0].id));
  if (auto && clock > GROW + HOLD) showWorld((world + 1) % WORLDS.length);
}

function mousePressed() { pressAt = [mouseX, mouseY]; }

// A click (not an orbit drag) fires a new fan from the point under the mouse.
function mouseReleased() {
  const hit = dist(mouseX, mouseY, ...pressAt) < 5 && display.pick();
  if (hit) {
    auto = false;
    shootFan(hit);
  }
}

function keyPressed() {
  if (key === ' ') {
    auto = false;
    showWorld((world + 1) % WORLDS.length);
  } else if (key === 't' || key === 'T') {
    xray = (xray + 1) % 3;
    display.setOptions({ faces: { xray: xray > 0, opacity: [1, 0.5, 0.25][xray], color: xray ? '#7f97ba' : '#2a3c57' } });
  }
}

function hsl(h, s, l) {
  const f = (n) => l - s * min(l, 1 - l) * max(-1, min(((n + h / 30) % 12) - 3, 9 - ((n + h / 30) % 12), 1));
  return [f(0), f(8), f(4)];
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); display.fitView(1.05); }
