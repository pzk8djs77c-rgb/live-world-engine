import {createEventState,stepEvents,advanceSlot,formatWhen} from './events259.js'
const time=c=>c.day+c.fraction
export function chronicle(seed=259,firstDay=0){
 let state=createEventState(seed),report=null,due=-1
 state.cursor.day=firstDay
 function update(s,world={},choice=null){
  const now=s.day+s.dayFraction
  if(!Number.isFinite(now)||now<firstDay)return null
  if(now<time(state.cursor)-1e-9){state=createEventState(seed);state.cursor.day=firstDay;due=-1;report=null}
  if(!choice&&now<due)return report
  const clock={firstDay,day:s.day,dayFraction:s.dayFraction,weather:s.weather,season:s.season}
  // Advance deadlines first. Stale clicks must never backdate a decision.
  do{
   const prev=time(state.cursor)
   report=stepEvents(state,clock,world)
   state=report.state
   if(report.truncated&&time(state.cursor)<=prev)throw Error('Chronicle clock stalled')
  }while(report.truncated)
  if(choice&&report.open.some(p=>p.instanceId===choice.instanceId&&p.options.some(o=>o.id===choice.optionId))){
   report=stepEvents(state,clock,world,{choices:[choice]})
   state=report.state
  }
  due=time(advanceSlot(state.cursor.day,state.cursor.fraction))
  return report
 }
 return update
}
export function mountChronicle(root){
 const advance=chronicle(259,1),panel=root.querySelector('.live-panel')
 const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n}
 const box=el('details',''),label=el('summary','Хроника'),body=el('div','')
 body.style.cssText='max-width:min(310px,74vw);padding:0 12px;line-height:1.45;white-space:normal'
 box.append(label,body);panel.append(box)
 let current,last,report,world
 const ids=["willow-ford","north-forest","river-valley","stone-edge"]
 function draw(){
  const open=report.open.filter(p=>p.options.length)
  label.textContent='Хроника'+(open.length?' · Просьбы '+open.length:'')
  if(!box.open||!panel.open)return
  body.replaceChildren()
  for(const p of open){
   body.append(el('strong',p.title),el('p',p.text),el('small','До '+formatWhen(p.respondBy.day,p.respondBy.fraction)))
   const buttons=el('div','')
   for(const option of p.options){
    const button=el('button',option.label)
    button.type='button'
    button.onclick=()=>{
     report=advance(current,world, {instanceId:p.instanceId,optionId:option.id})
     last=report;draw()
    }
    buttons.append(button)
   }
   body.append(buttons,el('hr',''))
  }
  if(!report.state.log.length)body.append(el('p','В долине пока тихо.'))
  for(const e of report.state.log.slice(-10).reverse()){
   body.append(el('small','День '+e.day+' · '+formatWhen(e.day,e.fraction)+' · '+e.title),el('p',e.text))
  }
 }
 box.ontoggle=()=>{if(report)draw()}
 panel.addEventListener('toggle',()=>{if(report)draw()})
 let day=-1
 return (s,living)=>{
  if(s.day!==day){
   day=s.day
   const populations=Object.fromEntries(ids.map(id=>[id,0]))
   populations[ids[1]]=living.northResidents.length
   for(const a of living.actors)if([0,2,3].includes(a.region)&&a.homeLot!=null)populations[ids[a.region]]++
   world={populations}
  }
  current=s
  report=advance(s,world)
  if(report!==last){last=report;draw()}
 }
}
