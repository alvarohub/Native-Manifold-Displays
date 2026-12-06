// SVG on a Klein bottle: the word "SVG" (letter outlines from a font = SVG path data, flattened into curves)
// travels once round the bottle: along the body, up the neck, in through the wall and out through the bottom.
// It comes home MIRRORED. A Klein bottle has one side, like a Möbius band, so no walk can keep left and right.
// The ink is in the surface (drawn on both sides of the sheet, like ink soaked into paper), and a faint copy
// stays beside the start for comparison. The route goes inside the bulb: press T for x-ray to follow it there.
// (placement.hand flips wherever the mesh grid closes up, an arbitrary line, so the verdict is given only at home,
// where the traveller and the copy share the same patch of surface.)
const SPEED = 0.3; // surface units per second
let display, word, path, ghost, traveller, next = 0, hold = 0, paused = false, xray = 0;

async function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  display = createManifoldCanvas(kleinBottleSurface(), { style: { edges: { visible: false } } });
  frameView();
  path = ridge(display.surface.mesh);
  const font = await loadFont('../../../assets/fonts/ArchivoBlack-Regular.ttf');
  word = svgContours(font.textToPaths('SVG', 0, 0).map((cmd) => cmd.join(' ')).join(' '), { width: 0.38 });
  word = word.map((c) => Manifold.resampleContour(c, 0.01));
  restart();
}

// The route: the closed loop v = π/2 of the bottle's (u, v) grid, i.e. the midpoint of rows 8 and 9 of every
// ring of 36 vertices. One lap along u maps v to π − v, so this is the one ring height that closes after one lap.
function ridge({ positions: P }, nv = 36) {
  return Array.from({ length: P.length / nv }, (_, i) => P[i * nv + 8].map((c, k) => (c + P[i * nv + 9][k]) / 2));
}

function restart() {
  const start = 92, a = path[start], b = path[start + 1];
  const placeAt = () => display.createPlacement({ origin: [a[0], a[1], a[2] + 1], direction: [0, 0, -1], heading: b.map((c, k) => c - a[k]) });
  ghost = placeAt().translate(0, 0.17); // one line beside the route, so the two read side by side at home
  traveller = placeAt();
  next = start + 1;
  hold = 1.5;
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  directionalLight(70, 80, 100, 0, -0.5, -1);
  display.orbit();
  if (!traveller) return display.draw();
  const dt = min(deltaTime, 50) / 1000;
  if (hold > 0) hold -= dt;
  else if (!paused) for (let s = 0; s < 4; s++) walk((SPEED * dt) / 4);
  const ink = [inkOf(ghost), inkOf(traveller)];
  const lap = (next - 93) / path.length, laps = floor(lap), colour = laps % 2 ? '#ff7a9a' : '#7be0ff';
  display.draw({ overlay: () => {
    display.drawSegments(ink[0], { stroke: '#5d6b80', strokeWidth: 0.008 });
    display.drawSegments(ink[1], { stroke: colour, strokeWidth: 0.012 });
  } });
  const verdict = traveller.hand !== ghost.hand ? 'mirrored' : 'original orientation';
  select('#info').html(hold > 0 && laps > 0
    ? `home after ${laps} lap${laps > 1 ? 's' : ''}: <b style="color:${colour}">${verdict}</b>`
    : `lap ${lap.toFixed(2)}`);
}

// Steer towards a point a few steps ahead on the route, then take a short straight (geodesic) step.
function walk(d) {
  const surface = display.surface, n = path.length, { anchor, heading, hand } = traveller.frame;
  const x = surface.to3D(anchor), f = surface.faceById(anchor.faceId);
  const lap = floor((next - 93) / n);
  // passed waypoint `next` once we are beyond it along the route
  while (Manifold.dot3(Manifold.sub3(x, path[next % n]), Manifold.sub3(path[(next + 1) % n], path[next % n])) > 0) next++;
  if (floor((next - 93) / n) > lap) hold = 3; // home again: stop for a moment to compare with the faint copy
  const to = Manifold.sub3(path[(next + 2) % n], x), w = [Manifold.dot3(to, f.u), Manifold.dot3(to, f.v)];
  const turn = atan2(heading[0] * w[1] - heading[1] * w[0], heading[0] * w[0] + heading[1] * w[1]);
  traveller.rotate(hand * constrain(turn, -0.3, 0.3)); // rotate() turns by hand · angle in the face's own axes
  try {
    traveller.advance(d);
  } catch {
    traveller.rotate(0.01); // landed exactly on a mesh vertex: nudge the heading
  }
}

// the outline mapped onto the surface ('exp': straight lines from the anchor), drawn on both sides of the sheet
function inkOf(placement) {
  const frame = display.placementFrame(placement);
  return [0.005, -0.005].flatMap((lift) => Manifold.imprintContours(display.surface, frame, word, { mode: 'exp', lift }).segments);
}

function keyPressed() {
  if (key === ' ') paused = !paused;
  else if (key === 'r' || key === 'R') restart();
  else if (key === 't' || key === 'T') {
    xray = (xray + 1) % 3;
    display.setOptions({ faces: { xray: xray > 0, opacity: [1, 0.5, 0.25][xray], color: xray ? '#8fa9d0' : '#34465c' } });
  } else return;
  return false;
}

function frameView() {
  display.fitView();
  camera(0.5, -1.5, 3, 0, 0, 0, 0, 1, 0);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  frameView();
}
