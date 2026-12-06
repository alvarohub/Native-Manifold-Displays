// Imprint modes: how does a flat drawing land on a curved surface? There is no single right answer.
// The SAME drawing (a Koch snowflake, or a word) is carried onto a torus or a Klein bottle in one of four ways.
// Small drawings look alike in every mode. Make one bigger than the tube (↑) and the modes part ways:
// exp and Fermi wrap right round and the drawing lands on itself, the turtle no longer closes (red gap),
// projection never wraps but squeezes and tears where the surface turns away.
const MODES = [
  ['exp', 'exponential map: each point at its true distance and direction from the anchor. Past the tube, the rays wrap round: the drawing crosses itself and tears (red dots)'],
  ['fermi', 'Fermi coordinates: x along a geodesic, y along the geodesics crossing it. Far from that axis they cross each other, so the drawing folds over'],
  ['turtle', 'turtle: every step and turn is kept, so the strokes bend with the surface, but the walk may not close (red line: the gap)'],
  ['projection', 'projection: drop the flat drawing along the normal. It never wraps, but squeezes and tears where the surface turns away'],
];
const WORLDS = [ // name, surface, where the camera looks from
  ['torus', () => torusSurface(1.2, 0.55), [0, -2.6, 1.5]],
  ['Klein bottle', () => kleinBottleSurface(), [0.6, -2.2, 3]],
];
let display, placement, figures = [], figure = 0, mode = 0, world = 0, size = 1.2, xray = 1, ink = null, press = null;

async function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  display = createManifoldCanvas(WORLDS[0][1](), { style: { edges: { visible: false } } });
  seeThrough(); // start half see-through, so a drawing that wraps round shows on the far side
  // two drawings, both just lists of flat 2D points, centred and 1 unit wide
  const flake = Manifold.lsystemContours(Manifold.LSYSTEMS.snowflake);
  const box = Manifold.contoursBBox(flake);
  figures.push(Manifold.transformContours(flake, { dx: -box.cx, dy: -box.cy, scale: 1 / box.width }));
  const font = await loadFont('../../../assets/fonts/ArchivoBlack-Regular.ttf');
  figures.push(svgContours(font.textToPaths('MANIFOLD', 0, 0).map((cmd) => cmd.join(' ')).join(' '), { width: 1 }));
  show(0);
}

function show(i) {
  world = i % WORLDS.length;
  display.setSurface(WORLDS[world][1]());
  camera(...WORLDS[world][2], 0, 0, 0, 0, 1, 0);
  display.fitView();
  placement = ink = null;
  for (const y of [0.68, 0.6, 0.5, 0.4]) if (!placement) anchorAt(width / 2, height * y); // low on screen: the near side
}

function anchorAt(x, y) {
  if (!display.pick(x, y)) return;
  placement = display.createPlacement({ x, y });
  ink = null;
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  directionalLight(70, 80, 100, 0, -0.5, -1);
  display.orbit();
  // re-imprint only when something changed: big drawings mean long geodesics
  if (!ink && placement && figures[figure]) {
    // short flat steps (surface units), so each mapped step hugs the surface
    const step = min(0.03, size / 100);
    const drawing = Manifold.transformContours(figures[figure], { scale: size }).map((c) => Manifold.resampleContour(c, step));
    ink = Manifold.imprintContours(display.surface, display.placementFrame(placement), drawing, { mode: MODES[mode][0], lift: 0.004 });
    // A short flat step that lands far apart is a tear: the map jumps there (e.g. across the line where
    // rays from the anchor meet again round the back). Mark both sides instead of drawing a chord through the air.
    const torn = (s) => dist(...s.a, ...s.b) > 4 * step;
    ink.tears = ink.segments.filter(torn).flatMap((s) => [s.a, s.b]).map((position) => ({ position }));
    ink.segments = ink.segments.filter((s) => !torn(s));
  }
  // ink drawn in the overlay shows through the surface in x-ray (T)
  display.draw({ overlay: () => {
    if (!ink) return;
    display.drawSegments(ink.segments, { stroke: '#ffd166', strokeWidth: 0.012 + 0.004 * size });
    if (ink.gaps.length) display.drawSegments(ink.gaps, { stroke: '#ff4d4d', strokeWidth: 0.02 });
    if (ink.tears.length) display.drawMarkers(ink.tears, { color: '#ff4d4d', radius: 0.025 });
  } });
  select('#mode').html(MODES[mode][0]);
  select('#why').html(`${MODES[mode][1]} · size ${size.toFixed(1)} on a ${WORLDS[world][0]}`);
}

function keyPressed() {
  if (key === 'm' || key === 'M') mode = (mode + 1) % MODES.length;
  else if (key === 'f' || key === 'F') figure = (figure + 1) % figures.length;
  else if (key === UP_ARROW) size = min(8, size * 1.25);
  else if (key === DOWN_ARROW) size = max(0.3, size / 1.25);
  else if (key === ' ') show(world + 1);
  else if (key === 't' || key === 'T') return (xray = (xray + 1) % 3), seeThrough(), false;
  else return;
  ink = null;
  return false;
}

// T cycles solid / half / mostly see-through
function seeThrough() {
  display.setOptions({ faces: { xray: xray > 0, opacity: [1, 0.5, 0.25][xray], color: xray ? '#8fa9d0' : '#2a3446' } });
}

// a click (not a drag) moves the anchor there
function mousePressed() {
  press = [mouseX, mouseY];
}
function mouseReleased() {
  if (press && dist(mouseX, mouseY, ...press) < 5) anchorAt(mouseX, mouseY);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  display.fitView();
}
