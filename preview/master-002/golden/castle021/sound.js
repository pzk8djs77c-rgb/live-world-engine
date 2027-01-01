import {V,xyz,clamp} from './stone.js'
// One-shot envelopes, on the same context and voice counter as 019D.
export function courtSound(){
 const cooldown=new Map(),active=new Set()
 let noise,lastGate
 function dispose(){for(const src of active)src.stop();cooldown.clear();noise=null}
 function update(audio,eye,poses,time,gate){
  const c=audio?.ctx
  if(!c||audio.muted||c.state!=='running'){if(active.size)dispose();return}
  const right=V(1,0,0).applyQuaternion(eye.quaternion)
  function cue(id,p,period,f0,f1,len,gain,wave='noise',radius=19){
   if(time<(cooldown.get(id)??0)||audio.activeVoices>=audio.maxVoices)return
   const rel=V().copy(p).sub(eye.position),d=rel.length()
   if(d>radius)return
   cooldown.set(id,time+period)
   const level=gain*(audio.creatureVolume??1)*(1-d/radius)**2/(1+d*.08)
   if(level<.0005)return
   const pan=c.createStereoPanner?.(),env=c.createGain(),filter=c.createBiquadFilter(),at=c.currentTime
   const src=wave==='noise'?c.createBufferSource():c.createOscillator()
   let freq
   if(wave==='noise'){
    if(!noise){
     noise=c.createBuffer(1,c.sampleRate,c.sampleRate)
     const a=noise.getChannelData(0)
     for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1
    }
    src.buffer=noise;src.loop=true;filter.type='bandpass';filter.Q.value=1.6;freq=filter.frequency
   }else{src.type=wave;freq=src.frequency;filter.frequency.value=f0*3}
   freq.setValueAtTime(f0,at);freq.exponentialRampToValueAtTime(f1,at+len)
   env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(level,at+Math.min(.22,len*.076))
   env.gain.exponentialRampToValueAtTime(.0001,at+len)
   src.connect(filter);filter.connect(env)
   if(pan){pan.pan.value=clamp(rel.normalize().dot(right),-.97,.97);env.connect(pan);pan.connect(c.destination)}
   else env.connect(c.destination)
   active.add(src);audio.activeVoices++
   src.onended=()=>{if(active.delete(src))audio.activeVoices=Math.max(0,audio.activeVoices-1);src.disconnect();filter.disconnect();env.disconnect();pan?.disconnect()}
   src.start(at);src.stop(at+len)
  }
  for(const p of poses){
   if(p.kind!=='knight'||p.inside)continue
   if(p.state==='patrolling'){
    cue(p.id,p.position,.47,510,89,.183,.22)
    cue(p.id+'plate',p.position,1.16,1871,1430,.16,.039,'sine',12)
   }
   if(p.state==='smithing'&&Math.cos(4*time)>.817){
    cue('hammer',xyz(8.456,1.19,-3.49),1.31,982,883,.79,.153,'triangle')
    cue('ring',xyz(8.456,1.19,-3.49),1.31,2182,2154,.53,.053,'sine')
   }
   if(p.state==='training'&&Math.sin(3.25*time)>.64)cue('thud',p.position,1.62,655,155,.34,.15)
  }
  if(lastGate!=null&&Math.abs(lastGate-gate)>.001)cue('gate',xyz(0,3,14),2.18,163,53,1.01,.058,'triangle',32)
  lastGate=gate
  cue('embers',xyz(10,.91,-3.06),.28+.19*Math.sin(time*1.63),2388,480,.32,.067)
  cue('whinny',xyz(-8,2,-3.24),16.7,759,301,1.02,.049,'triangle',16)
  cue('breeze',xyz(0,10,6),2.28,735,234,3.54,.193,'noise',66)
  cue('silk',xyz(0,9,13),1.27,1730,622,.73,.11,'noise',35)
 }
 return {update,dispose}
}
