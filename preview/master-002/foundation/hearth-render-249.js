import {soundscape} from './grove242/sound249.js';
import {forest} from './grove242/forest.js?r=242b';
import {forestFloor} from './grove242/forest245.js';
import {frontier,views as journeys} from './grove242/world247.js';
import * as T from './vendor/three.module.min.js';
import {summer,paintBox} from './paint.js';
import {Batch} from './geometry.js';
import {landscape} from './land230.js';
import {createCamera,avoidRoof} from './grove242/camera246.js';
import {smartCanopy} from './smart-canopy-182.js';
import {localLight} from './valley170/visibility.js';
import {observer} from './valley170/observer.js';
import {sites} from './world-art-001a-villages.js';
import {createPilot,reservePlot} from './grove242/districts248.js';
import {heightEnvelope} from './grove242/collision246.js';
import {celestialSky} from './wild230/sky.js';
import {forestBreeze} from './life202/nature.js';
import {dayLight,cinematicLight,solarShadow} from './cinematic-210.js';
import {createCaravans,regionNames as caravanNames} from './roads230.js';
import {createOuterWorld, terrainHeight as ground, border, surface} from './wilds245.js';
import {settlement,homes,liveHomes,housingLayer} from './buildings.js';
import {makeWater} from './water-210.js';
import {residentLayer} from './people.js';
import {economyLayer} from './economy-view.js';

import {weather,lanternLight} from './weather-249.js';
import {weatherAtmosphere} from './atmosphere249.js';
import {bindCover} from './cover.js';
import {SeasonEngine} from './seasons.js';
import {seasonalArt} from './perf-002-seasonal-art.js';
import {profiles,makeGovernor,makeFrameGate} from './perf-246.js';

const views=[
  {name:'Панорама',aim:[-.78,3.55,-1.65],angle:.48,pitch:.210,r:30.3},
  {name:'Водяная мельница',aim:[.4,2.55,1.30],angle:.76,pitch:.155,r:14.4},
  {name:'Каменный мост',aim:[3.05,2.10,2.70],angle:.25,pitch:.195,r:19.2}
];
const clamp=T.MathUtils.clamp;
// Apply terrain clearance only to the rendered eye, keeping the touch
// pose, saved zoom, target limits and the original village camera intact.
function clearance(eye,aim){
  if(!border(eye.x,eye.z)&&!border(aim.x,aim.z))return;
  const dx=eye.x-aim.x,dz=eye.z-aim.z;
  const length=Math.hypot(dx,dz);
  eye.y=Math.max(eye.y,surface(eye.x,eye.z)+1.55);
  if(eye.y-aim.y>length*1.35)return;
  const steps=Math.max(4,Math.ceil(length/1.6));
  for(let i=steps-1;i>=steps*.22;i--){
    const t=i/steps,x=aim.x+dx*t,z=aim.z+dz*t;
    const floor=surface(x,z)+.37+t*1.43;
    eye.y=Math.max(eye.y,aim.y+(floor-aim.y)/t);
  }
}
function smoke(scene){
  const img=document.createElement('canvas');img.width=img.height=64;
  const g=img.getContext('2d'),grad=g.createRadialGradient(32,32,1,32,32,32);
  grad.addColorStop(0,'rgba(255,244,218,.75)');grad.addColorStop(.52,'rgba(253,242,219,.52)');grad.addColorStop(1,'rgba(239,231,211,0)');g.fillStyle=grad;g.fillRect(0,0,64,64);
  const tex=new T.CanvasTexture(img),cloud=[];
  for(let n=0;n<6;n++){
    const m=new T.SpriteMaterial({map:tex,color:0xfff0d7,transparent:true,opacity:.22,depthWrite:false,rotation:n*1.7});
    const p=new T.Sprite(m);scene.add(p);cloud.push(p);
  }
  return t=>cloud.forEach((p,i)=>{
    const u=(t*.15+i/6)%1;
    p.position.set(-.56+u*1.65,7.23+u*2.15,.35+.23*Math.sin(u*4+i*.06));
    p.scale.setScalar(.34+u*.87);p.material.opacity=.27*(1-u)*Math.min(u*16,1);
  });
}
function swallows(scene,materials){
  const birds=[];
  for(let i=0;i<5;i++){
    const group=new T.Group(),wings=[];
    for(const sign of [-1,1]){
      const wing=new T.Group(),b=new Batch(wing,materials);
      b.face([[0,0,0],[sign*.26,.13,-.09],[sign*.52,.06,-.18],[sign*.18,.04,.055]],[[0,0],[1,0],[1,1],[0,1]],'flag','#495c61');
      b.flush({cast:false});group.add(wing);wings.push(wing);
    }
    scene.add(group);birds.push({group,wings});
  }
  return (t,winter)=>birds.forEach(({group,wings},i)=>{
    group.scale.setScalar(1-winter);group.visible=winter<.98;
    const a=t*.072+i*.20;
    group.position.set(-2+Math.cos(a)*7,9.8+Math.sin(a*2+i)*.37+i*.21,-15+Math.sin(a)*3+i*.60);
    group.rotation.y=-a;wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*Math.sin(t*4.8+i)*.31);
  });
}

