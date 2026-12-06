// Hello, manifold: three ordinary p5 drawings ride over the edges and corners of a surface.
// Each drawing is a plain p5.Graphics; display.imprint() unfolds it onto the surface, geodesic-style.
// Space: next surface. T: x-ray, to watch the stickers travel round the hidden side.
const SURFACES = [
  ['cube', () => cubeSurface()],
  ['dodecahedron', () => dodecahedronSurface()],
  ['torus', () => torusSurface()],
  ['Klein bottle', () => kleinBottleSurface()],
];
const DRAWINGS = [
  { color: 'tomato', speed: 0.45, y: 0.4, draw: (g) => g.triangle(16, 108, 64, 16, 112, 108) },
  { color: 'gold', speed: 0.6, y: 0.5, draw: (g) => g.circle(64, 64, 100) },
  { color: 'deepskyblue', speed: 0.75, y: 0.6, draw: (g) => g.rect(12, 32, 104, 64) },
];
let display, current = 0, xray = 0, decals = [];

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(3, -2.3, 3.5, 0, 0, 0, 0, 1, 0);
  display = createManifoldCanvas(SURFACES[current][1]());
  for (const d of DRAWINGS) {
    d.picture = createGraphics(128, 128);
    d.picture.noStroke();
    d.picture.fill(d.color);
    d.draw(d.picture);
  }
  placeDecals();
}

// A placement is a position on the surface plus a heading; these start under screen pixels.
function placeDecals() {
  display.fitView();
  decals = DRAWINGS.map((d) => ({ ...d, placement: placeNear(width / 2, height * d.y) }));
  document.getElementById('name').textContent = SURFACES[current][0];
}

function placeNear(x, y) {
  for (const dx of [0, -0.12, 0.12, -0.24, 0.24]) if (display.pick(x + dx * width, y)) return display.createPlacement({ x: x + dx * width, y });
  return display.createPlacement({ origin: [0, 0, 5], direction: [0, 0, -1] });
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();
  for (const d of decals) {
    // Sliding is intrinsic: at a polyhedron's corner (a cone point) the walk throws, so just turn around.
    try {
      d.placement.advance((d.speed * min(deltaTime, 50)) / 1000);
    } catch {
      d.placement.rotate(PI);
    }
  }
  // Ink drawn in the overlay is layered correctly when the surface is see-through.
  display.draw({
    overlay: () => {
      for (const d of decals) {
        try {
          display.imprint(d.picture, { placement: d.placement, width: 0.44 });
        } catch {
          // a sticker squeezed into a fold too tight to unfold is skipped for this frame
        }
      }
    },
  });
}

function keyPressed() {
  if (key === ' ') {
    current = (current + 1) % SURFACES.length;
    display.setSurface(SURFACES[current][1]());
    placeDecals();
  } else if (key === 't' || key === 'T') {
    // x-ray blends every sheet, so the stickers on the far side show through
    xray = (xray + 1) % 3;
    display.setOptions({ faces: { xray: xray > 0, opacity: [1, 0.5, 0.25][xray], color: xray ? '#8fa9d0' : '#34465c' } });
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  display.fitView();
}
