// Procedural accents complement the continuous nature, river, rain and hearth
// beds in sound249. Use only the context unlocked by the 019D gesture handler.
import {world} from '../world255.js'
import {ground} from '../world019/lattice020.js'
import {journey} from '../trader268.js'
import {xyz} from '../castle021/stone.js'
import {rng,clamp} from '../lair021/atelier.js'
const {hypot,sin,max,min}=Math
const woods=[[-441,-343],[0,-4],[-355,119],[484,-350],[340,16],world(-32,31.6)].map(([x,z])=>({x,z,y:ground(x,z)+6}))
const bell=xyz(0,27,-8)
export function field(point,eye,radius){
 const e=eye.position,dx=point.x-e.x,dz=point.z-e.z,dy=(point.y??ground(point.x,point.z)+1)-e.y
 const d=hypot(dx,dy,dz),basis=eye.matrixWorld.elements
 return {level:clamp(1-d/radius)**2,pan:clamp((basis[0]*dx+basis[1]*dy+basis[2]*dz)/max(5,d),-.94,.94)}
}
export function soundscape(audio){
 let noise,master,ctx,last=-1,stormSince=null,contact,bed
 const active=new Set(),cooldown=new Map(),rand=rng(621)
 const levels=globalThis.document?.querySelectorAll('.mix input[type="range"]')
 const level=i=>levels?.[i]?Number(levels[i].value)/100:.62
 function start(){
  ctx=audio.ctx
  master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=rand()*2-1
 }
 function voice(kind,hz,end,seconds,volume,point,radius,channel=1,loop=false){
  if(active.size>=3||audio.activeVoices>=audio.maxVoices)return
  const side=ctx.createStereoPanner?.(),gain=ctx.createGain(),filter=ctx.createBiquadFilter(),env=ctx.createGain()
  const t=ctx.currentTime,isNoise=kind==='noise',src=isNoise?ctx.createBufferSource():ctx.createOscillator()
  if(isNoise){
   src.buffer=noise;src.loop=true
   filter.type='bandpass';filter.Q.value=hz<300?.64:1.55
  }else{
   src.type=kind
   filter.type='lowpass';filter.frequency.value=min(16000,hz*4.5)
  }
  const pitch=isNoise?filter.frequency:src.frequency
  pitch.setValueAtTime(hz,t)
  if(!loop)pitch.exponentialRampToValueAtTime(end,t+seconds*.85)
  gain.gain.value=0
  if(loop)env.gain.value=volume
  else{
   env.gain.setValueAtTime(.0001,t)
   env.gain.exponentialRampToValueAtTime(volume,t+min(.19,seconds*.135))
   env.gain.exponentialRampToValueAtTime(.0001,t+seconds)
  }
  src.connect(filter);filter.connect(env);env.connect(gain)
  if(side){gain.connect(side);side.connect(master)}else gain.connect(master)
  const v={point,radius,channel,src,side,gain,filter,loop,weight:1}
  function release(){
   if(!active.delete(v))return
   audio.activeVoices=max(0,audio.activeVoices-1)
   src.disconnect();filter.disconnect();env.disconnect();gain.disconnect();side?.disconnect()
  }
  v.release=src.onended=release
  active.add(v);audio.activeVoices++
  src.start(t)
  if(!loop)src.stop(t+seconds+.015)
  return v
 }
 function dispose(){
  for(const v of active){v.src.stop();v.release()}
  master?.disconnect();master=noise=ctx=bed=contact=null
  last=-1;stormSince=null;cooldown.clear()
 }
 function update(s,season,night,eye,focus,actors=[]){
  if(!audio.ctx||audio.ctx.state!=='running')return
  const t=audio.ctx.currentTime
  if(audio.muted||s.paused||globalThis.document?.hidden){
   if(master){master.gain.setTargetAtTime(0,t,.029);if(bed){bed.src.stop(t+.18);bed=null}}
   return
  }
  if(t-last<.055)return
  last=t
  if(!ctx)start()
  master.gain.setTargetAtTime(1,t,.08)
  const time=(s.day+s.dayFraction)*60
  const nearest=items=>{
   let best,d=Infinity
   for(const a of items){
    const dist=hypot(a.x-eye.position.x,a.z-eye.position.z)
    if(dist<d){best=a;d=dist}
   }
   return best
  }
  function cue(id,p,radius,period,kind,a,b,len,volume,channel=1){
   if(!p||t<(cooldown.get(id)??0)||field(p,eye,radius).level<.016||level(channel)<=0)return
   if(['roar','flight','hoof','axle','crunch','murmur','warning','dawn','crickets'].includes(id)){
    volume*=audio.creatureVolume??1
    if(!volume)return
   }
   if(voice(kind,a,b,len,volume,p,radius,channel))cooldown.set(id,t+period)
  }
  const gust=.62+.24*sin(time*.71)+.14*sin(time*.29)
  const trees=nearest(woods),wet=s.weather==='Буря'&&season.snow<.51
  const air=field(trees,eye,76).level
  if(air>.012&&!bed&&audio.activeVoices<audio.maxVoices-2)bed=voice('noise',650,650,0,.135,trees,76,0,true)
  if(bed){
   bed.point=trees;bed.weight=gust
   bed.filter.frequency.setTargetAtTime(440+615*gust,t,.33)
   if(air<.001){bed.gain.gain.setTargetAtTime(0,t,.09);bed.src.stop(t+.38);bed=null}
  }
  if(!wet&&night<.22&&s.dayFraction<.185){
   cue('dawn',trees,70,2.1+rand()*2,'sine',1940+360*rand(),3130,.294,.034,0)
  }else if(!wet&&night>.61&&season.snow<.1)cue('crickets',trees,49,.33+rand()*.65,'sine',4510,4430,.135,.015,0)
  if(wet){
   stormSince??=time
   if(time-stormSince>1.3)cue('thunder',{x:focus.x+75*sin(stormSince),y:58,z:focus.z-70},315,19+rand()*11,'noise',204,41,2.8,.59,0)
  }else stormSince=null
  if(s.dayFraction<.046||Math.abs(s.dayFraction-.51)<.025){
   cue('bells',bell,145,4.2,'sine',413,408,2.3,.118)
   cue('bellOvertone',bell,145,4.2,'sine',867,859,1.8,.044)
  }
  const d=actors.find(a=>a.kind==='dragon')
  if(d&&['taking_off','flying','landing'].includes(d.state)&&field(d,eye,40).level===0){
   cue('roar',d,183,12.5,'triangle',126,49,1.88,.081)
   cue('flight',d,104,1.28,'noise',508,131,.73,.265)
  }
  const cart=actors.find(a=>a.kind==='caravan')
  const delivery=journey(s.day,s.dayFraction)
  const vehicle=nearest(cart?[cart,delivery]:[delivery])
  if(contact&&contact.id===vehicle.id&&hypot(vehicle.x-contact.x,vehicle.z-contact.z)>.008){
   cue('hoof',vehicle,49,.24+.11*rand(),'noise',277,74,.123,.471)
   cue('axle',vehicle,37,2.8+rand()*1.9,'triangle',476,263,.339,.041)
  }
  contact={id:vehicle.id,x:vehicle.x,z:vehicle.z}
  const walkers=actors.filter(a=>!a.inside&&(a.kind==='resident'||a.kind==='traveller'))
  const walker=nearest(walkers.filter(a=>a.state==='walk'||a.activity==='В пути'))
  if(season.snow>.25)cue('crunch',walker,34,.347,'noise',2922,948,.212,.254)
  const voiceAt=nearest(walkers.filter(a=>a.state==='social'||a.state==='talking'||a.activity==='Беседует'))
  cue('murmur',voiceAt,35,.49+.25*rand(),'triangle',142+rand()*81,130+rand()*60,.217,.024)
  const animal=nearest(actors.filter(a=>a.kind==='animal'&&/flee|настороже|тревог|испуг|бежит|вспуг/i.test(a.activity||a.state||'')))
  cue('warning',animal,43,3.8,'noise',891,268,.356,.212,0)
  for(const v of active){
   const f=field(v.point,eye,v.radius)
   v.gain.gain.setTargetAtTime(f.level*v.weight*level(v.channel),t,v.loop?.18:.026)
   v.side?.pan.setTargetAtTime(f.pan,t,.071)
  }
 }
 return {update,dispose}
}
