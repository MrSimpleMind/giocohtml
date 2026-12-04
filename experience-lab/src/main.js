import './style.css';
import { CONFIG } from './config.js';
import { createRenderer } from './core/renderer.js';
import { createInput } from './core/input.js';
import { createPlayer } from './core/player.js';
import { createPhysics } from './core/physics.js';
import { createAudio } from './core/audio.js';
import { savePosition,loadPosition } from './core/save.js';
import { createWorld } from './world/observatory.js';

const $=id=>document.getElementById(id);
const status=message=>{$('status').textContent=message;};
const buttons=[...document.querySelectorAll('.actions button')];
buttons.forEach(b=>b.disabled=true);
function report(error){
  console.error(error);
  $('error').hidden=false;
  $('error').textContent='Errore: '+(error?.message||String(error))+' — apri la console (F12). Prova anche ?webgl=1 oppure un browser aggiornato.';
  status('Inizializzazione o rendering non riusciti.');
}
async function start(){
  const engine=await createRenderer($('stage'));
  const {scene,camera,renderer}=engine;
  const world=createWorld(scene);
  const player=createPlayer(camera,world.obstacles);
  let physics=null;
  try {physics=await createPhysics(scene,world.ground,world.obstacles);}
  catch(error){console.warn('Rapier non disponibile:',error);}
  const audio=createAudio();
  const launch=()=>{if(!physics){status('Fisica non disponibile. Controlla la console.');return;}physics.launch(camera);audio.ping();};
  const input=createInput(renderer.domElement,$('touch'),launch,{onLockChange:({locked,fallback,supported})=>{
    $('mouseLook').textContent=locked?'Visuale FPS attiva':'Visuale FPS';
    $('mouseLook').setAttribute('aria-pressed',String(locked));
    $('mouseLook').disabled=!supported;
    $('lookStatus').textContent=locked?'Mouse libero di ruotare la visuale · Esc per il menu.':fallback?'Cattura non disponibile: trascina per guardare o riprova Visuale FPS.':'Clicca sulla scena per catturare il mouse.';
  }});
  $('mouseLook').onclick=()=>input.requestLock();
  buttons.forEach(b=>{if(b.id!=='mouseLook')b.disabled=false;});
  $('spawn').disabled=!physics;
  $('spawn').onclick=launch;
  $('audio').onclick=async()=>{
    try{const on=await audio.toggle();$('audio').textContent='Audio '+(on?'ON':'OFF');$('audio').setAttribute('aria-pressed',String(on));}
    catch(e){status('Audio non disponibile: '+e.message);}
  };
  $('save').onclick=()=>{try{savePosition(player.state);status('Posizione salvata sul dispositivo.');}catch(e){status('Salvataggio non riuscito: '+e.message);}};
  $('load').onclick=()=>{try{status(player.restore(loadPosition())?'Posizione ripristinata.':'Nessun salvataggio valido.');}catch(e){status('Caricamento non riuscito: '+e.message);}};
  $('reset').onclick=()=>{player.reset();physics?.clear();status('Esperienza ripristinata.');};
  let low=matchMedia('(pointer:coarse)').matches;
  function quality(){engine.setQuality(low);$('quality').textContent='Qualità: '+(low?'ridotta':'alta');$('quality').setAttribute('aria-pressed',String(low));}
  $('quality').onclick=()=>{low=!low;quality();};quality();
  let prev=performance.now(), elapsed=0,frames=0;
  status(engine.backend+' · '+(physics?'fisica pronta':'fisica non disponibile')+' · Esplora l’isola.');
  renderer.setAnimationLoop(now=>{
    try {
      const dt=Math.max(0,Math.min((now-prev)/1000,0.05));prev=now;
      player.update(input.sample(),dt);
      world.update(dt);physics?.update(dt);
      renderer.render(scene,camera);
      elapsed+=dt;frames++;
      if(elapsed>=0.5){$('metrics').textContent=engine.backend+' · '+Math.round(frames/elapsed)+' FPS · Seed '+CONFIG.seed+' · Sfere '+(physics?.count||0);elapsed=0;frames=0;}
    } catch(error){renderer.setAnimationLoop(null);report(error);}
  });
  // Permette un controllo manuale e test ripetibili dalla console, senza esporre segreti.
  window.lab={engine,player,world,physics,input,config:CONFIG};
}
start().catch(report);
