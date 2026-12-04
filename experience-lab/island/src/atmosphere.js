import * as T from 'three/webgpu';
import {color,vec3,vec2,mix,sin,cos,time,positionLocal,positionWorld,cameraPosition,normalize,dot,pow,max,smoothstep,uniform,texture,uv} from 'three/tsl';
import {createNoise3D} from 'simplex-noise';
import {seededRandom} from '../../src/core/random.js';
import {SIZE,SEA,clamp} from './land.js';
const presets=[
 {name:'dorata',sun:[-.66,.24,-.71],horizon:'#d5b88d',zenith:'#397c98',cloud:'#ffe6bd',fog:'#c0b9a2',sunColor:'#ffcf8a',power:3.0,ambient:1.42},
 {name:'giorno',sun:[-.52,.80,-.3],horizon:'#a9d5d9',zenith:'#316eaa',cloud:'#fff9ed',fog:'#abcac9',sunColor:'#fff5da',power:3.5,ambient:1.65},
 {name:'crepuscolo',sun:[.65,.13,-.75],horizon:'#c18e87',zenith:'#29365c',cloud:'#e6b1a3',fog:'#958d9c',sunColor:'#ff9b72',power:2.1,ambient:1.1}
];
function clouds(){
 const w=768,h=384,data=new Uint8Array(w*h*4),n=createNoise3D(seededRandom(147));
 for(let j=0;j<h;j++){const v=j/(h-1),lat=(v-.5)*Math.PI,cy=Math.sin(lat),r=Math.cos(lat);
  for(let i=0;i<w;i++){const a=i/(w-1)*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r;
   const f=n(x*4.4,cy*4.4,z*4.4)*.58+n(x*10,cy*10,z*10)*.24+n(x*23,cy*23,z*23)*.12+n(x*51,cy*51,z*51)*.06;
   const q=clamp((f+.035)*2.1)*clamp(cy*4+0.2);const k=(j*w+i)*4;data[k]=Math.round(q*255);data[k+3]=255;
  }
 }
 const tex=new T.DataTexture(data,w,h);tex.wrapS=T.RepeatWrapping;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
}
export function atmosphere(scene,heights){
 const sunDir=uniform(new T.Vector3()),horizon=uniform(new T.Color()),zenith=uniform(new T.Color()),cloudColor=uniform(new T.Color()),sunTint=uniform(new T.Color());
 const skyMat=new T.MeshBasicNodeMaterial({side:T.BackSide,depthWrite:false,fog:false});
 const d=normalize(positionLocal),elevation=max(d.y,0);
 const sunDot=max(dot(d,sunDir),0);
 const cloud=texture(clouds(),uv().add(vec2(time.mul(.00065),0))).r;
 const sky=mix(horizon,zenith,pow(elevation,.43));
 skyMat.colorNode=mix(sky,cloudColor,cloud.mul(.72)).add(sunTint.mul(pow(sunDot,35)).mul(.45)).add(sunTint.mul(smoothstep(.99965,.99987,sunDot)).mul(3.2));
 const dome=new T.Mesh(new T.SphereGeometry(480,64,32),skyMat);dome.renderOrder=-100;scene.add(dome);
 const light=new T.DirectionalLight(0xffd5a2,3.0);light.castShadow=true;light.shadow.mapSize.set(2048,2048);
 Object.assign(light.shadow.camera,{left:-87,right:87,top:87,bottom:-87,near:1,far:300});light.shadow.bias=-.0002;light.shadow.normalBias=.09;light.shadow.radius=3;
 light.target.position.set(0,0,-8);scene.add(light,light.target);
 const hemi=new T.HemisphereLight(0xcde6ef,0x6a654c,1.5);scene.add(hemi);
 scene.fog=new T.FogExp2(0xc0b9a2,.0045);
 // Onde geometriche e normali analitiche per riflessi e glitter; mappa quota per schiuma costiera.
 const seaMat=new T.MeshBasicNodeMaterial({fog:true});
 const x=positionLocal.x,z=positionLocal.z;
 const phase1=x.mul(.22).add(z.mul(.14)).add(time.mul(1.05)),phase2=x.mul(-.17).add(z.mul(.32)).sub(time.mul(1.3));
 const wave=sin(phase1).mul(.11).add(sin(phase2).mul(.065));
 seaMat.positionNode=positionLocal.add(vec3(0,wave,0));
 const w=positionWorld;
 const a=w.x.mul(.22).add(w.z.mul(.14)).add(time.mul(1.05)),b=w.x.mul(-.17).add(w.z.mul(.32)).sub(time.mul(1.3));
 const ripple=w.x.mul(2.7).add(w.z.mul(1.4)).sub(time.mul(2.4)),ripple2=w.x.mul(-1.9).add(w.z.mul(3.6)).add(time.mul(2.9));
 const normal=normalize(vec3(cos(a).mul(-.10).add(cos(ripple).mul(.08)),1,cos(b).mul(-.11).add(cos(ripple2).mul(.07))));
 const view=normalize(cameraPosition.sub(w));
 const fresnel=pow(max(dot(view,normal).oneMinus(),0),3);
 const reflected=normalize(view.negate().add(normal.mul(dot(view,normal).mul(2))));
 const shine=pow(max(dot(reflected,sunDir),0),100).mul(1.8);
 const h=texture(heights,w.xz.div(SIZE).add(.5)).r.mul(72).sub(12);
 const depth=max(h.negate(),0);
 const shallow=smoothstep(.35,6.5,depth);
 const deep=mix(color('#0b9b91'),color('#164e68'),shallow);
 const foamWave=sin(depth.mul(8).sub(time.mul(1.7)).add(sin(w.x.mul(.9)).mul(.65))).mul(.5).add(.5);
 const foam=smoothstep(.77,.96,foamWave).mul(smoothstep(.1,2.0,depth).oneMinus());
 const base=mix(deep,horizon,fresnel.mul(.80)).add(sunTint.mul(shine));
 seaMat.colorNode=mix(base,color('#d6e8d5'),foam.mul(.75));
 const waterGeo=new T.PlaneGeometry(960,960,192,192);waterGeo.rotateX(-Math.PI/2);
 const ocean=new T.Mesh(waterGeo,seaMat);ocean.position.y=SEA;scene.add(ocean);
 let current=0;
 function set(i){
  current=(i+presets.length)%presets.length;const p=presets[current];
  sunDir.value.set(...p.sun).normalize();horizon.value.set(p.horizon);zenith.value.set(p.zenith);cloudColor.value.set(p.cloud);sunTint.value.set(p.sunColor);
  scene.fog.color.set(p.fog);light.position.copy(sunDir.value).multiplyScalar(145);light.color.set(p.sunColor);light.intensity=p.power;hemi.intensity=p.ambient;
  return p.name;
 }
 set(0);
 return {next:()=>set(current+1),light,dome};
}
