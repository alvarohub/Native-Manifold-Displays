// Text on a torus: five ordinary p5 text() posters ride along one geodesic of the doughnut.
// Each poster is drawn once into a transparent p5.Graphics; display.imprint() unfolds it onto the
// surface ('geodesic' mode keeps distances), so the letters bend with the tube instead of being projected.
const phrases = ['hello,\nmanifold!', 'text on\na torus', 'straight\nahead!', 'p5 text()\nin 3D', 'keep\ngoing!'];
let display, xray = 0;
const posters = [];

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  display = createManifoldCanvas(torusSurface(1.2, 0.7));
  frameView();

  for (const [i, words] of phrases.entries()) {
    const picture = createGraphics(640, 240);
    picture.textAlign(CENTER, CENTER);
    picture.textStyle(BOLD);
    picture.textSize(112);
    picture.textLeading(106);
    picture.fill('#ffd166');
    picture.text(words, 320, 120);
    // Explicit ray: look along -y at the near side of the tube, just above its outer equator.
    // heading [1, 0, 0] is screen-right, so the text starts facing us and reads left to right.
    // The heading is not exactly the equator, so the geodesic gently undulates around it.
    const placement = display.createPlacement({ origin: [0, 4, 0.12], direction: [0, -1, 0], heading: [1, 0, 0] });
    placement.advance(i * 2.4); // spread the posters along the same geodesic
    posters.push({ picture, placement });
  }
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  directionalLight(70, 80, 100, 0, -1, -0.4); // fill light for the near side
  display.orbit();

  const dt = min(deltaTime, 50) / 1000;
  for (const { placement } of posters) {
    try {
      placement.advance(0.4 * dt); // surface units per second, straight ahead
    } catch {
      placement.rotate(0.01); // landed exactly on a mesh vertex: nudge the heading
    }
  }
  // Imprinted in the overlay, so in x-ray (T) the posters on the far side of the tube show through.
  // The patch must stay smaller than the tube (≈ half its circumference) to unfold as one sheet.
  display.draw({
    edges: false,
    overlay: () => posters.forEach(({ picture, placement }) => display.imprint(picture, { placement, width: 1.4, mode: 'geodesic' })),
  });
}

function keyPressed() {
  if (key !== 't' && key !== 'T') return;
  xray = (xray + 1) % 3;
  display.setOptions({ faces: { xray: xray > 0, opacity: [1, 0.5, 0.25][xray], color: xray ? '#8fa9d0' : '#34465c' } });
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  frameView();
}

// The torus's axis is z, so looking from +y and a bit above shows it like a doughnut on a table.
function frameView() {
  display.fitView();
  camera(0, 3.7, 1.1, 0, 0.5, 0, 0, 1, 0);
}
