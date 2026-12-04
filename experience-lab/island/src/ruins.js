import * as T from 'three/webgpu';
import {height,textureCanvas,rand} from './land.js';
export function ruins(scene){
 const cx=18,cz=-15,y=8.5,obstacles=[];
 const tex=textureCanvas('stone',8);tex.repeat.set(1,1);
 const stone=new T.MeshStandardMaterial({color:0xffffff,map:tex,roughness:.94});
 const shadowStone=new T.MeshStandardMaterial({color:'#766e58',map:tex,roughness:1});
 const bronze=new T.MeshStandardMaterial({color:'#4c7968',metalness:.65,roughness:.55});
 const moss=new T.MeshStandardMaterial({color:'#526d36',roughness:1,flatShading:true});
 const blocks=[],debris=[],vines=[];
 const cube=new T.BoxGeometry(1,1,1),rock=new T.DodecahedronGeometry(1,0),dummy=new T.Object3D();
 const shades=['#c2b59b','#b2a58c','#a69b83','#d0c2a4','#968e79','#b9ac92'];
 function block(x,yy,z,w,h,d,ry=0,rx=0,rz=0){blocks.push({p:[x,yy,z],s:[w,h,d],r:[rx,ry,rz],c:shades[Math.floor(rand()*shades.length)]});}
 function mesh(g,m,x,yy,z){const obj=new T.Mesh(g,m);obj.position.set(x,yy,z);obj.castShadow=true;obj.receiveShadow=true;scene.add(obj);return obj;}
 function collider(x,z,r){obstacles.push({x,z,r});}
 // Piazza lastricata, gradini, mosaico e frammenti.
 for(let iz=-5;iz<=5;iz++)for(let ix=-6;ix<=6;ix++){const x=cx+ix*1.65,z=cz+iz*1.65;block(x,y+.045+rand()*.018,z,1.62,.12,1.62,0,0,(rand()-.5)*.008);}
 for(let step=0;step<4;step++)block(cx,y+.1+step*.18,cz+11-step*.64,10.5,.19,.68);
 function column(x,z,h=6.9){
  const floor=y+.15;block(x,floor+.21,z,1.55,.42,1.55);
  mesh(new T.CylinderGeometry(.57,.73,.32,16),shadowStone,x,floor+.52,z);
  const shaftH=h-.9,segments=Math.max(2,Math.round(shaftH/.88));
  for(let j=0;j<segments;j++){
   const a=j/segments,b=(j+1)/segments,r1=.49-.07*a,r2=.49-.07*b;
   const g=new T.CylinderGeometry(r2,r1,shaftH/segments-.025,16,1);
   const p=g.attributes.position;
   for(let k=0;k<p.count;k++){const phi=Math.atan2(p.getZ(k),p.getX(k));const f=1-.065*(.5+.5*Math.cos(phi*16));p.setX(k,p.getX(k)*f);p.setZ(k,p.getZ(k)*f);}g.computeVertexNormals();
   mesh(g,stone,x,floor+.68+(j+.5)*shaftH/segments,z);
  }
  if(h>5){mesh(new T.CylinderGeometry(.68,.45,.32,16),stone,x,floor+h-.12,z);block(x,floor+h+.10,z,1.45,.32,1.45);}
  collider(x,z,.67);
 }
 for(let i=0;i<6;i++){
  const z=cz-8+i*3.1;
  column(cx-8.3,z,i===4?3.2:i===1?5.0:7.1);
  column(cx+8.3,z,i===2?2.8:i===5?4.3:7.1);
  if(i<5&&i!==1)block(cx-8.3,y+7.61,z+1.55,1.45,.69,3.0);
  if(i<5&&i!==2&&i!==4)block(cx+8.3,y+7.61,z+1.55,1.45,.69,3.0);
 }
 function arch(x,z,span,rise,angle=0){
  const u=(s,t)=>[x+Math.cos(angle)*s+Math.sin(angle)*t,z+Math.sin(angle)*s-Math.cos(angle)*t];
  const r=span/2,base=y+.2,pillar=rise-r;
  for(const s of [-r,r]){
   const [px,pz]=u(s,0);
   for(let j=0;j<Math.ceil(pillar/.65);j++)block(px,base+(j+.5)*pillar/Math.ceil(pillar/.65),pz,.85,pillar/Math.ceil(pillar/.65)-.025,1.1,angle);
   collider(px,pz,.60);
  }
  for(let i=0;i<15;i++){
   const a=(i+.5)*Math.PI/15,[px,pz]=u(Math.cos(a)*r,0);
   // I blocchi radiali seguono l'arco senza asset esterni.
   const q=new T.Mesh(new T.BoxGeometry(Math.PI*r/15+.065,.76,1.12),stone);
   q.position.set(px,base+pillar+Math.sin(a)*r,pz);
   q.rotation.order='YXZ';q.rotation.y=-angle;q.rotation.z=a-Math.PI/2;q.castShadow=q.receiveShadow=true;scene.add(q);
  }
 }
 arch(cx,cz-8.9,5.1,6.5);arch(cx,cz+8.5,6.2,6.7);
 // Muro posteriore parzialmente crollato, assise sfalsate.
 for(let row=0;row<8;row++)for(let i=0;i<12;i++){
  const x=cx-9.6+i*1.6+(row%2)*.75,z=cz-11.2;
  if(Math.abs(x-cx)<3.15||row>4&&i>8||row>5&&i<3||rand()<.04)continue;
  block(x,y+.40+row*.63,z,1.53,.61,.8+(rand()-.5)*.13,0,0,(rand()-.5)*.025);
  if(row===0)collider(x,z,.78);
 }
 // Socle central et anneaux de bronze.
 block(cx,y+.35,cz,3.2,.70,3.2);block(cx,y+.84,cz,2.3,.28,2.3);collider(cx,cz,1.45);
 const ring=mesh(new T.TorusGeometry(1.02,.075,10,64),bronze,cx,y+2.35,cz);ring.rotation.y=.35;
 const ring2=mesh(new T.TorusGeometry(.8,.055,10,48),bronze,cx,y+2.35,cz);ring2.rotation.x=Math.PI*.45;
 const core=mesh(new T.IcosahedronGeometry(.35,1),new T.MeshStandardMaterial({color:'#d6c18a',metalness:.55,roughness:.28}),cx,y+2.35,cz);
 // Detriti, colonne cadute e rampicanti.
 for(let i=0;i<360;i++){
  const a=rand()*6.28,r=10+rand()*11,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,s=.09+rand()**2*.85;
  debris.push({p:[x,height(x,z)+s*.23,z],s:[s*(.8+rand()),s*.55,s],r:[rand(),rand()*6.28,rand()],c:shades[i%shades.length]});
 }
 const fallen=mesh(new T.CylinderGeometry(.46,.52,3.7,16),stone,cx-5.3,y+.55,cz+5.7);fallen.rotation.z=Math.PI/2-.16;fallen.rotation.y=.48;
 for(const x of [cx-8.3,cx+8.3])for(const z of [cz-8,cz-1.8,cz+4.4]){
  for(let j=0;j<42;j++){const a=j*.35+rand()*.28,h=j*.12;vines.push({p:[x+Math.cos(a)*.54,y+.35+h,z+Math.sin(a)*.54],s:[.21+rand()*.12,.16,.13],r:[rand(),a,rand()],c:'#ffffff'});}
 }
 function inst(g,m,data){const o=new T.InstancedMesh(g,m,data.length);data.forEach((b,i)=>{dummy.position.set(...b.p);dummy.scale.set(...b.s);dummy.rotation.set(...b.r);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,new T.Color(b.c));});o.castShadow=o.receiveShadow=true;scene.add(o);}
 inst(cube,stone,blocks);inst(rock,stone,debris);inst(rock,moss,vines);
 return {obstacles,update(dt){ring2.rotation.y+=dt*.10;core.rotation.y+=dt*.12;}};
}
