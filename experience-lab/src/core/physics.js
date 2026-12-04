import RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three/webgpu';
import { CONFIG } from '../config.js';

// Compat include WebAssembly nel modulo JS: non occorre scaricare un .wasm separato.
export async function createPhysics(scene, ground, obstacles) {
  await RAPIER.init();
  const world = new RAPIER.World({x:0,y:-9.81,z:0});
  world.timestep=CONFIG.fixedStep;
  world.createCollider(RAPIER.ColliderDesc.trimesh(
    new Float32Array(ground.geometry.attributes.position.array),
    new Uint32Array(ground.geometry.index.array)
  ));
  for(const o of obstacles) world.createCollider(RAPIER.ColliderDesc.cylinder(o.h,o.r).setTranslation(o.x,o.y,o.z));
  const geometry=new THREE.SphereGeometry(0.32,16,12);
  const material=new THREE.MeshStandardMaterial({color:0xf0af60,metalness:0.4,roughness:0.28});
  const balls=[];
  function remove(ball){scene.remove(ball.mesh);world.removeRigidBody(ball.body);}
  function launch(camera){
    if(balls.length>=CONFIG.maxBalls) remove(balls.shift());
    const direction=new THREE.Vector3();camera.getWorldDirection(direction);
    const p=camera.position.clone().addScaledVector(direction,1.1);
    const body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setCcdEnabled(true));
    world.createCollider(RAPIER.ColliderDesc.ball(0.32).setRestitution(0.65).setDensity(1),body);
    body.setLinvel({x:direction.x*12,y:direction.y*12+2,z:direction.z*12},true);
    const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=true;mesh.position.copy(p);scene.add(mesh);
    balls.push({body,mesh});
  }
  let accumulator=0;
  function update(dt){
    accumulator+=Math.min(dt,0.1);
    while(accumulator>=CONFIG.fixedStep){world.step();accumulator-=CONFIG.fixedStep;}
    for(let i=balls.length-1;i>=0;i--){
      const ball=balls[i],p=ball.body.translation(),q=ball.body.rotation();
      if(p.y<-15){remove(ball);balls.splice(i,1);continue;}
      ball.mesh.position.set(p.x,p.y,p.z);ball.mesh.quaternion.set(q.x,q.y,q.z,q.w);
    }
  }
  return {launch,update,get count(){return balls.length;},clear(){while(balls.length)remove(balls.pop());},dispose(){this.clear();geometry.dispose();material.dispose();world.free();}};
}
