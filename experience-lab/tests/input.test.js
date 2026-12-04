import test from 'node:test';
import assert from 'node:assert/strict';
import {createInput} from '../src/core/input.js';
import {CONFIG} from '../src/config.js';

function event(type,props={}){return Object.assign(new Event(type),props);}
test('FPS mouse, unlock, touch fallback and input reset',()=>{
 const oldDocument=globalThis.document,oldWindow=globalThis.window;
 const doc=new EventTarget(),win=new EventTarget(),canvas=new EventTarget();
 globalThis.document=doc;globalThis.window=win;
 doc.pointerLockElement=null;doc.activeElement=null;doc.hidden=false;
 win.matchMedia=()=>({matches:true});
 canvas.classList={toggle(){},remove(){}};
 canvas.setPointerCapture=()=>{};
 canvas.requestPointerLock=()=>{doc.pointerLockElement=canvas;doc.dispatchEvent(event('pointerlockchange'));};
 doc.exitPointerLock=()=>{doc.pointerLockElement=null;doc.dispatchEvent(event('pointerlockchange'));};
 const input=createInput(canvas,{querySelectorAll:()=>[]},()=>{});
 try{
  doc.dispatchEvent(event('mousemove',{movementX:20,movementY:10}));
  assert.equal(Math.abs(input.sample().yaw),0);
  canvas.dispatchEvent(event('click',{button:0,pointerType:'mouse'}));
  assert.equal(input.locked,true);
  doc.dispatchEvent(event('mousemove',{movementX:20,movementY:-10}));
  const sample=input.sample();
  assert.equal(sample.yaw,-20*CONFIG.lookSpeed);
  assert.equal(sample.pitch,10*CONFIG.lookSpeed);
  assert.equal(Math.abs(input.sample().yaw),0);
  win.dispatchEvent(event('keydown',{code:'KeyW'}));
  assert.equal(input.sample().forward,1);
  input.releaseLock();assert.equal(input.locked,false);assert.equal(input.sample().forward,0);
  canvas.dispatchEvent(event('pointerdown',{button:0,pointerType:'touch',pointerId:1,clientX:10,clientY:20}));
  canvas.dispatchEvent(event('pointermove',{pointerId:1,clientX:30,clientY:10}));
  assert.equal(input.sample().yaw,-20*CONFIG.lookSpeed);
  canvas.dispatchEvent(event('pointerup',{pointerId:1}));
  canvas.requestPointerLock=()=>{throw new Error('denied');};
  assert.equal(input.requestLock(),false);
  canvas.dispatchEvent(event('pointerdown',{button:0,pointerType:'mouse',pointerId:2,clientX:10,clientY:20}));
  canvas.dispatchEvent(event('pointermove',{pointerId:2,clientX:40,clientY:20}));
  assert.equal(input.sample().yaw,-30*CONFIG.lookSpeed);
 }finally{input.dispose();globalThis.document=oldDocument;globalThis.window=oldWindow;}
});
