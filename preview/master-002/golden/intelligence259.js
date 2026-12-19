// Adapted from DEEPSEEK-004 for LWE 258. No writes to the planner.
export const VERSION=259, DAY_SECONDS=60
export const TRAIT_KEYS=Object.freeze(['extraversion','agreeableness','conscientiousness','neuroticism','openness'])
const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x))
const unit=x=>Number.isFinite(x)&&x>=0&&x<=1
const idOK=x=>typeof x==='string'||Number.isFinite(x)
const check=x=>{if(!x)throw Error('Invalid NPC data')}
const copy=s=>JSON.parse(JSON.stringify(s))
function traits(id,overrides={}){
 let seed=0x811c9dc5
 for(const c of (typeof id==='string'?'s:':'n:')+id)seed=Math.imul(seed^c.codePointAt(0),0x01000193)
 return Object.fromEntries(TRAIT_KEYS.map((k,i)=>{
  let h=Math.imul(seed^(i+1),0x9e3779b1)
  h=Math.imul(h^0x259,0x85ebca6b)
  h=Math.imul(h^(h>>>13),0xc2b2ae35)
  return [k,Number.isFinite(overrides[k])?clamp(overrides[k]):.15+.7*((h^(h>>>16))>>>0)/4294967296]
 }))
}
const defaults={maxMemoriesPerNpc:24,maxTotalNpcs:2000,memoryDecayPerSecond:.00018,
 annoyanceDecayPerSecond:.00012,trustDecayPerSecond:.00005,familiarityDecayPerSecond:.00008,
 affectionDecayPerSecond:.00004,greetingCooldownSeconds:18,knockCooldownSeconds:12,knockAnnoyThreshold:3,
 minMemoryIntensity:.02,friendFamiliarity:.6,friendTrust:.6,friendAffection:.5,
 acquaintanceFamiliarity:.1,fatigueTiredThreshold:.8}
