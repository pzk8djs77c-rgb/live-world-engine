// Original sound design. Share the 019D gesture-unlocked context and budget.
export function acoustics(){
 let ctx,out,pan,delay,feedback,noise,last,breathe=0,flap=0,chime=0,roar=0,clink=0
 const active=new Set()
 function start(c){
  ctx=c;out=c.createGain();out.gain.value=0;pan=c.createStereoPanner?.();if(pan){out.connect(pan);pan.connect(c.destination)}else out.connect(c.destination)
  delay=c.createDelay(.8);delay.delayTime.value=.27
  feedback=c.createGain();feedback.gain.value=.29
  out.connect(delay);delay.connect(feedback);feedback.connect(delay);feedback.connect(c.destination)
  noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate)
  const a=noise.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 }
 function play(audio,hz,end,length,volume,type='lowpass'){
  if(audio.activeVoices>=audio.maxVoices)return
  const t=ctx.currentTime,env=ctx.createGain(),filter=ctx.createBiquadFilter()
  const tone=type==='sine'||type==='triangle'
  const source=tone?ctx.createOscillator():ctx.createBufferSource()
  if(tone){source.type=type;filter.type='lowpass';filter.frequency.value=hz*3}
  else {source.buffer=noise;source.loop=true;filter.type=type;filter.Q.value=1.8}
  const freq=tone?source.frequency:filter.frequency
  freq.setValueAtTime(hz,t);freq.exponentialRampToValueAtTime(end,t+length)
  env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(volume,t+length*(tone?.09:.27));env.gain.exponentialRampToValueAtTime(.0001,t+length)
  source.connect(filter);filter.connect(env);env.connect(out)
  audio.activeVoices++;active.add(source)
  source.onended=()=>{if(active.delete(source))audio.activeVoices=Math.max(0,audio.activeVoices-1);source.disconnect();filter.disconnect();env.disconnect()}
  source.start(t);source.stop(t+length+.02)
 }
 function update(audio,state,t,near,inside,side=0,actor){
  if(!audio?.ctx||audio.ctx.state!=='running')return
  if(!ctx)start(audio.ctx)
  pan?.pan.setTargetAtTime(side,ctx.currentTime,.11)
  const silent=audio.muted||near<=0||audio.creatureVolume===0
  out.gain.setTargetAtTime(silent?0:near*(audio.creatureVolume??1),ctx.currentTime,.085)
  if(silent)return
  if(state==='sleeping'&&t>=breathe){
   play(audio,390,95,2.46,.21);play(audio,67,48,1.96,.053,'sine');breathe=t+4.55
  }
  if(state!==last&&['waking','threatening','exiting_cave'].includes(state)&&t>roar){
   play(audio,94,43,2.04,.086,'triangle');play(audio,554,159,1.84,.17);roar=t+11
  }
  if(actor?.launch&&actor.wash>.16&&t>flap){
   play(audio,988,62,.94,.46);play(audio,83,35,.63,.094,'sine');flap=t+1.02
  }else if(!actor?.launch&&['flying','taking_off','landing'].includes(state)&&t>flap&&(actor?.flap??1)>.25){play(audio,710,93,.83,.26*(actor?.flap??1));flap=t+1/(actor?.frequency||.76)}
  if(actor?.settle>.27&&t>clink){
   play(audio,2455,2304,.31,.033,'sine');play(audio,3159,2854,.22,.022,'sine');clink=t+.29
  }
  if(inside&&t>chime){
   play(audio,1620,1520,.51,.029,'sine');play(audio,2312,2224,.72,.012,'sine');chime=t+8.64
  }
  last=state
 }
 function dispose(){
  for(const a of active)a.stop()
  for(const a of [out,pan,delay,feedback])a?.disconnect()
  ctx=out=delay=feedback=noise=null
 }
 return {update,dispose}
}
