import * as T from 'three/webgpu';
import {positionLocal,positionWorld,vec3,sin,time} from 'three/tsl';
import {height,terrainSlope,rand,pathCenter,noise,smooth} from './land.js';
function batch(scene,geometry,material,items,shadow=true){
 if(!items.length)return null;
 const mesh=new T.InstancedMesh(geometry,material,items.length),o=new T.Object3D();
 items.forEach((v,i)=>{o.position.set(...v.p);o.rotation.set(...(v.r||[0,0,0]));o.scale.set(...v.s);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);if(v.c)mesh.setColorAt(i,new T.Color(v.c));});
 mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=shadow;mesh.receiveShadow=shadow;scene.add(mesh);return mesh;
}
function item(x,y,z,sx,sy,sz,ry=0,c,rx=0,rz=0){return {p:[x,y,z],s:[sx,sy,sz],r:[rx,ry,rz],c};}
function palmGeometry(){
 const verts=[],colors=[],indices=[],green=new T.Color('#486e36'),tip=new T.Color('#a1b85d');
 for(let k=0;k<11;k++){
  const a=k*Math.PI*2/11+rand()*.22,len=2.7+rand()*.9;const start=verts.length/3;
  for(let i=0;i<=12;i++){
   const t=i/12,r=t*len,y=Math.sin(t*Math.PI)*.82-t*t*.88,w=Math.sin(t*Math.PI)*.31+.015;
   for(const side of [-1,0,1]){
    verts.push(Math.cos(a)*r+Math.sin(a)*w*side,y-(side? .13*Math.sin(t*Math.PI):0),Math.sin(a)*r-Math.cos(a)*w*side);
    const c=green.clone().lerp(tip,t*.75);colors.push(c.r,c.g,c.b);
   }
   if(i){const q=start+i*3;indices.push(q-3,q,q-2,q-2,q,q+1,q-2,q+1,q-1,q-1,q+1,q+2);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function grassGeometry(){
 const v=[],idx=[];for(let j=0;j<5;j++){const a=j*Math.PI*2/5,len=.45+rand()*.44,w=.04+rand()*.035,b=v.length/3;
 v.push(-Math.sin(a)*w,0,Math.cos(a)*w,Math.sin(a)*w,0,-Math.cos(a)*w,Math.cos(a)*.12,len*.62,Math.sin(a)*.12,Math.cos(a)*.28,len,Math.sin(a)*.28);idx.push(b,b+1,b+2,b+1,b+3,b+2);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function flora(scene){
 const trunks=[],crowns=[],branches=[],leaves=[],rocks=[],grass=[],flowers=[],ferns=[];
 const bark=new T.MeshStandardMaterial({color:'#726048',roughness:1}),leaf=new T.MeshStandardMaterial({color:0xffffff,roughness:.85,flatShading:true});
 const stone=new T.MeshStandardMaterial({color:0xffffff,roughness:.94,flatShading:true});
 function valid(x,z,margin=0){
  const y=height(x,z);return y>1.3&&y<29&&terrainSlope(x,z)<.70&&Math.hypot(x-18,z+15)>23+margin&&!(z<76&&z>-33&&Math.abs(x-pathCenter(z))<3+margin)&&!(x>-53&&x<-30&&z>-28&&z<27);
 }
 for(let i=0;i<3400;i++){
  const x=(rand()-.5)*220,z=(rand()-.5)*220,y=height(x,z);
  if(!valid(x,z,1)||noise(x*.043,z*.043)<-.22)continue;
  if(y<6.2||rand()<.25){
   if(crowns.length>=310)continue;
   const s=.62+rand()*.9,angle=rand()*6.28,lean=(rand()-.5)*.24,h=4.8*s;
   trunks.push(item(x,y+h/2,z,.17*s,h,.17*s,angle,'#8e7860',0,lean));
   crowns.push(item(x-Math.sin(lean)*h*.5,y+h,z,s,s,s,angle));
  }else{
   if(branches.length>=460)continue;
   const s=.6+rand()*1.2,h=3.1*s,angle=rand()*6.28;
   branches.push(item(x,y+h*.5,z,.27*s,h,.27*s,angle,'#74604b'));
   for(let j=0;j<4;j++){const a=angle+j*1.57,rr=j?1.0*s:0;const k=.8+rand()*.4;leaves.push(item(x+Math.cos(a)*rr,y+h+(j===0?1.2:.25)*s,z+Math.sin(a)*rr,1.8*s*k,1.45*s*k,1.7*s*k,a,['#3d6138','#597d45','#6f9051','#385b3d'][j]));}
  }
 }
 for(let i=0;i<1750;i++){
  const x=(rand()-.5)*245,z=(rand()-.5)*245,y=height(x,z);
  if(y<-.2||y>36||Math.hypot(x-18,z+15)<19||Math.abs(x-pathCenter(z))<2.8&&z>-32&&z<80)continue;
  if(rand()>.36&&terrainSlope(x,z)<.5&&y>2.5)continue;
  const s=.25+rand()**3*3.1;rocks.push(item(x,y+s*.17,z,s*(.7+rand()),s*(.45+rand()*.6),s*(.7+rand()),rand()*6.28,['#887e69','#6f7465','#b0aa96','#7c806d'][i%4],rand()*.35,rand()*.4));
 }
 for(let i=0;i<48000&&grass.length<15500;i++){
  const x=(rand()-.5)*210,z=(rand()-.5)*210,y=height(x,z);
  if(!valid(x,z)||noise(x*.095,z*.095)<-.34||y>23)continue;
  const s=.40+rand()*.88;grass.push(item(x,y-.04,z,s,s,s,rand()*6.28,['#708d43','#a4a955','#536d38','#8e9d54','#c0b66a'][i%5]));
  if(i%41===0)flowers.push(item(x,y+s*.43,z,.10,.12,.10,0,['#f9e2a2','#f1b6a1','#bca6e3','#e9eee2'][i%4]));
  if(i%150===0)ferns.push(item(x,y+.22,z,.26,.26,.26,rand()*6.28));
 }
 const trunkGeo=new T.CylinderGeometry(.65,1,1,7,5);const p=trunkGeo.attributes.position;
 for(let i=0;i<p.count;i++){const y=p.getY(i);const f=1+.07*Math.sin((y+.5)*Math.PI*10);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f);}trunkGeo.computeVertexNormals();
 const palmMat=new T.MeshStandardNodeMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8});
 // Piccola oscillazione procedurale nella geometria locale.
 palmMat.positionNode=positionLocal.add(vec3(sin(time.mul(1.1).add(positionLocal.x)).mul(.05).mul(positionLocal.x),sin(time.mul(1.4).add(positionLocal.z)).mul(.045).mul(positionLocal.z),0));
 const grassMat=new T.MeshStandardNodeMaterial({side:T.DoubleSide,roughness:1,color:0xffffff});
 grassMat.positionNode=positionLocal.add(vec3(sin(time.mul(1.7).add(positionLocal.x.mul(3))).mul(positionLocal.y).mul(.15),0,0));
 batch(scene,trunkGeo,bark,trunks);batch(scene,palmGeometry(),palmMat,crowns);
 batch(scene,new T.CylinderGeometry(.58,1,1,7),bark,branches);
 batch(scene,new T.IcosahedronGeometry(1,1),leaf,leaves);
 batch(scene,new T.DodecahedronGeometry(1,1),stone,rocks);
 const grasses=batch(scene,grassGeometry(),grassMat,grass,false);
 batch(scene,new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),flowers,false);
 batch(scene,palmGeometry(),palmMat,ferns,false);
 return {grasses,count:trunks.length+branches.length,grassCount:grass.length,setQuality(low){if(grasses)grasses.count=low?Math.floor(grass.length*.43):grass.length;}};
}
