import * as THREE from 'three/webgpu';
import { createNoise2D } from 'simplex-noise';
import { CONFIG } from '../config.js';
import { seededRandom } from '../core/random.js';

// Geometria e altezza giocabile usano la stessa funzione, senza file esterni.
const noise = createNoise2D(seededRandom(CONFIG.seed));
export function terrainHeight(x,z) {
  const r = Math.hypot(x,z);
  const hill = 2.7 + noise(x*0.047,z*0.047)*1.3 + noise(x*0.14,z*0.14)*0.35;
  const edge = Math.max(0, Math.min(1,(r-24)/22));
  return hill*(1-edge) - 2*edge;
}
export function createTerrain(scene) {
  const g = new THREE.PlaneGeometry(CONFIG.terrainSize,CONFIG.terrainSize,CONFIG.terrainSegments,CONFIG.terrainSegments);
  g.rotateX(-Math.PI/2);
  const p = g.attributes.position;
  const colors = [], c = new THREE.Color();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), z=p.getZ(i), y=terrainHeight(x,z);
    p.setY(i,y);
    c.set(y<0.7 ? 0xb19c78 : y>3.1 ? 0x607a67 : 0x8c9a78);
    colors.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.94}));
  mesh.receiveShadow=true; scene.add(mesh);
  return mesh;
}
