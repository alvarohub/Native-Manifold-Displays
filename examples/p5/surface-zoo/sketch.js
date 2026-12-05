// Surface zoo: a slideshow through the built-in surfaces, painted by Gaussian curvature K.
// display.setSurface() swaps the manifold under the same canvas; the built-in 'K' colour source
// makes the maths visible: red where the skin is convex, blue where it is a saddle, white where flat.
// (The dodecahedron uses 'deficit' instead: its curvature is exactly the angle missing at each vertex.)
// The caption reads topology straight off the mesh (Euler characteristic, orientability, boundary).
let display;
let index = 0;
let shownAt = 0;
let spin = 0;
const cache = [];

const ZOO = [
  { name: 'Cube', make: () => cubeSurface(2, 3) },
  { name: 'Torus', make: () => torusSurface() },
  { name: 'Icosphere', make: () => icosphereSurface(3) },
  { name: 'Dodecahedron', make: () => dodecahedronSurface(), source: 'deficit' },
  { name: 'Stellated dodecahedron', make: () => stellatedDodecahedronSurface() },
  { name: 'Twisted tri-torus', make: () => twistedTriTorusSurface() },
  { name: 'Möbius band', make: () => mobiusSurface() },
  { name: 'Klein bottle', make: () => kleinBottleSurface() },
];

function surfaceAt(i) {
  cache[i] ??= ZOO[i].make();
  return cache[i];
}

function topology(s) {
  return [
    s.orientationConsistent ? 'orientable' : 'non-orientable',
    s.boundaryEdges ? 'with a boundary edge' : 'closed',
    `Euler characteristic χ = ${s.eulerCharacteristic()}`,
  ].join(' · ');
}

function show(i) {
  index = (i + ZOO.length) % ZOO.length;
  const surface = surfaceAt(index);
  if (display.surface !== surface) display.setSurface(surface);
  display.setOptions({ faces: { source: ZOO[index].source ?? 'K' } });
  display.fitView();
  shownAt = millis();
  document.getElementById('name').textContent = ZOO[index].name;
  document.getElementById('topology').textContent = '· ' + topology(surface);
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(0.4, -2.4, 3, 0, 0, 0, 0, 1, 0);
  display = createManifoldCanvas(surfaceAt(0), { style: { faces: { source: 'K', map: 'diverging' } } });
  show(0);
}

function draw() {
  const dt = min(deltaTime, 50) / 1000;
  const age = (millis() - shownAt) / 1000;
  if (age > 6) show(index + 1);

  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();
  if (!mouseIsPressed) spin += dt * 0.3; // pause the slow turntable while the user drags
  rotateY(spin);
  rotateX(HALF_PI - 0.2); // ring-shaped surfaces lie like a doughnut on a turntable
  scale(1 - 0.3 * pow(1 - min(age / 0.8, 1), 3)); // each new surface pops in
  display.draw();
}

function keyPressed() {
  if (key === ' ') {
    show(index + 1);
    return false;
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  display.fitView();
}
