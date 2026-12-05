// Hello, non-flat canvas: three ordinary p5 drawings ride across the edges of a cube.
// Each drawing is a plain p5.Graphics; display.imprint() unfolds it onto the surface, geodesic-style.
let display;
const decals = [];

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  camera(3, -2.3, 3.5, 0, 0, 0, 0, 1, 0);
  display = createManifoldCanvas(cubeSurface());
  display.fitView();

  const drawings = [
    { color: 'tomato', speed: 0.45, y: 0.4, draw: (g) => g.triangle(16, 108, 64, 16, 112, 108) },
    { color: 'gold', speed: 0.6, y: 0.5, draw: (g) => g.circle(64, 64, 100) },
    { color: 'deepskyblue', speed: 0.75, y: 0.6, draw: (g) => g.rect(12, 32, 104, 64) },
  ];
  for (const d of drawings) {
    const picture = createGraphics(128, 128);
    picture.noStroke();
    picture.fill(d.color);
    d.draw(picture);
    // A placement is a position on the surface plus a heading; this one starts under a screen pixel.
    decals.push({ picture, speed: d.speed, placement: display.createPlacement({ x: width / 2, y: height * d.y }) });
  }
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();
  display.draw();
  for (const d of decals) {
    // Sliding is intrinsic: at a cube corner (a cone point) the walk throws, so just turn around.
    try {
      d.placement.advance((d.speed * min(deltaTime, 50)) / 1000);
    } catch {
      d.placement.rotate(PI);
    }
    display.imprint(d.picture, { placement: d.placement, width: 0.44 });
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  display.fitView();
}
