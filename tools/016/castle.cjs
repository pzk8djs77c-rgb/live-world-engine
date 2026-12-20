const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error('page',e.message)});
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,2000));if(/shader|webgl/i.test(m.text()))errors.push(m.text())}});
 await p.addInitScript(()=>document.addEventListener('lwe-frame',e=>{const {calls,triangles}=e.detail;window.stats={calls,triangles,active:e.detail.frontier.cemetery.active,f:e.detail.dayFraction}}));
 await p.route('**/entry256.js*',async route=>{
 const res=await route.fetch();
 await route.fulfill({response:res,body:(await res.text().then(s=>s.replace('function mountValley(read,actions){','function mountValley(source,actions){const read=()=>({...source(),time:window.sim??0,...(window.phase267==null?{}:{dayFraction:window.phase267})});'))).replace('inspect();const cpu=', 'window.probe={scene,eye,spell,storm,delivery,cam};inspect();const cpu=')})
 });
 const open=async (v,start='trade',flags='env259=1&npc259=1&events259=1',season='summer')=>{
 await p.goto('http://127.0.0.1:8472/preview/master-002/hearth-256.html?view='+v+'&metrics=1&season='+season+'&start='+start+'&'+flags);
 await p.waitForFunction(()=>window.probe&&document.querySelector('#valley').dataset.status==='ready',null,{timeout:90000});
 console.log(await p.title(),v,season,flags,await p.evaluate(()=>window.stats));
 assert.equal(await p.locator('.live-panel details:has(>summary:text("Хроника"))').count(),flags.includes('events259=1')?1:0);
 await p.screenshot({path:'frames259/'+v+'-'+start+'-'+season+'-'+(flags.includes('env259=1')?'on':'off')+'.png'});
 };
 const phase=process.argv[2];
 await open('world-home',phase,'village269=1&env259=1&env259_pines=0&npc259=1');
 const scale=await p.evaluate(()=>{
  const {scene}=window.probe;
  const houses=scene.children.filter(m=>m.userData.house||m.userData.record);
  return [houses.length,houses.every(m=>(m.userData.house??m.userData.record).doorHeight>=2.1),
   !!scene.getObjectByName('MillWheel269'),!!scene.getObjectByName('WitchPortal269')];
 });
 console.log('scale',scale);assert.deepEqual(scale,[28,true,true,true]);
 for(const key of (phase==='night'?['world-stone','edge']:['witch','world-river'])){
  await p.locator('#focus').selectOption(key);
  await p.evaluate(()=>{const {cam}=window.probe;const {x,z,r,a,p}=cam.to;cam.aim(x,z,r,a,p,true)});
  await p.waitForFunction(()=>Math.abs(window.probe.cam.pose.x-window.probe.cam.to.x)<.02);
  await p.screenshot({path:'frames259/village-'+key+'.png'});
 }
 await open('caravan',phase,'trader268=1&env259=1&env259_pines=0&npc259=1');
 const trip=async(t,stage)=>{
  await p.evaluate(t=>window.phase267=t/60,t);
  await p.waitForFunction(([t,stage])=>Math.abs(window.probe?.delivery?.t-t)<.001&&window.probe.delivery.load===stage,[t,stage]);
  await p.evaluate(()=>{const {cam,delivery:a}=window.probe;cam.aim(a.x+.28,a.z+.66*Math.cos(a.yaw),15.5,1.94,.76,true)});
  await p.waitForFunction(()=>window.probe.scene.getObjectByName('Caravan268').visible&&window.probe.delivery.person.visible);
  await p.screenshot({path:'frames259/'+phase+'-'+stage+'.png'});
 };
 await trip(16,'road');await trip(36.8,'unload');await trip(45,'rest');
 await open('witch',phase,'witch267=1&env259=1&env259_pines=0&npc259=1');
 const checkRide=async (t,on)=>{
  await p.evaluate(t=>window.phase267=t/60,t);
  await p.waitForFunction(([t,on])=>{
   const scene=window.probe.scene,b=scene.getObjectByName('WitchBroom');
   return window.stats?.f===t/60&&b?.parent.visible&&b.visible===on&&b.parent.userData.person.id==='witch'&&
    scene.children.filter(o=>o.userData.person?.id==='witch').length===1&&scene.getObjectByName('Apothecary').visible;
  },[t,on],{timeout:17000});
 };
 await checkRide(45,true);
 await p.screenshot({path:'frames259/'+phase+'-ride.png'});
 await checkRide(48,true);
 await p.screenshot({path:'frames259/'+phase+'-turn.png'});
 await checkRide(58,false);
 await checkRide(14,false);

 await open('world-ruins',phase,'shrine266=1&env259=1&env259_pines=0&npc259=1');
 const tap=name=>p.getByRole('button',{name,exact:true}).tap({timeout:14000});
 const time=t=>p.evaluate(t=>{window.sim=t},t);
 await p.touchscreen.tap(195,384);
 await p.getByRole('button',{name:'Дух леса'}).waitFor({state:'hidden',timeout:8000});
 await p.touchscreen.tap(195,384);
 await tap('Дух леса');await time(1);
 await p.waitForFunction(()=>window.probe.scene.getObjectByName('ForestSpirit').scale.x===1&&window.probe.scene.getObjectByName('ForestSpirit').visible);
 await p.screenshot({path:'frames259/'+phase+'-spirit.png'});
 await tap('Дождь');
 await p.waitForFunction(()=>window.probe.storm>.72&&window.probe.scene.getObjectByName('SpringRain').visible);
 await p.screenshot({path:'frames259/'+phase+'-rain.png'});
 await tap('Ясно');
 await p.waitForFunction(()=>window.probe.spell==='clear'&&!window.probe.scene.getObjectByName('SpringRain').visible);
 await p.locator('#focus').selectOption('world-lake');
 await p.waitForFunction(()=>window.probe.scene.getObjectByName('MoonLake264').visible&&window.probe.spell==='clear');
 await time(32);
 await p.waitForFunction(()=>!window.probe.spell&&!window.probe.scene.getObjectByName('ForestSpirit').visible);
 console.log('stats',await p.evaluate(()=>window.stats));
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
