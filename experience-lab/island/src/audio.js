// Audio ambientale originale sintetizzato, con onde, vento e richiami spazializzati.
export function islandAudio(){
 let ctx,master,windGain,seaGain,on=false,last=0;
 function noise(seconds){const b=ctx.createBuffer(1,ctx.sampleRate*seconds,ctx.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=(v+Math.random()*.04-.02)*.98;d[i]=v*3;}return b;}
 function layer(frequency,volume){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise(5);s.loop=true;f.type='lowpass';f.frequency.value=frequency;g.gain.value=volume;s.connect(f).connect(g).connect(master);s.start();return g;}
 async function toggle(){
  if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);windGain=layer(630,.15);seaGain=layer(190,.24);}
  await ctx.resume();on=!on;master.gain.setTargetAtTime(on ? .75 : 0,ctx.currentTime,.25);return on;
 }
 function update(t,position){
  if(!on||!ctx)return;const now=ctx.currentTime,coast=Math.min(1,Math.hypot(position.x,position.z)/92);
  seaGain.gain.setTargetAtTime(.08+coast*.28+Math.sin(t*.31)*.045,now,.4);windGain.gain.setTargetAtTime(.10+Math.min(position.y/50,.2),now,.4);
  if(t-last>4+Math.random()*5){last=t;const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner();o.type='sine';o.frequency.setValueAtTime(1150+Math.random()*650,now);o.frequency.exponentialRampToValueAtTime(680+Math.random()*200,now+.20);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.025,now+.04);g.gain.exponentialRampToValueAtTime(.0001,now+.25);p.pan.value=Math.random()*2-1;o.connect(g).connect(p).connect(master);o.start();o.stop(now+.26);}
 }
 return {toggle,update};
}