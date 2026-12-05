// Swarm on a torus: 180 particles coast along geodesics (the straightest lines on the surface)
// and push each other away. Distances are measured over the surface, never through the air.
// Manifold.ParticleSystem does the physics; we only add forces and draw dots + comet trails.
let display, surface, swarm, spin = 0;
const CRUISE = 0.7; // preferred speed, surface units per second
const TURN = 0.35; // gentle sideways pull: every path bends, so the swarm swirls

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(3, -2.3, 3.5, 0, 0, 0, 0, 1, 0);
  surface = torusSurface(1.4, 0.55, 40, 20);
  display = createManifoldCanvas(surface, { style: { faces: { color: '#243349' }, edges: { visible: false } } });
  display.fitView(1.05);

  swarm = new Manifold.ParticleSystem(surface, { drag: 0, maxSpeed: 1.6, trail: 26, seed: 7 });
  swarm.addRandom(180);
  for (const p of swarm.particles) {
    const a = swarm.random() * TWO_PI;
    p.vx = CRUISE * cos(a);
    p.vy = CRUISE * sin(a);
  }
  swarm.addForce(Manifold.pairForce({ radius: 0.5, strength: 1.6, law: 'linear' }));
  // Keep everybody moving: ease the speed back to CRUISE and bend the path a little.
  swarm.addForce(
    Manifold.customForce((p) => {
      const s = Math.hypot(p.vx, p.vy) || 1;
      const k = (1.5 * (CRUISE - s)) / s;
      return [p.vx * k - TURN * p.vy, p.vy * k + TURN * p.vx];
    }),
  );
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();
  const dt = min(deltaTime, 50) / 1000;
  spin += dt * 0.09;
  rotateY(0.74); // stand the torus up and tip it towards the viewer...
  rotateX(1.37);
  rotateZ(spin); // ...then turn it slowly about its own axis
  display.draw();

  swarm.step(dt, 1);
  const dots = [];
  const trails = [];
  for (const p of swarm.particles) {
    const rgb = speedColor((Math.hypot(p.vx, p.vy) - 0.35) / 0.9);
    const n = surface.normal(p.faceId);
    const pos = surface.to3D(p).map((c, i) => c + n[i] * 0.012);
    dots.push({ position: pos, color: rgb });
    for (let k = 1; k < p.trail.length; k++) {
      trails.push({ a: p.trail[k - 1], b: p.trail[k], color: rgb, opacity: k / p.trail.length });
    }
  }
  display.drawSegments(trails, { strokeWidth: 0.014 });
  display.drawMarkers(dots, { radius: 0.034 });
}

// Slow = blue, fast = orange; the hue runs blue -> violet -> magenta -> orange.
function speedColor(t) {
  const h = (0.62 + 0.45 * constrain(t, 0, 1)) % 1;
  const f = (n) => 0.62 - 0.38 * Math.max(-1, Math.min(((n + h * 12) % 12) - 3, 9 - ((n + h * 12) % 12), 1));
  return [f(0), f(8), f(4)];
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  display.fitView(1.05);
}
