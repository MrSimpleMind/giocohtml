import * as T from 'three/webgpu';
import {createNoise2D} from 'simplex-noise';
import {seededRandom} from '../../src/core/random.js';

export const SEED=8202604,SIZE=280,SEA=0;
export const rand=seededRandom(SEED);
const n=createNoise2D(seededRandom(SEED));
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const gauss=(x,z,cx,cz,sx,sz)=>Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2));
export function noise(x,z){return n(x,z);}
function coast(x,z){
 const a=Math.atan2(z,x),r=Math.hypot(x*.97,z*1.03);
 const radius=108+11*Math.sin(a*3+0.6)+8*Math.cos(a*5-1.1)+5*Math.sin(a*9);
 return radius-r;
}
export function pathCenter(z){return 20+8*Math.sin(z*.038);}
export function height(x,z){
 const d=coast(x,z), island=smooth(-13,15,d), inland=smooth(2,34,d);
 let y=d*.24;
 y=lerp(y,2.4+inland*4.4,island);
 y+=inland*(3.4*n(x*.025,z*.025)+1.4*n(x*.065,z*.065)+.48*n(x*.19,z*.19));
 y+=inland*(27*gauss(x,z,-48,-37,29,30)+13*gauss(x,z,48,-53,33,24)+9*gauss(x,z,2,-77,23,20));
 const cliff=gauss(x,z,-43,-20,15,28)*(1-smooth(-11,-5,z))*9;
 y+=inland*cliff;
 // Laguna interna e ampia spiaggia di ingresso; le forme sono continue.
 y=lerp(y,-1.7,gauss(x,z,47,37,21,28)*.93);
 y=lerp(y,1.4,gauss(x,z,25,74,19,23)*.75);
 const plaza=smooth(20,12,Math.hypot((x-18)*.9,(z+15)*1.1));
 y=lerp(y,8.5,plaza);
 // Percorso sabbioso, con terreno localmente più regolare.
 const path=gauss(x,z,pathCenter(z),z,2.4,1)*smooth(77,61,z)*smooth(-32,-22,z);
 y=lerp(y,y-.25,path*.45);
 return y;
}
export function terrainSlope(x,z){
 const h=height(x,z);return Math.max(Math.abs(height(x+.8,z)-h),Math.abs(height(x,z+.8)-h))/.8;
}
export function textureCanvas(kind,seed=1){
 const r=seededRandom(seed),canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const c=canvas.getContext('2d');const image=c.createImageData(256,256);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const k=(y*256+x)*4;
   const coarse=n(x/32+seed,y/32),fine=n(x/7,y/7+seed),grain=r()-.5;
   let v=kind==='stone'?175+32*coarse+18*fine+33*grain:215+12*coarse+10*fine+30*grain;
   image.data[k]=clamp(v,0,255);image.data[k+1]=clamp(v*(kind==='stone'?.96:1),0,255);image.data[k+2]=clamp(v*(kind==='stone'?.88:.95),0,255);image.data[k+3]=255;
 }
 c.putImageData(image,0,0);
 if(kind==='stone'){c.strokeStyle='#4b4a4030';c.lineWidth=1;for(let i=0;i<30;i++){let x=r()*256,y=r()*256;c.beginPath();c.moveTo(x,y);for(let j=0;j<4;j++){x+=(r()-.5)*25;y+=r()*13;c.lineTo(x,y);}c.stroke();}}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}
export function terrain(scene){
 const g=new T.PlaneGeometry(SIZE,SIZE,256,256);g.rotateX(-Math.PI/2);
 const p=g.attributes.position,colors=[],c=new T.Color(),tmp=new T.Color();
 const sand=new T.Color('#d7ba82'),grass=new T.Color('#638248'),dark=new T.Color('#354e3c'),rock=new T.Color('#807b68'),top=new T.Color('#a5a18e'),sea=new T.Color('#526f68'),path=new T.Color('#c6ad7a');
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),h=height(x,z),sl=terrainSlope(x,z);p.setY(i,h);
   c.copy(sea).lerp(sand,smooth(-3,.5,h)).lerp(grass,smooth(1.7,4.7,h));
   c.lerp(dark,smooth(-.2,.7,n(x*.045,z*.045))*.62*smooth(3,7,h));
   c.lerp(rock,Math.max(smooth(.50,1.28,sl),smooth(21,32,h))*.92);
   c.lerp(top,smooth(30,40,h)*.65);
   const trail=Math.exp(-(((x-pathCenter(z))/1.85)**2))*smooth(79,67,z)*smooth(-32,-18,z);
   c.lerp(path,trail*.88);
   c.multiplyScalar(.86+.20*(n(x*.7,z*.7)*.5+.5)+.07*(n(x*2,z*2)*.5+.5));
   colors.push(c.r,c.g,c.b);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const detail=textureCanvas('ground',4);detail.repeat.set(58,58);
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,map:detail,roughness:.96}));
 m.receiveShadow=true;scene.add(m);
 // Mappa di quota codificata nella texture: shader acqua conosce la profondità locale.
 const N=256,data=new Uint8Array(N*N*4);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const h=height((i/(N-1)-.5)*SIZE,(j/(N-1)-.5)*SIZE),k=(j*N+i)*4;data[k]=Math.round(clamp((h+12)/72)*255);data[k+3]=255;}
 const heights=new T.DataTexture(data,N,N);heights.minFilter=heights.magFilter=T.LinearFilter;heights.needsUpdate=true;
 return {mesh:m,heights};
}
export function locate(x,z){
 if(Math.hypot(x-18,z+15)<24)return 'Il santuario di Aeolia';
 if(x<-22&&z<5&&z>-40)return 'La cascata dei venti';
 if(x<-20&&z<-28)return 'La dorsale di pietra';
 if(x>26&&z>13&&z<60)return 'La laguna di giada';
 if(z>52)return 'La baia di Eos';
 if(z<-55)return 'Il promontorio del cielo';
 return 'La foresta delle origini';
}
