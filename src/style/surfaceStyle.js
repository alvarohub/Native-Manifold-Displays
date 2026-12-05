// Renderer/GUI-independent visualization settings and scalar normalization.
export const FACE_SOURCES = {
  plain: 'Fixed colour', K: 'Gaussian curvature K', H: 'Mean curvature H',
  deficit: 'Interior angle deficit', field: 'Procedural stripes (scalar field)',
};
export const VERTEX_SOURCES = { plain: 'Fixed colour', deficit: 'Interior angle deficit', K: 'Gaussian curvature K' };

const defaults = {
  faces: { visible: true, color: '#9aa6ba', opacity: 1, xray: false, source: 'plain', map: 'diverging', range: null },
  edges: { visible: false, color: '#6f84aa', opacity: 0.45, width: 1, mode: 'all', angle: 1, fade: 0, source: 'plain' },
  vertices: { visible: false, color: '#ffd27b', opacity: 0.8, size: 0.015, source: 'deficit', map: 'diverging', range: null },
  lights: { visible: true, color: '#fff4e0', opacity: 1, count: 2, intensity: 1.4, angle: 42, azimuth: 35, ambient: 0.55 },
};

export function surfaceSettings(patch = {}, current = defaults) {
  const result = structuredClone(current);
  for (const [part, values] of Object.entries(patch)) {
    if (!Object.hasOwn(defaults, part) || !values || typeof values !== 'object') throw new Error(`Unknown surface representation: ${part}`);
    for (const [key, value] of Object.entries(values)) {
      if (!Object.hasOwn(defaults[part], key)) throw new Error(`Unknown surface setting: ${part}.${key}`);
      result[part][key] = value;
    }
  }
  for (const [part, settings] of Object.entries(result)) {
    if (typeof settings.visible !== 'boolean') throw new Error(`${part}.visible must be boolean`);
    if (!/^#[\da-f]{6}$/i.test(settings.color)) throw new Error(`${part}.color must be a six-digit hex colour`);
    if (!Number.isFinite(settings.opacity) || settings.opacity < 0 || settings.opacity > 1) throw new Error(`${part}.opacity must be in [0,1]`);
    if (part === 'edges') {
      if (!['all', 'feature'].includes(settings.mode) || !['plain', 'angle'].includes(settings.source)) throw new Error('Invalid edge mode or colour source');
      for (const key of ['angle', 'fade']) {
        if (!Number.isFinite(settings[key]) || settings[key] < 0 || settings[key] > 180) throw new Error(`edges.${key} must be in [0,180] degrees`);
      }
      if (!Number.isFinite(settings.width) || settings.width < 0.5 || settings.width > 8) throw new Error('edges.width must be in [0.5,8] pixels');
    } else if (part === 'lights') {
      if (!Number.isInteger(settings.count) || settings.count < 1 || settings.count > 3) throw new Error('lights.count must be 1, 2 or 3');
      if (!Number.isFinite(settings.intensity) || settings.intensity < 0 || settings.intensity > 5) throw new Error('lights.intensity must be in [0,5]');
      if (!Number.isFinite(settings.angle) || settings.angle < 10 || settings.angle > 90) throw new Error('lights.angle must be in [10,90] degrees');
      if (!Number.isFinite(settings.azimuth) || settings.azimuth < -180 || settings.azimuth > 180) throw new Error('lights.azimuth must be in [-180,180] degrees');
      if (!Number.isFinite(settings.ambient) || settings.ambient < 0 || settings.ambient > 2) throw new Error('lights.ambient must be in [0,2]');
    } else {
      const sources = part === 'faces' ? { ...FACE_SOURCES, custom: 'Demo colours' } : VERTEX_SOURCES;
      if (!Object.hasOwn(sources, settings.source)) throw new Error(`Invalid ${part} colour source`);
      if (!['diverging', 'sequential'].includes(settings.map)) throw new Error(`Invalid ${part} colour map`);
      if (settings.range !== null && (!Array.isArray(settings.range) || settings.range.length !== 2 ||
        !settings.range.every(Number.isFinite) || settings.range[0] >= settings.range[1])) throw new Error(`${part}.range must be null or [min,max] with min < max`);
    }
  }
  if (typeof result.faces.xray !== 'boolean') throw new Error('faces.xray must be boolean');
  if (!Number.isFinite(result.vertices.size) || result.vertices.size <= 0 || result.vertices.size > 1) throw new Error('vertices.size must be in (0,1] surface units');
  return structuredClone(result);
}

// Compute observer-relative (eye-space) 3D positions, directions, colours and cone parameters
// for the scene spotlights (+x = observer right, +y = observer up, +z = toward observer).
export function computeSpotLights(lights = defaults.lights) {
  if (!lights?.visible || lights.opacity <= 0 || lights.intensity <= 0) return [];
  const baseAz = (lights.azimuth * Math.PI) / 180;
  const coneRad = (lights.angle * Math.PI) / 180;
  const scale = lights.intensity * lights.opacity;
  const specs = [
    { dAz: 0, el: 0.52, dist: 4.6, color: lights.color, mult: 1.0 },
    { dAz: -1.25, el: 0.25, dist: 4.6, color: '#8fb4ff', mult: 0.75 },
    { dAz: 2.2, el: -0.35, dist: 4.6, color: '#ffb0d8', mult: 0.65 },
  ];
  return specs.slice(0, lights.count).map(({ dAz, el, dist, color, mult }) => {
    const az = baseAz + dAz;
    const ce = Math.cos(el);
    const position = [dist * ce * Math.sin(az), dist * Math.sin(el), dist * ce * Math.cos(az)];
    const len = Math.hypot(...position) || 1;
    const direction = [-position[0] / len, -position[1] / len, -position[2] / len];
    const hex = parseInt(color.slice(1), 16);
    const rgb = [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
    return { position, direction, color, rgb, angle: coneRad, intensity: scale * mult };
  });
}

export function scalarRange(values, map, range = null) {
  if (range) return [...range];
  const finite = Array.from(values).filter(Number.isFinite).sort((a, b) => a - b);
  if (!finite.length) return null;
  const low = finite[Math.floor((finite.length - 1) * 0.02)];
  const high = finite[Math.ceil((finite.length - 1) * 0.98)];
  if (map === 'diverging') {
    const scale = Math.max(Math.abs(low), Math.abs(high), 1e-9);
    return [-scale, scale];
  }
  return high > low ? [low, high] : [low - 0.5, high + 0.5];
}

export function edgeOpacity(edge, settings) {
  if (edge.angle === null || settings.mode === 'all') return 1;
  const degrees = edge.angle * 180 / Math.PI;
  if (degrees <= settings.angle + 1e-7) return 0;
  if (!settings.fade) return 1;
  const t = Math.min(1, (degrees - settings.angle) / settings.fade);
  return t * t * (3 - 2 * t);
}
