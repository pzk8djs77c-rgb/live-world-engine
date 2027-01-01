// The middle tier is the original P8.2c rendering budget. Profiles only touch
// presentation; the simulation, resident counts and camera stay unchanged.
export const profiles=[
 {id:'fast',title:'Производительность',distance:.89,shadows:768,water:.58,density:.72,detail:.81,mist:.72,particles:.68,reflections:.55,dpr:1.55},
 {id:'balanced',title:'Сбалансированный',distance:1,shadows:1024,water:1,density:1,detail:1,mist:1,particles:1,reflections:1,dpr:1.7},
 {id:'high',title:'Высокое качество',distance:1.13,shadows:1536,water:1.17,density:1.1,detail:1.13,mist:1.1,particles:1.12,reflections:1.08,dpr:2}
]
const storageKey='lwe.021c.graphics.v1'
const fields={distance:'Дальность обзора',shadows:'Тени',water:'Вода',density:'Травы вдали',detail:'Дальность деталей',mist:'Атмосфера',particles:'Частицы',reflections:'Отражения',dpr:'Разрешение'}
const sound={ambient:'Окружение',creatures:'Существа',ui:'Интерфейс'}
export function limiter(){
 let next=0
 return (now,last,fps)=>{
  if(!fps||!last){next=0;return false}
  const dt=1000/fps
  if(!next)next=last+dt
  if(now<next-.6)return true
  next=now-next>dt?now+dt:next+dt
  return false
 }
}
export function installQuality({root,scene,sun,renderer,params}){
 const row=document.createElement('section'),panel=root.querySelector('.live-panel')
 row.className='q021'
 row.innerHTML=`<style>
 #valley nav:has(.live-panel[open]){z-index:16}
 #valley .live-panel[open]{overscroll-behavior:contain}
 #valley .q021{width:min(72vw,296px);padding:10px 0;font:14px/1.35 system-ui;color:#fff4d8}
 #valley .q021 label{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:44px}
 #valley .q021 select{width:auto;min-width:0;max-width:49%;font-size:16px;min-height:44px}
 #valley .q021>label{display:grid;grid-template-columns:1fr;color:#efd196;font:600 16px Georgia,serif}
 #valley .q021>label select{width:100%;max-width:100%}
 #valley .q021 details select{width:48%;flex:0 0 48%;font-size:16px}
 #valley .q021 details label{padding-bottom:4px}
 #valley .q021 small{display:block;color:#ffda90;min-height:18px;margin:6px 0}
 #valley .q021 summary{min-height:44px;line-height:44px}
 #valley .q021 input{accent-color:#e8bc78;width:46%;height:28px}
 #valley .q021 button{width:auto;padding:0 12px;color:#ffda90;border-color:#deb57295}
 </style><label>Графика<select name="mode"><option value="auto">Автоматический</option></select></label><small></small>
 <details><summary>Изображение и звук</summary></details>`
 panel.querySelector('summary')?.after(row)
 if(!row.parentElement)panel.append(row)
 const select=row.querySelector('select'),note=row.querySelector('small'),details=row.querySelector('details')
 const signal=new AbortController(),bind=(el,event,handler)=>el.addEventListener(event,handler,{signal:signal.signal})
 let initial={}
 try{initial=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
 const state={},nodes={},mix=root.querySelector('.mix input'),limit=limiter()
 const locked=params.get('test021c')==='1'
 scene.userData.quality021c=state
 for(const p of profiles)select.add(new Option(p.title,p.id))
 const mode=params.get('quality021c')||initial.mode
 select.value=profiles.some(p=>p.id===mode)?mode:'auto'
 const field=(k,name,options)=>{
  const label=document.createElement('label'),input=document.createElement(options?'select':'input')
  label.textContent=name;label.append(input);details.append(label)
  input.name=k;nodes[k]=input
  if(options){
   options.forEach(([text,value])=>input.add(new Option(text,value)))
   if(options.some(([,v])=>String(v)===initial[k]))input.value=initial[k]
  }else{
   input.type='range';input.min=0;input.max=100
   input.value=initial[k]??(k==='ambient'?mix?.value??62:k==='creatures'?100:30)
  }
  bind(input,options?'change':'input',()=>{if(options)apply();else audio();save()})
 }
 for(const [k,name] of Object.entries(fields)){
  const labels=k==='shadows'?['768','1024','1536']:k==='dpr'?['×1,55','×1,7','×2']:['Меньше','Средне','Больше']
  field(k,name,[['Режим',''],...profiles.map((p,i)=>[labels[i],p[k]])])
 }
 field('fps','Лимит FPS',[['Нет',0],['30',30],['40',40],['60',60]])
 for(const [k,name] of Object.entries(sound))field(k,name)
 function save(){
  if(locked)return
  const data={mode:select.value}
  for(const [k,input] of Object.entries(nodes))data[k]=input.value
  try{localStorage.setItem(storageKey,JSON.stringify(data))}
  catch{note.textContent+=' · до закрытия страницы'}
 }
 function audio(){
  for(const k in sound)state[k]=Number(nodes[k].value)/100
  root.dataset.uiVolume=String(state.ui)
  if(mix&&mix.value!==nodes.ambient.value){
   mix.value=nodes.ambient.value;mix.dispatchEvent(new Event('input'))
  }
 }
 if(mix)bind(mix,'input',()=>{
  nodes.ambient.value=mix.value;state.ambient=Number(mix.value)/100;save()
 })
 function apply(){
  const profile=locked?profiles[1]:profiles.find(p=>p.id===select.value)||profiles[1]
  for(const k in fields)state[k]=(!locked&&Number(nodes[k].value))||profile[k]
  state.fps=locked?0:Number(nodes.fps.value)
  if(sun.shadow.mapSize.x!==state.shadows){
   sun.shadow.map?.dispose();sun.shadow.map=null
   sun.shadow.mapSize.set(state.shadows,state.shadows)
   renderer.shadowMap.needsUpdate=true
  }
  const ratio=Math.min(devicePixelRatio,state.dpr)
  if(Math.abs(renderer.getPixelRatio()-ratio)>.001)renderer.setPixelRatio(ratio)
  note.textContent=locked?'Замер · исходная графика без лимита FPS':profile.title+' · ×'+ratio.toLocaleString('ru')
 }
 const reset=document.createElement('button')
 reset.textContent='Вернуть рекомендуемые';details.append(reset)
 bind(reset,'click',()=>{
  select.value='auto'
  for(const k in fields)nodes[k].value=''
  nodes.fps.value='0';nodes.ambient.value='62';nodes.creatures.value='100';nodes.ui.value='30'
  apply();audio();save()
 })
 bind(select,'change',()=>{apply();save()})
 if(locked)for(const e of row.querySelectorAll('input,select,button'))e.disabled=true
 if(params.get('settings021c')==='1'){panel.open=true;details.open=true}
 function dispose(){
  signal.abort();row.remove();delete root.dataset.uiVolume;delete scene.userData.quality021c
 }
 bind(window,'pagehide',e=>{if(!e.persisted)dispose()})
 apply();audio()
 return {state,dispose,skip:(now,last)=>limit(now,last,state.fps),tick(){}}
}
