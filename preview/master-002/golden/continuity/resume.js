// One atomic snapshot. Neither the colony key nor benchmark reports are replaced.
export const slot='lwe.021c.journey.v1'
const preferences='lwe.021c.volume.v1'
export function checkpoint(data){
 if(data?.version!==1||!data.core||typeof data.sidecar!=='string')return false
 const {state:s,acc,paused,speed,visualTime}=data.core
 return s?.version===1&&Number.isInteger(s.day)&&s.day>=1&&Array.isArray(s.people)&&Array.isArray(s.log)&&Number.isFinite(s.seed)&&
  typeof paused==='boolean'&&[1,2,4].includes(speed)&&Number.isFinite(visualTime)&&Number.isFinite(acc)&&acc>=0&&acc<60000&&
  Array.isArray(data.camera)&&data.camera.length===5&&data.camera.every(Number.isFinite)&&typeof data.view==='string'
}
export function loadJourney(){
 try{
  const data=JSON.parse(localStorage.getItem(slot))
  return checkpoint(data)?data:null
 }catch{return null}
}
export function mountReturn({root,params,picker,presets,cam,seasonUI,read,actions}){
 const panel=root.querySelector('.live-panel'),link=panel.querySelector('a')
 link.href=location.pathname.endsWith('.html')?'world-021c.html':'world-021c'
 link.textContent='В главное меню'
 link.style.cssText='display:flex;align-items:center;justify-content:center;min-height:44px;background:#dcb879;border:1px solid #ffe4a0;border-radius:22px;color:#21392f;font:650 15px system-ui;text-decoration:none'
 const message=document.createElement('small')
 message.setAttribute('role','status')
 link.after(message)
 const mode=params.get('resume021c')
 if(params.has('test021c')||params.has('diagnostics021c'))return
 const levels=[...root.querySelectorAll('.mix input')].slice(1)
 const mixer=root.querySelector('.mix>button'),toggle=root.querySelector('.mix section button')
 let enabled=false
 try{
  const saved=JSON.parse(localStorage.getItem(preferences))
  enabled=saved?.enabled===true
  levels.forEach((v,i)=>{
   if(Number.isFinite(saved?.values?.[i])){
    v.value=saved.values[i];v.dispatchEvent(new Event('input'))
   }
  })
 }catch{}
 const remember=()=>{
  try{localStorage.setItem(preferences,JSON.stringify({enabled,values:levels.map(n=>+n.value)}))}catch{}
 }
 for(const v of levels)v.addEventListener('change',remember)
 function changed(){enabled=mixer.getAttribute('aria-pressed')==='true';remember()}
 mixer?.addEventListener('click',changed)
 toggle?.addEventListener('click',changed)
 if(enabled)root.addEventListener('click',e=>{
  if(!e.target.closest('.mix')&&enabled&&mixer?.getAttribute('aria-pressed')==='false')toggle?.click()
 },{once:true,capture:true})
 const previous=loadJourney(),runtime=window.liveWorld020
 if(params.get('play021c')==='1'&&read().paused)actions.pause()
 if(mode==='visit'||params.get('settings021c')==='1'||!runtime)return
 let protectedSlot=false
 if(previous&&(mode==='1'||mode==='travel')){
  const original=actions.checkpoint(),originalSidecar=runtime.save()
  try{
   actions.applyCheckpoint(previous.core)
   runtime.restore(previous.sidecar)
  }catch{
   actions.applyCheckpoint(original)
   try{runtime.restore(originalSidecar)}catch{}
   message.textContent='Не удалось открыть путешествие. Исходная запись сохранена.'
   return
  }
  if(mode==='1'){
   if([...seasonUI.options].some(o=>o.value===previous.season)){
    seasonUI.value=previous.season;seasonUI.dispatchEvent(new Event('change'))
   }
   picker.value=Object.hasOwn(presets,previous.view)?previous.view:'free021'
   const [x,z,r,a,p]=previous.camera
   cam.aim(x,z,Math.min(cam.maxRange,Math.max(6.1,r)),a,p,true)
  }
  root.querySelector('.speed').textContent='×'+previous.core.speed
 }else if(previous)protectedSlot=true
 const save=()=>{
  if(root.dataset.status!=='ready'||protectedSlot||window.liveBenchmark021c?.status==='running')return true
  try{
   const pose=cam.pose
   const record={version:1,core:actions.checkpoint(),sidecar:runtime.save(),season:seasonUI.value,view:picker.value,
    camera:[pose.x,pose.z,pose.r,pose.a,pose.p],label:picker.selectedOptions[0]?.textContent}
   if(!checkpoint(record))return false
   const {state:s,acc}=record.core,cursor=JSON.parse(JSON.parse(record.sidecar).simulation).cursor
   if(Math.floor((s.day+acc/60000)*240+1e-8)/4!==cursor)return false
   localStorage.setItem(slot,JSON.stringify(record))
   return true
  }catch{return false}
 }
 window.addEventListener('pagehide',save,{capture:true})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
 link.addEventListener('click',e=>{
  if(!save()&&!window.confirm('Не удалось сохранить текущий момент. Вернуться в меню без сохранения?'))e.preventDefault()
 })
}