export async function startValley(read,live=false){
  const cottages={name:'Жилой квартал',aim:[-3.1,2.1,1.8],angle:-.38,pitch:.23,r:16};
  const firstPlot={name:'Поля и мастерская',aim:[-22.8,1.25,3.7],angle:-.82,pitch:.218,r:10.8};
  const cameraViews=live?views.concat([{name:'Жилой квартал',aim:[-10,3,-11],angle:.42,pitch:.42,r:29},{name:'Поля и мастерская',aim:[-20,1,-4],angle:.24,pitch:.52,r:24}]):views;
  cameraViews.push({name:'Озеро Лунное',aim:[-36.9,1.97,-70.6],angle:.16,pitch:.396,r:21.7},
    {name:'Каменные врата',aim:[67,6.6,14],angle:-.22,pitch:.27,r:27},
    {name:'Зубцы великана',aim:[49,10,-70],angle:-.59,pitch:.255,r:61},
    {name:'Северный лес',aim:[-36,4,-68],angle:.42,pitch:.8,r:44},{name:'Южная долина',aim:[14,2,48],angle:.42,pitch:.72,r:45},{name:'С высоты птичьего полёта',aim:[-5,1.8,-7],angle:.42,pitch:1.04,r:65});
  if(live)cameraViews.splice(cameraViews.length-1,0,...sites.map(site=>({name:site.name+' · поселение',aim:[site.x,ground(site.x,site.z)+1.4,site.z],angle:.42,pitch:.68,r:18})));
  const extras=[...journeys,
    {name:'Площадь у огня',key:'hearth',aim:[37.65,4.14,-55.61],angle:-.175,pitch:.345,r:7.03},
    {name:'Дровяной двор',key:'logs',aim:[33,3.8,-62],angle:-.396,pitch:.71,r:7.1},
    {name:'Часовая слобода',key:'clock',aim:[38,5.99,-63.08],angle:.27,pitch:.49,r:20.9},
    {name:'Мельничный луг',key:'mill',aim:[-26,4.43,53],angle:.29,pitch:.485,r:20},
    {name:'Крепостной двор',key:'keep',aim:[81,5.93,-11],angle:.27,pitch:.48,r:21.3},{name:'Лесная площадь',key:'square',aim:[38,4.61,-63.15],angle:.125,pitch:.31,r:10.15},
    {name:'У мастерской',key:'craft',aim:[42.55,4.06,-62],angle:1.12,pitch:.275,r:7.25}];
  if(live)cameraViews.splice(cameraViews.length-1,0,...extras);
  const root=document.querySelector('#valley');
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-label','Ивовый Брод, трёхмерная панорама');root.prepend(canvas);
  const notice=root.querySelector('.notice');
  const params=new URLSearchParams(location.search);
  const mobile=matchMedia('(pointer: coarse)').matches;
  const fixed=params.get('quality');
  const fixedIndex=({min:0,low:1,balanced:2,high:3})[fixed];
  const goal=params.get('fps')==='30'?30:60;
  const governor=makeGovernor(Number.isInteger(fixedIndex)?fixedIndex:mobile?1:3,Number.isInteger(fixedIndex),goal),gate=makeFrameGate(goal);
  let profile=profiles[governor.level];
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.info.autoReset=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
  const scene=new T.Scene();scene.background=new T.Color('#badad9');scene.fog=new T.FogExp2(summer.haze,.0132);
  const skyTexture=await new T.TextureLoader().loadAsync(new URL('horizon.webp',import.meta.url).href);
  skyTexture.colorSpace=T.SRGBColorSpace;
  // Keep the painted skyline behind the mill at wide angles and while orbiting.
  skyTexture.wrapS=T.MirroredRepeatWrapping;
  const horizon=new T.CylinderGeometry(92,92,162,64,1,true);
  const uv=horizon.attributes.uv;
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,.626+(.5-uv.getX(i))*2.25,.5+(uv.getY(i)-.5)*162/87);
  }
  const sky=new T.Mesh(horizon,new T.MeshBasicMaterial({map:skyTexture,fog:false,toneMapped:false,side:T.BackSide}));
  sky.position.y=21;sky.material.depthWrite=false;sky.renderOrder=-100;scene.add(sky);
  const hemi=new T.HemisphereLight(summer.skyLight,summer.bounce,1.39),sun=new T.DirectionalLight(summer.sun,2.12);
  scene.add(hemi,sun,sun.target);
  for(const node of [hemi,sun,sky])node.layers.enable(2);sun.position.set(-15,24,16);sun.target.position.set(-1,0,-1);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-22,right:22,top:21,bottom:-21,near:1,far:78});
  sun.shadow.normalBias=.023;sun.shadow.bias=-.00022;
  const materials=await paintBox(),batch=new Batch(scene,materials);
  const updateCover=bindCover(materials);
  const lights=lanternLight(scene,materials),wind=weather(scene);
  landscape(scene,batch,materials,summer,live?liveHomes:homes,live);const wheel=settlement(scene,batch,materials,live),housing=live?housingLayer(scene,materials):null;let houseCount=-1;
  // The original ridge of pines extends into the new south camera lane.
  if(live)for(const bucket of batch.buckets.values())if(bucket.shape==='fir'){
    bucket.instances=bucket.instances.filter(([m])=>!sites.some(site=>{
      const x=m.elements[12]-site.x,z=m.elements[14]-site.z;
      return z>4&&z<18&&Math.abs(x)<6;
    }));
  }
  batch.flush();
  const inner=scene.children.find(o=>o.isMesh&&o.material===materials.terrain);
  if(!inner)throw Error('Missing core terrain');
  const buildOuter=()=>createOuterWorld(scene,materials,summer,inner);const outerWorld=live?reservePlot(materials,buildOuter):buildOuter();
  const loading=live?createPilot(scene,surface,materials,params.has("metrics")):null;
  const roam=live?frontier(scene,root):null;
  const caravans=live?createCaravans(scene):null;
  let lastCaravans=[],followId=null,caravanInfo=null,caravanButton=null,routineInfo=null;
  let residentSelect=null,residentInfo=null,residentKey='',residentRoster=[],rosterSource=null,rosterDay=null,snapView=false;
  const economy=live?economyLayer(scene,materials,summer):null;
  const water=makeWater(scene,summer,outerWorld.basins),inhabitants=residentLayer(scene,materials,live,liveHomes),steam=smoke(scene),birds=swallows(scene,materials);
  const detailLight=localLight(inner,water,outerWorld,sun,renderer);
  const engine=new SeasonEngine({mode:params.get('season')});
  const select=root.querySelector('.season');
  select.value=engine.mode;
  select.onchange=()=>{engine.select(select.value);root.dataset.settled='false'};
  const paintSeason=seasonalArt({renderer,scene,sky,sun,hemi,materials,water,root});
  const grove=forest(scene,materials.terrain),floorDetail=forestFloor(scene,outerWorld.forestAnchors);
  const villages=await loading;
  villages?.ground(materials.terrain);
  const swayForest=forestBreeze(scene);
  const clearCanopy=smartCanopy(scene,materials);
  const applyDayLight=cinematicLight(scene,sky,sun,hemi,renderer,materials,water),moveSun=solarShadow(sun,renderer),paintSky=celestialSky(sky);
  const lightModes=['auto','dawn','day','evening','night'],lightNames={auto:'Авто',dawn:'Рассвет',day:'День',evening:'Закат',night:'Ночь'};
  let lightMode=lightModes.includes(params.get('light'))?params.get('light'):'auto';
  const camera=new T.PerspectiveCamera(42,1,.25,320);
  camera.layers.enable(1);
  const target=new T.Vector3(),desired=new T.Vector3(),eye=new T.Vector3();
  let view=0,first=true,last=-Infinity;
  const navigation=createCamera();
  let inputPose={radius:30,fov:49,height:844,angle:.48,pitch:.21};
  let frames=0,w=0,h=0,stopped=false,pixelCap=profile.cap;
  water.userData.reflectionInterval=profile.reflection;
  water.userData.shadowInterval=profile.shadow;
  const hud=document.createElement('output');
  hud.style.cssText='position:absolute;z-index:5;right:12px;bottom:100px;background:#10221ce0;color:white;padding:7px 10px;border-radius:8px;font:12px/1.5 monospace;white-space:pre-line;pointer-events:none';
  hud.hidden=!params.has('metrics');root.append(hud);
  document.addEventListener('visibilitychange',()=>{last=-Infinity;governor.reset();gate.reset()});
  const metrics=new URLSearchParams(location.search).has('metrics');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const viewLabel=root.querySelector('.view'),dayLabel=root.querySelector('.day');
  function choose(n){followId=null;residentKey='';if(residentSelect)residentSelect.value='';if(residentInfo)residentInfo.textContent='Выберите жителя для наблюдения';view=(n+cameraViews.length)%cameraViews.length;navigation.reset();viewLabel.textContent=cameraViews[view].name}
  root.querySelector('.prev').onclick=()=>choose(view-1);root.querySelector('.next').onclick=()=>choose(view+1);const destination={lake:'Озеро Лунное',gate:'Каменные врата',ridge:'Зубцы великана',south:'Южная долина',north:'Северный лес'};
  for(const site of sites)destination[site.key]=site.name+' · поселение';
  for(const site of extras)destination[site.key]=site.name;
  choose(Math.max(0,cameraViews.findIndex(v=>v.name===destination[params.get('view')||'witch'])));
  const controls=document.createElement('div');controls.style.cssText='position:absolute;z-index:3;right:max(12px,env(safe-area-inset-right));top:calc(max(18px,env(safe-area-inset-top)) + 55px);display:flex;flex-direction:column;align-items:flex-end;gap:6px';
  const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='padding:0 12px;min-height:44px';b.onclick=fn;controls.append(b);return b};
  button('Наклон',()=>navigation.tilt());
  const lightButton=button('Свет: '+lightNames[lightMode],()=>{lightMode=lightModes[(lightModes.indexOf(lightMode)+1)%lightModes.length];lightButton.textContent='Свет: '+lightNames[lightMode]});
  button('Обзор сверху',()=>choose(cameraViews.length-1));
  button('К поселению',()=>choose(0));
  if(live){
    const selectVillage=document.createElement('select');selectVillage.setAttribute('aria-label','Перейти в соседнее поселение');
    selectVillage.style.cssText='max-width:145px;min-height:44px;background:#263a2fd9;color:#fff8e4;border:1px solid #fff4d45c;border-radius:22px;padding:0 10px;font:600 12px system-ui';
    const prompt=document.createElement('option');prompt.textContent='Деревни';prompt.value='';selectVillage.append(prompt);
    for(const site of [...extras,...sites]){const o=document.createElement('option');o.value=site.key;o.textContent=site.name;selectVillage.append(o)}
    selectVillage.onchange=()=>{const name=destination[selectVillage.value],index=cameraViews.findIndex(v=>v.name===name);if(index>=0)choose(index);selectVillage.value=''};
    controls.append(selectVillage);
  }
  if(live){
    const panel=root.querySelector('.live-panel');
    if(panel){
      caravanInfo=document.createElement('div');caravanInfo.style.cssText='font:12px/1.4 system-ui;padding:7px 0';caravanInfo.textContent='Караванов нет';
      caravanButton=document.createElement('button');caravanButton.type='button';caravanButton.textContent='К каравану';caravanButton.disabled=true;caravanButton.style.cssText='min-height:44px;padding:0 12px;width:100%';
      caravanButton.onclick=()=>{const p=lastCaravans.find(p=>p.id>followId)||lastCaravans[0];if(!p)return;followId=p.id;residentKey='';if(residentSelect)residentSelect.value='';if(residentInfo)residentInfo.textContent='Выберите жителя для наблюдения';navigation.reset();viewLabel.textContent='Караван №'+p.id;panel.open=false};
      routineInfo=document.createElement('div');routineInfo.style.cssText='font:12px/1.4 system-ui;padding:7px 0';routineInfo.textContent='Распорядок соседних деревень';
      residentSelect=document.createElement('select');residentSelect.setAttribute('aria-label','Наблюдать за жителем');
      residentSelect.style.cssText='max-width:100%;width:100%;min-height:44px;background:#263a2f;color:#fff8e4;border:1px solid #fff4d45c;border-radius:12px;padding:0 6px;font:12px system-ui';
      residentSelect.append(new Option('Наблюдать за жителем',''));
      residentInfo=document.createElement('div');residentInfo.style.cssText='font:12px/1.4 system-ui;padding:7px 0';residentInfo.textContent='Выберите жителя для наблюдения';
      residentSelect.onchange=()=>{residentKey=residentSelect.value;followId=null;navigation.reset();snapView=true;panel.open=false;if(!residentKey){viewLabel.textContent=cameraViews[view].name;residentInfo.textContent='Выберите жителя для наблюдения'}};
      panel.append(residentSelect,residentInfo,caravanInfo,caravanButton,routineInfo);
    }
  }
  root.append(controls);observer(root,controls);
  const mixSound=soundscape(root),applyAtmosphere=weatherAtmosphere(scene,sun,hemi,sky);
  if(live&&residentSelect){
    const select=document.createElement('select');
    select.setAttribute('aria-label','Жители Северного леса');
    select.style.cssText='max-width:min(32vw,155px);height:44px;font:600 13px system-ui;color:#fff4dc;background:#102b2bd9;border:1px solid #fff4d452;border-radius:22px;padding:0 10px';
    const nav=root.querySelector('nav');
    nav.insertBefore(select,nav.querySelector('.lens'));
    select.onchange=()=>{
      residentSelect.value=select.value==='free'?'':select.value;
      residentSelect.onchange();
      select.value='';
    };
    root.northPicker=select;
  }
  root.style.userSelect='none';root.style.webkitUserSelect='none';root.style.webkitTouchCallout='none';
  canvas.style.touchAction='none';canvas.style.webkitTouchCallout='none';
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();if(navigation.down(e.pointerId,e.clientX,e.clientY))canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(e.cancelable)e.preventDefault();navigation.move(e.pointerId,e.clientX,e.clientY,inputPose)};
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>navigation.up(e.pointerId,e.type==='pointercancel');
  document.addEventListener('visibilitychange',()=>navigation.clear());
  canvas.addEventListener('wheel',e=>{e.preventDefault();navigation.scale(Math.exp(clamp(e.deltaY,-150,150)*.002))},{passive:false});
  const fail=()=>{stopped=true;root.dataset.status='lost';notice.hidden=false;notice.textContent='Графический контекст потерян. Откройте колонию или обновите страницу.'};
  canvas.addEventListener('webglcontextlost',fail);
  function frame(now){
    if(stopped)return;
    requestAnimationFrame(frame);
    if(document.hidden){last=-Infinity;gate.reset();return}
    if(!gate.accept(now))return;
    const frameStart=performance.now();
    const dt=Number.isFinite(last)?Math.min((now-last)/1000,.2):1/30;
    last=now;
    const sampled=governor.observe(now,gate.rawGap);
    if(sampled?.changed){profile=profiles[governor.level];if(pixelCap!==profile.cap){pixelCap=profile.cap;w=0}water.userData.reflectionInterval=profile.reflection;water.userData.shadowInterval=profile.shadow}
    const width=root.clientWidth,height=root.clientHeight;
    if(width<=0||height<=0)return;
    if(w!==width||h!==height){
      w=width;h=height;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,pixelCap,Math.sqrt(2400000/(w*h))));
      renderer.setSize(w,h,false);camera.aspect=w/h;
      camera.fov=camera.aspect<.82?49:camera.aspect<1.4?42:36;camera.updateProjectionMatrix();
    }
    const s=read(),t=s.time,portrait=camera.aspect<.82;
    const followed=followId===null?null:lastCaravans.find(p=>p.id===followId);
    if(followId!==null&&!followed){followId=null;viewLabel.textContent=cameraViews[view].name}
    const season=engine.update(s,now),lighting=dayLight(s.dayFraction,lightMode);
    season.dailyNight=lighting.night;
    season.glow=.035+.17*season.winter+.08*season.autumn+lighting.window*1.14;
    if(villages&&residentSelect&&(rosterSource!==s.regional||rosterDay!==s.day)){
      rosterSource=s.regional;rosterDay=s.day;residentRoster=villages.roster(s.regional,s);
      residentSelect.replaceChildren(new Option('Свободная камера / выбрать жителя',''));
      for(const site of sites){const group=document.createElement('optgroup');group.label=site.name;for(const p of residentRoster.filter(p=>p.region===site.region))group.append(new Option(p.name+' · '+p.job,p.key));if(group.children.length)residentSelect.append(group)}
      if(residentKey&&!residentRoster.some(p=>p.key===residentKey)){residentKey='';navigation.reset();snapView=true;viewLabel.textContent=cameraViews[view].name;residentInfo.textContent='Житель больше не входит в видимую группу'}
      if(root.northPicker){
        const list=residentRoster.filter(p=>p.region===1);
        root.northPicker.replaceChildren(new Option('Жители',''),new Option('Вернуться к виду','free'),
          ...list.map(p=>new Option(p.name+' · '+p.job,p.key)));
      }
      if(!residentKey&&first&&params.has('follow')){
        const key='1:'+params.get('follow');
        if(residentRoster.some(p=>p.key===key)){residentKey=key;snapView=true}
      }
      residentSelect.value=residentKey;
    }
    const observed=residentKey?villages?.inspect(residentKey,s.dayFraction,season):null;
    if(observed){
      const message=observed.name+' · '+observed.activity;
      if(viewLabel.textContent!==message)viewLabel.textContent=message;
      const detail=observed.name+' · '+observed.job+' · '+observed.age+' лет · '+observed.place+' · '+observed.activity+(observed.mood?' · '+observed.mood:'');
      if(residentInfo.textContent!==detail)residentInfo.textContent=detail;
    }
    const config=observed?{name:'Наблюдение: '+observed.name,key:'resident',aim:[observed.x,observed.y+.47,observed.z],angle:.38,pitch:observed.region===1?.36:.68,r:7.3}:followed?{name:'Караван №'+followed.id,aim:[followed.x,followed.y+.65,followed.z],angle:followed.yaw+.55,pitch:.68,r:14}:view===3&&s.houses<6?cottages:view===4&&s.farms<4?firstPlot:cameraViews[view];
    paintSeason(season);
    // Warm highlights above a cool, softer skylight.
    sun.intensity*=1.13;hemi.intensity*=.91;
    hemi.groundColor.r*=.86;hemi.groundColor.b*=1.29;
    scene.fog.color.r*=.93;scene.fog.color.b*=1.09;
    // Keep the focus plane clear on high maps without lifting the distant veil.
    const altitude=clamp((camera.position.y-14)/41,0,1);
    scene.fog.density*=1-.39*altitude-.13*season.mist;
    applyDayLight(lighting);
    const conditions=applyAtmosphere(s,season,lighting,dt);
    const celestial=paintSky(lighting,{...season,mist:Math.max(season.mist,conditions.storm*.85)});
    scene.fog.density+=lighting.night*(.0007+.0011*season.mist);
    if(live&&s.houses!==houseCount){houseCount=housing(s.houses);renderer.shadowMap.needsUpdate=true}
    if(live&&economy(s).changed)renderer.shadowMap.needsUpdate=true;
    updateCover(season);swayForest(season,t);
    const close=config.key==='hearth'||config.key==='logs'||!!observed;
    const fov=observed?(observed.region===1?(portrait?20:19):(portrait?31:26)):close?(portrait?40:29):(portrait?49:camera.aspect<1.4?42:36);
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    if(observed){navigation.state.x=0;navigation.state.z=0;}
    const pose=navigation.pose(config,portrait&&!close,dt,reduced);
    const cameraStart=performance.now();
    const focusFloor=border(pose.x,pose.z)?surface(pose.x,pose.z):ground(pose.x,pose.z);
    desired.set(pose.x,Math.max(pose.y,focusFloor+(observed&&!observed.inside ? .42 : .9)),pose.z);
    const r=pose.radius,angle=pose.angle+(reduced||params.has('still')||navigation.state.manual?0:Math.sin(t*.055)*.015),pitch=pose.pitch;
    eye.set(Math.sin(angle)*Math.cos(pitch)*r,Math.sin(pitch)*r,Math.cos(angle)*Math.cos(pitch)*r).add(desired);
    if(!border(eye.x,eye.z))eye.y=Math.max(eye.y,ground(eye.x,eye.z)+1.4);
    clearance(eye,desired);
    const collisionFloor=(x,z)=>border(x,z)?surface(x,z):ground(x,z);
    const colliders=r<26&&villages?villages.obstacles(s.regional,s,desired.x,desired.z):[];
    let collision=null;
    if(config.key==='stars'&&!navigation.state.manual){
     eye.y=9.6;desired.y=11.2;
    }
    inputPose={width:w,radius:r,fov:camera.fov,height:h,angle,pitch};
    avoidRoof(eye);
    const blend=first||reduced||snapView?1:1-Math.exp(-dt*(observed?8:navigation.active?27:navigation.state.manual?14:3.6));
    snapView=false;
    camera.position.lerp(eye,blend);target.lerp(desired,blend);
    if(blend<1){
      const {x,z}=camera.position;
      camera.position.y=Math.max(camera.position.y,(border(x,z)?surface(x,z):ground(x,z))+1.4);
    }
    // No alternative azimuth: avoid jumping sideways across the player's orbit.
    // Correct only the actual rendered eye. The regular damping lowers it again.
    if(colliders.length){
      collision=heightEnvelope(camera.position.toArray(),target.toArray(),colliders,collisionFloor);
      camera.position.y=collision.eye[1];
    }
    avoidRoof(camera.position);
    camera.lookAt(target);
    const cameraCpuMs=performance.now()-cameraStart,vegetationStart=performance.now();
    grove(t,season,lighting,camera,target);
    const understory=floorDetail(season,lighting,camera,target,r,governor.level,now,t);
    const skyDistance=Math.hypot(camera.position.x,camera.position.z),shift=skyDistance>30?1-30/skyDistance:0;
    sky.position.x=camera.position.x*shift;sky.position.z=camera.position.z*shift;
    const groveWeight=1-T.MathUtils.smoothstep(Math.hypot(target.x-16,target.z+85),7,14);
    const framed=groveWeight*T.MathUtils.smoothstep((camera.position.y-target.y)/camera.position.distanceTo(target),.38,.58);
    scene.fog.density+=(.007-.0105*T.MathUtils.smoothstep(r,27,64))*groveWeight;
    if(framed>.95&&r<25)renderer.shadowMap.needsUpdate=false;
    camera.userData.grove=framed>.87&&r<25;
    const outer=outerWorld(season,camera,now,renderer.shadowMap.needsUpdate);
    const vegetationCpuMs=performance.now()-vegetationStart,villagesStart=performance.now();
    const neighbors=villages?villages(s.regional,season,camera,s.dayFraction,s.paused,t,s):{houses:0,residents:0};
    const villagesCpuMs=performance.now()-villagesStart;
    const frontierStart=performance.now();
    const frontierState=roam?.(s,season,camera,lighting,neighbors.exchange,target);
    if(frontierState?.steps)neighbors.steps=[frontierState.steps.x,frontierState.steps.z];
    mixSound(s,lighting,camera,target,neighbors,season,conditions);
    const frontierCpuMs=performance.now()-frontierStart;
    const traffic=caravans?caravans(s.caravanEvents,s.day,s.dayFraction,camera,season.snow,frontierState):{active:[],visible:0};
    lastCaravans=traffic.active;
    if(caravanInfo){
      const p=lastCaravans.find(p=>p.id===followId)||lastCaravans[0];
      const message='Караваны: '+lastCaravans.length+(p?' · '+caravanNames[p.from]+' → '+caravanNames[p.to]+' · '+p.amount+(p.cargo==='food'?' еды':' дерева'):' · ожидаются новые сделки');
      if(caravanInfo.textContent!==message)caravanInfo.textContent=message;
      caravanButton.disabled=!lastCaravans.length;
    }
    if(routineInfo){
      const n=neighbors,tracked=(n.residents??0)+(n.indoors??0);
      const family=n.north?.life?.find(e=>e.where==='family');
      const visit=family?' · Семья: '+({arrive:'идёт на площадь',together:family.occasion==='family-talk'?'беседует':'играет вместе',homeward:'возвращается домой'}[family.phase]||'вместе'):'';
      const farm=n.north?.farm;
      const farmLabel=farm&&({ 'farm-approach':'идёт к грядке','farm-plant':'сажает','farm-tend':'ухаживает за грядкой','farm-tidy':'убирает инструменты','farm-pick':'собирает','carry':'несёт корзину','place':'разгружает','farm-return':'возвращается','farm-finish':'закончил'}[farm.phase]);
      const message=tracked?'В ближайших деревнях (видимая группа): работают '+n.working+' · в пути '+n.walking+' · играют '+n.playing+' · отдыхают или общаются '+n.social+' · дома '+n.indoors+visit+(farmLabel?' · Фермер: '+farmLabel:''):'Распорядок: приблизьтесь к деревне';
      if(routineInfo.textContent!==message)routineInfo.textContent=message;
    }
    water.userData.focus(target,camera,scene.fog);
    if(framed>.76)water.material.uniforms.mirror.value=0;
    detailLight(target,camera,season);moveSun(lighting,profile.shadow);
    wind(season,t,target,profile.particles,conditions,lighting);lights(season,camera);
    wheel.rotation.x=-t*.42;water.material.uniforms.time.value=t;steam(t);birds(t,season.winter);
    const drawn=inhabitants(s.people,t,s.phase,houseCount,s.farms,season.snow);
    if(live){
      const el=root.querySelector('.live-stats'),msg='Жители '+s.people.length+' · Дома '+houseCount+' · Поля '+s.farms+'\nЕда '+Math.round(s.food)+' · Дерево '+Math.round(s.wood)+' · '+s.clock+'\nНа улице '+drawn+' · '+s.weather;
      if(el.textContent!==msg)el.textContent=msg;
      const pause=root.querySelector('.live-pause'),speed=root.querySelector('.live-speed');
      const symbol=s.paused?'▶':'Ⅱ';
      if(pause.textContent!==symbol)pause.textContent=symbol;
      if(speed.textContent!=='×'+s.speed)speed.textContent='×'+s.speed;
    }
    if(dayLabel.textContent!=='День '+s.day)dayLabel.textContent='День '+s.day;
    const canopy=clearCanopy(camera,target);
    if(framed>.95&&r<25)renderer.shadowMap.needsUpdate=false;
    const submitStart=performance.now();renderer.info.reset();renderer.render(scene,camera);
    const renderSubmitMs=performance.now()-submitStart,frameCpuMs=performance.now()-frameStart;
    if(first){first=false;notice.hidden=true;root.dataset.status='ready'}
    frames++;
    if(sampled&&!hud.hidden)hud.textContent=sampled.fps.toFixed(1)+' FPS · P90 '+sampled.p90.toFixed(0)+' / P99 '+sampled.p99.toFixed(0)+' ms\n'+profile.name+' · DPR '+renderer.getPixelRatio().toFixed(2)+' · AA '+(renderer.getContext().getContextAttributes()?.antialias?'on':'off')+'\n'+renderer.info.render.calls+' draws · '+Math.round(renderer.info.render.triangles/1000)+'k tris\nCPU '+frameCpuMs.toFixed(1)+' ms · aim '+goal+' FPS';
    if(metrics)canvas.dispatchEvent(new CustomEvent('lwe-frame',{detail:{
      frontier:frontierState,frontierCpuMs,renderSubmitMs,cameraCpuMs,vegetationCpuMs,villagesCpuMs,frameCpuMs,rawRafHz:sampled?.rawRafHz??null,p99:sampled?.p99??null,fpsGoal:goal,time:performance.now(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
      season:season.index,mix:season.weights.slice(),ratio:renderer.getPixelRatio(),
      camera:camera.position.toArray(),target:target.toArray(),cameraRadius:r,cameraMode:navigation.state.mode,outerNear:outer.near,outerFar:outer.far,outerTrees:outer.trees,understory,extraTrees:outer.extraTrees,north:neighbors.north,dayFraction:s.dayFraction,neighborHouses:neighbors.houses,neighborResidents:neighbors.residents,neighborWorking:neighbors.working??0,neighborWalking:neighbors.walking??0,neighborPlaying:neighbors.playing??0,neighborSocial:neighbors.social??0,neighborIndoors:neighbors.indoors??0,caravansActive:traffic.active.length,caravansVisible:traffic.visible,reflection:water.userData.reflected,reflectDraws:water.userData.draws,landmark:config.name,simulationTime:t,snow:season.snow,ice:season.ice,
      observedResident:observed,lighting:{...lighting,mode:lightMode},conditions,celestial,cameraClearance:canopy,cameraCollision:collision?{adjusted:collision.adjusted,blocked:collision.blocked,eyeHits:collision.eyeHits,tests:collision.tests,lift:collision.requiredLift,limited:collision.limited,colliders:colliders.length}:null,quality:profile.name,fps:sampled?.fps??null,p90:sampled?.p90??null,day:s.day,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,
      programs:renderer.info.programs.length,residents:drawn,houses:live?houseCount:8,farms:live?s.farms:1,frame:frames
    },bubbles:true}));
  }
  requestAnimationFrame(frame);
}

