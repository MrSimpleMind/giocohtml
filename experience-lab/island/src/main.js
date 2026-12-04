import './style.css';
import * as T from 'three/webgpu';
import {pass} from 'three/tsl';
import {bloom} from 'three/addons/tsl/display/BloomNode.js';
import {createRenderer} from '../../src/core/renderer.js';
import {createInput} from '../../src/core/input.js';
import {terrain,height,locate,SEED,clamp} from './land.js';
import {atmosphere} from './atmosphere.js';
import {flora} from './flora.js';
import {ruins} from './ruins.js';
import {waterfall} from './waterfall.js';
import {fauna} from './fauna.js';
import {islandAudio} from './audio.js';

const $=id=>document.getElementById(id);
const touch=matchMedia('(pointer:coarse)').matches||innerWidth<751;
function fail(e){console.error(e);$('error').hidden=false;$('error').textContent='Aeolia: '+(e?.message||String(e))+' — F12 per dettagli. Prova ?webgl=1 oppure ?safe=1.';$('introStatus').textContent='Errore di rendering.';}
const delay=()=>new Promise(r=>requestAnimationFrame(()=>r()));
async function start(){
 const engine=await createRenderer($('stage')), {renderer,scene,camera}=engine;
 camera.far=540;camera.fov=65;camera.updateProjectionMatrix();renderer.toneMappingExposure=1.04;
 const safe=new URLSearchParams(location.search).has('safe');let low=touch||safe,cinema=false,started=false,flight=false,hidden=false;
 $('introStatus').textContent='Generazione del terreno…';await delay();
 const ground=terrain(scene),air=atmosphere(scene,ground.heights);
 $('introStatus').textContent='Crescita della foresta…';await delay();
 const plants=flora(scene),temple=ruins(scene),falls=waterfall(scene),animals=fauna(scene),audio=islandAudio();
 $('introStatus').textContent='Preparazione del panorama…';await delay();
 const state={x:22,z:69,y:0,yaw:.14,pitch:-.025};state.y=height(state.x,state.z)+1.75;
 const initial={...state};
 const keys=new Set();let vertical=0;
 window.addEventListener('keydown',e=>{if(!input.locked&&e.target.closest?.('button'))return;keys.add(e.code);if(!e.repeat&&e.code==='KeyF')setFly(!flight);if(!e.repeat&&e.code==='KeyH')photo(!hidden);if(!e.repeat&&e.code==='Escape'){cinema=false;photo(false);}});
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();vertical=0;});document.addEventListener('visibilitychange',()=>{keys.clear();vertical=0;});
 for(const b of document.querySelectorAll('[data-height]')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);vertical=Number(b.dataset.height);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{vertical=0;};}
 const input=createInput(renderer.domElement,$('touch'),()=>setFly(!flight),{onLockChange:({locked,fallback,supported})=>{
  keys.clear();vertical=0;
  $('mouseLook').textContent=locked?'Visuale FPS attiva':'Visuale FPS';
  $('mouseLook').setAttribute('aria-pressed',String(locked));
  $('mouseLook').disabled=!supported;
  $('lookStatus').textContent=locked?'Esc per accedere ai controlli.':fallback?'Cattura non disponibile: trascina per guardare o riprova Visuale FPS.':'Clicca sulla scena per catturare il mouse.';
 }});
 $('mouseLook').onclick=()=>input.requestLock();
 function setFly(v){flight=v;cinema=false;$('fly').textContent=flight?'Volo libero':'Cammina';$('fly').setAttribute('aria-pressed',String(flight));$('vertical').hidden=!flight||!started||hidden;if(!flight){if(height(state.x,state.z)<.25){Object.assign(state,initial);}state.y=height(state.x,state.z)+1.75;}}
 function photo(v){hidden=v;$('hud').hidden=v||!started;$('show').hidden=!v||!started;$('cross').hidden=v||!started;$('touch').hidden=v||!started;$('vertical').hidden=v||!flight||!started;}
 function allowed(x,z){return Math.hypot(x,z)<122&&height(x,z)>.25&&!temple.obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.32);}
 let post=null;
 // Three r180: PostProcessing; in caso di incompatibilità resta il rendering diretto.
 if(!safe&&!touch&&engine.backend==='WebGPU'){
  try{const fx=new T.PostProcessing(renderer),scenePass=pass(scene,camera),c=scenePass.getTextureNode('output');fx.outputNode=c.add(bloom(c,.22,.48,1.15));post=fx;}catch(e){console.warn('Bloom non disponibile',e);}
 }
 function quality(){engine.setQuality(low);renderer.setPixelRatio(Math.min(devicePixelRatio||1,low?1:1.7));air.light.castShadow=!low;plants.setQuality(low);$('quality').textContent='Qualità: '+(low?'ridotta':'alta');}
 quality();
 $('quality').onclick=()=>{low=!low;quality();};$('light').onclick=()=>{$('light').textContent='Luce: '+air.next();};
 $('sound').onclick=async()=>{try{const on=await audio.toggle();$('sound').textContent='Audio '+(on?'ON':'OFF');$('sound').setAttribute('aria-pressed',String(on));}catch(e){$('notice').textContent='Audio non disponibile.';}};
 $('fly').onclick=()=>setFly(!flight);$('home').onclick=()=>{cinema=false;Object.assign(state,initial);setFly(false);};
 $('tour').onclick=()=>{cinema=!cinema;if(cinema){flight=true;$('fly').textContent='Volo libero';$('fly').setAttribute('aria-pressed','true');$('notice').textContent='Panorama automatico. Muovi la visuale o cammina per interrompere.';}else{$('notice').textContent='';}};
 $('photo').onclick=()=>photo(true);$('show').onclick=()=>photo(false);
 let ready=false;
 $('enter').onclick=()=>{if(!ready)return;started=true;$('intro').hidden=true;photo(false);input.requestLock();};
 let prev=performance.now(),t=0,frames=0,span=0,region='',regionUntil=0;
 function frame(now){
  const dt=clamp((now-prev)/1000,0,.05);prev=now;t+=dt;
  const k=input.sample();
  if(cinema&&(k.forward||k.right||k.yaw||k.pitch)){cinema=false;$('notice').textContent='';}
  if(cinema){
   const a=t*.038;state.x=70*Math.sin(a);state.z=70*Math.cos(a);state.y=Math.max(height(state.x,state.z)+7,29+Math.sin(a*2)*8);state.yaw=Math.atan2(state.x,state.z);state.pitch=-.28;
  }else if(started){
   state.yaw+=k.yaw;state.pitch=clamp(state.pitch+k.pitch,-1.48,1.48);
   const speed=(flight?14:6.1)*(keys.has('ShiftLeft')||keys.has('ShiftRight')?1.8:1);
   const m=dt*speed/Math.max(1,Math.hypot(k.forward,k.right));
   const dx=(-Math.sin(state.yaw)*k.forward+Math.cos(state.yaw)*k.right)*m,dz=(-Math.cos(state.yaw)*k.forward-Math.sin(state.yaw)*k.right)*m;
   if(flight){state.x=clamp(state.x+dx,-142,142);state.z=clamp(state.z+dz,-142,142);state.y=clamp(state.y+(Number(keys.has('KeyE'))-Number(keys.has('KeyQ'))+vertical)*dt*10,Math.max(2.1,height(state.x,state.z)+1.2),115);}
   else{
    if(allowed(state.x+dx,state.z))state.x+=dx;if(allowed(state.x,state.z+dz))state.z+=dz;
    const target=height(state.x,state.z)+1.75;state.y+=(target-state.y)*Math.min(1,dt*12);
   }
  }
  camera.position.set(state.x,state.y,state.z);camera.rotation.set(state.pitch,state.yaw,0,'YXZ');camera.updateMatrixWorld();
  air.dome.position.copy(camera.position);animals.update(t,dt);temple.update(dt);falls.update(t);audio.update(t,camera.position);
  try{if(post&&!low)post.render();else renderer.render(scene,camera);}catch(e){if(post){console.warn('Bloom disattivato:',e);post=null;renderer.render(scene,camera);}else throw e;}
  if(!ready){ready=true;$('enter').disabled=false;$('enter').textContent='Esplora Aeolia';$('introStatus').textContent=engine.backend+' · esperienza locale · nessuna rete';}
  if(started){const name=locate(state.x,state.z);if(name!==region){region=name;regionUntil=t+3;$('region').textContent=name;$('caption').textContent=name;} $('caption').hidden=hidden||t>regionUntil;}
  span+=Math.max(dt,.0001);frames++;if(span>.7){$('metrics').textContent=engine.backend+' · '+Math.round(frames/span)+' FPS · '+Math.round(state.y)+' m · '+(low?'Eco':'Ultra');span=frames=0;}
 }
 renderer.setAnimationLoop(now=>{try{frame(now);}catch(e){renderer.setAnimationLoop(null);fail(e);}});
 window.aeolia={engine,state,plants,animals,input,seed:SEED,ground,air};
}
start().catch(fail);