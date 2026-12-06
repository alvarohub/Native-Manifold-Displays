// Video on a Möbius band: a procedural test-pattern "feed" is a p5.Graphics, unfolded onto the band
// and sliding along a geodesic of a paper (developable) band, so it loops forever without touching the rim.
// The band has one side only: after one lap the feed comes back with the opposite handedness.
// Press 'c' to swap in your webcam (asked only then), press again to go back to the pattern; 't' for x-ray.
let display, placement, startHand, feed, cam, xray = 0;
let source = 'test pattern';
const eye = [2.9, -1.2, 1.7];

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  display = createManifoldCanvas(paperMobiusSurface(7, 1.0));
  frameView();
  feed = createGraphics(640, 360);
  placement = startAlongBand();
  startHand = placement.hand;
}

// Start on the centre line of the band, heading along it, seen from the camera's side of the surface.
// Lines parallel to the rim of a paper band are geodesics, so advance() never reaches the rim.
function startAlongBand() {
  const { positions: P } = display.surface.mesh; // rows of two rim vertices, one row per step along the band
  const mid = (i) => P[2 * i].map((v, k) => (v + P[2 * i + 1][k]) / 2);
  const a = mid(8);
  const along = mid(9).map((v, k) => v - a[k]);
  const across = P[17].map((v, k) => v - P[16][k]);
  let normal = Manifold.norm3(Manifold.cross3(along, across));
  if (Manifold.dot3(normal, Manifold.sub3(eye, a)) < 0) normal = normal.map((v) => -v);
  const origin = a.map((v, k) => v + normal[k]);
  return display.createPlacement({ origin, direction: normal.map((v) => -v), heading: along });
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  directionalLight(70, 80, 100, 0, -0.5, -1);
  display.orbit();

  if (cam?.readyState >= 2) feed.drawingContext.drawImage(cam, 0, -60, 640, 480);
  else drawTestPattern(feed);
  placement.advance((0.35 * min(deltaTime, 50)) / 1000);
  // imprinted in the overlay, so x-ray (T) shows the feed even where the band turns away from you
  display.draw({ edges: false, overlay: () => display.imprint(feed, { placement, width: 1.4, mode: 'geodesic' }) });
  document.getElementById('info').textContent = `${source} · ${placement.hand === startHand ? 'original orientation' : 'mirrored'}`;
}

async function keyPressed() {
  if (key === 't' || key === 'T') {
    xray = (xray + 1) % 3;
    display.setOptions({ faces: { xray: xray > 0, opacity: [1, 0.5, 0.25][xray], color: xray ? '#8fa9d0' : '#34465c' } });
    return;
  }
  if (key !== 'c' && key !== 'C') return;
  if (cam) {
    cam.srcObject?.getTracks().forEach((track) => track.stop());
    cam = null;
    source = 'test pattern';
    return;
  }
  const video = cam = document.createElement('video');
  video.muted = video.playsInline = true;
  source = 'waiting for the webcam';
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    if (cam !== video) { // switched off while the permission prompt was open
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    video.srcObject = stream;
    await video.play();
    if (cam === video) source = 'webcam';
  } catch (error) {
    video.srcObject?.getTracks().forEach((track) => track.stop());
    if (cam === video) {
      cam = null;
      source = `webcam unavailable (${error.name}) · test pattern`;
    }
  }
}

// An animated colour-bar test card with a radar sweep, a timecode and R / L markers (they reveal mirroring).
function drawTestPattern(g) {
  const t = millis() / 1000;
  g.background('#10131c');
  ['#c8c8c8', '#c8c800', '#00c8c8', '#00c800', '#c800c8', '#c80000', '#0000c8'].forEach((c, i) => {
    g.noStroke();
    g.fill(c);
    g.rect((i * g.width) / 7, 0, g.width / 7 + 1, g.height * 0.55);
  });
  const cx = g.width * 0.28, cy = g.height * 0.78, r = g.height * 0.17;
  g.noFill();
  g.stroke('#3aff8c');
  g.strokeWeight(2);
  g.circle(cx, cy, 2 * r);
  g.circle(cx, cy, r);
  for (let k = 0; k < 14; k++) {
    g.stroke(58, 255, 140, 255 - k * 18);
    g.line(cx, cy, cx + r * cos(t * 2 - k * 0.06), cy + r * sin(t * 2 - k * 0.06));
  }
  g.noStroke();
  g.fill('#ffd27b');
  g.textSize(54);
  g.textStyle(BOLD);
  g.textAlign(LEFT, TOP);
  g.text('R', 14, 8);
  g.fill('#101018');
  g.textAlign(RIGHT, TOP);
  g.text('L', g.width - 14, 8);
  g.fill(255);
  g.textAlign(LEFT, CENTER);
  g.textSize(40);
  g.text('NMD LIVE', g.width * 0.45, g.height * 0.72);
  g.textSize(26);
  g.text(nf(floor(t / 60), 2) + ':' + nf(floor(t) % 60, 2) + ':' + nf(floor((t % 1) * 25), 2), g.width * 0.45, g.height * 0.88);
  if (floor(t * 2) % 2 === 0) g.circle(g.width * 0.93, g.height * 0.62, 16); // blinking REC dot
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  frameView();
}

function frameView() {
  display.fitView();
  camera(...eye, 0, 0, 0, 0, 1, 0);
}
