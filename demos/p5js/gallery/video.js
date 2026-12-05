// Live webcam on a Möbius band — a classic global-mode p5 sketch.
// The camera feed is a standard p5.MediaElement (createCapture); display.imprint() accepts it
// directly, like any p5.Image or p5.Graphics. To use a video file instead:
//   cam = createVideo(['clip.mp4']); cam.volume(0); cam.loop(); cam.hide();
// The patch slides along the band: after one full loop the feed comes back MIRRORED,
// because the Möbius band is non-orientable (the placement frame's handedness flips +1 → −1).
let display, placement, cam, fallbackFeed;

function setup() {
  createCanvas(720, 500, WEBGL).parent('preview');
  camera(3, -2.3, 3.5, 0, 0, 0, 0, 1, 0);
  perspective(PI / 3, width / height, 0.1, 100);
  display = createManifoldCanvas(mobiusSurface());
  placement = display.createPlacement({ origin: [3, 0, 0], direction: [-1, 0, 0], heading: [0, 1, 0] });
  cam = createCapture(VIDEO);
  cam.size(320, 240);
  cam.hide();
  fallbackFeed = createGraphics(320, 240); // animated stand-in until (unless) the camera streams
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  orbitControl();
  try {
    placement.advance((0.4 * min(deltaTime, 50)) / 1000);
  } catch {
    placement.rotate(PI); // bounce off the rim or skip a vertex: reverse direction
  }
  display.draw();
  const live = cam.elt.readyState >= 2 && cam.elt.videoWidth > 0;
  if (!live) drawRadar(fallbackFeed);
  // 'geodesic' unfolding wraps around the curved band; strict 'unfold' would throw (K ≠ 0).
  display.imprint(live ? cam : fallbackFeed, { placement, width: 0.7, mode: 'geodesic' });
  const hand = display.placementFrame(placement).hand;
  document.getElementById('hand').textContent =
    `${hand > 0 ? '+1 (right-handed)' : '−1 (MIRRORED)'} — ${live ? 'live camera' : 'radar fallback (camera off?)'}`;
}

function drawRadar(g) {
  const t = millis() / 1000;
  g.background('#101018');
  for (let i = 0; i < 7; i++) {
    g.fill(['#c8c8c8', '#c8c800', '#00c8c8', '#00c800', '#c800c8', '#c80000', '#0000c8'][i]);
    g.noStroke();
    g.rect((i * g.width) / 7, 0, g.width / 7 + 1, g.height * 0.45);
  }
  const cx = g.width / 2, cy = g.height * 0.72, r = g.height * 0.24;
  g.noFill();
  g.stroke('#3aff8c');
  g.circle(cx, cy, 2 * r);
  g.line(cx, cy, cx + r * cos(t * 1.4), cy + r * sin(t * 1.4));
  g.noStroke();
  g.fill('#ffd27b');
  g.textSize(44);
  g.textStyle(BOLD);
  g.text('R', 18, g.height * 0.65);
  g.fill('#7be0ff');
  g.textAlign(RIGHT);
  g.text('L', g.width - 18, g.height * 0.65);
  g.textAlign(LEFT);
  g.fill(255);
  g.textSize(24);
  g.text('▶ NMD LIVE', g.width * 0.32, g.height * 0.36);
}
