import {interior} from './interior.js'
import {downwash} from './downwash.js'
import {pursuit,passage} from './chase.js'
import {motion} from './flight.js'
import {acoustics} from './echo.js'
import {atmosphere} from './atmosphere.js'
import {dragon} from './dragon.js'
import {treasury} from './treasury.js'
import {T,V,clamp,mix,smooth,root,dispose,materials} from './atelier.js'
import {framing} from './framing.js'
import {cave,center} from './cavern.js'
const origin=V(485,19.5,-405)
const site=k=>k==='hoard'||k==='dragon_peaks'
export function visit(scene,host,picker,sound,manager){
 const options=new URLSearchParams(location.search)
 const stable=['continuity021c','paths021','cave021c'].every(k=>options.get(k)!=='0')
 const vault=stable&&options.get('vault021c')!=='0'?interior():null
 const chase=pursuit()
 const rail=stable&&options.get('rail021c')!=='0'
 let mode=null,state,lastState
 const panel=document.createElement('div')
 panel.className='dragon-controls'
 panel.innerHTML=`<style>
 #valley .dragon-controls{position:absolute;bottom:calc(76px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:7;display:flex;gap:7px;white-space:nowrap;pointer-events:none}
 #valley .dragon-controls[hidden],#valley .dragon-controls button[hidden]{display:none}
 #valley .dragon-controls button{pointer-events:auto;font:600 14px system-ui;color:#fff4d8;background:#102527ed;border:1px solid #deb57299;border-radius:26px;box-shadow:0 3px 14px #0005;padding:0 16px;width:auto;min-width:44px;min-height:44px}
 #valley .dragon-controls button:first-of-type{background:#e8bc78;color:#251811}
 </style><button></button><button>Выйти</button>`
 const [go,back]=panel.querySelectorAll('button')
 panel.hidden=true;host.append(panel)
 let t=0,dir=0,kit,group,rig,angle=.12,tilt=.19,r=7.65,az=angle,el=tilt,radius=r,local=false,pending,unload=0
 let enabled=false,ready=false,focusFrame=null,clock=0,awake=0,selected=false
 let wash,model,loot,fx,voice,shell,actor,retired=false,armed=false,moonDust
 function prepare(){
  if(!loot){loot=treasury(group,kit.mat);return}
  if(!model){model=dragon(group,kit.mat);rig=motion(model,kit.uniforms);ready=true}
 }
 function putAway(){
  if(model)dispose(model.body)
  if(loot)dispose(loot.coins.parent)
  model=rig=loot=null;ready=false;retired=true
 }

 const canvas=host.querySelector('canvas'),points=new Map()
 const offsets=V(),look=V(),pos=V()
 function load(){
  kit=materials();group=root(scene,'Dragon’s Lair',...origin.toArray())
  wash=downwash(group);shell=cave(group,kit.mat);fx=atmosphere(group,kit);voice=acoustics()
  moonDust=scene.getObjectByName('world019-season-particles');retired=false
 }
 function release(){
  if(!group)return
  scene.userData.warm?.cancel(group)
  voice.dispose();wash=null;actor=null;focusFrame=null
  dispose(group);kit.dispose()
  model=rig=loot=fx=voice=kit=shell=moonDust=group=null;ready=false;unload=0
 }
 const set=(e,v)=>{if(e.textContent!==v)e.textContent=v}
 let approach=null
 function begin(){
  if(approach){approach.paused=!approach.paused;return}
  if(!ready){retired=false;armed=true;return}
  if(t===0){dir=1;armed=false}
  else if(dir)dir=0
  else if(t<1)dir=1
  else {az=az>.66?-.55:az<-.3?.14:1.26;radius=7.43}
 }
 function exit(){
  if(!t&&picker.querySelector('[value="pass021"]')){
   approach=null;armed=false;dir=0;picker.value='pass021';picker.dispatchEvent(new Event('change'));return
  }
  if(t>0){dir=-1;az=.12;el=.19;radius=7.65}}
 go.onclick=begin;back.onclick=exit
 const events=new AbortController()
 const bind=(o,k,f)=>o.addEventListener(k,f,{capture:true,passive:false,signal:events.signal})
 bind(host,'lair-arrive',e=>{
  approach={...e.detail,u:0,paused:false}
  armed=true;retired=false
 })
 bind(picker,'change',e=>{
  if(site(picker.value)&&stable)pending=null
  if(!site(picker.value)&&!t){approach=null;armed=false}
  if(t>0&&!site(picker.value)){
   pending=picker.value;picker.value='hoard';e.stopImmediatePropagation();exit()
  }
 })
 const stop=e=>{e.preventDefault();e.stopImmediatePropagation()}
 const distance=()=>{const [a,b]=points.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
 bind(canvas,'pointerdown',e=>{
  if(!enabled)return
  stop(e);canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY,d:0})
 })
 bind(canvas,'pointermove',e=>{
  const a=points.get(e.pointerId);if(!a)return
  stop(e)
  const before=distance(),dx=e.clientX-a.x,dy=e.clientY-a.y
  a.d+=Math.hypot(dx,dy);a.x=e.clientX;a.y=e.clientY
  if(a.d<4)return
  if(t>0&&t<1){dir=0;t=clamp(t-dy*.00155,.0001,.9999);return}
  if(before>4)radius=clamp(radius*before/Math.max(4,distance()),4.91,8.36)
  else {az=clamp(az-dx*.006,t? -1.61:-.58,t?1.61:.58);el=clamp(el+dy*.004,.015,t?.71:.51)}
 })
 for(const e of ['pointerup','pointercancel','lostpointercapture'])bind(canvas,e,ev=>{
  const a=points.get(ev.pointerId);if(!a)return
  stop(ev);points.delete(ev.pointerId)
  if(e==='pointerup'&&a.d<6){
   if(t===0)begin()
   else if(t<1)dir=dir?0:1
   else if(model&&lastEye){
    const bounds=canvas.getBoundingClientRect()
    const hit=new T.Raycaster()
    hit.setFromCamera({x:(ev.clientX-bounds.left)/bounds.width*2-1,y:1-(ev.clientY-bounds.top)/bounds.height*2},lastEye)
    if(hit.intersectObject(model.body,true).length){manager.interact('mountain');awake=5;host.dispatchEvent(new CustomEvent('portrait021c',{detail:'mountain'}))}
   }
  }
 })
 bind(canvas,'wheel',e=>{if(enabled){stop(e);radius=clamp(radius+e.deltaY*.008,4.91,8.36)}})
 for(const [id,d] of [['plus',-.86],['minus',.86],['tilt',0]])bind(host.querySelector('#'+id),'click',e=>{
  if(!enabled)return;stop(e)
  if(d)radius=clamp(radius+d,4.91,8.36)
  else el=el>.39?.096:.56
 })
 let lastEye=null
 function camera(eye,focus,dt,pose){
  vault?.reset()
  lastEye=eye
  const dragon=manager.getCreature?.('mountain')
  const over=dragon?.longFlight&&dragon.state==='flying'
  const close=Math.min(Math.hypot(pose.x-485,pose.z+405),over?Math.hypot(pose.x-dragon.position.x,pose.z-dragon.position.z):Infinity)
  selected=site(picker.value)
  if(stable&&selected&&!local){retired=false}
  const {previewTarget:goal,warm}=scene.userData
  const approachLair=warm&&goal&&Math.hypot(goal.x-480,goal.z+384)<13
  if((selected||close<97||approachLair)&&!group){load();warm?.scan(group)}
  else if(group&&!ready&&((!retired&&(approachLair||close<54||over||stable&&selected))||armed||actor?.travel>.02)){prepare();warm?.scan(group)}
  if(mode!=null&&selected&&ready&&!approach&&!pending){
   armed=false
   if(state!==lastState){
    if(['exiting_cave','taking_off','flying','landing'].includes(state)){dir=t>0?-1:0;az=.12;el=.19}
    else if(['sleeping','alert','waking','entering_cave'].includes(state))dir=t<1?1:0
    lastState=state
   }
  }
  if(armed&&ready&&!approach)begin()
  if(group){
   group.visible=close<103||selected
   if(close>115&&!selected&&!approachLair){unload+=dt;if(unload>2)release()}else unload=0
  }
  enabled=selected&&!!group
  panel.hidden=!enabled
  if(!enabled){
   if(local){points.clear();armed=false;focusFrame=null;eye.fov=eye.aspect<1?46:37;eye.updateProjectionMatrix();local=false}
   return
  }
  local=true
  const portrait=eye.aspect<.82
  const f=1-Math.exp(-7*dt)
  if(stable&&mode!=null&&dir===-1&&pending)mode=null
  if(!t&&dir===1){az=.12;el=.19;radius=7.65}
  if(dir)t=clamp(t+dir*dt/8.6)
  if(t===1&&dir===1)dir=0
  if(!t&&dir===-1){
   dir=0
   if(!actor?.travel)putAway()
   if(pending){picker.value=pending;pending=null;picker.dispatchEvent(new Event('change'))}
  }
  angle=mix(angle,az,f);tilt=mix(tilt,el,f);r=mix(r,radius,f)
  const {entry,fov}=framing(t,angle,tilt,r,portrait,actor,pos,look)
  chase(pos,look,actor,mode,portrait,r,angle,tilt,clock,dt,t)
  if(rail&&mode!=null&&t>0)passage(pos,look,actor,portrait,center,t)
  eye.position.copy(pos).add(origin);focus.copy(look).add(origin)
  eye.fov=fov
  if(approach){
   const a=approach
   a.duration??=stable?Math.min(3.9,1.52+.018*a.eye.distanceTo(eye.position)):2.2
   if(!a.paused)a.u=clamp(a.u+dt/a.duration)
   const f=smooth(a.u)
   eye.position.lerp(a.eye,1-f)
   if(a.eye.z< -378)eye.position.y+=Math.sin(Math.PI*f)*23
   focus.lerp(a.focus,1-f);eye.fov=mix(a.fov,fov,f)
   if(a.u===1)approach=null
  }
  eye.updateProjectionMatrix();eye.lookAt(focus);eye.updateMatrixWorld(true)
  if(!approach&&ready)vault?.mask(eye,group,t,origin,shell)
  kit.uniforms.iris.value=entry
  set(go,approach?(approach.paused?'Продолжить':'Остановить'):!ready&&!retired?'Открываем…':t===0?'Войти в пещеру':t===1?'Другой ракурс':dir?'Остановить':'Продолжить')
  set(back,t?'Выйти':'К дороге')
  back.hidden=!t&&!picker.querySelector('[value="pass021"]')
  focusFrame={approach:approach?.u??null,progress:t,direction:dir,eye:pos.toArray(),look:look.toArray(),angle,radius:r}
 }
 function update(d,s,dt,night,eye,audio){
  if(!group)return
  state=d.state
  kit.uniforms.night.value=night
  const z=eye.position.z+405
  if(moonDust&&t>.08)moonDust.visible=false
  if(!group.visible){voice.update(audio,d.state,clock,0,false);return {ready:false,visible:false}}
  if(!ready&&retired&&d.state!=='sleeping')prepare()
  loot?.update(z,actor,clock)
  shell.children[1].visible=z>-.94||!enabled

  kit.uniforms.clock.value=clock
  if(!s.paused){clock+=dt;awake=Math.max(0,awake-dt)}
  if(model){
   if(Number.isFinite(s.dayFraction))rig.fraction=(s.dayFraction*240+1e-8)%1
   actor=rig(d,s.paused?0:dt,clock)
   wash?.(actor,clock,d.state)
   model.body.visible=actor.travel>0||z<24
   offsets.copy(model.body.position).add(origin).applyMatrix4(eye.matrixWorldInverse)
   voice.update(audio,d.state,clock,clamp(1-offsets.length()/37),t>.65,clamp(offsets.x/9,-1,1),actor)
  }else voice.update(audio,d.state,clock,0,false)
  return {...focusFrame,ready,clock,state:d?.state,actor,coins:loot?.coins.count||0,detail:!!model}
 }
 return {camera,update,observe:v=>{mode=v;lastState=null;if(mode!=null)retired=false},position:()=>awake>0||t===1&&radius<5.64?{x:485,z:-412}:null,
 dispose(){vault?.reset();events.abort();panel.remove();release()}}
}
