// Manifold Geodesic Sequencer primitives:
//   - Sequence: a single-head geodesic sequencer travelling on any Surface chart atlas.
//               May close a periodic loop or wind quasi-periodically across the manifold;
//               can be influenced by forces (gravity, collisions, damping) while keeping
//               independent motion (`running`) and note-emission (`muted`) states.
//   - Band:     a musical scale group that any set of Sequences can join (shared tonic,
//               scale intervals, instrument/channel, and group run/mute state).
//
// Shared across Native Manifold Displays, Cube Carillon (web), and mirrored 1:1 by
// `topo::Sequence` and `topo::Band` in the C++ embedded firmware (`coreCube2`).

export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11], // ionian
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  minor: [0, 2, 3, 5, 7, 8, 10], // aeolian (natural minor)
  locrian: [0, 1, 3, 5, 6, 8, 10],
  pentatonic: [0, 2, 4, 7, 9], // major pentatonic
  minPentatonic: [0, 3, 5, 7, 10],
  blues: [0, 3, 5, 6, 7, 10],
  chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};

export const SCALE_NAMES = Object.keys(SCALES);

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/**
 * A musical scale group that one or more geodesic `Sequence`s can belong to.
 * Mirrors `topo::Band` in C++.
 */
export class Band {
  constructor({
    id = 0,
    name = 'axis',
    scale = 'pentatonic',
    root = 60,
    tonic = undefined,
    instrument = 0,
    program = 0,
    channel = 0,
    running = true,
    muted = false,
    bpm = null,
  } = {}) {
    this.id = id;
    this.name = name;
    this.scale = scale;
    this.root = tonic !== undefined ? tonic : root;
    this.instrument = instrument;
    this.program = program;
    this.channel = channel;
    this.running = running;
    this.muted = muted;
    this.bpm = bpm;
  }

  get tonic() {
    return this.root;
  }

  set tonic(v) {
    this.root = v;
  }

  get intervals() {
    return SCALES[this.scale] || SCALES.pentatonic;
  }

  midiForLevel(level, transpose = 0) {
    const offs = this.intervals;
    const n = offs.length;
    const oct = Math.floor(level / n);
    const idx = ((level % n) + n) % n;
    return this.root + 12 * oct + offs[idx] + transpose;
  }
}

/**
 * A single-head geodesic sequencer travelling on a `Surface`.
 * Mirrors `topo::Sequence` in C++; also exported as `Ball` for backward compatibility.
 */
export class Sequence {
  constructor({
    index = 0,
    faceId = 0,
    x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    color = '#fff',
    kind = 'X',
    instrument = 0,
    band = null,
    degree = 0,
    transpose = 0,
    note = 60,
    rate = 4,
    running = true,
    muted = false,
  } = {}) {
    this.index = index;
    this.faceId = faceId;
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.kind = kind;
    this.instrument = instrument;
    this.band = band;
    this.track = degree;
    this.transpose = transpose;
    this.note = note;
    this.running = running;
    this.muted = muted;
    this.solo = false;
    this.rate = rate;
    this.speedMultiplier = 1.0;
    this._stepAcc = 0;
    this._stepTime = 0;
    this.shift = 0;
    this.home = { faceId, x, y, vx, vy, kind };
    this.flash = 0;
    this.cellFace = -1;
    this.cellI = -1;
    this.cellJ = -1;
  }

  get degree() {
    return this.track ?? 0;
  }

  set degree(v) {
    this.track = v;
  }

  movingAxis() {
    return Math.abs(this.vx) >= Math.abs(this.vy) ? 'x' : 'y';
  }

  /**
   * Advance the geodesic reading head by `dt` seconds on `surface` (`manifold-core` Surface).
   * Integrates tangential acceleration `acc` and `damping`, then transports position and
   * velocity along the straightest geodesic across any number of chart seams via `surface.stepHead`.
   */
  step(surface, dt, acc = null, damping = 0, maxSpeed = Infinity) {
    if (acc) {
      this.vx += acc[0] * dt;
      this.vy += acc[1] * dt;
    }
    if (damping > 0) {
      const f = Math.max(0, 1 - damping * dt);
      this.vx *= f;
      this.vy *= f;
    }
    const sp = Math.hypot(this.vx, this.vy);
    if (sp > maxSpeed) {
      const k = maxSpeed / sp;
      this.vx *= k;
      this.vy *= k;
    }
    return surface.stepHead(this, dt, { maxSteps: 32 });
  }
}
