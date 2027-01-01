import {stats,fmt,titles} from './profile.js'
const key='lwe.021c.latest.v1'
export const route=[
 [0,'world-home','Ивовый Брод'],[10,'houses','Между домами'],[20,'witch','Хижина и лес'],
 [30,'wide','Панорама'],[40,'atlas','Карта и перелёт'],[50,'guard','Замок и рыцари'],
 [60,'pass021','Горная дорога'],[70,'hoard','Вход в пещеру'],[85,'gold','Дракон и золото'],
 [100,'exit','Выход'],[110,'world-home','Возвращение']]
const scenarios={normal:'Основной маршрут',winter:'Зима',night:'Ночь',rain:'Ливень',max:'Дальний обзор',flight:'Полёт дракона',crowd:'Населённые места',travel:'Частые перелёты'}
export function itinerary(mode){
 const stops={max:['wide'],flight:['dragon'],crowd:['world-home','market','world-river','castle-yard','world-stone'],travel:['world-home','mage_spire','pass021','magic_forest','castle_highlands','world-home']}[mode]
 if(!stops)return route
 return Array.from({length:stops.length===1?1:10},(_,i)=>[i*12,stops[i%stops.length],scenarios[mode]+' · '+stops[i%stops.length]])
}
function cause(row){
 const [k,v]=Object.entries(row).filter(([k,v])=>titles[k]&&Number.isFinite(v)).sort((a,b)=>b[1]-a[1])[0]||[]
 // A RAF gap covers the preceding submission. Timings are evidence, not proof.
 if(v>row.ms*.55)return titles[k]+' · средняя уверенность'
 if(row.gpuMs>row.ms*.65)return 'Возможна нагрузка GPU · низкая уверенность'
 return 'Причина не установлена · низкая уверенность'
}
export function report(rows,legs,meta){
 const stages=legs.map(({id,name,completed,reason,reachedMs},i)=>({id,name,completed,reason,reachedMs,stats:stats(rows.filter(r=>r.leg===i))}))
 const heavy=stages.filter(s=>s.stats).sort((a,b)=>b.stats.p95-a.stats.p95).slice(0,3).map(s=>s.name)
 const slow=rows.filter(r=>r.ms>50).sort((a,b)=>b.ms-a.ms).slice(0,12).map(r=>({time:r.t,ms:r.ms,stage:legs[r.leg].name,transfers:r.transfers,submitMs:r.render,cause:cause(r),cpu:Object.fromEntries(Object.keys(titles).map(k=>[k,r[k]]))}))
 const uploads=rows.filter(r=>r.transfers).map(r=>r.transfers)
 const gl=uploads.length?Object.fromEntries(['bufferKiB','buffers','textures','programs','compileMs','uploadMs','linkCheckMs'].map(k=>[k,uploads.reduce((n,a)=>n+a[k],0)])):null
 return {...meta,gl,summary:stats(rows),stages,heavy,slow,intervalsMs:rows.map(r=>Math.round(r.ms*100)/100)}
}
export function digest(data){
 const s=data.summary
 if(!s)return 'Нет данных'
 return ['Ивовый Брод · '+scenarios[data.mode]+' · '+fmt(s.duration/1000)+' с',
  fmt(s.fps)+' FPS · P50 / P95 / P99 '+[s.p50,s.p95,s.p99].map(fmt).join(' / ')+' мс',
  'Максимум '+fmt(s.worst)+' мс · свыше 50 мс '+s.long[50],
  'Тяжёлые участки — '+data.heavy.join(', '),
  ...data.stages.map(v=>v.name+' · '+fmt(v.stats?.fps)+' FPS'+(!v.completed?' · не завершено':'') ),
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
 let lastReport,stage,rows,legs,original,plan,elapsed=0,index=-1,status='idle',meta,armed=false,lastRow
 const change=(el,id)=>{el.value=id;el.dispatchEvent(new Event('change'))}
 const go=id=>change(picker,id)
 const scenario=()=>status==='running'?mode.value:null
 const closeMap=()=>{if(map?.open)map.close()}
 function show(data){
  lastReport=data;result.hidden=false;manual.hidden=true
  select('pre').textContent=digest(data).split('\n').slice(0,4).join('\n')
  const table=select('table');table.replaceChildren()
  function line(...fields){const r=table.insertRow();for(const f of fields)r.insertCell().textContent=f}
  line('Участок','FPS','P95 мс','>50')
  for(const s of data.stages)line(s.name+(s.completed?'':' ⚠'),fmt(s.stats?.fps),fmt(s.stats?.p95),fmt(s.stats?.long[50]))
  if(data.stages.some(s=>!s.completed))line('⚠ Не завершено')
  for(const r of data.slow.slice(0,3))line(fmt(r.time/1000)+' с',fmt(r.ms)+' мс',r.cause)
 }
 function enter(at,id,name){
  stage={id,name,completed:false,at};legs.push(stage);index++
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
  if(id==='atlas'&&elapsed>42000&&!stage.sent){
   stage.sent=true
   if(map?.open)map.querySelector('.go').click();else go('castle_highlands')
  }
  if(id==='guard'&&!cam.assist.tracking&&picker.value==='castle_highlands')cam.assist.observe?.('knight')
  if(id==='houses'&&!cam.assist.flying)cam.to.a+=.0035
  const arrived=!cam.assist.flying
  const ok={wide:d.cameraRadius>cam.maxRange*.97,atlas:stage.opened&&stage.sent&&picker.value==='castle_highlands',
   guard:s.fortress&&String(cam.assist.tracking).startsWith('knight'),gold:s.cave>=.995,
   hoard:s.cave>=.995,exit:s.cave===0&&meta.entered,dragon:s.dragon==='flying',
   houses:picker.value==='point'}[id]??(picker.value===id)
  if(s.cave>=.995)meta.entered=true
  if(ok&&arrived&&!stage.completed){
   stage.completed=true;stage.reachedMs=elapsed
  }
 }
 function finish(done){
  if(status!=='running')return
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
  if(done)try{localStorage.setItem(key,JSON.stringify(data))}catch{note.textContent+=' Хранилище недоступно.'}
  panel.el.open=true;show(data)
 }
 function start(){
  if(status==='running')return
  original={id:picker.value,follow:cam.assist.tracking,season:seasonUI.value,paused:read().paused,pose:['x','z','r','a','p'].map(k=>cam.pose[k])}
  rows=[];legs=[];index=-1;elapsed=0;lastRow=null;plan=itinerary(mode.value)
  meta={version:'021C',started:new Date().toISOString(),mode:mode.value,agent:navigator.userAgent,samples:[],entered:false}
  if(original.paused)root.querySelector('.pause').click()
  if(mode.value==='winter')change(seasonUI,'winter')
  status='running';armed=false;run.textContent='Остановить тест';mode.disabled=true;progress.hidden=false;progress.value=0
  result.hidden=true;note.textContent=plan[0][2]
  enter(...plan[0])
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
   progress.value=elapsed;note.textContent=stage.name+' · '+Math.min(120,Math.floor(elapsed/1000))+' / 120 с'
  }
  if(elapsed>=120000){
   if(!stage.completed)stage.reason='Не достигнуто за отведённое время'
   return finish(true)
  }
  while(index+1<plan.length&&elapsed>=plan[index+1][0]*1000){
   if(!stage.completed)stage.reason='Не достигнуто за отведённое время'
   if(stage.id==='atlas')closeMap()
   enter(...plan[index+1])
  }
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