const rates={work:-.002,walk:-.001,social:-.0005}
const mood=s=>s.mood=clamp(((s.energy+s.social+s.fun)/3-.5)*1.2-s.player.annoyance*.4,-1,1)
const intent=(type,intensity)=>({type,intensity:clamp(intensity)})
export function createIntelligence(options={}){
 const c={...defaults,...options}
 for(const k in defaults)check(Number.isFinite(c[k])&&c[k]>=0)
 for(const k of ['maxMemoriesPerNpc','maxTotalNpcs','knockAnnoyThreshold'])check(Number.isSafeInteger(c[k]))
 let all=new Map(),time=0,paused=false,scale=1
 const recent=(t,d)=>t!==null&&time-t<d-1e-9
 const strength=m=>m.intensity*Math.exp(-c.memoryDecayPerSecond*(time-m.createdAt))
 function registerNpc(id,o={}){
  check(idOK(id))
  if(all.has(id))return all.get(id)
  check(all.size<c.maxTotalNpcs)
  const s={id,idType:typeof id,traits:traits(id,o.traits),energy:.8,social:.7,fun:.6,
   fatigue:null,hunger:null,company:null,activity:null,stage:null,inside:false,memories:[],
   player:{firstMet:false,lastGreetingAt:null,lastKnockAt:null,greetingCount:0,knockCount:0,
    knockStreak:0,totalInteractions:0,familiarity:0,trust:.35,affection:.2,annoyance:0}}
  all.set(id,s)
  syncFromPlanner(id,o)
  return s
 }
 function syncFromPlanner(id,a){
  const s=all.get(id)
  if(!s||!a)return
  for(const [need,key] of [['fatigue','energy'],['company','social'],['hunger','fun']]){
   const v=Number.isFinite(a.needs?.[need])?a.needs[need]:a[need]
   if(Number.isFinite(v)){s[need]=clamp(v);s[key]=1-s[need]}
   else if(Number.isFinite(a[key])){s[key]=clamp(a[key]);s[need]=null}
  }
  for(const k of ['activity','stage'])if(typeof a[k]==='string'||a[k]===null)s[k]=a[k]
  if(a.inside!=null)s.inside=!!a.inside
  mood(s)
 }
 function remember(s,type,intensity){
  s.memories.push({type,intensity,createdAt:time})
  if(s.memories.length>c.maxMemoriesPerNpc){
   s.memories.sort((a,b)=>strength(b)-strength(a))
   s.memories.length=c.maxMemoriesPerNpc
  }
  mood(s)
 }
 function observe(id,e){
  const s=all.get(id)
  if(!s||!e)return null
  const p=s.player,t=s.traits
  if(e.type==='PLAYER_GREET'){
   const wasFirst=!p.firstMet,repeated=recent(p.lastGreetingAt,c.greetingCooldownSeconds)
   p.firstMet=true;p.totalInteractions++;p.greetingCount++;p.lastGreetingAt=time
   if(repeated)p.annoyance=clamp(p.annoyance+.12*(1-.6*t.agreeableness))
   else{
    p.familiarity=clamp(p.familiarity+.06*(1-.5*p.familiarity))
    p.trust=clamp(p.trust+.02*t.agreeableness)
    p.affection=clamp(p.affection+.015*t.extraversion)
    p.annoyance=clamp(p.annoyance-.02)
    if(s.company===null)s.social=clamp(s.social+.04)
   }
   remember(s,repeated?'repeat':'greet',repeated?.1:.4+.2*t.extraversion)
   return {type:'GREET_OBSERVED',wasFirst,repeated}
  }
  if(e.type==='PLAYER_KNOCK'){
   p.knockStreak=recent(p.lastKnockAt,c.knockCooldownSeconds)?p.knockStreak+1:1
   p.totalInteractions++;p.knockCount++;p.lastKnockAt=time
   const gain=p.knockStreak===1?.03:.075*(1+t.neuroticism)+(p.knockStreak>=c.knockAnnoyThreshold?.2:0)
   p.annoyance=clamp(p.annoyance+gain)
   remember(s,'knock',.3+.25*t.neuroticism)
   return {type:'KNOCK_OBSERVED',streak:p.knockStreak}
  }
  if(e.type==='STATE'){syncFromPlanner(id,e);return {type:'STATE_SYNCED'}}
  if(['NPC_GREET','NPC_INTERACTION'].includes(e.type)){remember(s,e.type,.25);return {type:'NPC_EVENT_OBSERVED'}}
  return null
 }
 function decide(id,x={}){
  const s=all.get(id)
  if(!s)return {type:'UNKNOWN_NPC'}
  const p=s.player,t=s.traits,night=x.isNight??(x.dayFraction!=null&&(x.dayFraction>=.66||x.dayFraction<.22))
  if(!x.event&&s.activity==='work'&&p.annoyance<.7)return intent('BUSY_WORKING',.9)
  if(x.event!=='KNOCK'&&1-s.energy>c.fatigueTiredThreshold)return intent('TIRED',1-s.energy)
  let pos=0,neg=0
  for(const m of s.memories){
   if(m.type==='greet')pos+=strength(m)
   if(['knock','repeat'].includes(m.type))neg+=strength(m)
  }
  const w=clamp(.5+.25*t.extraversion+.15*t.agreeableness+.2*p.familiarity+.2*p.trust+
   .15*p.affection-.35*p.annoyance-.3*(1-s.energy)+.05*s.social+.15*s.mood+
   .1*(clamp(pos/3)-clamp(neg/3))-(recent(p.lastGreetingAt,30)?.08:0)-
   (night?.15*(1-t.openness*.5)+(t.neuroticism>.6?.1:0):0))
  if(x.event==='KNOCK'){
   if(recent(p.lastKnockAt,c.knockCooldownSeconds)&&p.knockStreak>=c.knockAnnoyThreshold)
    return intent('FREQUENT_KNOCK',p.annoyance+.15*t.neuroticism)
   if(night||s.stage==='sleep')return intent('NIGHT_VISIT',.7)
   return w>.5&&p.annoyance<=.55?intent('OPEN_DOOR',w):intent('UNWILLING',1-w)
  }
  if(x.event==='GREET'){
   if(x.wasFirst??!p.firstMet)return intent('FIRST_MEETING',.55+.25*t.openness)
   if(x.repeated??recent(p.lastGreetingAt,c.greetingCooldownSeconds)){
    if(p.annoyance>.35||t.neuroticism>.55)return intent('IRRITATED',p.annoyance+.2)
    if(p.greetingCount>=2)return intent('UNWILLING',1-w+.3)
   }
   if(night&&w<.4)return intent('NIGHT_VISIT',1-w)
   if(w<.3||p.annoyance>.55)return intent('UNWILLING',1-w)
   if(p.familiarity>=c.friendFamiliarity&&p.trust>=c.friendTrust&&p.affection>=c.friendAffection)return intent('MEET_FRIEND',w)
   return intent(p.familiarity>=c.acquaintanceFamiliarity?'MEET_ACQUAINTANCE':'NEUTRAL_GREET',w)
  }
  return night?intent('NIGHT_QUIET',.2):intent(w>.5?'IDLE_OPEN':'IDLE_CLOSED',w)
 }
 function tick(dt){
  const d=dt*scale
  if(paused||!Number.isFinite(dt)||d<=0||!Number.isFinite(time+d))return
  time+=d
  for(const s of all.values()){
   if(s.fatigue===null){
    const rate=s.activity==='home'&&s.stage==='sleep'?.004:
     s.activity==='home'&&(s.inside||s.stage==='shelter')?.001:
     Object.hasOwn(rates,s.activity)?rates[s.activity]:-.0009
    s.energy=clamp(s.energy+d*rate)
   }
   if(s.company===null)s.social=clamp(s.social-.0006*d)
   if(s.hunger===null)s.fun=clamp(s.fun-.0005*d)
   for(const k of ['trust','affection','annoyance','familiarity'])s.player[k]=clamp(s.player[k]-d*c[k+'DecayPerSecond'])
   for(let j=s.memories.length-1;j>=0;j--)if(strength(s.memories[j])<c.minMemoryIntensity)s.memories.splice(j,1)
   mood(s)
  }
 }
 function serialize(){
  const npcs=Array.from(all,([id,state])=>({id,idType:typeof id,state}))
  return JSON.stringify({version:VERSION,gameTime:time,paused,timeScale:scale,npcs})
 }
 function deserialize(json){
  const a=JSON.parse(json),next=new Map()
  check(a.version===VERSION&&Array.isArray(a.npcs)&&a.npcs.length<=c.maxTotalNpcs)
  check(Number.isFinite(a.gameTime)&&a.gameTime>=0&&typeof a.paused==='boolean'&&Number.isFinite(a.timeScale)&&a.timeScale>=0)
  const validTime=v=>Number.isFinite(v)&&v>=0&&v<=a.gameTime
  for(const {id,idType,state:s} of a.npcs){
   check(idOK(id)&&typeof id===idType&&s.id===id&&s.idType===idType&&!next.has(id))
   check(TRAIT_KEYS.every(k=>unit(s.traits[k]))&&[s.energy,s.social,s.fun].every(unit))
   check([s.hunger,s.company,s.fatigue].every(v=>v===null||unit(v)))
   check(typeof s.inside==='boolean'&&[s.activity,s.stage].every(v=>v===null||typeof v==='string'))
   const p=s.player
   check(typeof p.firstMet==='boolean'&&[p.annoyance,p.familiarity,p.affection,p.trust].every(unit))
   check([p.lastGreetingAt,p.lastKnockAt].every(v=>v===null||validTime(v)))
   check([p.totalInteractions,p.knockCount,p.knockStreak,p.greetingCount].every(v=>Number.isSafeInteger(v)&&v>=0))
   check(Array.isArray(s.memories)&&s.memories.length<=c.maxMemoriesPerNpc)
   for(const m of s.memories)check(unit(m.intensity)&&validTime(m.createdAt)&&typeof m.type==='string')
   mood(s);next.set(id,s)
  }
  all=next;time=a.gameTime;paused=a.paused;scale=a.timeScale
 }
 return {version:VERSION,DAY_SECONDS,registerNpc,syncFromPlanner,observe,decide,tick,serialize,deserialize,
  hasNpc:id=>all.has(id),listNpcs:()=>[...all.keys()],getNpc:id=>all.has(id)?copy(all.get(id)):null,
  getRelationship(id){const s=all.get(id);return s?{...s.player,mood:s.mood,fatigue:1-s.energy}:null},
  pruneNpcs(ids){const keep=new Set(ids),removed=[];for(const id of all.keys())if(!keep.has(id)){all.delete(id);removed.push(id)}return removed},
  setPaused(v){paused=!!v},isPaused:()=>paused,getGameTime:()=>time,getTimeScale:()=>scale,
  setTimeScale(v){scale=Number.isFinite(v)&&v>=0?v:1},
  _reset(){all.clear();paused=false;time=0;scale=1}
 }
}
