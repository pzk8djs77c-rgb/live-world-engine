import {BIOMES_019} from '../world019/biomes.js'
const ranks=['Командир','Копейщик','Дозорный','Лучник']
const species={dragon:'Дракон',knight:'Рыцарь',mage:'Маг',undead:'Нежить',vampire:'Вампир',werewolf:'Оборотень',forest_spirit:'Дух леса',fairy_animal:'Сказочный зверь',hidden_creature:'Лесное существо',firefly:'Светлячок',caravan:'Караван',merchant:'Торговец',animal:'Животное',resident:'Житель',traveller:'Путник',bird:'Птица'}
const verbs={guarding:'На страже',feeding:'Кормит лошадь',watching:'В дозоре',scouting:'В разведке',smithing:'В кузнице',shooting:'Стреляет',training:'Тренируется',talking:'Беседует',eating:'Обедает',sleeping:'Спит',exiting_cave:'Выходит из пещеры',entering_cave:'Возвращается',landing:'Садится',taking_off:'Взлетает',flying:'В полёте',waking:'Пробуждается',alert:'Настороже',flight:'На метле',fly:'В полёте',walk:'В пути',walking:'В пути',work:'За работой',idle:'Отдыхает',feed:'Кормится',roam:'Бродит',flee:'Убегает',sleep:'Спит',social:'Беседует',eat:'Ест',drink:'Пьёт',trade:'Торгует',mix:'Варит зелье',gather:'Собирает травы'}
export function personId(a){return a.roadside||a.id==='merchant268'?a.id:'person:'+(a.region??1)+':'+a.id}
export function roster(poses,actors,manager,dragon){
 const out=[]
 for(const p of poses){
  const c=manager.getCreature(p.id),d=p.kind==='dragon',f=d&&dragon
  const name=p.kind==='knight'?ranks[+p.id.at(-1)]:species[p.kind]
  const hidden=p.inside||p.visible===false||d&&!['taking_off','flying','landing'].includes(p.state)
  out.push({id:p.id,name:name||p.kind,kind:p.kind,home:BIOMES_019[c?.region]?.name,state:p.state,
   ...p.position,inside:!d&&(p.inside||p.visible===false),hidden:hidden||!['dragon','knight','mage'].includes(p.kind),
   ...(f?{x:485+f.x,y:19.5+f.y,z:-405+f.z}:{}),vx:p.velocity?.x,vz:p.velocity?.z})
 }
 for(const a of actors){
  const [x,z]=a.projected||[a.visualX,a.visualZ]
  if(!Number.isFinite(x+z)||a.id==null)continue
  out.push({id:personId(a),x,z,y:a.y,name:a.name,job:a.job,kind:a.activity==='fauna'?'animal':'resident',
   home:a.homeLot==null?null:['Ивовый Брод','Северный лес','Речная долина','Каменный край'][a.region??1],
   state:a.stage,activity:a.caption||verbs[a.activity],inside:a.inside,hidden:true})
 }
 return out
}
export function describe(s){
 const dir=Math.hypot(s.vx,s.vz)>.02?['на север','на северо-восток','на восток','на юго-восток','на юг','на юго-запад','на запад','на северо-запад'][(8+Math.round(Math.atan2(s.vx,-s.vz)*4/Math.PI))%8]:null
 return [...new Set([s.job||species[s.kind],s.activity,verbs[s.state]||s.state,s.inside?'Внутри':null,dir,s.home].filter(v=>v&&v!==s.name))].join(' · ')
}
export function portraits({root,cam,picker,presets,runtime},map,signal){
 const list=map?.dialog.querySelector('select'),all=()=>runtime.markers()
 const box=document.createElement('aside')
 box.className='portrait021c';box.hidden=true
 box.style.cssText='position:absolute;z-index:10;bottom:calc(132px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);padding:14px 18px;width:min(78vw,295px);border:2px solid #ac803e;outline:1px solid #ffe6aa;outline-offset:-6px;background:radial-gradient(ellipse at 42% 31%,#fcebc1,#d6a86a);border-radius:16px;box-shadow:0 12px 30px #07181988;color:#40270f;font:16px Georgia,serif'
 box.innerHTML='<button style="float:right" aria-label="Закрыть карточку">×</button><strong></strong><div style="font:14px/1.45 system-ui;margin:6px 0"></div><button style="width:auto;padding:0 16px;background:#22493b">Наблюдать</button>'
 root.append(box)
 const [close,watch]=box.querySelectorAll('button')
 let id
 function hide(){id=null;box.hidden=true}
 function refresh(){
  if(!id)return
  const s=all().find(p=>p.id===id)
  if(!s)return
  box.querySelector('strong').textContent=s.name||species[s.kind]
  box.querySelector('div').textContent=describe(s)
 }
 function show(key){
  if(!all().some(p=>p.id===key))return false
  while(box.children.length>4)box.lastElementChild.remove()
  map?.dialog.close();id=key;box.hidden=false;refresh()
  return true
 }
 close.onclick=hide
 watch.onclick=()=>{
  const s=all().find(p=>p.id===id);hide()
  if(!s)return
  if(cam.assist.observe)return cam.assist.observe(s.id)
  presets.point=[s.x,s.z,11,cam.pose.a,.54]
  picker.value=s.kind==='dragon'?'hoard':'point';picker.dispatchEvent(new Event('change'))
 }
 cam.assist.card=show
 cam.assist.personId=personId
 root.addEventListener('portrait021c',e=>show(e.detail),{signal})
 picker.addEventListener('change',hide,{signal})
 if(list){
  const group=document.createElement('optgroup');group.label='Обитатели'
  list.insertBefore(group,list.options[1])
  const fill=()=>{
   hide();group.replaceChildren()
   for(const s of all())if(!s.inside||s.kind==='dragon')group.append(new Option([s.name,s.home||s.job].filter(Boolean).join(' · '),'watch:'+s.id))
  }
  root.querySelector('.atlas-toggle').addEventListener('click',fill,{signal})
  list.addEventListener('pointerdown',fill,{signal})
  list.addEventListener('change',e=>{
   if(!list.value.startsWith('watch:'))return
   e.stopImmediatePropagation();show(list.value.slice(6))
  },{capture:true,signal})
  map.dialog.addEventListener('atlas-select',({detail:s})=>{if(s.kind)show(s.id)},{signal})
 }
 signal.addEventListener('abort',()=>box.remove())
 return refresh
}
