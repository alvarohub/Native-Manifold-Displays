// A straight line on a curved world: 56 geodesics leave one point in every direction.
// On the sphere they meet again at the far pole, on the torus they wrap around the bagel, and on the
// cube and dodecahedron they carry straight over edges and bend only at the corners (cone points).
const RAYS = 56;
const GROW = 5.5; // seconds spent growing the fan
const HOLD = 2.5; // seconds spent admiring it before the next world
const WORLDS = [
  { make: () => icosphereSurface(3, 1.2), length: 4.8 },
  { make: () => torusSurface(1.4, 0.55, 48, 24), length: 9, pose: () => { rotateY(0.74); rotateX(1.37); rotateZ(spin); } },
  { make: () => cubeSurface(2, 3), length: 6.5 },
  { make: () => dodecahedronSurface(1.2), length: 6 },
];
let display, surface, world = 0, clock = 0, spin = 0, fan = null, start;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(3, -2.3, 3.5, 0, 0, 0, 0, 1, 0);
  surface = WORLDS[0].make();
  display = createManifoldCanvas(surface, { style: { faces: { color: '#2a3c57' }, edges: { color: '#6f86a6' } } });
  display.fitView(1.05);
}

// One geodesic per direction, traced once as a polyline of lifted 3D points with their arc length.
function shootFan(anchor, length) {
  const rays = [];
  for (let k = 0; k < RAYS; k++) {
    const a = (k / RAYS) * TWO_PI;
    try {
      let s = 0, prev = null;
      const pts = surface.trace(anchor, [cos(a), sin(a)], length).polyline.map((q) => {
        const n = surface.normal(q.faceId);
        const p = surface.to3D(q).map((c, i) => c + n[i] * 0.008);
        if (prev) s += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
        prev = p;
        return { p, s };
      });
      rays.push({ pts, color: hsl((360 * k) / RAYS, 0.85, 0.62) });
    } catch (e) {
      // a ray that dies on a singular vertex is simply dropped
    }
  }
  return rays;
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();
  const dt = min(deltaTime, 50) / 1000;
  spin += dt * 0.12;
  clock += dt;
  (WORLDS[world].pose ?? (() => rotateY(spin)))();
  display.draw();

  if (!fan) {
    // The fan starts at whatever the middle of the screen is looking at.
    const hit = display.pick(width / 2, height * 0.6) ?? display.pick(width / 2, height / 2);
    start = hit ?? surface.centroid(surface.faces[0].id);
    fan = shootFan(start, WORLDS[world].length);
  }
  const reach = min(clock / GROW, 1) * WORLDS[world].length;
  const segments = [], heads = [];
  for (const { pts, color } of fan) {
    let i = 1;
    for (; i < pts.length && pts[i].s <= reach; i++) segments.push({ a: pts[i - 1].p, b: pts[i].p, color });
    if (i < pts.length && pts[i].s > pts[i - 1].s) {
      const t = (reach - pts[i - 1].s) / (pts[i].s - pts[i - 1].s);
      const head = pts[i - 1].p.map((c, d) => c + t * (pts[i].p[d] - c));
      segments.push({ a: pts[i - 1].p, b: head, color });
      heads.push({ position: head, color });
    }
  }
  const fade = constrain((GROW + HOLD - clock) / 0.8, 0, 1);
  display.drawSegments(segments, { strokeWidth: 0.012, opacity: fade });
  display.drawMarkers(heads, { radius: 0.024, opacity: fade });
  display.drawMarkers([{ position: surface.to3D(start).map((c, i) => c + surface.normal(start.faceId)[i] * 0.02), color: '#ffffff' }], { radius: 0.06 });

  if (clock > GROW + HOLD) {
    world = (world + 1) % WORLDS.length;
    surface = WORLDS[world].make();
    display.setSurface(surface);
    display.fitView(1.05);
    fan = null;
    clock = spin = 0;
  }
}

function hsl(h, s, l) {
  const a = s * min(l, 1 - l);
  const f = (n) => l - a * max(-1, min(((n + h / 30 + 12) % 12) - 3, 9 - ((n + h / 30 + 12) % 12), 1));
  return [f(0), f(8), f(4)];
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  display.fitView(1.05);
}
