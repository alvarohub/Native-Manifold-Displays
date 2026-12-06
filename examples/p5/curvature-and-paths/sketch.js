// Curvature and shortest paths: the differential geometry the library computes from a bare mesh.
// Colour: Gaussian curvature K, mean curvature H, or the angle deficit at each vertex; their total obeys
// Gauss-Bonnet (total curvature = 2π·χ) on every surface, however it is bent.
// Click two points: gold is the shortest straight geodesic found by shooting from many directions (not
// certified globally shortest), cyan the shortest route along mesh edges, white the chord through space.
const SURFACES = [
  ['torus', () => torusSurface(1.4, 0.55, 64, 32)],
  ['twisted tri-torus', () => twistedTriTorusSurface()],
  ['cube', () => cubeSurface(2, 4)],
  ['dodecahedron', () => dodecahedronSurface()],
  ['Klein bottle', () => kleinBottleSurface(96, 24)],
  ['Klein-bottle-shaped shell (STL)', async () => (await loadSurface('../../../assets/models/Klein_Bottle.stl')).surface],
  ['Möbius band', () => mobiusSurface()],
];
const PAINTS = [
  ['Gaussian curvature K', 'K'],
  ['mean curvature H', 'H'],
  ['angle deficit at each vertex', 'deficit'],
  ['no colour', 'plain'],
];
const cache = [];
let display, surface, current = 0, paint = 0, xray = 0, spin = 0, auto = true, pressAt = [0, 0];
let A = null, B = null, lines = [];

async function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(0.4, -2.6, 3.2, 0, 0, 0, 0, 1, 0);
  display = createManifoldCanvas(torusSurface(), { style: { faces: { map: 'diverging' }, edges: { color: '#5d7392' } } });
  await show(0);
}

async function show(i) {
  current = i % SURFACES.length;
  cache[current] ??= await SURFACES[current][1]();
  surface = cache[current];
  display.setSurface(surface);
  display.fitView();
  [A, B, lines] = [null, null, []];
  const chi = surface.eulerCharacteristic();
  const kind = surface.boundaryEdges ? 'with boundary' : surface.orientationConsistent ? `genus ${(2 - chi) / 2}` : `${2 - chi} cross-caps`;
  // Discrete Gauss-Bonnet: interior angle deficits plus boundary turning add up to exactly 2πχ.
  const total = surface.vertices.reduce((s, v) => s + (v.boundary ? PI : TWO_PI) - v.angleSum, 0);
  say('name', SURFACES[current][0]);
  say('topology', `· χ = ${chi} · ${surface.orientationConsistent ? 'orientable' : 'non-orientable'} · ${kind} · total curvature ${(abs(total) < 5e-5 ? 0 : total).toFixed(4)} = 2π·χ`);
  repaint();
  say('path', 'click a point A on the surface');
}

function repaint() {
  display.setOptions({ faces: { source: PAINTS[paint][1], color: xray ? '#8fa9d0' : '#34465c', xray: xray > 0, opacity: [1, 0.5, 0.25][xray] } });
  const legend = display.legend('faces');
  const shown = legend && !(PAINTS[paint][1] === 'H' && !surface.orientationConsistent);
  say('paint', legend && !shown ? 'mean curvature H is undefined: the surface has no consistent outside' : PAINTS[paint][0]);
  say('low', shown ? legend.range[0].toFixed(2) : '');
  say('high', shown ? legend.range[1].toFixed(2) : '');
  document.getElementById('bar').style.background = shown ? `linear-gradient(90deg, ${legend.colors.join()})` : 'none';
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();
  if (auto) spin += (min(deltaTime, 50) / 1000) * 0.25;
  rotateY(spin);
  rotateX(HALF_PI - 0.2);
  const dots = [A, B].filter(Boolean).map((q, i) => ({ position: lift(q, 0.02), color: i ? '#ff7ab6' : '#ffffff' }));
  display.draw({ overlay: () => {
    for (const l of lines) display.drawSegments(l.segments, { stroke: l.color, strokeWidth: l.width, opacity: l.opacity });
    display.drawMarkers(dots, { radius: 0.05 });
  } });
}

function lift(q, h = 0.01) {
  const n = surface.normal(q.faceId);
  return surface.to3D(q).map((c, i) => c + n[i] * h);
}

function polyline(points, color, width = 0.016, opacity = 1) {
  const p = points.map((q) => lift(q));
  return { color, width, opacity, segments: p.slice(1).map((b, i) => ({ a: p[i], b })) };
}

function connect() {
  const chord = dist(...surface.to3D(A), ...surface.to3D(B));
  const edge = Manifold.edgePath(surface, A, B);
  const geo = Manifold.geodesicSearch(surface, A, B);
  lines = [{ color: '#ffffff', width: 0.008, opacity: 0.6, segments: [{ a: lift(A), b: lift(B) }] }];
  if (edge) lines.push(polyline(edge.polyline, '#4fd6ff', 0.01));
  if (geo) lines.push(polyline(geo.polyline, '#ffd25a', 0.02));
  // On a mesh, straight lines cannot reach every point: shortest paths may also bend round saddle vertices.
  const found = !geo ? 'no straight geodesic found (the shortest path may bend round a saddle vertex)'
    : `geodesic ${geo.length.toFixed(3)}${geo.length > (edge?.length ?? Infinity) ? ' (a shorter path bends round a vertex)' : ''}`;
  say('path', `${found} · along mesh edges ${edge ? edge.length.toFixed(3) : '—'} · chord through space ${chord.toFixed(3)} · click again for a new A`);
}

function mousePressed() { pressAt = [mouseX, mouseY]; }

function mouseReleased() {
  const hit = surface && dist(mouseX, mouseY, ...pressAt) < 5 && display.pick();
  if (!hit) return;
  auto = false;
  const q = { faceId: hit.faceId, x: hit.x, y: hit.y };
  if (A && !B) return connect((B = q));
  [A, B, lines] = [q, null, []];
  say('path', 'now click a point B');
}

function keyPressed() {
  if (key === ' ') show(current + 1); // show() repaints once the surface is ready
  else if (key === 'c' || key === 'C') paint = (paint + 1) % PAINTS.length;
  else if (key === 't' || key === 'T') xray = (xray + 1) % 3;
  else return;
  if (key !== ' ') repaint();
  return false;
}

function say(id, value) { document.getElementById(id).textContent = value; }

function windowResized() { resizeCanvas(windowWidth, windowHeight); display.fitView(); }
