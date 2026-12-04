import { CONFIG } from '../config.js';
const movementKeys = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);

export function createInput(canvas, touch, onAction) {
  const keys = new Set(), touchKeys = new Map(), cleanups = [];
  let pointer = null, lastX = 0, lastY = 0, dx = 0, dy = 0;
  const on = (target, type, fn) => {
    target.addEventListener(type, fn);
    cleanups.push(() => target.removeEventListener(type, fn));
  };
  on(window, 'keydown', e => {
    if (e.target.closest?.('button,input,textarea,select')) return;
    if (movementKeys.has(e.code)) { e.preventDefault(); keys.add(e.code); }
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) onAction(); }
  });
  on(window, 'keyup', e => keys.delete(e.code));
  on(canvas, 'pointerdown', e => {
    if (pointer !== null || e.button !== 0) return;
    pointer = e.pointerId; lastX = e.clientX; lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  on(canvas, 'pointermove', e => {
    if (pointer === e.pointerId) {
      dx += e.clientX-lastX; dy += e.clientY-lastY;
      lastX=e.clientX; lastY=e.clientY;
    }
  });
  function release(e) { if (pointer === e.pointerId) pointer = null; touchKeys.delete(e.pointerId); }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) on(canvas,type,release);
  for (const button of touch.querySelectorAll('[data-dir]')) {
    on(button,'pointerdown',e => {
      e.preventDefault(); button.setPointerCapture(e.pointerId);
      touchKeys.set(e.pointerId,button.dataset.dir);
    });
    for (const type of ['pointerup','pointercancel','lostpointercapture']) on(button,type,release);
  }
  function clear() { keys.clear(); touchKeys.clear(); pointer = null; dx = dy = 0; }
  on(window,'blur',clear);
  on(document,'visibilitychange',clear);
  return {
    sample() {
      const active = k => keys.has(k) || [...touchKeys.values()].includes(k);
      const forward = Number(active('KeyW') || active('ArrowUp')) - Number(active('KeyS') || active('ArrowDown'));
      const right = Number(active('KeyD') || active('ArrowRight')) - Number(active('KeyA') || active('ArrowLeft'));
      const result = { forward, right, yaw: -dx*CONFIG.lookSpeed, pitch: -dy*CONFIG.lookSpeed };
      dx = dy = 0;
      return result;
    },
    dispose() { clear(); cleanups.forEach(fn => fn()); }
  };
}
