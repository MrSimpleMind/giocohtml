import * as THREE from 'three/webgpu';
import { color, mix, sin, time, positionLocal } from 'three/tsl';

// TSL: un solo shader, compilato da Three in WGSL (WebGPU) oppure GLSL (WebGL).
export function waterMaterial() {
  const material = new THREE.MeshStandardNodeMaterial({
    roughness:0.28, metalness:0.12, transparent:true, opacity:0.82
  });
  const a = sin(positionLocal.x.mul(0.8).add(time.mul(0.8)));
  const b = sin(positionLocal.y.mul(1.2).sub(time.mul(1.1)));
  const wave = a.add(b).mul(0.25).add(0.5);
  material.colorNode = mix(color(0x123b4e),color(0x489eaa),wave);
  // Il colore si anima sulla GPU; la superficie geometrica resta fissa.
  return material;
}

export function beaconMaterial() {
  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = mix(color(0x18aeb1),color(0xe4ffdb),sin(time.mul(2)).mul(0.5).add(0.5));
  return material;
}
