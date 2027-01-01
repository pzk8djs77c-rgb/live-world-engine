import {tracking} from './tracking.js'
import {portraits} from './portraits.js'
import {pilot} from './pilot.js'
import {createSheet} from './sheet.js'
import {icon} from './cartography.js'
import {WORLD019_BOUNDS} from '../world019/biomes.js'
const {minX,maxX,minZ,maxZ}=WORLD019_BOUNDS.expanded
const point=(x,z)=>({x:Math.min(maxX-6,Math.max(minX+6,x)),z:Math.min(maxZ-6,Math.max(minZ+6,z)),id:'point',name:'Место на карте'})
export function interact(map,{picker,presets,cam,runtime},signal){
 const {dialog,map:canvas}=map
 const find=s=>dialog.querySelector(s)
 const list=find('select'),card=find('.chosen'),life=find('.people')
 const status=find('.place'),picture=find('.pin').getContext('2d')
 dialog.style.height='min(90svh,calc(107vw + 220px),824px)'
 find('.select-row').hidden=find('.scales').hidden=false
 list.add(new Option('Выбрать место…',''))
 const options=[...picker.options].filter(o=>presets[o.value]&&!o.disabled)
 for(const o of options)list.add(new Option(map.sites.find(s=>s.id===o.value)?.name||o.text,o.value))
 let selected,alive=true
 const live=()=>runtime.markers?.()||[]
 map.markers(()=>alive?live().filter(s=>!s.hidden):[])
 function choose(s){
  selected=s;map.select(s)
  card.hidden=!s
  if(!s)return
  list.value=s.kind?'':s.id
  picture.clearRect(0,0,76,76)
  icon(picture,s.kind||s.id,38,38,72)
  status.textContent=s.name
  dialog.dispatchEvent(new CustomEvent('atlas-select',{detail:s}))
 }
 list.onchange=()=>{
  const id=list.value
  if(!id)return choose(null)
  const [x,z]=presets[id]
  choose(map.sites.find(p=>p.id===id)||{id,x,z,name:list.selectedOptions[0].text})
 }
 life.onclick=()=>{
  alive=!alive;life.setAttribute('aria-pressed',String(alive))
  if(!alive&&selected?.kind)choose(null)
  map.draw()
 }
 const custom=new Option('Место на карте','point');custom.hidden=true;picker.add(custom)
 function visit(id){
  dialog.close();picker.value=id;picker.dispatchEvent(new Event('change'))
 }
 find('.go').onclick=()=>{
  const s=selected?.kind?live().find(o=>o.id===selected.id)||selected:selected
  if(!s)return
  if(s.id==='point'||s.kind){
   presets.point=[s.x,s.z,s.kind?15:32,.24,.63]
   custom.text=s.name;visit('point')
  }else visit(s.id)
 }
 dialog.addEventListener('close',()=>{list.value='';choose(null)},{signal})
 dialog.querySelectorAll('.atlas-scale').forEach((b,i)=>b.onclick=()=>{
  const radius=[9,32,cam.maxRange][i]
  const id=picker.value
  if(/^(castle|hoard|dragon_peaks)/.test(id)){
   const key=id.startsWith('castle')?'foothills021':'pass021'
   presets.point=[...presets[key]];presets.point[2]=radius
   custom.text=picker.selectedOptions[0].text;visit('point')
  }else{dialog.close();cam.assist?.stop?.();cam.to.r=radius}
 })
 const pointers=new Map()
 const at=e=>{const box=canvas.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top]}
 const pair=()=>{
  const [a,b]=pointers.values()
  return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:a
 }
 let before,tap
 canvas.onpointerdown=e=>{
  if(pointers.size>=2)return
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,at(e));before=pair();tap=pointers.size===1?before:null
 }
 canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  pointers.set(e.pointerId,at(e));const [x,y,d]=pair()
  if(tap&&Math.hypot(x-tap[0],y-tap[1])<5)return
  tap=null;map.zoom(d&&before[2]>5?d/before[2]:1,x,y,map.point(before[0],before[1]));before=[x,y,d]
 }
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{
  if(!pointers.delete(e.pointerId))return
  before=pair()
  if(tap&&e.type==='pointerup'){
   const [x,y]=at(e),[a,b]=map.point(x,y)
   const site=map.pin(x,y)
   if(site)choose(site)
   else if(a>=minX&&a<=maxX&&b>=minZ&&b<=maxZ)choose(point(a,b))
  }
  tap=null
 }
 canvas.onwheel=e=>{e.preventDefault();map.zoom(Math.exp(Math.min(.7,Math.max(-.7,-e.deltaY*.002))),...at(e))}
 signal.addEventListener('abort',()=>custom.remove())
}
export function install(options){
 const {params}=options,controller=new AbortController(),signal=controller.signal
 const map=params.get('map021c')!=='0'?createSheet(options):null
 const flight=params.get('camera021c')!=='0'?pilot(options,signal):null
 if(map)interact(map,options,signal)
 const card=params.get('cards021c')!=='0'?portraits(options,map,signal):null
 const follow=flight&&params.get('follow021c')!=='0'?tracking(options,signal):null
 let auto=params.get('atlas')==='1',last=0
 window.addEventListener('pagehide',e=>{if(!e.persisted){controller.abort();map?.dispose()}})
 return {frame(dt){
  flight?.frame(dt);card?.();follow?.(dt)
  if(auto){auto=false;map?.open()}
  if(map?.dialog.open&&(last+=dt)>.15){last=0;map.refresh()}
 }}
}
