// Both drawings are SVG paths: one from a font, the other made of two cubic Beziers.
// Each sits on a different fold of the same figure-eight Klein bottle.
let display;
const stamps = [];

async function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  display = createManifoldCanvas(kleinBottleSurface());
  frameView();
  const font = await loadFont('../../../assets/fonts/ArchivoBlack-Regular.ttf');
  const letters = font.textToPaths('hi', 0, 0).map(cmd => cmd.join(' ')).join(' ');
  const heart = 'M 50 90 C 0 55 0 0 50 25 C 100 0 100 55 50 90 Z';
  stamp(letters, 0.36, '#7be0ff', 0.19, 0.22);
  stamp(heart, 0.42, '#ff7a9a', -0.145, 0.73);
}

function stamp(path, size, stroke, dx, y) {
  const placement = display.createPlacement({ x: width / 2 + dx * height, y: y * height });
  stamps.push({ contours: svgContours(path, { width: size }), placement, stroke });
}

let previous = 0;
function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();
  display.draw({ edges: false });

  // A short geodesic walk out and back keeps both outlines in view without pinning them to the screen.
  const offset = 0.12 * sin(millis() / 1800);
  for (const { contours, placement, stroke } of stamps) {
    placement.advance(offset - previous);
    display.contours(contours, {
      placement, mode: 'exp', stroke, strokeWidth: 0.015,
      lift: 0.006 * placement.hand, // lift towards the visible side of this fold
    });
  }
  previous = offset;
}

function frameView() {
  display.fitView();
  camera(0.5, -1.5, 3, 0, 0, 0, 0, 1, 0);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  frameView();
}
