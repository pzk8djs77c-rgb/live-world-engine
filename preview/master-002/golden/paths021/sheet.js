import {paper,icon,compass} from './cartography.js'
import {BIOMES_019 as biomes,WORLD019_BOUNDS} from '../world019/biomes.js'
import {districts270} from '../placement270.js'
import * as T from '../../foundation/vendor/three.module.min.js'
const {minX,maxX,minZ,maxZ}=WORLD019_BOUNDS.expanded
const {min,max,hypot}=Math
const priorities=['castle_highlands','hoard','magic_forest','vampire_manor','mage_spire','old_graveyard','werewolf_hollow','world-home','witch','world-river','world-stone','market','world-lake','world-manor','tower','graveyard','world-bridge','world-crossing','world-farms','world-gate','world-lodge','world-ruins','world-camp','world-den','world-pines','world-peaks','world-road','world-glade','crossing']
const titles={'world-home':'Ивовый Брод',hoard:'Пещера дракона',witch:'Хижина ведьмы',market:'Северный лес','world-river':'Речная долина','world-stone':'Каменный край',mage_spire:'Башня магов',old_graveyard:'Кладбище',werewolf_hollow:'Оборотни',graveyard:'Старый погост',tower:'Башня в долине','world-manor':'Замок Дракулы',crossing:'Стоянка'}
const villages=['world-home','market','world-river','world-stone']
export function landmarks(presets,picker){
 const options=new Map([...picker.options].map(o=>[o.value,o.text]))
 return priorities.filter(k=>presets[k]&&options.has(k)).map((k,i)=>{
  const region=villages.indexOf(k)
  const houses=districts270[region]?.houses
  const centre=houses?.length?[0,1].map(j=>houses.reduce((s,h)=>s+h.p[j],0)/houses.length):null
  const [x,z]=centre||biomes[k]?.center||presets[k]
  return {x,z,id:k,name:titles[k]||options.get(k),rank:i}
 })
}
export function chart(w,h,v){
 const scale=min((w-26)/(maxX-minX),(h-28)/(maxZ-minZ))*v.zoom
 const X=w/2-v.x*scale,Y=h/2-v.z*scale
 return {scale,project:(x,z)=>[X+x*scale,Y+z*scale],invert:(x,y)=>[(x-X)/scale,(y-Y)/scale]}
}
const styles=`<style>
#valley .atlas-toggle{position:absolute;z-index:6;left:max(12px,env(safe-area-inset-left));bottom:calc(79px + env(safe-area-inset-bottom));width:45px;padding:0;color:#ffdfa0}
#valley:has(.castle-controls:not([hidden]),.dragon-controls:not([hidden]),.visit-site[style*="display: block"]) .atlas-toggle{bottom:auto;top:calc(65px + env(safe-area-inset-top))}
#valley .atlas{position:fixed;inset:0;box-sizing:border-box;margin:auto;padding:10px;width:min(95vw,590px);height:min(90svh,calc(107vw + 118px),812px);max-width:96vw;max-height:92svh;border:1px solid #b59757;border-radius:20px;background:#1a312d;color:#fff4d8;box-shadow:0 12px 54px #001914a8}
#valley .atlas[open]{display:flex;flex-direction:column;gap:6px}
#valley .atlas::backdrop{background:#07171a92}
#valley .atlas-row{display:flex;gap:5px;align-items:center;justify-content:space-between}
#valley .atlas h2{margin:0 0 0 5px;font:normal 21px Georgia,serif;color:#f8d69e;white-space:nowrap;letter-spacing:0}
#valley .atlas button{min-width:42px;width:auto;padding:0 9px;border-color:#587365;background:#294438;font-size:13px;line-height:1.1}
#valley .atlas .atlas-tool{font-size:21px;padding:0;width:42px}
#valley .atlas .atlas-row button:first-of-type{margin-left:auto}
#valley .atlas select{max-width:none;flex:1;min-width:0;background:#34483c;border-color:#8c805b}
#valley .atlas canvas{display:block;position:static;touch-action:none;width:100%;height:auto;flex:1;min-width:0;min-height:0;border-radius:10px;cursor:crosshair;outline:1px solid #bd9756}
#valley .atlas .atlas-scale{flex:1}
#valley .atlas button[aria-pressed=true],#valley .atlas .go{background:#e8c588;color:#1c342d}
#valley .atlas .pin{width:38px;height:38px;flex:none;border:none;outline:none}
#valley .atlas .place{font:16px Georgia,serif;flex:1;min-width:0;overflow-wrap:anywhere}
@media(max-width:370px){#valley .atlas h2{font-size:16px;margin-left:1px}#valley .atlas button{padding:0 5px;min-width:37px;font-size:12px}#valley .atlas .atlas-tool{width:37px}#valley .atlas-row{gap:3px}}
@media(max-height:500px){
 #valley .atlas{width:min(95vw,738px);height:94svh}
 #valley .atlas[open]{display:grid;grid-template-columns:1fr minmax(178px,37%);grid-template-rows:auto auto 1fr auto}
 #valley .atlas canvas{grid-column:1;grid-row:1/5;min-width:0;height:100%}
 #valley .atlas .atlas-row{flex-wrap:wrap}
 #valley .atlas h2{order:-2;margin-left:3px;font-size:17px}
 #valley .atlas .atlas-tool:last-child{order:-1}
 #valley .atlas .atlas-row:first-of-type{display:grid;grid-template-columns:repeat(4,1fr)}
 #valley .atlas .atlas-row:first-of-type h2{grid-column:1/4}
 #valley .atlas .go{flex:100%}
}
</style>`
export function createSheet({root,eye,focus,picker,presets}){
 const toggle=document.createElement('button'),dialog=document.createElement('dialog')
 toggle.className='atlas-toggle';toggle.title='Карта мира';toggle.setAttribute('aria-label',toggle.title)
 toggle.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17"/></svg>'
 dialog.className='atlas';dialog.setAttribute('aria-label',toggle.title)
 dialog.innerHTML=styles+`<div class="atlas-row"><h2>Карта мира</h2>
 <button class="atlas-tool" aria-label="Вся карта">⛶</button>
 <button class="atlas-tool" aria-label="К камере">⌖</button>
 <button class="atlas-tool" aria-label="Отдалить карту">−</button>
 <button class="atlas-tool" aria-label="Приблизить карту">+</button>
 <button class="atlas-tool" aria-label="Закрыть карту">×</button></div>
 <canvas aria-label="Дороги, реки и достопримечательности"></canvas>
 <div class="atlas-row select-row" hidden><select aria-label="Выбрать место"></select><button class="people" aria-pressed="true">Жизнь</button></div>
 <div class="atlas-row chosen" hidden><canvas class="pin" width="76" height="76"></canvas><div class="place"></div><button class="go">Переместиться</button></div>
 <div class="atlas-row scales" hidden><button class="atlas-scale">Вблизи</button><button class="atlas-scale">Поселение</button><button class="atlas-scale">Панорама</button></div>`
 root.append(toggle,dialog)
 const [reset,centre,minus,plus,close]=dialog.querySelectorAll('button')
 const map=dialog.querySelector('canvas'),ctx=map.getContext('2d')
 const preload=new Image()
 preload.decoding='async'
 preload.onload=()=>{layer=preload;draw()}
 preload.onerror=()=>{if(dialog.open)draw()}
 preload.src=new URL('paper.webp',import.meta.url).href
 const sites=landmarks(presets,picker),initial={x:(maxX+minX)/2,z:(maxZ+minZ)/2,zoom:1}
 const v={...initial}
 let layer,projection,pins=[],labels=[],selected,live=()=>[]
 function draw(){
  if(!dialog.open)return
  const w=map.clientWidth,h=map.clientHeight,dpr=Math.min(2.5,devicePixelRatio)
  if(!w||!h)return
  if(map.width!==Math.round(w*dpr)||map.height!==Math.round(h*dpr)){
   map.width=Math.round(w*dpr);map.height=Math.round(h*dpr)
  }
  ctx.setTransform(dpr,0,0,dpr,0,0)
  const trim=ctx.createRadialGradient(w/2,h/2,1,w/2,h/2,Math.max(w,h)*.61)
  trim.addColorStop(0,'#efd5a2');trim.addColorStop(.79,'#d7ad71');trim.addColorStop(1,'#a77845')
  ctx.fillStyle=trim;ctx.fillRect(0,0,w,h)
  projection=chart(w,h,v)
  const {project,scale}=projection
  const [a,b]=project(minX,minZ)
  // Loading a local atlas must not trigger the expensive procedural fallback.
  if(!layer&&preload.complete&&!preload.naturalWidth)layer=paper()
  if(layer)ctx.drawImage(layer,a,b,(maxX-minX)*scale,(maxZ-minZ)*scale)
  ctx.save()
  ctx.beginPath();ctx.rect(5,5,w-10,h-10);ctx.clip()
  pins=[];labels=[]
  const places=[...sites]
  if(v.zoom>=1.55)places.unshift(...live())
  const boxes=[[w-59,0,w,60]]
  const hit=([a,b,c,d])=>boxes.some(([x,y,u,v])=>a<u&&x<c&&b<v&&y<d)
  const size=min(36,max(21,w*.061+v.zoom*1.6))
  for(const s of places){
   const [x,y]=project(s.x,s.z),r=(s.kind?19:s.rank<12?size:size*.8)/2
   if(x<3||y<3||x>w-3||y>h-3||(!s.kind&&s.rank>11&&v.zoom<1.38))continue
   const box=[x-r*.77,y-r*.77,x+r*.77,y+r*.77]
   if(hit(box)&&!s.kind)continue
   boxes.push(box);pins.push({x,y,r,s})
  }
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold '+(w<330?11:12)+'px Georgia,serif'
  ctx.lineJoin='round'
  for(const {x,y,r,s} of pins){
   ctx.save();ctx.shadowColor='#492c2177';ctx.shadowBlur=2;ctx.shadowOffsetY=1
   icon(ctx,s.kind||s.id,x,y,r*2);ctx.restore()
   const half=ctx.measureText(s.name).width/2+3
   for(const dy of [r+7,-r-7,r+21,-r-21]){
    const u=min(w-half-9,max(half+9,x+(s.id==='world-home'?-half-6:s.id==='world-stone'?half:0))),z=y+dy,box=[u-half,z-7,u+half,z+7]
    if(z<12||z>h-12||hit(box))continue
    ctx.strokeStyle='#f0daaddd';ctx.lineWidth=3.5;ctx.strokeText(s.name,u,z)
    ctx.fillStyle=s.kind?'#8a301d':'#3e2a1c';ctx.fillText(s.name,u,z)
    boxes.push(box);labels.push({s,box});break
   }
  }
  // Project the four frustum corners down to the local focus plane.
  const [X,Y]=project(eye.position.x,eye.position.z)
  ctx.beginPath()
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const d=new T.Vector3(x,y,.5).unproject(eye).sub(eye.position).normalize()
   const t=min(eye.far,max(0,(eye.position.y-focus.y)/max(.001,-d.y)))
   ctx.lineTo(...project(eye.position.x+t*d.x,eye.position.z+t*d.z))
  }
  ctx.closePath();ctx.fillStyle='#00757425';ctx.fill();ctx.strokeStyle='#16645b';ctx.lineWidth=1.2;ctx.stroke()
  const direction=eye.getWorldDirection(new T.Vector3())
  ctx.save();ctx.translate(X,Y);ctx.rotate(Math.atan2(direction.z,direction.x))
  ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-6,6);ctx.lineTo(-3,0);ctx.lineTo(-6,-6);ctx.closePath()
  ctx.strokeStyle='#fff4c9';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#005f64';ctx.fill();ctx.restore()
  if(selected){ctx.beginPath();ctx.arc(...project(selected.x,selected.z),17,0,Math.PI*2);ctx.lineWidth=2;ctx.strokeStyle='#9f3b27';ctx.stroke()}
  compass(ctx,w-33,34,21)
  ctx.restore()
  for(const i of [3,6]){ctx.strokeStyle='#693e218c';ctx.lineWidth=i===3?1.7:.7;ctx.strokeRect(i,i,w-2*i,h-2*i)}
  for(const x of [9,w-9])for(const y of [9,h-9]){
   ctx.fillStyle='#73401f';ctx.save();ctx.translate(x,y);ctx.rotate(.7854);ctx.fillRect(-3,-3,6,6);ctx.restore()
  }
 }
 function zoom(f,x=map.clientWidth/2,y=map.clientHeight/2,point){
  const before=point||projection.invert(x,y)
  v.zoom=max(1,min(10,v.zoom*f))
  const after=chart(map.clientWidth,map.clientHeight,v).invert(x,y)
  v.x=min(maxX,max(minX,v.x+before[0]-after[0]))
  v.z=min(maxZ,max(minZ,v.z+before[1]-after[1]))
  if(v.zoom===1)Object.assign(v,initial)
  draw()
 }
 let lastView=''
 function refresh(){
  // No moving markers at overview scale. Repaint only when a camera move
  // would actually change its projected footprint.
  const signature=[eye.position.x,eye.position.y,eye.position.z,eye.fov,focus.x,focus.y,focus.z].map(x=>Math.round(x*100)).join()
  if(v.zoom<1.55&&signature===lastView)return
  lastView=signature;draw()
 }
 function open(){dialog.showModal();draw()}
 toggle.onclick=open;close.onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 reset.onclick=()=>{Object.assign(v,initial);draw()}
 centre.onclick=()=>{Object.assign(v,{x:focus.x,z:focus.z,zoom:max(v.zoom,3.8)});draw()}
 plus.onclick=()=>zoom(1.7);minus.onclick=()=>zoom(1/1.7)
 const resize=new ResizeObserver(draw);resize.observe(map)
 return {open,draw,refresh,zoom,v,map,dialog,sites,
  point:(x,y)=>projection.invert(x,y),
  pin:(x,y)=>pins.find(p=>hypot(p.x-x,p.y-y)<max(14,p.r))?.s||labels.find(({box:[a,b,c,d]})=>x>=a&&x<c&&y>=b&&y<d)?.s,
  select(s){selected=s;draw()},markers(fn){live=fn},
  dispose(){resize.disconnect();dialog.remove();toggle.remove()}}
}
