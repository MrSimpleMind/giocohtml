import * as THREE from 'three/webgpu';
import { CONFIG } from '../config.js';
import { seededRandom } from '../core/random.js';
import { createTerrain, terrainHeight } from './terrain.js';
import { waterMaterial, beaconMaterial } from './shaders.js';

export function createWorld(scene) {
  const ground=createTerrain(scene);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(260,260,32,32),waterMaterial());
  water.rotation.x=-Math.PI/2; water.position.y=0; scene.add(water);
  const ambient=new THREE.HemisphereLight(0xe4f6ff,0x59644b,1.8);
  scene.add(ambient);
  const sun=new THREE.DirectionalLight(0xffdfad,3.3);
  sun.position.set(-16,30,18); sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:90});
  sun.shadow.bias=-0.0005;
  scene.add(sun);
  const stone=new THREE.MeshStandardMaterial({color:0xb8b09a,roughness:0.78});
  const dark=new THREE.MeshStandardMaterial({color:0x29414a,roughness:0.5,metalness:0.35});
  const obstacles=[];
  const base=terrainHeight(0,0);
  function mesh(geometry,material,x,y,z) {
    const m=new THREE.Mesh(geometry,material);
    m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;
  }
  // Anello di colonne, con accessi liberi tra una colonna e l'altra.
  for(let i=0;i<10;i++){
    const a=i/10*Math.PI*2,x=Math.cos(a)*7,z=Math.sin(a)*7,y=terrainHeight(x,z);
    mesh(new THREE.CylinderGeometry(0.43,0.65,5.6,12),stone,x,y+2.8,z);
    mesh(new THREE.BoxGeometry(1.4,0.3,1.4),dark,x,y+5.55,z);
    obstacles.push({x,z,r:0.7,y:y+2.8,h:2.8});
  }
  const ring=mesh(new THREE.TorusGeometry(7,0.25,8,64),dark,0,base+6.6,0);
  ring.rotation.x=Math.PI/2;
  const sculpture=mesh(new THREE.IcosahedronGeometry(1.5,1),beaconMaterial(),0,base+3.8,0);
  // Vegetazione e rocce instanziate: molti oggetti, poche chiamate alla GPU.
  const rand=seededRandom(CONFIG.seed+1), temp=new THREE.Object3D();
  const stones=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),stone,110);
  const trees=new THREE.InstancedMesh(new THREE.ConeGeometry(0.65,2.7,7),new THREE.MeshStandardMaterial({color:0x38594b}),90);
  for(const [inst,count,isTree] of [[stones,110,false],[trees,90,true]]){
    for(let i=0;i<count;i++){
      const a=rand()*Math.PI*2,r=14+rand()*22,x=Math.cos(a)*r,z=Math.sin(a)*r;
      const s=0.45+rand()*0.8;
      temp.position.set(x,terrainHeight(x,z)+(isTree?1.1:0.12)*s,z);
      temp.rotation.set(isTree?0:rand(),rand()*6.28,0);
      temp.scale.setScalar(s);temp.updateMatrix();inst.setMatrixAt(i,temp.matrix);
    }
    inst.instanceMatrix.needsUpdate=true;inst.castShadow=true;inst.receiveShadow=true;scene.add(inst);
  }
  const dustGeometry=new THREE.BufferGeometry(), dust=[];
  for(let i=0;i<250;i++) dust.push((rand()-0.5)*50,3+rand()*10,(rand()-0.5)*50);
  dustGeometry.setAttribute('position',new THREE.Float32BufferAttribute(dust,3));
  const particles=new THREE.Points(dustGeometry,new THREE.PointsMaterial({color:0xe3ffd2,size:0.06,transparent:true,opacity:0.65}));
  scene.add(particles);
  return {ground,obstacles,update(dt){sculpture.rotation.y+=dt*0.25;sculpture.rotation.x+=dt*0.12;particles.rotation.y+=dt*0.015;}};
}
