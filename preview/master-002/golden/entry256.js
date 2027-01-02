import {parchment} from './parchment256.js';
import {local,stops,mark,world} from './world255.js';
import {floor} from './terrain255.js';
import {terrain} from './surface256.js';
import {regionalArt} from './regions256.js';
import {landmarks as createLandmarks} from "./landmarks256.js";
import {parseEnv259Flags,createEnvironment259} from './environment259.js';
import {life} from './life255.js';
import {skyState,createSky,createNightLights,atmosphere} from './night256.js';
import {cemetery} from './cemetery255.js';
import * as T from '../foundation/vendor/three.module.min.js';
import {atmosphereState} from '../foundation/atmosphere249.js';
import {SeasonEngine} from '../foundation/seasons.js';
import {soundscape} from '../foundation/grove242/sound249.js?v=265';
import {paint,smooth,clamp,sin,cos} from './land252.js';
import {build} from './art256.js';
import {grow} from './wood256.js';
import {control} from './camera255.js';
const params=new URLSearchParams(location.search);
const presets={graveyard:mark(122,-47.5,17,.14,.61),sky:[0,1.52,34,4.24,.12],witch:[0,1.52,18,.28,.56],close:[.02,3.04,8,.08,.39],wide:[2,4,34,.48,.8],trail:[11,13,19,.63,.74],deer:[7.85,1.72,10,.37,.51],edge:[22,36.8,33,.19,.82],junction:[9.2,40,18,.4,.82],market:[22,45,17,.22,.85],work:[13.3,36.1,13,.37,.71]};
for(const [key,[label,x,z,r,a,p]] of Object.entries(stops))presets['world-'+key]=mark(x,z,r,a,p);
// Same positions of interest, framed from their front paths in portrait.
Object.assign(presets,{
 graveyard:mark(122,-49.4,36,.04,.72),
 'world-farms':mark(-23.8,3,17,.66,.55),
 'world-home':mark(-2.2,1.52,34,.59,.56),
 'world-river':mark(-26,53,32,.32,.61),
 'world-stone':mark(81,-11.2,32,-.4,.61),
 'world-bridge':mark(5,6.25,22,.95,.43),
 'world-crossing':mark(16.22,46.6,23,1.98,.49),
 'world-lake':mark(-36,-68.5,24,-.08,.46),
 'world-gate':mark(67,14,33,.22,.51),
 'world-ruins':mark(23,-34,19,.52,.52),
 'world-manor':mark(122,-52,24,.25,.42),
 'world-lodge':mark(-26,29.3,18,.38,.48),
 'world-den':mark(76,-108.6,23,.18,.37),
 'world-camp':mark(27,-27,15,.43,.48),
 'world-pines':mark(-32.25,31.6,16,-.39,.53),
 'world-forest':mark(-153,-183,22,.32,.51),
 'world-valley':mark(205,145,23,.46,.59),
 'world-ridge':mark(178,-177,27,.56,.47),
 'world-west':mark(-190,0,23,.39,.61),
 'world-south':mark(-189,157,24,.46,.53),
 'world-east':mark(210,-127,24,.39,.56)
});
const trader268=true;
const witch267=trader268||params.get("witch267")==="1";
if(witch267)presets.witch=[0,2.48,23,.02,.39];
const shrine266=witch267||params.get('shrine266')==='1';
if(shrine266)presets['world-ruins']=mark(23,-34,22,.12,.79);
const lake264=shrine266||params.get('lake264')==='1';
if(lake264)presets['world-lake']=mark(-36,-69.43,23,.21,.49);
const tower262=lake264||params.get('tower262')==='1';
if(tower262){
 presets.tower=mark(192,141,37,.21,.33);
 presets['tower-path']=mark(198,144.6,38,1.05,1.12);
}
const oldYard=tower262||params.get('grave261')==='1';
if(oldYard)presets.graveyard=mark(189,-115,31,.125,.61);
const dracula=oldYard||params.get('castle260')==='1';
if(dracula)presets['world-manor']=mark(122,-52,34,.21,.39);
export async function mountValley(read,actions){
 const start=performance.now(),root=document.createElement('section');root.id='valley';
 document.getElementById('world-build').hidden=true;document.title='Ивовый Брод · 270';
 root.innerHTML=`<style>
 #valley{background:#263e37;user-select:none;-webkit-user-select:none}
 #valley [hidden]{display:none!important}
 #valley nav{justify-content:space-between;gap:6px;pointer-events:none}
 #valley :is(nav,footer)>*{pointer-events:auto}
 #valley :is(select,button,details.live-panel){background:#122c28d9;color:#fff4d8;border:1px solid #f3e7ae4f;border-radius:22px;min-height:44px;font:600 13px system-ui;box-shadow:0 3px 15px #0825242a}
 #valley .live-panel{position:relative;inset:auto;max-height:68svh;overflow:auto;align-self:start;padding:0 14px}
 #valley .live-panel[open]{position:absolute;top:0;left:0;z-index:9;padding-bottom:14px}
 #valley .live-panel:not([open]) summary:after{content:''}
 #valley .live-panel summary{font-weight:650;font-size:13px}
 #valley select{padding:0 11px;max-width:38vw}
 #valley .controls button{font:500 22px system-ui}
 #valley .day{font-size:12px}
 #valley footer{gap:7px;pointer-events:none}
 #valley footer select{position:static;opacity:1;height:44px;width:auto;max-width:47vw}
 #valley .pause{width:44px;padding:0}
 #valley .live-panel:not([open]){padding:0}
 #valley .live-panel summary{background:none;border:none}
 #valley .live-panel[open]{max-width:calc(100vw - 35px);background:#122c28f5}
 #valley .day{white-space:nowrap}
 #valley .day:before{display:none}
 @media(max-width:359px){#valley #season{max-width:27vw;padding:0 6px}#valley .day{font-size:10px}}
 #valley output{position:absolute;bottom:auto!important;top:82px;right:15px;pointer-events:none;font:11px/1.6 monospace;color:#fff1c8;white-space:pre;background:#112121af;border-radius:11px;padding:8px}
 #valley .notice{width:max-content}
 </style><canvas></canvas><div class="veil"></div>
 <nav><details class="live-panel"><summary>Мир</summary><p class="status"></p><div class="live-actions"><button class="speed">×1</button><button class="step">+ день</button></div><p><a href="hearth-249?view=witch">Сборка 249</a></p></details><span class="day"></span>
 <select aria-label="Сезон" id="season"><option value="auto">Календарь</option><option value="spring">Весна</option><option value="summer">Лето</option><option value="autumn">Осень</option><option value="winter">Зима</option></select>
 <button class="pause" aria-label="Пауза">Ⅱ</button></nav>
 <footer><select id="focus" aria-label="Ракурс"><option value="sky">Небо над долиной</option><option value="graveyard">Кладбище усадьбы</option><option value="witch">Дом ведьмы</option><option value="close">У котла</option><option value="wide">Весь лес</option><option value="trail">Тропа</option><option value="deer">Олень</option><option value="edge">Северный лес</option><option value="junction">Развилка тракта</option><option value="market">Площадь</option><option value="work">Мастерские</option><optgroup label="География мира">${Object.entries(stops).map(([k,[label]])=>'<option value="world-'+k+'">'+label+'</option>').join('')}<option value="world-camp">Привал у святилища</option><option value="world-pines">Лесная стоянка</option></optgroup></select>
 <div class="controls"><button id="tilt" aria-label="Наклон">↕</button><button id="minus" aria-label="Отдалить">−</button><button id="plus" aria-label="Приблизить">+</button></div></footer>
 <output hidden></output><div class="notice">Открываем долину…</div>`;
 document.body.append(root);
 const $=q=>root.querySelector(q),canvas=$('canvas'),notice=$('.notice'),picker=$('#focus'),seasonUI=$('#season'),day=$('.day'),status=$('.status'),hud=$('output');
 const route=trader268?await import('./trader268.js?v=2682'):null;
 if(route){
  const s=read(),a=route.journey(s.day,s.dayFraction);
  presets.caravan=[a.x,a.z,15.5,1.94,.76];
  if(params.get('view')==='caravan')document.title='Купеческий тракт · 268';
 }
 const engine=new SeasonEngine({mode:params.get('season')});seasonUI.value=engine.mode;seasonUI.onchange=()=>engine.select(seasonUI.value);
 const mix=soundscape(root);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(44,1,.13,130),focus=new T.Vector3();
 const runtime=['society019','world019','creatures019','creatureart019'].some(k=>params.get(k)==='1')?
   await (await import('./runtime020.js')).mount020(params,scene,root,read,picker,presets):null;
 const cam=control(canvas,eye,focus,runtime?.camera);
 const resize=()=>{const w=root.clientWidth,h=root.clientHeight;eye.aspect=w/h;eye.fov=w<h?46:37;eye.updateProjectionMatrix();renderer.setSize(w,h,false)};
 resize();window.addEventListener('resize',resize);
 if(route)picker.add(new Option("Купеческий тракт","caravan"));
 if(tower262){picker.add(new Option('Башня магов','tower'));picker.add(new Option('Тропа к башне','tower-path'))}
 if(shrine266)picker.querySelector('[value="world-ruins"]').textContent='Алтарь пепла';
 picker.value=Object.hasOwn(presets,params.get('view'))?params.get('view'):'world-home';
 let npc259=runtime?.npc??null,previous259=null;
 if(!npc259&&params.get('npc259')!=='0'){
  const [{createIntelligence},{createAdapter}]=await Promise.all([import('./intelligence259.js'),import('./intelligence259.adapter.js')]);
  npc259=createAdapter(createIntelligence());
 }
 const chronicle259=params.get('events259')!=='0'?(await import('./chronicle259.js')).mountChronicle(root):null;
 const inspect=touchWorld(root,canvas,scene,eye,cam,picker,npc259);
 const aim=(snap=false)=>{if(!Object.hasOwn(presets,picker.value))return;const [x,z,r,a,p]=presets[picker.value];cam.aim(x,z,r*(eye.aspect>1?.77:1),a,p,snap)};
 aim(true);picker.onchange=()=>aim(!!runtime?.outer&&Math.hypot(cam.pose.x-presets[picker.value]?.[0],cam.pose.z-presets[picker.value]?.[1])>90);picker.onclick=()=>{if(cam.manual&&picker.value!=='free021')aim()};
 $('#plus').onclick=()=>cam.to.r=Math.max(6.1,cam.to.r*.75);
 $('#minus').onclick=()=>cam.to.r=Math.min(cam.maxRange,cam.to.r*1.35);
 $('#tilt').onclick=()=>cam.to.p=cam.to.p<.63?.87:cam.to.p<1?1.18:.45;
 let caravanMarker=null
 const atlas=runtime?.travel&&params.get('continuity021c')!=='0'?await (await import('./paths021/atlas.js')).install({root,canvas,picker,presets,eye,focus,cam,params,runtime:{...runtime,markers:()=>caravanMarker?[...runtime.markers(),caravanMarker]:runtime.markers()}}):null;
 const pause=$('.pause'),speed=$('.speed');pause.textContent=read().paused?'▶':'Ⅱ';
 if(runtime?.travel&&params.get('continuity021c')!=='0'&&params.get('menu021c')!=='0'){
  const {mountReturn}=await import('./continuity/resume.js')
  mountReturn({root,params,picker,presets,cam,seasonUI,read,actions})
  pause.textContent=read().paused?'▶':'Ⅱ'
 }
 pause.onclick=()=>{actions.pause();pause.textContent=read().paused?'▶':'Ⅱ'};
 speed.onclick=()=>{actions.speed();speed.textContent='×'+read().speed};$('.step').onclick=actions.step;
 const U={tick:{value:0},night:{value:0},range:{value:18},season:{value:new T.Vector4(0,1,0,0)},focus:{value:focus},haze:{value:new T.Color()}};
 scene.background=U.haze.value;scene.fog=new T.Fog(U.haze.value,19,45);
 const hemi=new T.HemisphereLight(0xfff8ea,0xc0adbb,1.83),sun=new T.DirectionalLight(0xffe6af,2.1);
 sun.position.set(-6,13,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00043;sun.shadow.normalBias=.021;
 Object.assign(sun.shadow.camera,{left:-10,right:10,bottom:-9,top:9,near:.1,far:44});
 const warm=new T.PointLight(0xff8731,2.3,8);warm.position.set(.1,4.51,2.84);
 scene.add(sun,hemi,warm,sun.target);const centre=new T.Vector3(1e4,0,0),solar=new T.Vector3();
 const castle=dracula?(await import('./dracula260.js')).castle(scene,U):null;
 if(castle){
  picker.querySelector('[value="world-manor"]').textContent='Замок Дракулы';
  const option=picker.querySelector('[value="graveyard"]');
  if(oldYard)option.textContent='Старый погост';else option.remove();
  document.title='Замок Дракулы · 260';
  window.addEventListener('pagehide',e=>{if(!e.persisted)castle.dispose()});
 }
 const graveyard=oldYard?(await import('./grave261.js')).oldGraveyard(scene):castle?()=>({visible:false,actors:[],graves:0,active:0}):cemetery(scene),sky=createSky(scene,U),weatherFX=atmosphere(scene,U),nightLights=createNightLights(scene),moonPoint=new T.Vector3(),skyTarget=new T.Vector3();
 if(oldYard){
  if(picker.value==='graveyard')document.title='Старый погост · 261';
  window.addEventListener('pagehide',e=>{if(!e.persisted)graveyard.dispose()});
 }
 const observatory=tower262?(await import('./tower262.js')).observatory(scene):null;
 if(observatory){
  if(picker.value==='tower')document.title='Башня магов · 262';
  window.addEventListener('pagehide',e=>{if(!e.persisted)observatory.dispose()});
 }
 parchment({castle:dracula,yard:oldYard,tower:tower262});
 const encounter=lake264?(await import('./lake264.js?v=265')).lakeEncounter(scene,root,picker,read,pause):null;
 if(encounter){
  if(picker.value==='world-lake')document.title='Лунное озеро · 265';
  window.addEventListener('pagehide',e=>{if(!e.persisted)encounter.dispose()});
 }
 const spring=shrine266?(await import('./shrine266.js?v=2662')).spring(scene,root,read,pause,picker):null;
 if(spring){
  if(picker.value==='world-ruins')document.title='Алтарь пепла · 266.2';
  window.addEventListener('pagehide',e=>{if(!e.persisted)spring.dispose()});
 }
 const magic=witch267?await import("./witch267.js?v=2671"):null;
 if(magic&&picker.value==="witch")document.title="Ведьмина поляна · 267";
 const wagon=route?.caravan(scene);
 const full021c=runtime?.fortress&&runtime.lair&&runtime.travel&&params.get('continuity021c')!=='0'
 document.title=full021c?'Live World Engine · MASTER-021C':runtime?.fortress?'Живая долина · 021B':runtime?.lair?'Живая долина · 021A':runtime?'Живая долина · MASTER-020':'Живая долина · 270';
 const trees=grow(scene,U);
 const envFlags=parseEnv259Flags(params.has('env259')?location.search:'?env259=1&env259_pines=0'),envPines=[];
 const [stamps,living,regions,landmarks]=await Promise.all([build(scene,U,trees),life(scene,eye,dracula,magic,trader268),regionalArt(scene,U,{trees,dracula}),createLandmarks(scene,U,trees,{envFlags,envPines,dracula,shrine266})]);
 const env259=envFlags.enabled?createEnvironment259(scene,U,{flags:envFlags,pineCoords:envPines}):null;
 if(env259)window.addEventListener('pagehide',event=>{if(!event.persisted)env259.dispose()});
 const stream=terrain(scene,U,paint(trees,stamps));
 const blocks=scene.children.filter(m=>m.userData.bounds);
 const frustum=new T.Frustum(),pv=new T.Matrix4();

 const sunsetTint=new T.Color(0xffbb87),mist=new T.Color('#96b5aa'),dusk=new T.Color('#283960'),ice=new T.Color('#b6cad2');
 const peach=new T.Color('#f8c098'),apricot=new T.Color('#e49a86'),cloudTint=new T.Color('#808999');
 const diagnostics=params.get('diagnostics021c')==='1'||params.get('test021c')==='1';
 const preheat=runtime?.travel&&params.get('warm021c')!=='0'&&params.get('continuity021c')!=='0'?(await import('./continuity/warm.js')).warmQueue(renderer,scene,eye):null
 if(preheat)scene.userData.warm=preheat
 const quality=runtime?.travel&&params.get('quality021c')!=='0'&&params.get('continuity021c')!=='0'?(await import('./continuity/quality.js')).installQuality({root,scene,sun,renderer,params}):null;
 const speaker={x:0,z:0},listener={position:{x:0,z:0}},meter=diagnostics||params.has('metrics'),times=new Float32Array(180);
 let lastTwilight=-2,last=0,n=0,frame=0,loaded=0,storm=0,shadowNight=-1;
 const gl=renderer.getContext();
 let timer=meter&&gl.getExtension('EXT_disjoint_timer_query_webgl2');
 const samples=[];let gpuMs=null;
 hud.hidden=!meter||diagnostics;
 const panel=diagnostics?(await import('./continuity/profile.js')).install({root,canvas,scene,eye,renderer}):null;
 const transfers=panel&&params.get('trace021c')!=='0'?(await import('./continuity/uploads.js')).instrument(gl,panel.signal):null;
 if(panel) (await import('./continuity/tour.js')).installTour(panel,{root,picker,cam,params,seasonUI,read,presets})
 const set=(el,text)=>{if(el.textContent!==text)el.textContent=text};
 // Three restores GL state first. Keep the simulation and camera in place.
 function suspend(){last=0;panel?.suspend()}
 document.addEventListener('visibilitychange',suspend)
 window.addEventListener('pagehide',suspend)
 window.addEventListener('pageshow',()=>{suspend();resize()})
 canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();scene.userData.contextLost=true;suspend()
  preheat?.clear();samples.length=0;timer=null;gpuMs=null
  notice.textContent='Возвращаем изображение…';notice.hidden=false
 })
 canvas.addEventListener('webglcontextrestored',()=>{
  timer=meter&&gl.getExtension('EXT_disjoint_timer_query_webgl2')
  renderer.shadowMap.needsUpdate=sun.shadow.needsUpdate=true
  shadowNight=-1;suspend();resize()
  scene.userData.contextLost=false;notice.hidden=true
 })
 function render(now){
  if(document.hidden||scene.userData.contextLost){last=0;requestAnimationFrame(render);return}
  if(quality?.skip(now,last)){requestAnimationFrame(render);return}
  const elapsed=last?now-last:0,dt=Math.min(.12,elapsed*.001);last=now;
  quality?.tick(elapsed);
  const cpuTimes=diagnostics?{}:null;
  let mark=diagnostics?performance.now():0
  const begin=performance.now(),baseState=read(),season=engine.update(baseState,now);
  const delivery=route?.journey(baseState.day,baseState.dayFraction);
  if(atlas&&delivery)caravanMarker={id:'merchant268',kind:'caravan',name:delivery.person.name,job:delivery.person.job,activity:delivery.person.caption,x:delivery.person.projected[0],z:delivery.person.projected[1]}
  if(delivery&&picker.value==='caravan'&&!cam.manual){
   cam.to.x=delivery.x+.28;cam.to.z=delivery.z+.66*Math.cos(delivery.yaw);
  }
  if(cpuTimes){cpuTimes.prepare=performance.now()-mark;mark=performance.now()}
  const viewDt=diagnostics&&window.liveBenchmark021c?.status==='running'?Math.min(2,elapsed*.001):dt;
  const pose=cam.tick(viewDt);
  if(runtime?.travel){
   const far=Math.max(130,pose.r*1.84+40)
   if(Math.abs(eye.far-far)>.75){eye.far=far;eye.updateProjectionMatrix()}
   runtime.travel(eye,focus,viewDt,cam)
  }
  runtime?.lair?.camera(eye,focus,viewDt,{...pose});
  runtime?.fortress?.camera(eye,focus,viewDt);
  atlas?.frame(viewDt);
  if(cpuTimes){cpuTimes.camera=performance.now()-mark;mark=performance.now()}
  if(wagon)wagon(delivery,focus);
  const spell=spring?.update(baseState,focus,season);
  const stress=diagnostics?window.liveBenchmark021c?.stress:null
  const s=stress==='rain'?{...baseState,weather:'Буря'}:spell?{...baseState,weather:spell==='rain'?'Буря':'Ясно'}:baseState;
  storm+=(Number(s.weather==='Буря')-storm)*(1-Math.exp(-dt*1.25));
  if(castle){
   castle.update(s,eye);
   const d=Math.hypot(focus.x-111,focus.z-51.2);
   const lift=Math.max(0,1-d/17)*Math.min(3.9,pose.r*.13);
   if(lift){eye.position.y+=lift;focus.y+=lift;eye.lookAt(focus);eye.updateMatrixWorld()}
  }
  encounter?.update(s,focus);
  observatory?.update(s,eye,focus,pose);
  if(cpuTimes){cpuTimes.environment=(cpuTimes.environment||0)+performance.now()-mark;mark=performance.now()}
  const celestial=skyState(stress==='night'?.75:s.dayFraction,storm,spell==='clear'?0:season.mist??0);
  if(runtime?.moon)celestial.phase=runtime.phase()
  const night=celestial.night;
  // Dedicated horizon observation leaves ordinary pan/orbit behavior intact.
  if(picker.value==='sky'&&!cam.manual){
   skyTarget.set(celestial.moon[0]*30,3.8,celestial.moon[2]*30).add(eye.position);
   eye.lookAt(skyTarget);eye.updateMatrixWorld(true);
  }
  moonPoint.fromArray(celestial.moon).multiplyScalar(100).add(eye.position).project(eye);
  const skyStats={...sky(eye,celestial,season),moonInView:Math.abs(moonPoint.x)<1&&Math.abs(moonPoint.y)<1&&moonPoint.z>=-1&&moonPoint.z<=1},lampStats=nightLights(eye,night,s.time,focus);
  U.tick.value=s.time;U.season.value.fromArray(season.weights);U.night.value=night;U.range.value=pose.r;
  if(cpuTimes){cpuTimes.lighting=performance.now()-mark;mark=performance.now()}
  weatherFX(focus,celestial,storm,season,spell==='clear');
  if(cpuTimes){cpuTimes.particles=performance.now()-mark;mark=performance.now()}
  U.haze.value.copy(mist).lerp(ice,season.snow).lerp(peach,celestial.dawn*.76).lerp(apricot,celestial.dusk*.81).lerp(cloudTint,storm*.68).lerp(dusk,night);scene.fog.color.copy(U.haze.value);scene.fog.near=pose.r*.84+2;scene.fog.far=pose.r+24;
  hemi.intensity=1.94-night*.88;sun.intensity=2.28-1.78*night;warm.intensity=1.6+night*13;
  hemi.color.setRGB(1.-night*.7,.95-night*.49,.89+night*.13);sun.color.setRGB(1.-night*.46,.79-night*.09,.54+night*.46);
  const twilight=(celestial.dawn+celestial.dusk)*(1.-night);
  sun.color.lerp(sunsetTint,twilight);sun.color.g*=1-.31*twilight;sun.color.b*=1.-.4*twilight;
  hemi.intensity*=1-.18*twilight;scene.fog.near*=1.-.29*celestial.dawn;
  solar.set(-7+15*celestial.dusk,15-9*twilight,8).lerp(moonPoint.fromArray(celestial.moon).multiplyScalar(22),night);
  if(cpuTimes){cpuTimes.weather=performance.now()-mark;mark=performance.now()}
  if(centre.distanceToSquared(focus)>12){
   centre.copy(focus);
   const r=Math.max(11,Math.min(23,pose.r*.69));
   Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,far:65});
   sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true
  }
  sun.position.copy(solar).normalize().multiplyScalar(29).add(centre);sun.target.position.copy(centre);
  if(Math.abs(night-shadowNight)>.24||Math.abs(lastTwilight-twilight)>.27){lastTwilight=twilight;renderer.shadowMap.needsUpdate=true;shadowNight=night}
  if(cpuTimes){cpuTimes.shadows=performance.now()-mark;mark=performance.now()}
  const conditions=atmosphereState(storm,season,{night});
  sun.intensity*=conditions.sun;hemi.intensity*=conditions.ambient;scene.fog.far-=storm*6;
  scene.userData.atmosphere021c?.light(scene.fog,pose,hemi,sun,night,twilight,storm,s.time,season);
  if(spell==='clear'){scene.fog.near=pose.r+7;scene.fog.far=pose.r+34}
  const terrainStats=stream(eye,focus);
  if(cpuTimes){cpuTimes.terrain=performance.now()-mark;mark=performance.now()}
  const herbs=trees.garden(eye,focus,pose.r);
  const forestStats=trees.updateOuter(eye,focus,pose.r);
  if(cpuTimes){cpuTimes.groves=performance.now()-mark;mark=performance.now()}
  const landmarkStats=landmarks(s,eye);
  const regionalStats=regions(s,eye);
  if(env259)env259.update(eye);
  if(cpuTimes){cpuTimes.environment=(cpuTimes.environment||0)+performance.now()-mark;mark=performance.now()}
  const world=living(s,season,dt,night,delivery,cpuTimes),graveStats=graveyard(s,eye);
  if(chronicle259)chronicle259(s,world);
  frustum.setFromProjectionMatrix(pv.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
  // Leave the whole clearing in the first (cached) solar shadow pass.
  for(const block of blocks)block.visible=!frame||frustum.intersectsBox(block.userData.bounds);
  const [sx,sz]=local(focus.x,focus.z),[ex,ez]=local(eye.position.x,eye.position.z);
  speaker.x=sx;speaker.z=sz;listener.position.x=ex;listener.position.z=ez;
  mix(s,{night},listener,speaker,world,season,conditions);
  set(day,'День '+s.day+' · '+s.clock);set(status,full021c?'Долина · 021C · '+s.weather:runtime?'Долина · 020 · '+s.weather:'Ивовый Брод · 270 · '+s.weather);
  // Only request nonblocking GPU timestamps in explicitly instrumented runs.
  let query;
  if(timer){
   gpuMs=null;
   if(samples.length&&gl.getQueryParameter(samples[0],gl.QUERY_RESULT_AVAILABLE)){
    const q=samples.shift();
    if(!gl.getParameter(timer.GPU_DISJOINT_EXT))gpuMs=gl.getQueryParameter(q,gl.QUERY_RESULT)*1e-6;
    else while(samples.length)gl.deleteQuery(samples.pop());
    gl.deleteQuery(q)
   }
   if(samples.length<4){query=gl.createQuery();if(query)gl.beginQuery(timer.TIME_ELAPSED_EXT,query)}
  }
  runtime?.update(s,world,season,night,eye,focus,dt,cpuTimes);
  if(cpuTimes)mark=performance.now();
  if(npc259&&!runtime?.npc){
   const seconds=(s.day+s.dayFraction)*60;
   npc259.tick(previous259===null?0:Math.max(0,seconds-previous259),{night});
   previous259=seconds;
  }
  inspect.world=world;inspect.dark=night>.5;
  inspect();preheat?.step();const cpu=performance.now();if(cpuTimes)cpuTimes.prepare+=cpu-mark;renderer.render(scene,eye);const done=performance.now(),submit=done-cpu;
  if(query){gl.endQuery(timer.TIME_ELAPSED_EXT);samples.push(query)}
  if(!frame){notice.hidden=true;root.dataset.status='ready';loaded=done-start}
  if(elapsed>0)times[n++%times.length]=elapsed;
  frame++;
  if(meter&&!diagnostics&&frame%25===0){
   const arr=Array.from(times.subarray(0,Math.min(n,180))).sort((a,b)=>a-b),q=f=>arr[Math.floor(arr.length*f)]||0;
   hud.textContent=(runtime?'020  ':'270  ')+(1000*arr.length/arr.reduce((a,b)=>a+b,0)).toFixed(1)+' FPS\nP50 '+q(.5).toFixed(1)+'   P90 '+q(.90).toFixed(1)+'\nP99 '+q(.99).toFixed(1)+' ms\n'+renderer.info.render.calls+' draws  '+Math.round(renderer.info.render.triangles/1000)+'k';
  }
  if(meter)canvas.dispatchEvent(new CustomEvent('lwe-frame',{bubbles:true,detail:{time:now,transfers:transfers?.(),cpu:cpuTimes,weather:s.weather,loadMs:loaded,frame,day:s.day,dayFraction:s.dayFraction,lighting:{night,...skyStats,...lampStats,dawn:celestial.dawn,dusk:celestial.dusk},season:season.index,progress:season.progress,camera:eye.position.toArray(),target:focus.toArray(),cameraRadius:pose.r,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,renderSubmitMs:submit,updateMs:cpu-begin,gpuMs,gpuTimer:!!timer,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,programs:renderer.info.programs.length,frontierCpuMs:null,frontier:{...terrainStats,herbs,regions:regionalStats,forest:forestStats,landmarks:landmarkStats,cemetery:graveStats,buffers:{uploadBytes:null}},clearance:eye.position.y-(runtime?.camera.floor??floor)(eye.position.x,eye.position.z),version:world.version,actors:world.actors,events:world.events,input:cam.input,complete:done}}));
  requestAnimationFrame(render)
 }
 cam.tick(0);U.range.value=cam.pose.r;stream(eye,focus,true);trees.garden(eye,focus,cam.pose.r,true);regions(read(),eye);landmarks(read(),eye);trees.updateOuter(eye,focus,cam.pose.r,true);await renderer.compileAsync(scene,eye);preheat?.scan(scene,false);requestAnimationFrame(render)
}

