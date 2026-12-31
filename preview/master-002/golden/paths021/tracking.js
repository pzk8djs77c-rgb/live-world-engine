import {views} from '../lair021/chase.js'
export function pursuit(){
 let last,vx=0,vz=0
 return (s,dt)=>{
  if(!s||s.inside||dt<=0){last=null;vx=vz=0;return}
  const dx=last?s.x-last.x:0,dz=last?s.z-last.z:0
  const k=1-Math.exp(-dt*5),gain=Math.min(1/dt,6/(.001+Math.hypot(dx,dz)))
  vx+=(dx*gain-vx)*k;vz+=(dz*gain-vz)*k
  last={x:s.x,z:s.z}
  return {x:s.x+.22*vx,z:s.z+.22*vz}
 }
}
export function tracking({params,root,picker,cam,presets,runtime},signal){
 const {assist,to}=cam
 let target,request=params.get('follow021c'),predict
 const ui=document.createElement('div')
 ui.className='observer'
 ui.style.cssText='position:absolute;z-index:7;left:50%;transform:translateX(-50%);top:calc(68px + env(safe-area-inset-top));white-space:nowrap'
 ui.innerHTML='<button aria-label="Повернуть влево">↶</button><button aria-label="Завершить наблюдение" style="width:auto;padding:0 12px;max-width:45vw;overflow:hidden;text-overflow:ellipsis"></button><button aria-label="Повернуть вправо">↷</button>'
 const [left,label,right]=ui.children
 ui.hidden=true;root.append(ui)
 const angles=document.createElement('select')
 angles.setAttribute('aria-label','Ракурс дракона')
 views.forEach((v,i)=>angles.add(new Option(v,i)))
 angles.style.cssText='max-width:30vw;margin-left:5px'
 angles.onchange=()=>runtime.lair?.observe(+angles.value)
 ui.append(angles)
 const all=()=>runtime.markers()
 function clear(){
  target=null;ui.hidden=true;assist.tracking=null
  runtime.fortress?.observe(null);runtime.lair?.observe(null)
 }
 assist.cancelFollow=clear
 left.onclick=()=>to.a-=.63;right.onclick=()=>to.a+=.63
 label.onclick=()=>{
  const dedicated=target?.kind==='dragon'||target?.kind==='knight'
  const key=target?.kind==='dragon'?'pass021':'foothills021'
  assist.stop?.()
  if(dedicated){picker.value=key;picker.dispatchEvent(new Event('change'))}
  else picker.value='free021'
 }
 function observe(id){
  const s=all().find(p=>p.id===id)||all().find(p=>p.kind===id&&!p.inside)
  if(!s)return false
  const dragon=s.kind==='dragon',knight=s.kind==='knight'
  presets.point=[s.x,s.z,s.kind==='caravan'?15:11,cam.pose.a,.54]
  const option=picker.querySelector('[value="point"]')
  if(!option)picker.add(new Option(s.name,'point'))
  else option.text=s.name
  const key=dragon?'hoard':knight?'castle-yard':'point'
  if(key==='point'||picker.value!==key){picker.value=key;picker.dispatchEvent(new Event('change'))}
  target=s;assist.tracking=s.id;predict=pursuit()
  angles.hidden=!dragon
  runtime.lair?.observe(dragon?+angles.value:null)
  left.hidden=right.hidden=dragon||knight
  label.textContent=s.name+'  ×';ui.hidden=false
  return true
 }
 assist.observe=observe
 signal.addEventListener('abort',()=>ui.remove())
 return dt=>{
  if(request&&observe(request))request=null
  if(!target||assist.flying)return
  const s=all().find(p=>p.id===target.id)
  if(target.kind==='knight'){if(s&&!s.inside)runtime.fortress?.observe(target.id);return}
  if(target.kind==='dragon')return
  const q=predict(s,dt)
  if(!q)return
  const d=Math.hypot(q.x-to.x,q.z-to.z)
  const f=Math.min(1-Math.exp(-dt*10),dt*16/Math.max(.001,d))
  to.x+=(q.x-to.x)*f;to.z+=(q.z-to.z)*f
 }
}
