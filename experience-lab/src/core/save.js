import { CONFIG } from '../config.js';

// localStorage è sufficiente per poche coordinate. Per inventari grandi usare IndexedDB.
export function validateSave(value) {
  if (!value || value.version !== 1 || value.seed !== CONFIG.seed) return null;
  if (!['x','z','yaw','pitch'].every(k => Number.isFinite(value[k]))) return null;
  if (Math.hypot(value.x,value.z) > CONFIG.playableRadius || Math.abs(value.pitch) > Math.PI/2) return null;
  return {x:value.x,z:value.z,yaw:value.yaw,pitch:value.pitch};
}
export function savePosition(player) {
  const snapshot = { version:1, seed:CONFIG.seed, x:player.x,z:player.z,yaw:player.yaw,pitch:player.pitch };
  if (!validateSave(snapshot)) throw new Error('Posizione non valida.');
  localStorage.setItem(CONFIG.saveKey,JSON.stringify(snapshot));
}
export function loadPosition() {
  const raw = localStorage.getItem(CONFIG.saveKey);
  if (!raw) return null;
  return validateSave(JSON.parse(raw));
}
