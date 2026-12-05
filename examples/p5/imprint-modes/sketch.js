// Imprint modes: the SAME Koch snowflake (an L-system) put on a sphere in four ways, cycling every 5 s.
// The curve is just a list of 2D points; each mode decides how those points land on the curved surface.
// The faint curves behind show the other modes, so you can watch how far they drift apart.
const MODES = [
  { mode: 'turtle', color: '#7be0ff', text: 'walk it like a turtle: keep every step and turn. On a sphere the walk can end away from its start' },
  { mode: 'exp', color: '#ffd166', text: 'exponential map: every point sits at its own distance and direction from the start, along a geodesic' },
  { mode: 'fermi', color: '#8cff9b', text: 'Fermi coordinates: geodesic graph paper, x along a geodesic and y along the geodesics crossing it' },
  { mode: 'projection', color: '#ff7a9a', text: 'projection: drop the flat drawing along the normal. Simple, but it squeezes toward the horizon' },
];
let display, placement, snowflake;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  display = createManifoldCanvas(icosphereSurface(4, 1.2));
  frameView();
  // looking straight down -z at the front of the sphere; offset so the anchor is not on a mesh vertex
  placement = display.createPlacement({ origin: [0.07, 0.05, 3], direction: [0, 0, -1], heading: [1, 0, 0] });

  // Expand the L-system, then centre the polyline and scale it to 1.3 surface units wide.
  const raw = Manifold.lsystemContours(Manifold.LSYSTEMS.snowflake);
  const box = Manifold.contoursBBox(raw);
  snowflake = Manifold.transformContours(raw, { dx: -box.cx, dy: -box.cy, scale: 1.3 / box.width });
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  directionalLight(70, 80, 100, 0, -0.5, -1);
  display.orbit();
  rotateY(sin(millis() / 2500) * 0.45); // a gentle swing, so the curved surface reads as 3D
  display.draw({ edges: false });

  const current = floor(millis() / 5000) % MODES.length;
  MODES.forEach(({ mode, color }, i) => {
    display.contours(snowflake, { placement, mode, stroke: color, strokeWidth: i === current ? 0.024 : 0.01, opacity: i === current ? 1 : 0.22 });
  });
  document.getElementById('mode').textContent = MODES[current].mode;
  document.getElementById('why').textContent = MODES[current].text;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  frameView();
}

function frameView() {
  display.fitView();
  camera(0, 0, 3.0, 0, 0, 0, 0, 1, 0);
}
