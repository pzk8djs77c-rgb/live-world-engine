// Build 258 owns the 650 ms timer. Only a confirmed answer records an interaction.
export const personKey=p=>JSON.stringify([p.region??1,p.id])
export function occupant(world,house){
 if(house?.region==null||house.i==null)return null
 const roster=house.region===1?world?.northResidents:world?.actors
 return roster?.find(a=>a.region===house.region&&a.homeLot===house.i&&a.inside)??null
}
export function createAdapter(i,h={}){
 let night=false
 function prepare(p){
  if(!(typeof p?.id==='string'||Number.isFinite(p?.id)))return null
  const key=personKey(p)
  if(!i.hasNpc(key))i.registerNpc(key)
  i.syncFromPlanner(key,p)
  return key
 }
 function onKnockClick(){return {type:'PENDING'}}
 function onAnswerDoor(world,house,dark=night){
  const resident=occupant(world,house)
  if(!resident)return {type:'EMPTY_HOUSE'}
  const k=prepare(resident)
  if(!k)return {type:'NO_IDENTITY'}
  i.observe(k,{type:'PLAYER_KNOCK'})
  const result=i.decide(k,{event:'KNOCK',isNight:dark})
  if(result.type==='OPEN_DOOR')h.onDoorOpen?.(k,result)
  else h.onDoorRefuse?.(k,result)
  return result
 }
 function onHelloClick(p,{dark=night}={}){
  const k=prepare(p)
  if(!k)return {type:'NO_IDENTITY'}
  const {wasFirst,repeated}=i.observe(k,{type:'PLAYER_GREET'})
  const result=i.decide(k,{event:'GREET',wasFirst,repeated,isNight:dark})
  if(result.type==='IRRITATED')h.onIrritated?.(k,result)
  if(result.type==='TIRED')h.onTired?.(k,result)
  h.onSpeak?.(k,result)
  return result
 }
 function onTouchWorld(p,{dark=night}={}){
  const k=prepare(p)
  if(!k)return {type:'NO_IDENTITY'}
  const result=i.decide(k,{isNight:dark})
  if(result.type==='BUSY_WORKING')h.onBusy?.(k,result)
  return result
 }
 function tick(dt,opts={}){
  if(opts.night!=null)night=opts.night>.5
  i.tick(dt)
  const plan=opts.planner
  if(plan)for(const [id,s] of plan instanceof Map?plan:Object.entries(plan))i.syncFromPlanner(id,s)
 }
 return {personKey,tick,onAnswerDoor,onKnockClick,onHelloClick,onTouchWorld,
  getDecision:(p,x={})=>p?.id==null?{type:'NO_IDENTITY'}:i.decide(personKey(p),{...x,isNight:x.dark??x.isNight??night}),
  setNight(v){night=!!v},setPaused:i.setPaused,getGameTime:i.getGameTime}
}
