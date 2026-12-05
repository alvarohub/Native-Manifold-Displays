// Blobchain clock: HH:MM:SS written on a doughnut as glowing outlines, with a chain of blobs circling every digit.
// Font outlines -> svgContours() -> display.contours() imprints them on the torus ('exp' mode: each point is
// reached by a geodesic from the anchor); the imprinted points are then ours to animate: a ripple of light
// runs along every outline and a comet of beads (display.drawMarkers) chases its own tail around each loop.
let display, font, placement;
let loops = []; // one per outline: { pts: 3D points, cum: arc length at each point, length, phase }
let shown = '';
let tickAt = 0;
let reference = 1;
const WIDTH = 3; // width of "00:00:00" on the surface
const SPEED = 0.6; // chain speed, surface units per second
const TRAIL = 0.7; // length of the glowing wake behind the head

async function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  font = await loadFont('../../../assets/fonts/ArchivoBlack-Regular.ttf');
  display = createManifoldCanvas(torusSurface(1.9, 0.85, 96, 48));
  frameView();
  // Explicit ray at the front of the ring; heading +x = screen-right, so the text reads left to right.
  placement = display.createPlacement({ origin: [0, 6, 0.25], direction: [0, -1, 0], heading: [1, 0, 0] });
  reference = outline('00:00:00').width;
}

// Glyph commands from the font, joined into one SVG path string (and its ink width, to keep a fixed type size).
function outline(text) {
  const cmds = font.textToPaths(text, 0, 0); // [['M', x, y], ['Q', x1, y1, x, y], ['C', ...], ['Z']]
  const xs = cmds.flatMap((c) => c.slice(1).filter((_, i) => i % 2 === 0));
  const path = cmds.map((c) => c[0] + c.slice(1).join(' ')).join(' ');
  return { path, width: Math.max(...xs) - Math.min(...xs) };
}

function rebuild(text) {
  const { path, width } = outline(text);
  const planar = svgContours(path, { width: (WIDTH * width) / reference });
  const result = display.contours(planar, { placement, mode: 'exp', opacity: 0 }); // imprint only, draw later
  const { surface } = display;
  loops = result.contours.map((c, i) => {
    const pts = c.points.map((p) => surface.to3D(p).map((v, k) => v + 0.012 * surface.normal(p.faceId)[k]));
    pts.push(pts[0]); // close the loop
    const cum = [0];
    for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + dist(...pts[k - 1], ...pts[k]));
    return { pts, cum, length: cum[pts.length - 1], phase: (i * 0.37) % 1 };
  });
}

function pointAt({ pts, cum, length }, s) {
  s = ((s % length) + length) % length;
  let k = 1;
  while (cum[k] < s) k++;
  const t = (s - cum[k - 1]) / (cum[k] - cum[k - 1] || 1);
  return pts[k - 1].map((v, i) => lerp(v, pts[k][i], t));
}

function draw() {
  const t = millis() / 1000;
  const now = new Date();
  const text = [now.getHours(), now.getMinutes(), now.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
  if (text !== shown) {
    shown = text;
    tickAt = t;
    rebuild(text);
  }
  const beat = exp(-(t - tickAt) * 5); // 1 on every new second, then fades

  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();
  rotateZ(0.1 * sin(t * 0.35)); // the doughnut rocks gently
  display.draw({ edges: false });

  noLights(); // outlines and beads emit light, they are not lit
  const lines = [], beads = [];
  for (const loop of loops) {
    const head = loop.phase * loop.length + t * SPEED; // arc length of the leading blob
    for (let k = 1; k < loop.pts.length; k++) {
      const wave = 0.5 + 0.5 * sin(TWO_PI * (loop.cum[k] / 1.5 - t * 0.4)); // slow colour ripple along the outline
      const behind = (((head - loop.cum[k]) % loop.length) + loop.length) % loop.length;
      const glow = behind < TRAIL ? sq(1 - behind / TRAIL) : 0; // the comet's afterglow
      const base = [0.15 + 0.3 * wave + 0.3 * beat, 0.4 + 0.3 * wave + 0.2 * beat, 1];
      lines.push({ a: loop.pts[k - 1], b: loop.pts[k], color: base.map((v, i) => lerp(v, [1, 0.45, 0.85][i], glow)) });
    }
    const n = constrain(floor(loop.length / 0.25), 2, 7); // the colon dots get short chains
    for (let j = 0; j < n; j++) {
      const f = j / n; // 0 = head of the chain, 1 = tail
      const radius = (0.042 - 0.026 * f) * (1 + 0.7 * beat);
      beads.push({ position: pointAt(loop, head - j * 0.075), radius, color: [1, 1 - 0.55 * f, 0.8 - 0.1 * f] });
    }
  }
  display.drawSegments(lines, { strokeWidth: 0.02 });
  display.drawMarkers(beads);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  frameView();
}

// The torus axis (z) points up the screen: we look at it from +y and a bit above, like a doughnut on a table.
function frameView() {
  display.fitView();
  camera(0, 4.9, 1.5, 0, 0.5, -0.15, 0, 1, 0);
}
