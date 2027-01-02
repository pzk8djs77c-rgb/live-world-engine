import {stats,fmt,titles} from './profile.js'
const key='lwe.021c.latest.v1'
export const route=[
 [0,'world-home','Ивовый Брод'],[10,'houses','Между домами'],[20,'witch','Хижина и лес'],
 [30,'wide','Панорама'],[40,'atlas','Карта и перелёт'],[50,'guard','Замок и рыцари'],
 [60,'pass021','Горная дорога'],[70,'hoard','Вход в пещеру'],[85,'gold','Дракон и золото'],
 [100,'exit','Выход'],[110,'world-home','Возвращение']]
const scenarios={normal:'Основной маршрут',winter:'Зима',night:'Ночь',rain:'Ливень',max:'Дальний обзор',flight:'Полёт дракона',crowd:'Населённые места',travel:'Частые перелёты',untimed:'Проверка прибытия без лимита'}
export function itinerary(mode){
 const stops={max:['wide'],flight:['dragon'],crowd:['world-home','market','world-river','castle-yard','world-stone'],travel:['world-home','mage_spire','pass021','magic_forest','castle_highlands','world-home']}[mode]
 if(!stops)return route
 return Array.from({length:stops.length===1?1:10},(_,i)=>[i*12,stops[i%stops.length],scenarios[mode]+' · '+stops[i%stops.length]])
}
const labels={completed:'Готово',late:'С опозданием',incomplete:'Не завершено',skipped:'Пропущено',interrupted:'Остановлено'}
const label=s=>labels[s.status]||(s.completed?'Готово':'Не завершено')
// Active-time offsets in ms. A RAF interval belongs to the stage that
// submitted the previous frame. No interpolation across an unobserved gap.
export function leg(plan,i,startMs,untimed=false){
 const [at,id,name]=plan[i]
 return {id,name,plannedStartMs:untimed?null:at*1000,actualStartMs:startMs,
  plannedEndMs:untimed?null:(plan[i+1]?.[0]??120)*1000,
  reachedMs:null,transitionMs:null,frames:0,status:'incomplete',reason:null,completed:false,legacyCompleted:false}
}
export function observeArrival(stage,ms,arrived,legacy=arrived){
 stage.frames++
 if(legacy)stage.legacyCompleted=true
 if(!arrived||stage.reachedMs!=null)return
 stage.reachedMs=ms;stage.transitionMs=ms-stage.actualStartMs
 stage.completed=stage.plannedEndMs==null||ms<=stage.plannedEndMs
 stage.status=stage.completed?'completed':'late'
 if(!stage.completed)stage.reason='Первое подтверждение на '+fmt(ms-stage.plannedEndMs)+' мс позже срока. Между кадрами время прибытия неизвестно.'
}
export function closeLeg(stage,interrupted=false){
 if(interrupted){
  stage.status='interrupted';stage.reason='Остановлено пользователем';stage.completed=false
 }else if(stage.actualStartMs===null){
  stage.status='skipped';stage.reason='Длинный кадр перекрыл всё окно'
 }else if(stage.reachedMs===null){
  stage.reason=stage.actualStartMs>stage.plannedStartMs?'Поздний старт после границы этапа, прибытие не подтверждено':'До конца окна прибытие не подтверждено'
 }
 return stage
}
function cause(row){
 const [k,v]=Object.entries(row).filter(([k,v])=>titles[k]&&Number.isFinite(v)).sort((a,b)=>b[1]-a[1])[0]||[]
 // A RAF gap covers the preceding submission. Timings are evidence, not proof.
 if(v>row.ms*.55)return titles[k]+' · средняя уверенность'
 if(row.gpuMs>row.ms*.65)return 'Возможна нагрузка GPU · низкая уверенность'
 return 'Причина не установлена · низкая уверенность'
}
export function report(rows,legs,meta){
 const stages=legs.map(({opened,sent,...stage},i)=>({...stage,stats:stats(rows.filter(r=>r.leg===i))}))
 const heavy=stages.filter(s=>s.stats).sort((a,b)=>b.stats.p95-a.stats.p95).slice(0,3).map(s=>s.name)
 const slow=rows.filter(r=>r.ms>50).sort((a,b)=>b.ms-a.ms).slice(0,12).map(r=>({time:r.t,ms:r.ms,stage:legs[r.leg].name,transfers:r.transfers,submitMs:r.render,cause:cause(r),cpu:Object.fromEntries(Object.keys(titles).map(k=>[k,r[k]]))}))
 const uploads=rows.filter(r=>r.transfers).map(r=>r.transfers)
 const gl=uploads.length?Object.fromEntries(['bufferKiB','buffers','textures','programs','compileMs','uploadMs','linkCheckMs'].map(k=>[k,uploads.reduce((n,a)=>n+a[k],0)])):null
 return {...meta,methodology:'021C-v2',onTime:stages.filter(s=>s.completed).length,
  legacyCount:meta.mode==='untimed'?null:stages.filter(s=>s.legacyCompleted).length,
  gl,summary:stats(rows),stages,heavy,slow,intervalsMs:rows.map(r=>Math.round(r.ms*100)/100)}
}
export function digest(data){
 const s=data.summary
 if(!s)return 'Нет данных'
 return ['Ивовый Брод · '+scenarios[data.mode]+' · '+fmt(s.duration/1000)+' с',
  fmt(s.fps)+' FPS · P50 / P95 / P99 '+[s.p50,s.p95,s.p99].map(fmt).join(' / ')+' мс',
  'Максимум '+fmt(s.worst)+' мс · свыше 50 мс '+s.long[50],
  'Тяжёлые участки — '+data.heavy.join(', '),
  (data.methodology||'021C-v1')+' · '+data.stages.filter(s=>s.completed).length+'/'+data.stages.length+(data.legacyCount==null?'':' · по прежнему правилу '+data.legacyCount),
  ...data.stages.map(v=>v.name+' · '+fmt(v.stats?.fps)+' FPS'+' · '+label(v)+(v.frames==null?'':' · кадров '+v.frames) ),
  ...data.slow.slice(0,3).map(r=>fmt(r.ms)+' мс · '+r.stage+' · '+r.cause)].join('\n')
}
export function installTour(panel,{root,picker,cam,params,seasonUI,read,presets}){
 const host=panel.el.querySelector('.tour'),select=s=>host.querySelector(s)
 host.innerHTML=`<select aria-label="Сценарий"></select><button class="primary">Запустить тест производительности</button>
 <progress max="120000" value="0" hidden></progress><div role="status">120 секунд в активном окне. Сворачивание приостанавливает замер.</div>
 <section hidden><pre></pre><table style="width:100%"></table><button class="copy">Скопировать отчёт</button><button class="save">Скачать JSON</button>
 <textarea readonly rows="6" aria-label="Отчёт для ручного копирования" hidden></textarea></section>`
 const run=select('.primary'),progress=select('progress'),mode=select('select'),note=select('div'),result=select('section'),manual=select('textarea')
 for(const [id,title] of Object.entries(scenarios))mode.add(new Option(title,id))
 if(Object.hasOwn(scenarios,params.get('stress021c')))mode.value=params.get('stress021c')
 const map=root.querySelector('.atlas')
 const untimed=()=>mode.value==='untimed'
 const guidance=()=>note.textContent=untimed()?'Без лимита. Каждый этап ждёт прибытия. Можно остановить вручную.':'120 секунд в активном окне. Сворачивание приостанавливает замер.'
 mode.onchange=guidance;guidance()
 let lastReport,stage,rows,legs,original,plan,elapsed=0,index=-1,status='idle',meta,armed=false,lastRow
 const change=(el,id)=>{el.value=id;el.dispatchEvent(new Event('change'))}
 const go=id=>change(picker,id)
 const scenario=()=>status==='running'?mode.value:null
 const closeMap=()=>{if(map?.open)map.close()}
 function show(data){
  lastReport=data;result.hidden=false;manual.hidden=true
  select('pre').textContent=digest(data).split('\n').slice(0,5).join('\n')
  const table=select('table');table.replaceChildren()
  function line(...fields){const r=table.insertRow();for(const f of fields)r.insertCell().textContent=f}
  line('Участок','FPS','P95 мс','>50')
  for(const s of data.stages)line(s.name+(s.completed?'':' · '+label(s)),fmt(s.stats?.fps),fmt(s.stats?.p95),fmt(s.stats?.long[50]))
  for(const r of data.slow.slice(0,3))line(fmt(r.time/1000)+' с',fmt(r.ms)+' мс',r.cause)
 }
 function enter(){
  stage=leg(plan,++index,elapsed,untimed());legs.push(stage)
  const {id}=stage
  if(id==='houses'){
   presets.point=[-15.5,141,12,1.2,.54];go('point')
  }else if(id==='wide'){cam.assist.stop();cam.to.r=cam.maxRange}
  else if(id==='atlas'){
   root.querySelector('.atlas-toggle')?.click()
   if(map?.open){change(map.querySelector('select'),'castle_highlands');stage.opened=true}
  }else if(id==='guard'){
   if(picker.value==='castle_highlands')cam.assist.observe?.('knight')
  }else if(id==='dragon'){cam.assist.observe?.('dragon')}
  else if(id==='exit'){root.querySelector('.dragon-controls button:last-child')?.click()}
  else if(id!=='gold')go(id)
 }
 function update(d,s){
  const id=stage.id
  if(id==='atlas'&&(untimed()?elapsed-stage.actualStartMs>2000:elapsed>42000)&&!stage.sent){
   stage.sent=true
   if(map?.open)map.querySelector('.go').click();else go('castle_highlands')
  }
  if(id==='guard'&&!cam.assist.tracking&&picker.value==='castle_highlands')cam.assist.observe?.('knight')
  if(id==='houses'&&!cam.assist.flying)cam.to.a+=.0035
  const arrived=!cam.assist.flying
  const ok=sample=>({wide:d.cameraRadius>cam.maxRange*.97,atlas:stage.opened&&stage.sent&&picker.value==='castle_highlands',
   guard:sample.fortress&&String(cam.assist.tracking).startsWith('knight'),gold:sample.cave>=.995,
   hoard:sample.cave>=.995,exit:sample.cave===0&&meta.entered,dragon:sample.dragon==='flying',
   houses:picker.value==='point'}[id]??(picker.value===id))
  const current=window.liveWorld020?.travelSample?.()??s
  if(current.cave>=.995)meta.entered=true
  observeArrival(stage,elapsed,arrived&&ok(current),arrived&&ok(s))
 }
 function finish(done){
  if(status!=='running')return
  if(!done)closeLeg(stage,true)
  status=done?'complete':'stopped'
  closeMap();cam.assist.stop?.()
  if(seasonUI.value!==original.season)change(seasonUI,original.season)
  if(read().paused!==original.paused)root.querySelector('.pause').click()
  if(original.id&&presets[original.id]&&original.id!=='point')go(original.id)
  else {presets.point=original.pose;go('point')}
  if(original.follow)cam.assist.observe?.(original.follow)
  run.textContent='Запустить тест производительности';mode.disabled=false;progress.hidden=true
  const data=report(rows,legs,{...meta,status,finished:new Date().toISOString()})
  note.textContent=done?'Тест завершён':'Тест остановлен. Неполные данные.'
  if(done)try{localStorage.setItem(untimed()?key+'.untimed':key,JSON.stringify(data))}catch{note.textContent+=' Хранилище недоступно.'}
  panel.el.open=true;show(data)
 }
 function start(){
  if(status==='running')return
  original={id:picker.value,follow:cam.assist.tracking,season:seasonUI.value,paused:read().paused,pose:['x','z','r','a','p'].map(k=>cam.pose[k])}
  rows=[];legs=[];index=-1;elapsed=0;lastRow=null;plan=itinerary(mode.value)
  meta={version:'021C',started:new Date().toISOString(),mode:mode.value,agent:navigator.userAgent,samples:[],entered:false}
  if(original.paused)root.querySelector('.pause').click()
  if(mode.value==='winter')change(seasonUI,'winter')
  status='running';armed=false;run.textContent='Остановить тест';mode.disabled=true;progress.hidden=false;progress.max=untimed()?plan.length:120000;progress.value=0
  result.hidden=true;note.textContent=plan[0][2]
  enter()
 }
 function frame(row,d,s,draw){
  if(status!=='running')return
  if(!armed){armed=true;lastRow=row;return}
  elapsed+=row.ms
  rows.push({...lastRow,ms:row.ms,t:elapsed,leg:index})
  lastRow=row
  update(d,s)
  if(draw){
   meta.samples.push({t:elapsed,leg:index,...s})
   progress.value=untimed()?index:elapsed
   note.textContent=stage.name+' · '+(untimed()?(index+1)+' / '+plan.length:Math.min(120,Math.floor(elapsed/1000))+' / 120 с')
  }
  if(untimed()){
   // Observe each destination for at least one more submitted frame.
   if(!stage.completed||elapsed-stage.reachedMs<1000)return
  }else if(elapsed<stage.plannedEndMs)return
  closeLeg(stage)
  if(stage.id==='atlas')closeMap()
  if(!untimed()){
   // Never trigger destinations whose whole time window was skipped.
   while(index+1<plan.length&&elapsed>=(plan[index+2]?.[0]??120)*1000)
    legs.push(closeLeg(leg(plan,++index,null)))
  }
  if(index+1===plan.length)return finish(true)
  enter()
 }
 run.onclick=()=>status==='running'?finish(false):start()
 select('.copy').onclick=async()=>{
  const text=digest(lastReport)
  try{await navigator.clipboard.writeText(text);note.textContent='Отчёт скопирован';manual.hidden=true}
  catch{manual.hidden=false;manual.value=text;manual.focus();manual.select();manual.setSelectionRange(0,text.length);note.textContent='Удерживайте выделение и выберите «Скопировать»'}
 }
 select('.save').onclick=()=>{
  const link=document.createElement('a');link.download='live-world-021c.json'
  link.href=URL.createObjectURL(new Blob([JSON.stringify(lastReport,null,2)],{type:'application/json'}))
  host.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 try{const prior=JSON.parse(localStorage.getItem(key));if(prior?.summary){show(prior);note.textContent='Последний завершённый тест'}}catch{}
 panel.attach({frame,suspend(){armed=false},caption:()=>status==='running'?' · '+Math.floor(elapsed/1000)+' с':'',dispose(){delete window.liveBenchmark021c}})
 window.liveBenchmark021c={start,stop:()=>finish(false),get status(){return status},get stress(){return scenario()},report:()=>lastReport}
}
