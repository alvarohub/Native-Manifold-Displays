// Instance mode: two independent p5 sketches on one page, for embedding p5 in an app.
// Every p5 function and constant is reached through the instance `p` (p.WEBGL, p.min, p.PI ...) and so are the
// addon's methods: p.torusSurface(), p.createManifoldCanvas() ... Each instance owns its canvas, camera and manifold.
function makeSketch(container, { surface, eye, start, tilt = 0, speed, gap, drawings }) {
  return (p) => {
    let display;
    const decals = [];
    // fitView() fits the bounding sphere to the vertical field of view: leave room when the pane is portrait.
    const frame = () => display.fitView(1.15 * p.max(1, p.height / p.width));

    p.setup = () => {
      p.createCanvas(container.clientWidth, container.clientHeight, p.WEBGL);
      p.camera(...eye, 0, 0, 0, 0, 1, 0);
      display = p.createManifoldCanvas(surface(p));
      frame();
      drawings.forEach((draw, i) => {
        const picture = p.createGraphics(128, 128);
        picture.noStroke();
        picture.fill(draw.color);
        draw.shape(picture);
        // Same start, staggered along the same geodesic: the decals ride in a caravan and never overlap.
        const placement = display.createPlacement(start(p));
        placement.rotate(tilt);
        placement.advance(i * gap);
        decals.push({ picture, placement });
      });
    };

    p.draw = () => {
      p.background(15);
      p.ambientLight(110);
      p.directionalLight(200, 200, 200, -1, 1, -1);
      display.orbit();
      display.draw();
      for (const d of decals) {
        try {
          d.placement.advance((speed * p.min(p.deltaTime, 50)) / 1000);
        } catch {
          d.placement.rotate(p.PI); // landed exactly on a mesh vertex: turn around
        }
        display.imprint(d.picture, { placement: d.placement, width: 0.7 });
      }
    };

    p.windowResized = () => {
      p.resizeCanvas(container.clientWidth, container.clientHeight);
      frame();
    };
  };
}

const star = (g) => {
  g.beginShape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 26 : 62;
    g.vertex(64 + r * Math.cos(i * Math.PI / 5 - Math.PI / 2), 64 + r * Math.sin(i * Math.PI / 5 - Math.PI / 2));
  }
  g.endShape(g.CLOSE);
};

const left = document.getElementById('left');
const right = document.getElementById('right');

new p5(makeSketch(left, {
  surface: (p) => p.torusSurface(),
  eye: [0, 4.2, 3],
  start: () => ({ origin: [0, 1.75, 5], direction: [0, 0, -1], heading: [1, 0, 0] }), // a ray dropped on the tube
  speed: 0.5,
  gap: 2,
  drawings: [
    { color: 'gold', shape: star },
    { color: 'tomato', shape: (g) => g.circle(64, 64, 100) },
    { color: 'hotpink', shape: (g) => g.rect(14, 14, 100, 100, 24) },
    { color: 'aquamarine', shape: (g) => g.triangle(16, 108, 64, 16, 112, 108) },
    { color: 'white', shape: (g) => g.quad(64, 6, 122, 64, 64, 122, 6, 64) },
    { color: 'orchid', shape: (g) => g.rect(12, 32, 104, 64) },
  ],
}), left);

new p5(makeSketch(right, {
  surface: (p) => p.icosphereSurface(3, 1.2),
  eye: [3, -2.3, 3.5],
  start: (p) => ({ x: p.width / 2, y: p.height / 2 }), // the surface point under a pixel
  speed: 0.4,
  tilt: 0.45,
  gap: 1.9,
  drawings: [
    { color: 'deepskyblue', shape: (g) => g.rect(12, 32, 104, 64) },
    { color: 'mediumspringgreen', shape: (g) => g.triangle(16, 108, 64, 16, 112, 108) },
    { color: 'violet', shape: (g) => g.circle(64, 64, 100) },
    { color: 'orange', shape: star },
  ],
}), right);
