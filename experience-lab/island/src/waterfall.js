import * as T from 'three/webgpu';
import {color,mix,sin,time,uv,smoothstep} from 'three/tsl';
import {height,rand} from './land.js';
function mistTexture(){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),grad=g.createRadialGradient(32,32,1,32,32,32);
 grad.addColorStop(0,'rgba(239,249,241,.76)');grad.addColorStop(.4,'rgba(239,249,241,.32)');grad.addColorStop(1,'rgba(239,249,241,0)');g.fillStyle=grad;g.fillRect(0,0,64,64);return new T.CanvasTexture(c);
}
export function waterfall(scene){
 const path=z=>-43+Math.sin((z+17)*.085)*2.4;
 const verts=[],indices=[],uvs=[],N=128;
 for(let i=0;i<=N;i++){const t=i/N,z=-34+t*61,x=path(z),width=1.15+Math.sin(t*5)*.4+(t>.73?(t-.73)*4:0);
  for(let j=0;j<=6;j++){const xx=x+(j/6-.5)*width*2;verts.push(xx,height(xx,z)+.13,z);uvs.push(j/6,t*8);}
  if(i)for(let j=0;j<6;j++){const a=(i-1)*7+j,b=i*7+j;indices.push(a,b,a+1,a+1,b,b+1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();
 const mat=new T.MeshBasicNodeMaterial({side:T.DoubleSide});
 const coord=uv(),flow=sin(coord.x.mul(42).add(sin(coord.y.mul(2).sub(time.mul(4))).mul(2.3))).mul(.5).add(.5);
 const froth=smoothstep(.5,.95,flow);
 mat.colorNode=mix(color('#36959a'),color('#e1f4e3'),froth.mul(.82).add(.1));
 const ribbon=new T.Mesh(g,mat);scene.add(ribbon);
 const tex=mistTexture(),mists=[];
 for(let i=0;i<24;i++){
  const m=new T.Sprite(new T.SpriteMaterial({map:tex,color:'#e6efe4',transparent:true,opacity:.23,depthWrite:false}));
  scene.add(m);mists.push({m,phase:rand(),dx:(rand()-.5)*5,dz:rand()*3});
 }
 const x=path(-4),y=height(x,-4);
 return {update(t){for(const p of mists){const a=(t*.22+p.phase)%1;p.m.position.set(x+p.dx*a,y+.2+a*3,-4+p.dz*a);p.m.scale.setScalar(1.4+a*3);p.m.material.opacity=Math.sin(a*Math.PI)*.25;}}};
}
