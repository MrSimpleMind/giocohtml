import { CONFIG } from '../config.js';
const movementKeys = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);

export function createInput(canvas, touch, onAction, options = {}) {
  const keys = new Set(), touchKeys = new Map(), cleanups = [];
  let pointer = null, lastX = 0, lastY = 0, dx = 0, dy = 0;
  let pending = false, disposed = false, dragFallback = false;
  const locked = () => document.pointerLockElement === canvas;
  const desktop = () => window.matchMedia('(any-pointer: fine)').matches;
  const supported = () => typeof canvas.requestPointerLock === 'function';
  const notify = () => {
    canvas.classList.toggle('fps-locked', locked());
    canvas.classList.toggle('fps-drag', dragFallback || !supported());
    options.onLockChange?.({locked:locked(), fallback:dragFallback || !supported(), supported:supported()});
  };
  const on = (target, type, fn) => {
    target.addEventListener(type, fn);
    cleanups.push(() => target.removeEventListener(type, fn));
  };
  function resetMotion() { keys.clear(); touchKeys.clear(); pointer = null; dx = dy = 0; }
  function failed() {
    if (disposed || locked()) return;
    pending = false; dragFallback = true; resetMotion(); notify();
  }
  function requestLock() {
    if (disposed || !desktop() || locked() || pending) return false;
    if (!supported()) { failed(); return false; }
    pending = true;
    try {
      // Chiamata sincrona nel gesto utente; niente fullscreen o permessi extra.
      const result = canvas.requestPointerLock();
      if (result && typeof result.catch === 'function') result.catch(failed);
      return true;
    } catch (e) { failed(); return false; }
  }
  function releaseLock() {
    if (locked()) document.exitPointerLock?.();
    resetMotion();
  }
  on(document, 'pointerlockchange', () => {
    pending = false;
    if (locked()) {
      dragFallback = false;
      if (document.activeElement?.matches?.('button,input,textarea,select')) document.activeElement.blur();
    }
    resetMotion(); notify();
  });
  on(document, 'pointerlockerror', () => { if (pending) failed(); });
  on(window, 'keydown', e => {
    if (!locked() && e.target.closest?.('button,input,textarea,select')) return;
    if (movementKeys.has(e.code)) { e.preventDefault(); keys.add(e.code); }
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) onAction?.(); }
  });
  on(window, 'keyup', e => keys.delete(e.code));
  on(document, 'mousemove', e => {
    if (!locked()) return;
    dx += e.movementX || 0; dy += e.movementY || 0;
  });
  on(canvas, 'click', e => {
    // Il mouse libero entra in modalità FPS al primo clic sul mondo.
    // Un touch sintetico non deve catturare il mouse su device ibridi.
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (e.sourceCapabilities?.firesTouchEvents) return;
    if (e.button === 0 && !locked() && !dragFallback) requestLock();
  });
  on(canvas, 'pointerdown', e => {
    if (locked() || pointer !== null || e.button !== 0) return;
    if (e.pointerType === 'mouse' && supported() && !dragFallback) return;
    pointer = e.pointerId; lastX = e.clientX; lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  on(canvas, 'pointermove', e => {
    if (locked()) return;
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
  on(window,'blur',resetMotion);
  on(document,'visibilitychange',() => {
    if (document.hidden) releaseLock();
    else resetMotion();
  });
  notify();
  return {
    requestLock, releaseLock, get locked(){return locked();},
    sample() {
      const active = k => keys.has(k) || [...touchKeys.values()].includes(k);
      const forward = Number(active('KeyW') || active('ArrowUp')) - Number(active('KeyS') || active('ArrowDown'));
      const right = Number(active('KeyD') || active('ArrowRight')) - Number(active('KeyA') || active('ArrowLeft'));
      const result = { forward, right, yaw: -dx*CONFIG.lookSpeed, pitch: -dy*CONFIG.lookSpeed };
      dx = dy = 0;
      return result;
    },
    dispose() { disposed=true; pending=false; releaseLock(); cleanups.forEach(fn => fn()); canvas.classList.remove('fps-locked','fps-drag'); }
  };
}
