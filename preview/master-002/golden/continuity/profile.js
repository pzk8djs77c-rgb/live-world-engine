import {summarize} from './route.js'
export const titles={residents:'Жители',society:'Общество',animals:'Существа',animation:'Анимация',dragon:'Дракон',camera:'Камера',environment:'Окружение',terrain:'Участки',groves:'Растения',weather:'Погода',lighting:'Свет',shadows:'Подготовка теней',particles:'Частицы',prepare:'Подготовка кадра',render:'Отправка WebGL'}
export function stats(rows){
 if(!rows.length)return null
 const summary=summarize(rows),worst=rows.reduce((m,r)=>Math.max(m,r.ms),0)
 const avg=k=>{
  let count=0,total=0
  for(const row of rows)if(Number.isFinite(row[k])){count++;total+=row[k]}
  return count?total/count:null
 }
 return {...summary,meanMs:summary.duration/rows.length,minFPS:1000/worst,currentFPS:1000/rows.at(-1).ms,worst,
  long:Object.fromEntries([16.7,33,50,100,250].map(t=>[t,rows.filter(r=>r.ms>t).length])),
  gpuMs:avg('gpuMs'),updateMs:avg('updateMs'),cpu:Object.fromEntries(Object.keys(titles).map(k=>[k,avg(k)]))}
}
export const fmt=n=>Number.isFinite(n)?Number(n.toFixed(2)):'н/д'
export function details(d,canvas,renderer,scene){
 let lights=0
 scene.traverseVisible(o=>{if(o.isLight&&o.intensity>0&&o.layers.test(scene.userData.profileEye.layers))lights++})
 const data=window.liveWorld020?.inspect(),t=data?.terrain
 return {day:d.day,time:d.dayFraction,weather:d.weather,season:d.season,radius:d.cameraRadius,
  lights,active:data?.activeCreatures??null,chunks:t?.activeChunks??null,
  load:t?.pendingChunks==null?null:t.pendingChunks+(t.waitingGroves||0),unload:t?.pendingUnload??null,
  geometries:d.geometries,textures:d.textures,programs:d.programs,
  heapMiB:performance.memory?performance.memory.usedJSHeapSize/1048576:null,deviceGiB:navigator.deviceMemory??null,
  width:canvas.width,height:canvas.height,dpr:devicePixelRatio,pixelRatio:renderer.getPixelRatio(),
  cave:data?.lair?.progress??null,dragon:data?.lair?.state??null,fortress:data?.fort?.ready??false}
}
export function readout(s,d){
 if(!s||!d)return 'Ожидание кадров…'
 const cpu=Object.entries(titles).map(([k,name])=>name+' '+fmt(s.cpu[k])).join('  ·  ')
 return ['FPS  сейчас '+fmt(s.currentFPS)+'   ср. '+fmt(s.fps)+'   мин. '+fmt(s.minFPS),
  'Кадр  '+fmt(s.meanMs)+' мс   макс. '+fmt(s.worst),
  'P50 '+fmt(s.p50)+'   P95 '+fmt(s.p95)+'   P99 '+fmt(s.p99),
  '>16,7 / 33 / 50 / 100 / 250 мс',
  [16.7,33,50,100,250].map(k=>s.long[k]).join('  /  '),
  'Вызовы '+fmt(s.calls)+'   треуг. '+Math.round(s.triangles),
  'Геометрии '+d.geometries+'   текстуры '+d.textures,
  'Свет '+d.lights+'   существа '+fmt(d.active)+'   участки '+fmt(d.chunks),
  'Загрузка '+fmt(d.load)+'   выгрузка '+fmt(d.unload),
  'JS '+fmt(d.heapMiB)+' МиБ   ОЗУ '+fmt(d.deviceGiB)+' ГиБ',
  d.width+' × '+d.height+'   DPR '+fmt(d.dpr)+'   рендер ×'+fmt(d.pixelRatio),
  'GPU '+fmt(s.gpuMs)+' мс   CPU, мс ↓',cpu].join('\n')
}
export function install(options){
 const {root,scene,eye,canvas,renderer}=options
 scene.userData.profile021c=true;scene.userData.profileEye=eye
 const el=document.createElement('details')
 el.className='gauge';el.open=true
 el.innerHTML=`<style>#valley .gauge{position:absolute;z-index:12;top:calc(64px + env(safe-area-inset-top));right:max(9px,env(safe-area-inset-right));color:#fff3dd;box-sizing:border-box;max-width:94vw;background:#102822f2;border:1px solid #efc1837d;border-radius:17px;font:13px/1.45 system-ui;overflow:auto;max-height:calc(100svh - 155px - env(safe-area-inset-top) - env(safe-area-inset-bottom));box-shadow:0 6px 20px #0004}
 #valley .gauge[open]{width:min(336px,94vw);padding:0 13px 10px}
 #valley .gauge summary{padding:12px;cursor:pointer;color:#ffdc99;font-weight:bold}
 #valley .gauge pre{font:12px/1.5 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0}
 #valley .gauge button,#valley .gauge select{width:100%;max-width:100%;padding:5px 9px;margin:3px 0;white-space:normal}
 #valley .gauge button.primary{background:#ffda91;color:#19352b}
 #valley .gauge progress,#valley .gauge textarea{width:100%;box-sizing:border-box;accent-color:#e4b46a}
 #valley .gauge td,#valley .gauge th{font:12px system-ui;padding:4px;text-align:left;border-bottom:1px solid #ffffff24}
 #valley .gauge{overscroll-behavior:contain}
 #valley .gauge summary{min-height:44px;box-sizing:border-box}
 #valley .gauge:has(progress:not([hidden]))>pre,
 #valley .gauge:has(progress:not([hidden])) .tour>select{display:none}
 #valley .gauge[open]:has(progress:not([hidden])){width:min(222px,75vw);padding:0 10px 8px}
 #valley .gauge:has(progress:not([hidden])) .tour>div{line-height:1.28}
 #valley .gauge:has(progress:not([hidden])) progress{height:8px;display:block;margin:2px 0 5px}
 #valley .gauge .primary{min-height:44px}
 #valley:has(.gauge) .observer{top:calc(118px + env(safe-area-inset-top))!important}
 #valley:has(.gauge[open] progress:not([hidden])) .observer{top:calc(228px + env(safe-area-inset-top))!important}
 @media (orientation:landscape) and (min-width:720px){
 #valley:has(.gauge) .observer,#valley:has(.gauge[open] progress:not([hidden])) .observer{top:calc(68px + env(safe-area-inset-top))!important;left:34%!important}
 }
 </style><summary>Замеры</summary><div class="tour"></div><pre></pre>`
 root.append(el)
 const pre=el.querySelector('pre'),summary=el.querySelector('summary')
 const rows=[]
 let last,stamp=-Infinity,latest,session
 const controller=new AbortController(),signal=controller.signal
 function suspend(){last=null;session?.suspend()}
 document.addEventListener('visibilitychange',suspend,{signal})
 window.addEventListener('pagehide',e=>{
  suspend()
  if(!e.persisted){controller.abort();el.remove();session?.dispose()}
 },{signal})
 canvas.addEventListener('lwe-frame',({detail:d})=>{
  if(document.hidden||scene.userData.contextLost)return suspend()
  const ms=last==null?0:d.time-last;last=d.time
  const draw=d.time-stamp>=600
  if(draw||!latest){latest=details(d,canvas,renderer,scene);stamp=d.time}
  if(ms>0){
   const row={...d.cpu,transfers:d.transfers,ms,calls:d.calls,triangles:d.triangles,updateMs:d.updateMs,gpuMs:d.gpuMs,render:d.renderSubmitMs}
   rows.push(row);if(rows.length>240)rows.shift()
   session?.frame(row,d,latest,draw)
  }
  if(draw){
   const s=stats(rows)
   summary.textContent=(s?fmt(s.fps)+' FPS':'Замеры')+(session?.caption()||'')
   if(el.open)pre.textContent=readout(s,latest)
  }
 },{signal})
 return {suspend,attach(s){session=s},el,signal}
}
