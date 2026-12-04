// Modifica qui i parametri globali prima di intervenire sul motore.
export const CONFIG = Object.freeze({
  seed: 42026,
  saveKey: 'giocohtml:observatory:v1',
  terrainSize: 96,
  terrainSegments: 80,
  playableRadius: 42,
  eyeHeight: 1.7,
  moveSpeed: 5.2,
  lookSpeed: 0.003,
  fixedStep: 1 / 60,
  maxBalls: 32,
  spawn: { x: 0, z: 11, yaw: 0, pitch: -0.07 },
  maxPixelRatio: 1.5
});
