import * as THREE from 'three/webgpu';
import { CONFIG } from '../config.js';

export async function createRenderer(container) {
  const forceWebGL = new URLSearchParams(location.search).has('webgl') || !navigator.gpu;
  let renderer = new THREE.WebGPURenderer({ antialias: true, forceWebGL });
  try {
    await renderer.init();
  } catch (error) {
    if (forceWebGL) throw error;
    renderer.dispose();
    renderer = new THREE.WebGPURenderer({ antialias: true, forceWebGL: true });
    await renderer.init();
  }
  renderer.setClearColor(0x779ca4);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x779ca4);
  scene.fog = new THREE.FogExp2(0x779ca4, 0.018);
  const camera = new THREE.PerspectiveCamera(65, 1, 0.1, 180);
  camera.rotation.order = 'YXZ';
  container.append(renderer.domElement);
  let low = false;
  function resize() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : CONFIG.maxPixelRatio));
    renderer.setSize(container.clientWidth || innerWidth, container.clientHeight || innerHeight);
    camera.aspect = (container.clientWidth || innerWidth) / (container.clientHeight || innerHeight);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();
  return {
    renderer, scene, camera,
    backend: renderer.backend?.isWebGPUBackend ? 'WebGPU' : 'WebGL 2',
    setQuality(value) { low = value; renderer.shadowMap.enabled = !low; resize(); },
    dispose() { window.removeEventListener('resize', resize); renderer.dispose(); renderer.domElement.remove(); }
  };
}
