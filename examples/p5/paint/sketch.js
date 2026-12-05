// Paint on a Klein bottle: hold SHIFT and drag to paint; a plain drag orbits the view; C clears.
// Every frame display.pick() ray-casts the pointer onto the surface. Consecutive hits are joined into thick
// segments lying a hair above it, with a hue that keeps cycling along the stroke.
const MAX_SEGMENTS = 10000, LIFT = 0.012, MIN_STEP = 0.02;
let display, surface, last = null, hue = 0;
const segments = [];

function hsl(h, s, l) {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(((n + h * 12) % 12) - 3, 9 - ((n + h * 12) % 12), 1));
  return [f(0), f(8), f(4)];
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(0.8, -3.0, 2.8, 0, 0, 0, 0, 1, 0);
  surface = kleinBottleSurface();
  display = createManifoldCanvas(surface, { style: { faces: { color: '#3d5a85' }, edges: { visible: false } } });
  display.fitView();
  // a few strokes to start with, "painted" by picking along curves drawn on the screen around the bottle's hole
  const cx = width * 0.51, cy = height * 0.48, H = min(width, height);
  const spiral = (turns, phase, from, to) => Array.from({ length: 400 }, (_, i) => {
    const t = i / 399, a = H * (from + (to - from) * t), angle = phase + turns * TWO_PI * t;
    return [cx + a * Math.cos(angle) * 1.15, cy + a * Math.sin(angle)];
  });
  addStroke(spiral(2.6, 0.3, 0.17, 0.4));
  addStroke(spiral(-1.8, 2.4, 0.4, 0.2));
}

function addStroke(pixels) {
  last = null;
  pixels.forEach(([x, y]) => addPoint(display.pick(x, y)));
  last = null;
}

function addPoint(hit) {
  if (!hit) return void (last = null); // the pointer left the surface: the stroke ends
  // lift towards the viewer so the line is never buried, whichever way the face normal points
  const n = surface.normal(hit.faceId), s = n[0] * hit.ray.direction[0] + n[1] * hit.ray.direction[1] + n[2] * hit.ray.direction[2] > 0 ? -1 : 1;
  const p = hit.point.map((v, k) => v + s * LIFT * n[k]);
  if (!last) return void (last = p);
  const d = Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]);
  if (d > 0.5) return void (last = p); // jumped onto another sheet of the self-intersecting bottle: start a new stroke
  if (d < MIN_STEP) return;
  hue += 0.3 * d;
  segments.push({ a: last, b: p, color: hsl(hue % 1, 0.85, 0.6) });
  if (segments.length > MAX_SEGMENTS) segments.shift();
  last = p;
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  directionalLight(70, 80, 100, 0, -0.5, -1); // fill light from the viewer's side
  const brush = keyIsDown(SHIFT);
  if (!brush) display.orbit(); // while SHIFT is held the drag paints instead of orbiting
  display.draw();
  display.drawSegments(segments, { strokeWidth: 0.03 });
  if (!brush) return void (last = null);
  const cursor = display.pick(mouseX, mouseY);
  if (mouseIsPressed) {
    // pick along the pointer's path since the last frame so fast strokes stay continuous
    const steps = max(1, ceil(dist(pmouseX, pmouseY, mouseX, mouseY) / 5));
    for (let i = 1; i <= steps; i++) addPoint(display.pick(lerp(pmouseX, mouseX, i / steps), lerp(pmouseY, mouseY, i / steps)));
  } else last = null;
  if (cursor) display.drawMarkers([{ position: cursor.point, color: hsl(hue % 1, 0.85, 0.7) }], { radius: 0.04 });
}

function keyPressed() {
  if (key === 'c' || key === 'C') segments.length = 0;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  display.fitView();
}
