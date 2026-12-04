import { CONFIG } from '../config.js';
import { terrainHeight } from '../world/terrain.js';

export function createPlayer(camera,obstacles) {
  const state={...CONFIG.spawn};
  const radius=0.32;
  function canWalk(x,z){
    return Math.hypot(x,z)<=CONFIG.playableRadius &&
      terrainHeight(x,z)>0.12 &&
      !obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+radius);
  }
  function sync(){
    camera.position.set(state.x,terrainHeight(state.x,state.z)+CONFIG.eyeHeight,state.z);
    camera.rotation.set(state.pitch,state.yaw,0,'YXZ');
    camera.updateMatrixWorld();
  }
  function update(input,dt){
    state.yaw=(state.yaw+input.yaw)%(Math.PI*2);
    state.pitch=Math.max(-1.35,Math.min(1.35,state.pitch+input.pitch));
    const norm=Math.max(1,Math.hypot(input.forward,input.right));
    const distance=dt*CONFIG.moveSpeed/norm;
    const x=(-Math.sin(state.yaw)*input.forward+Math.cos(state.yaw)*input.right)*distance;
    const z=(-Math.cos(state.yaw)*input.forward-Math.sin(state.yaw)*input.right)*distance;
    if(canWalk(state.x+x,state.z))state.x+=x;
    if(canWalk(state.x,state.z+z))state.z+=z;
    sync();
  }
  function restore(value){
    if(!value || !canWalk(value.x,value.z))return false;
    Object.assign(state,value);sync();return true;
  }
  sync();
  return {state,update,restore,reset(){Object.assign(state,CONFIG.spawn);sync();}};
}
