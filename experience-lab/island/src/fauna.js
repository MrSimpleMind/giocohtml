import * as T from 'three/webgpu';
import {height,rand,terrainSlope} from './land.js';
const mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.82,flatShading:false});
const fur=mat('#a37b50'),light=mat('#d7bd93'),dark=mat('#4b382d'),eye=mat('#201e1b'),feather=mat('#eee5cf'),wingmat=mat('#4b5657'),fishmat=new T.MeshStandardMaterial({color:'#577e81',metalness:.28,roughness:.35});
const sphere=new T.SphereGeometry(1,12,8),cone=new T.ConeGeometry(1,1,9);
function ell(parent,m,x,y,z,sx,sy,sz,rx=0){
 const o=new T.Mesh(sphere,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.x=rx;o.castShadow=true;parent.add(o);return o;
}
function link(parent,m,a,b,r1,r2){
 const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v);
 const o=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),7),m);o.position.copy(v.add(w).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());o.castShadow=true;parent.add(o);return o;
}
function deer(stag){
 const g=new T.Group();ell(g,fur,0,1.12,0,.36,.43,.83);ell(g,light,0,1.05,.47,.29,.35,.37);
 const neck=new T.Group();neck.position.set(0,1.32,-.57);g.add(neck);
 ell(neck,fur,0,.25,-.11,.22,.48,.23,-.33);ell(neck,fur,0,.65,-.27,.22,.23,.37);
 ell(neck,light,0,.55,-.52,.16,.13,.21);ell(neck,dark,0,.58,-.68,.105,.08,.07);
 for(const side of [-1,1]){
  ell(neck,eye,side*.19,.68,-.36,.039,.043,.045);
  const ear=ell(neck,fur,side*.24,.85,-.16,.09,.22,.10);ear.rotation.z=-side*.6;
  ell(neck,light,side*.27,.87,-.19,.045,.13,.05).rotation.z=-side*.6;
  if(stag){
   link(neck,dark,[side*.10,.82,-.23],[side*.21,1.12,-.16],.042,.035);
   link(neck,dark,[side*.21,1.12,-.16],[side*.34,1.45,.01],.035,.022);
   link(neck,dark,[side*.34,1.45,.01],[side*.41,1.66,-.13],.022,.008);
   link(neck,dark,[side*.25,1.23,-.09],[side*.18,1.43,-.35],.026,.008);
   link(neck,dark,[side*.35,1.46,0],[side*.53,1.57,.17],.020,.006);
  }
 }
 const legs=[];for(const x of [-.23,.23])for(const z of [-.50,.51]){
  const pivot=new T.Group();pivot.position.set(x,1.07,z);g.add(pivot);
  ell(pivot,fur,0,-.24,0,.115,.35,.11);const shin=new T.Group();shin.position.y=-.49;pivot.add(shin);
  link(shin,fur,[0,0,0],[0,-.43,.045],.06,.042);ell(shin,dark,0,-.46,.025,.075,.09,.11);legs.push({pivot,shin,phase:(x>0?Math.PI:0)+(z>0?Math.PI:0)});
 }
 const tail=ell(g,light,0,1.32,.81,.11,.14,.25);tail.rotation.x=-.5;
 return {g,neck,legs,tail};
}
function bird(){
 const g=new T.Group();ell(g,feather,0,0,0,.13,.15,.35);ell(g,feather,0,.07,-.29,.10,.11,.13);
 const beak=new T.Mesh(cone,mat('#c4a06a'));beak.scale.set(.05,.18,.05);beak.rotation.x=-Math.PI/2;beak.position.set(0,.05,-.43);g.add(beak);
 const wings=[];
 for(const sign of [-1,1]){
  const pivot=new T.Group();pivot.position.x=sign*.08;g.add(pivot);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,0,-.21,sign*.40,.04,-.16,sign*.98,.03,.13,sign*.65,0,.23,sign*.25,0,.22,0,0,.1],3));geo.setIndex([0,1,5,1,2,3,1,3,4,1,4,5]);geo.computeVertexNormals();
  const material=wingmat.clone();material.side=T.DoubleSide;
  pivot.add(new T.Mesh(geo,material));ell(pivot,feather,sign*.28,0,0,.29,.045,.13);wings.push({pivot,sign});
 }
 return {g,wings};
}
function butterfly(){
 const g=new T.Group(),wings=[],m=new T.MeshBasicMaterial({color:rand()>.5?'#e4ad55':'#a9cfdb',side:T.DoubleSide});
 ell(g,dark,0,0,0,.018,.018,.08);
 for(const s of [-1,1]){const p=new T.Group();g.add(p);ell(p,m,s*.087,0,-.025,.10,.012,.082);ell(p,m,s*.055,0,.065,.067,.01,.067);wings.push({p,s});}
 return {g,wings};
}
export function fauna(scene){
 const deerList=[],birds=[],butterflies=[],fish=[];
 for(let i=0;i<7;i++){
  const d=deer(i===0||i===4),a=i*2.39,cx=i<4?-4:35,cz=i<4?27:-40;
  d.g.scale.setScalar(.9+rand()*.22);scene.add(d.g);deerList.push({...d,a,cx,cz,speed:.07+rand()*.02,r:5+rand()*5});
 }
 for(let i=0;i<18;i++){const b=bird();b.g.scale.setScalar(.78+rand()*.47);scene.add(b.g);birds.push({...b,a:rand()*6.28,r:24+rand()*45,y:18+rand()*17,speed:.12+rand()*.09});}
 for(let i=0;i<27;i++){const b=butterfly();scene.add(b.g);butterflies.push({...b,x:5+rand()*33,z:20+rand()*35,a:rand()*6.28});}
 // Cetacei stilizzati in superficie, due coppie di pinne e una coda animata.
 for(let i=0;i<5;i++){
  const g=new T.Group();ell(g,fishmat,0,0,0,.48,.50,1.45);ell(g,fishmat,0,-.04,-1.33,.24,.20,.49);
  const fin=new T.Mesh(cone,fishmat);fin.scale.set(.35,.76,.53);fin.position.set(0,.59,.22);fin.rotation.x=-.35;g.add(fin);
  for(const s of [-1,1]){const f=ell(g,fishmat,s*.42,-.22,.19,.58,.075,.23);f.rotation.z=s*.35;f.rotation.y=s*.35;}
  const tail=new T.Group();tail.position.z=1.34;g.add(tail);for(const s of [-1,1])ell(tail,fishmat,s*.47,0,.3,.56,.07,.29);
  scene.add(g);fish.push({g,tail,a:i*1.20});
 }
 let elapsed=0;
 function update(t,dt){
  elapsed+=dt;
  for(const d of deerList){
   const a=d.a+t*d.speed,x=d.cx+Math.cos(a)*d.r,z=d.cz+Math.sin(a)*d.r,y=height(x,z);
   d.g.position.set(x,y+.02,z);d.g.rotation.y=Math.atan2(Math.sin(a),-Math.cos(a));
   const gait=t*3.2+d.a;for(const l of d.legs){l.pivot.rotation.x=Math.sin(gait+l.phase)*.24;l.shin.rotation.x=Math.max(0,Math.sin(gait+l.phase+.55))*.27;}
   d.neck.rotation.x=.12+Math.sin(t*.6+d.a)*.17;d.tail.rotation.y=Math.sin(t*3+d.a)*.26;
  }
  for(const b of birds){
   const a=b.a+t*b.speed,x=Math.cos(a)*b.r,z=Math.sin(a)*b.r-14;
   b.g.position.set(x,Math.max(b.y+Math.sin(t*.8+b.a)*2,height(x,z)+7),z);b.g.rotation.y=Math.atan2(Math.sin(a),-Math.cos(a));b.g.rotation.z=.10;
   const flap=Math.sin(t*4.8+b.a)*(.40+.23*Math.sin(t*.65+b.a));for(const w of b.wings)w.pivot.rotation.z=w.sign*flap;
  }
  for(const b of butterflies){const a=t*.7+b.a,x=b.x+Math.sin(a)*1.6,z=b.z+Math.cos(a*1.2)*1.7;
   b.g.position.set(x,height(x,z)+.9+Math.sin(a*2)*.32,z);b.g.rotation.y=-a;for(const w of b.wings)w.p.rotation.z=w.s*Math.sin(t*18+b.a)*.9;}
  for(const f of fish){const a=f.a+t*.16,x=Math.cos(a)*116,z=Math.sin(a)*116;
   const jump=Math.max(0,Math.sin(t*.8+f.a))**8;
   f.g.position.set(x,-.75+jump*1.95,z);f.g.rotation.y=Math.atan2(Math.sin(a),-Math.cos(a));f.g.rotation.x=Math.cos(t*.8+f.a)*jump*.55;f.tail.rotation.x=Math.sin(t*5+f.a)*.24;}
 }
 update(0,0);return {update,counts:{deer:deerList.length,birds:birds.length,butterflies:butterflies.length,dolphins:fish.length}};
}