// MASTER-015 • transient local interaction state, no simulation writes.
function answerDoor(world,house,dark,npc259){
 const roster=house.region===1?world.northResidents:world.actors;
 const occupant=roster.find(a=>a.region===house.region&&a.homeLot===house.i&&a.inside);
 if(!occupant)return 'Никто не отвечает.';
 const reaction=npc259?.onAnswerDoor(world,house,dark).type;
 if(reaction==='FREQUENT_KNOCK')return 'Из-за двери слышно: «Я уже слышу! Пожалуйста, потише».';
 if(!dark&&reaction==='UNWILLING')return 'За дверью отвечают: «Сейчас неудобно. Загляни позже».';
 if(!dark&&reaction==='NIGHT_VISIT')return 'В доме ещё спят.';
 const name=occupant.name||'Голос за дверью';
 return name+(dark?' шёпотом: «Тише, уже ночь. Приходи утром».':' отвечает: «Кто там? Минутку!»');
}
function touchWorld(root,canvas,scene,eye,cam,picker,npc259){
 const panel=document.createElement('div');
 panel.style.cssText='position:absolute;z-index:6;left:50%;transform:translateX(-50%);bottom:calc(78px + env(safe-area-inset-bottom));width:min(310px,84vw);background:#102e2aef;color:#fff4d8;border:1px solid #e8d2a462;border-radius:20px;padding:12px;box-shadow:0 6px 24px #081d1940;font:14px system-ui;pointer-events:auto';
 panel.innerHTML='<button aria-label="Закрыть" style="float:right;width:44px">×</button><strong></strong><div style="margin:5px 0 10px"></div><button style="padding:0 14px"></button>';
 panel.setAttribute('role','region');panel.setAttribute('aria-label','Осмотр');
 panel.hidden=true;root.append(panel);
 const [close,action]=panel.querySelectorAll('button'), title=panel.querySelector('strong'), detail=panel.querySelector('div');
 const hello=document.createElement('button'),met=new Map();
 hello.textContent='Поздороваться';hello.style.cssText='padding:0 12px;margin:4px';hello.hidden=true;panel.append(hello);
 const speech=document.createElement('div');
 speech.style.cssText='position:absolute;z-index:5;pointer-events:none;transform:translate(-50%,-100%);background:#fff4d8;color:#21382e;box-shadow:0 3px 14px #0004;font:600 14px system-ui;max-width:min(230px,65vw);border-radius:16px 16px 16px 4px;padding:10px 14px';
 speech.hidden=true;speech.setAttribute('role','status');root.append(speech);
 const projected=new T.Vector3();
 hello.onclick=()=>{
  if(!selected?.actor||hello.hidden)return;
  const a=selected.node.userData.person;
  if(!a||!selected.node.visible||a.inside||a.id!==selected.id)return;
  const key=JSON.stringify([a.region??1,a.id]),now=performance.now(),last=met.get(key);
  if(last!==undefined&&now-last<4000)return;
  const witch=a.id==='witch';
  speech.textContent=last!==undefined?(witch?'Опять ты? Зелье ещё не готово.':'Снова встретились!') :
   witch?'Здравствуй! Осторожнее у котла.':a.activity==='work'?'Привет! Дай только закончу.':a.activity==='walk'?'Привет! Я немного спешу.':'Здравствуй! Как хорошо, что ты здесь.';
  if(witch&&a.ride)speech.textContent="Пригнись! Захожу на второй круг!";
  if(npc259&&!witch){
   const response=npc259.onHelloClick(a,{dark:tick.dark});
   const line={IRRITATED:'Дай мне немного тишины, ладно?',UNWILLING:'Давай поговорим чуть позже.',TIRED:'С ног валюсь. До завтра!',MEET_FRIEND:'Вот и ты! Как же я радуюсь нашим встречам.',MEET_ACQUAINTANCE:'Здравствуй! Как прошёл день?'}[response.type];
   if(line)speech.textContent=line;
  }
  met.set(key,now);selected.until=now+3500;tick()
 };
 let selected=null,following=false,press=null,bookmark=null,option=null;
 const knock=document.createElement('button');
 knock.textContent='Постучать';knock.style.cssText='padding:0 12px;margin:4px';knock.hidden=true;
 panel.append(knock);
 detail.setAttribute('aria-live','polite');
 let timer;
 knock.onclick=()=>{
  const visit=selected,house=visit?.node.userData.house;
  if(!house||!visit.node.visible||knock.disabled)return;
  knock.disabled=true;detail.textContent='Тук-тук…';
  timer=setTimeout(()=>{
   if(selected!==visit||!visit.node.visible)return;
   detail.textContent=answerDoor(tick.world,house,tick.dark,npc259);
   knock.disabled=false
  },650)
 };
 const hide=()=>{clearTimeout(timer);knock.hidden=true;knock.disabled=false;panel.hidden=true;speech.hidden=true;hello.hidden=true;selected=null;following=false};
 close.onclick=hide;
 const gestures=new Set();
 const verbs={flight:'Летит на метле',fly:'В полёте',walk:'В пути',work:'За работой',idle:'Отдыхает',fauna:'В лесу',social:'Общается',eat:'Ест',drink:'Пьёт',trade:'Торгует',mix:'Варит зелье',gather:'Собирает травы'};
 function tick(){
  if(!selected)return;
  const {node,actor}=selected;
  if(!node.visible){hide();return}
  if(!actor)return;
  const a=node.userData.person;
  if(!a||a.id!==selected.id||a.inside){hide();return}
  const now=performance.now();
  hello.disabled=now<(selected.until||0)+500&&!!selected.until;
  speech.hidden=true;
  if(now<selected.until){
   projected.copy(node.position);projected.y+=1.95;projected.project(eye);
   if(Math.abs(projected.x)<1&&Math.abs(projected.y)<1&&Math.abs(projected.z)<1){
    const w=canvas.clientWidth;
    speech.style.left=Math.max(.35*w,Math.min(.65*w,(1+projected.x)*w/2))+'px';
    speech.style.top=Math.max(126,(1-projected.y)*canvas.clientHeight/2)+'px';
    speech.hidden=false
   }
  }
  const msg=(typeof a.caption==='string'&&a.caption)||verbs[a.stage]||verbs[a.activity]||'На улице';
  if(detail.textContent!==msg)detail.textContent=msg;
  if(following){cam.to.x=node.position.x;cam.to.z=node.position.z}
 }
 picker.addEventListener('change',()=>{
  hide();
  if(option&&picker.value===option.value&&bookmark)cam.aim(...bookmark)
 });
 function pick(e){
  hide();
  const box=canvas.getBoundingClientRect(),ray=new T.Raycaster();
  if(scene.userData.tapBell?.(e,eye,box))return;
  ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},eye);
  ray.far=85;
  if(scene.userData.tapSpring?.(ray))return;
  const creature=scene.userData.creatureTap?.(ray);
  if(creature){
   if(cam.assist.card?.(creature.id))return;
   panel.hidden=false;title.textContent='Встреча';
   detail.textContent=creature.greeted?'Существо заметило вас. Встреч за всё время — '+creature.count:'Оно ещё помнит ваше приветствие.';
   action.textContent='Отойти';action.onclick=hide;return;
  }
  const hits=[];
  for(const node of scene.children){
   if(!node.visible)continue;
   const data=node.userData;
   if(data.person){
    const center=node.position.clone();center.y+=.8;
    const dist=center.distanceTo(eye.position);
    const radius=Math.min(.85,.38+dist*.011);
    const t=ray.ray.closestPointToPoint(center,new T.Vector3());
    if(t.distanceTo(center)<radius&&dist<85)hits.push({node,actor:true,id:data.person.id,d:dist-.45});
   }else if(data.house||data.place){
    const h=ray.intersectObject(node,!!data.stars)[0];
    if(h)hits.push({node,d:h.distance,point:h.point})
   }
  }
  selected=hits.sort((a,b)=>a.d-b.d)[0];
  if(!selected)return;
  const {node,actor,point}=selected,{person,house,place}=node.userData;
  panel.hidden=false;
  if(actor){
   if(cam.assist.card?.(cam.assist.personId(person))){
    panel.hidden=true;
    const card=root.querySelector('.portrait021c');
    if(card&&person.activity!=='fauna'&&person.id!=null&&!/вампир/i.test(person.name||'')){
     const greet=hello.cloneNode(true);greet.hidden=false;greet.disabled=false;
     greet.onclick=()=>{hello.click();greet.disabled=true};card.append(greet)
    }
    return
   }
   hello.hidden=person.activity==='fauna'||person.id==null||/вампир/i.test(person.name||'');
   title.textContent=person.name||'Путник';
   action.textContent='Следить';
   action.onclick=()=>{
    following=!following;
    if(following&&picker.value==="sky")picker.selectedIndex=-1;
    if(following)cam.aim(node.position.x,node.position.z,Math.min(cam.pose.r,11),cam.pose.a,.58);
    action.textContent=following?'Остановить слежение':'Следить'
   };tick()
  }else if(house){
   knock.hidden=false;
   title.textContent='Дом №'+(house.i+1);
   detail.textContent=['Ивовый Брод','Северное поселение','Речная долина','Каменный край'][house.region];
   action.textContent='Рассмотреть';
   action.onclick=()=>{if(picker.value==="sky")picker.selectedIndex=-1;cam.aim(house.x,house.z,11,cam.pose.a,.55);hide()}
  }else if(node.userData.stars){
   title.textContent=place;
   detail.textContent='Кольца отслеживают ход светил. Зажги звёзды, чтобы увидеть их путь вокруг башни.';
   action.textContent=node.userData.active?'Погасить звёзды':'Зажечь звёзды';
   action.onclick=()=>{node.userData.stars();hide()};
  }else{
   title.textContent=place;
   detail.textContent='Одна закладка до перезагрузки. Вернуться можно через список локаций.';
   action.textContent=bookmark?'Перенести закладку':'Запомнить место';
   action.onclick=()=>{
    bookmark=[point.x,point.z,cam.pose.r,cam.pose.a,cam.pose.p];
    if(picker.value==='saved-place')picker.selectedIndex=-1;
    if(!option){option=new Option('★ Моё место','saved-place');picker.add(option)}
    action.textContent='Место сохранено';action.onclick=hide
   }
  }
 }
 canvas.addEventListener('pointerdown',e=>{
  gestures.add(e.pointerId);
  press=gestures.size===1&&e.button===0?e:null;
  if(following)hide()
 });
 const moved=e=>press&&Math.hypot(e.clientX-press.clientX,e.clientY-press.clientY)>7;
 canvas.addEventListener('pointermove',e=>{if(moved(e)){press=null;hide()}});
 function end(e){
  gestures.delete(e.pointerId);
  const tap=press&&press.pointerId===e.pointerId&&!moved(e)&&e.timeStamp-press.timeStamp<340;
  press=null;
  if(tap&&e.type==='pointerup')pick(e)
 }
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,end);
 return tick
}
