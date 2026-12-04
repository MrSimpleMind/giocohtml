// Nessun MP3: rumore filtrato, sintetizzatore e inviluppi sono generati localmente.
export function createAudio() {
  let context, master, enabled = false;
  async function toggle() {
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw new Error('Web Audio non supportato.');
      context = new Audio();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      const buffer = context.createBuffer(1, context.sampleRate*3, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i=0;i<data.length;i++) data[i] = Math.random()*2-1;
      const wind = context.createBufferSource();
      wind.buffer = buffer; wind.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 340;
      const windGain = context.createGain(); windGain.gain.value = 0.24;
      wind.connect(filter).connect(windGain).connect(master); wind.start();
      const drone = context.createOscillator(), droneGain = context.createGain();
      drone.type = 'sine'; drone.frequency.value = 55; droneGain.gain.value = 0.055;
      drone.connect(droneGain).connect(master); drone.start();
    }
    await context.resume();
    enabled = !enabled;
    master.gain.setTargetAtTime(enabled ? 0.65 : 0, context.currentTime, 0.12);
    return enabled;
  }
  function ping() {
    if (!enabled || !context || context.state !== 'running') return;
    const oscillator = context.createOscillator(), envelope = context.createGain();
    const t=context.currentTime;
    oscillator.type='sine'; oscillator.frequency.setValueAtTime(420,t);
    oscillator.frequency.exponentialRampToValueAtTime(100,t+0.22);
    envelope.gain.setValueAtTime(0.13,t);
    envelope.gain.exponentialRampToValueAtTime(0.001,t+0.24);
    oscillator.connect(envelope).connect(master); oscillator.start(t); oscillator.stop(t+0.25);
  }
  return {toggle,ping,dispose(){if(context) context.close().catch(()=>{});}};
}
