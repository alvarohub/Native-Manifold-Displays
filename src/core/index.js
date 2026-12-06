export * from './vec.js';
export * from './mesh.js';
export { Surface } from './surface.js';
export {
  trace,
  firstExit,
  vertexFan,
  holonomy,
  coneContinuation,
  transportAlong,
  GeodesicDisk,
  develop,
  logMap,
  distance,
  shortestPath,
  geodesicBetween,
} from './geodesic.js';
export {
  vertexAreas,
  vertexNormals,
  gaussianCurvature,
  gaussianCurvatureAt,
  dihedralAngles,
  surfaceEdges,
  meanCurvature,
  faceCurvatureTensors,
  curvatureTensor,
  curvatureAt,
  normalAt,
  eigen2,
} from './curvature.js';
export { VertexField, FaceField, vertexNeighbours } from './fields.js';
export { raycast } from './raycast.js';
export { edgePath, geodesicSearch, surfaceConnection, tautPath } from './surfacePath.js';
export { Sequence, Band, SCALES, SCALE_NAMES, NOTE_NAMES } from './sequencer.js';
