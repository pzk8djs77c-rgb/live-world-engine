import {V,T,pi,xyz,clamp,smooth,mix,local} from './stone.js'
export const views={
 castle_highlands:['Замок рыцарей',[27,20.8,61],[0,9.3,1],43],
 'castle-road':['Тракт к воротам',[-26,4.7,41],[-3,3.8,14],55],
 'castle-gate':['Главные ворота',[4.46,3.72,29.3],[0,3.83,13.71],55],
 'castle-yard':['Внутренний двор',[4.22,7.89,11],[0,2.1,-.94],62],
 'castle-training':['Ристалище',[3.41,2.75,3.14],[8.46,1.25,5.44],64],
 'castle-forge':['Кузница',[6.85,2.37,.11],[9.32,1.36,-3.58],66],
 'castle-wall':['Крепостная стена',[-12.06,7.36,8.71],[-16.11,5.59,2],55],
 'castle-tower':['Донжон',[-9.38,12.54,10.36],[0,12.25,-6.61],59]
}
// Conservative walkable and roof envelopes. The opening under the arch
// remains a passage for a follow shot, while flights pass over its crown.
const boxes=[]
function box(x,z,w,d,top,base=-17){
 boxes.push(new T.Box3(V(x-w/2-.23,base-.17,z-d/2-.23),V(x+w/2+.23,top+.24,z+d/2+.23)))
}
for(const s of [-1,1]){
 box(16.42*s,0,2.1,26.8,6.36)
 box(10.08*s,13.45,12.24,2.07,6.36)
 box(16*s,-12.97,5.25,5.2,23)
 box(16*s,13.01,5.18,5.21,17)
 box(3.75*s,13.74,4.14,4.21,17.1)
 box(s*5.88,-4.94,3.55,3.57,23)
 box(s*5.15,-10.835,5.69,5.6,30)
 box(s*5.08,-1.78,2.68,2.81,3.94)
}
box(0,13.73,3.81,3.15,8.65,2.92)
box(0,-13.21,32,1.98,6.39);box(0,-8,12.12,8.09,33.2)
box(0,-3.35,6.64,1.39,6.58,4.87)
box(-10.49,5.57,5.72,7.56,6.26);box(-10.65,-4.58,5.72,7.19,5.61)
box(11.04,-3.09,5.51,6.24,6.98);box(10.98,-8.84,5.57,5.98,6.3)
box(-4,1,2.79,2.34,3.85);box(-14.35,-3,1.84,9.3,4.79)
const ray=new T.Ray(),hit=V()
export function clearance(a,b){
 let height=0
 const length=b.distanceTo(a)
 ray.set(a,b.clone().sub(a).normalize())
 for(const bounds of boxes)if(ray.intersectBox(bounds,hit)&&hit.distanceTo(a)<length)height=Math.max(height,bounds.max.y)
 return height
}
export function travel(a,b,f,height){
 const k=smooth(f),p=a.clone().lerp(b,height?smooth((f-.29)/.42):k)
 if(height){
  const high=Math.max(height+1.23,a.y,b.y)
  p.y=mix(mix(a.y,high,smooth(f/.29)),b.y,smooth((f-.71)/.29))
 }
 return p
}
function protect(a,b){
 const start=b.clone(),length=b.distanceTo(a)
 ray.set(start,a.clone().sub(b).normalize())
 let limit=length
 for(const bounds of boxes){
  if(bounds.containsPoint(start))continue
  if(ray.intersectBox(bounds,hit))limit=Math.min(limit,hit.distanceTo(start)-.14)
 }
 if(limit<length)ray.at(Math.max(.61,limit),a)
 a.y=Math.max(a.y,1.29)
 return a
}
export function camera(host,picker,presets){
 for(const [id,[name,,q]] of Object.entries(views)){
  if(id!=='castle_highlands')picker.add(new Option(name,id))
  const p=xyz(...q);presets[id]=[p.x,p.z,35,.29,.45]
 }
 const panel=document.createElement('div')
 panel.className='castle-controls'
 panel.innerHTML=`<style>
 #valley .castle-controls{position:absolute;z-index:7;left:50%;transform:translateX(-50%);bottom:calc(76px + env(safe-area-inset-bottom));display:flex;gap:7px;white-space:nowrap}
 #valley .castle-controls[hidden]{display:none}
 #valley .castle-controls button{min-width:44px;width:auto;min-height:44px;padding:0 12px;border-radius:26px;font:600 14px system-ui;background:#102527ed;color:#fff4d8;border:1px solid #deb57299}
 #valley .castle-controls button:nth-of-type(2){color:#251811;background:#e8bc78}
 </style><button aria-label="Предыдущий вид">◀</button><button>За рыцарем</button><button aria-label="Следующий вид">▶</button>`
 panel.hidden=true;host.append(panel)
 let last,angle=0,zoom=1,raise=0,active=false,follow,actors=[],flight,pose,look,lastFov,eyeCamera
 let shoulder=0,rot=0,scale=1,tilt=0
 const canvas=host.querySelector('canvas'),points=new Map(),events=new AbortController()
 const bind=(o,k,f)=>o.addEventListener(k,f,{capture:true,passive:false,signal:events.signal})
 const [prev,next,plus]=panel.querySelectorAll('button')
 const names=['Командир','Копейщик','Дозорный','Лучник']
 function followId(id){
  follow=id;last=null;next.textContent=id?names[+id.at(-1)]+' ↻':'За рыцарем'
 }
 function cycle(step){
  if(follow){followId(null);return}
  const keys=Object.keys(views)
  picker.value=keys[(keys.indexOf(picker.value)+step+keys.length)%keys.length]
  picker.dispatchEvent(new Event('change'))
 }
 prev.onclick=()=>cycle(-1);plus.onclick=()=>cycle(1)
 next.onclick=()=>{
  const ready=actors.filter(a=>a.visible)
  const selected=ready.findIndex(a=>a.name===follow)
  followId(ready[selected+1]?.name)
 }
 bind(picker,'change',()=>followId(null))
 const stop=e=>{e.preventDefault();e.stopImmediatePropagation()}
 const separation=()=>{const [a,b]=points.values();return a&&b?a.distanceTo(b):0}
 bind(canvas,'pointerdown',e=>{
  if(!active)return
  stop(e);canvas.setPointerCapture(e.pointerId)
  points.set(e.pointerId,Object.assign(new T.Vector2(e.clientX,e.clientY),{drag:0}))
 })
 bind(canvas,'pointermove',e=>{
  const p=points.get(e.pointerId)
  if(!p)return
  stop(e)
  const gap=separation(),dx=e.clientX-p.x,dy=e.clientY-p.y
  p.set(e.clientX,e.clientY);p.drag+=Math.hypot(dx,dy)
  if(gap>3)zoom=clamp(zoom*gap/Math.max(3,separation()),.43,1.42)
  else {angle-=dx*.007;raise=clamp(raise+dy*.004,-.18,.79)}
 })
 for(const key of ['pointerup','lostpointercapture','pointercancel'])bind(canvas,key,e=>{
  const p=points.get(e.pointerId);if(!p)return
  stop(e);points.delete(e.pointerId)
  if(key!=='pointerup'||p.drag>5||!eyeCamera)return
  const r=canvas.getBoundingClientRect()
  let nearest=41,id
  for(const a of actors)if(a.visible){
   const q=a.getWorldPosition(V());q.y+=1.24;q.project(eyeCamera)
   const d=Math.hypot((q.x+1)*r.width/2+r.left-p.x,(1-q.y)*r.height/2+r.top-p.y)
   if(q.z<1&&d<nearest){nearest=d;id=a.name}
  }
  if(id){if(host.querySelector('.portrait021c'))host.dispatchEvent(new CustomEvent('portrait021c',{detail:id}));else followId(id)}
 })
 bind(canvas,'wheel',e=>{if(active){stop(e);zoom=clamp(zoom+e.deltaY*.001,.43,1.42)}})
 for(const [id,d] of [['plus',-.144],['minus',.144],['tilt',0]])bind(host.querySelector('#'+id),'click',e=>{
  if(!active)return
  stop(e)
  if(d)zoom=clamp(zoom+d,.43,1.42);else raise=raise>.2?.019:.55
 })
 function frame(eye,focus,dt){
  eyeCamera=eye
  const key=picker.value,v=views[key]
  if(!v){
   if(active){
    if(key!=='hoard'&&key!=='dragon_peaks'){eye.fov=eye.aspect<1?46:37;eye.updateProjectionMatrix()}
    active=false;panel.hidden=true;pose=look=flight=null;points.clear();followId(null)
   }
   return
  }
  const actor=actors.find(a=>a.visible&&a.name===follow)
  if(follow&&!actor)followId(null)
  const changed=key!==last
  if(changed){shoulder=angle=rot=raise=tilt=0;zoom=scale=1;last=key}
  active=true;panel.hidden=false
  const portrait=eye.aspect<.86,pan=key==='castle_highlands'&&!actor
  const b=actor?actor.position.clone().add(V(0,1.19,0)):V(...v[2])
  const easing=1-Math.exp(-dt*9)
  rot=mix(rot,angle,easing);scale=mix(scale,zoom,easing);tilt=mix(tilt,raise,easing)
  const offset=actor?V(2.55,1.37,3.56):V(...v[1]).sub(b)
  offset.applyAxisAngle(V(0,1,0),rot)
  const a=b.clone().addScaledVector(offset,scale*(portrait&&pan?1.39:1))
  a.y+=tilt*offset.length()
  if(actor||Math.abs(rot)>.001||Math.abs(scale-1)>.001||Math.abs(tilt)>.001){
   if(pan){a.y=Math.max(a.y,14);if(a.distanceTo(b)<33)a.copy(b).addScaledVector(a.clone().sub(b).normalize(),33)}
   else if(actor){
    // Try both shoulders before shortening a follow shot in a narrow lane.
    const desired=offset.clone().multiplyScalar(scale)
    desired.y+=tilt*offset.length()
    const candidate=turn=>protect(desired.clone().applyAxisAngle(V(0,1,0),turn).add(b),b)
    let best=candidate(shoulder)
    if(best.distanceTo(b)<Math.min(3.2,desired.length()*.9)){
     for(const turn of [-.64,.64,-1.34,1.34,-2.16,2.16,pi]){
      const other=candidate(turn)
      if(other.distanceTo(b)>best.distanceTo(b)+.03){best=other;shoulder=turn}
      if(best.distanceTo(b)>3.92)break
     }
    }
    a.copy(best)
   }else protect(a,b)
  }
  let fov=actor?(portrait?59:43):portrait?Math.min(83,v[3]+23):v[3]
  if(changed&&pose)flight={from:pose.clone(),aim:look.clone(),fov:lastFov,h:clearance(pose,a),time:0,duration:1.55+Math.min(1.95,pose.distanceTo(a)/23)}
  if(flight){
   const u=clamp((flight.time+=dt)/flight.duration)
   pose=travel(flight.from,a,u,flight.h)
   look=flight.aim.clone().lerp(b,smooth(u))
   fov=mix(flight.fov,fov,smooth(u))
   if(u===1)flight=null
  }else {pose=a;look=b}
  lastFov=fov
  eye.position.copy(xyz(...pose.toArray()));focus.copy(xyz(...look.toArray()))
  eye.fov=fov;eye.updateProjectionMatrix();eye.lookAt(focus);eye.updateMatrixWorld(true)
 }
 return {frame,observe:id=>{if(follow!==id)followId(id)},set:r=>actors=r?.map(q=>q.actor)||[],inspect:()=>({follow,rot,scale,transition:!!flight,point:pose?.toArray()}),dispose(){events.abort();panel.remove()}}
}
