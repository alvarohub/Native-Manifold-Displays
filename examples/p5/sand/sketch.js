// Sand in a curved world: the grains live in the surface itself. They feel only the part of gravity that
// lies along the surface (Manifold.uniformField projects a 3D vector onto every face), push apart when
// closer than one grain (a short-range pairForce, distance measured over the surface, never through the air)
// and lose their energy to heavy drag. So they pour downhill and fill the lowest valleys of their world:
// the bottom of a ball, the lower rim of a torus, the lowest corner of a cube.
// "Down" is the screen's down, tilted towards you so the pile faces the camera, and it rocks slowly.
// Drag to turn the world and watch the sand flow round to its new bottom.
const WORLDS = [
  ['ball', () => icosphereSurface(3, 1.2)],
  ['torus', () => torusSurface(1.3, 0.6, 64, 28)],
  ['cube', () => cubeSurface(2, 8)],
  ['Klein bottle', () => kleinBottleSurface(96, 24)],
];
const GRAINS = 420, SIZE = 0.075, G = 4;
let display, surface, sand, current = 0, xray = 0, t = 0;
const gravity = [0, 1, 0]; // a 3D vector, rewritten every frame from the camera

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(1.2, -2.2, 3, 0, 0, 0, 0, 1, 0); // look from above and to the side; fitView keeps this direction
  display = createManifoldCanvas(icosphereSurface(), { style: { faces: { color: '#2a3446' }, edges: { visible: false } } });
  show(0);
}

function show(i) {
  current = i % WORLDS.length;
  surface = WORLDS[current][1]();
  display.setSurface(surface);
  display.fitView();
  sand = new Manifold.ParticleSystem(surface, { drag: 3, maxSpeed: 2.5, seed: 3 });
  sand.addForce(Manifold.uniformField(gravity)); // reads the array, so updating it updates the force
  sand.addForce(Manifold.pairForce({ radius: SIZE, strength: 40, law: 'linear' }));
  refill();
  document.getElementById('name').textContent = WORLDS[current][0];
}

// scatter the grains evenly over the whole surface, each with its own sandy shade
function refill() {
  sand.clear();
  for (const grain of sand.addRandom(GRAINS)) {
    const k = sand.random();
    grain.rgb = [0.93 - 0.25 * k, 0.78 - 0.3 * k, 0.48 - 0.25 * k];
  }
}

function draw() {
  const dt = min(deltaTime, 50) / 1000;
  t += dt;
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();
  // screen directions in world space; "down" swings ±50° round the view axis and leans 35° towards you
  const { direction, up, right } = display.pickRay(width / 2, height / 2);
  const swing = 0.9 * sin(0.3 * t), lean = 0.6;
  for (let k = 0; k < 3; k++) {
    gravity[k] = G * (cos(lean) * (sin(swing) * right[k] - cos(swing) * up[k]) - sin(lean) * direction[k]);
  }
  sand.step(dt, 2);
  const grains = sand.particles.map((p) => {
    const n = surface.normal(p.faceId);
    return { position: surface.to3D(p).map((c, k) => c + 0.02 * n[k]), color: p.rgb };
  });
  // drawn in the overlay, so x-ray (T) shows the grains on the far side too
  display.draw({ overlay: () => display.drawMarkers(grains, { radius: SIZE * 0.5 }) });
}

function keyPressed() {
  if (key === ' ') show(current + 1);
  else if (key === 'r' || key === 'R') refill();
  else if (key === 't' || key === 'T') {
    // x-ray: see the grains on the far side and inside
    xray = (xray + 1) % 3;
    display.setOptions({ faces: { xray: xray > 0, opacity: [1, 0.5, 0.25][xray], color: xray ? '#8fa9d0' : '#2a3446' } });
  } else return;
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  display.fitView();
}
