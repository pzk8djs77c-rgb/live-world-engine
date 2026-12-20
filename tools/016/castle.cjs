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
 await route.fulfill({response:res,body:(await res.text().then(s=>s.replace('encounter?.update(s,focus)','encounter?.update({...s,time:window.sim??0,paused:false},focus)'))).replace('inspect();const cpu=', 'window.probe={scene,eye};inspect();const cpu=')})
 });
 const open=async (v,start='trade',flags='env259=1&npc259=1&events259=1',season='summer')=>{
 await p.goto('http://127.0.0.1:8472/preview/master-002/hearth-256.html?view='+v+'&metrics=1&season='+season+'&start='+start+'&'+flags);
 await p.waitForFunction(()=>window.probe&&document.querySelector('#valley').dataset.status==='ready',null,{timeout:90000});
 console.log(await p.title(),v,season,flags,await p.evaluate(()=>window.stats));
 assert.equal(await p.locator('.live-panel details:has(>summary:text("Хроника"))').count(),flags.includes('events259=1')?1:0);
 await p.screenshot({path:'frames259/'+v+'-'+start+'-'+season+'-'+(flags.includes('env259=1')?'on':'off')+'.png'});
 };
 const phase=process.argv[2];
 await open('world-lake',phase,'lake264=1&env259=1&env259_pines=0&npc259=1');
 async function check(t,expected){
  await p.evaluate(t=>{window.sim=t},t);
  await p.waitForFunction(e=>window.probe.scene.getObjectByName('MoonLake264').userData.phase===e,expected,{timeout:16000});
  if(['warning','taken','saved','swimming'].includes(expected))await p.screenshot({path:'frames259/'+phase+'-'+expected+'.png'});
 }
 await check(5,'warning');
 if(phase==='night'){
  const xy=await p.evaluate(()=>{
   const {scene,eye}=window.probe;
   const hit=scene.getObjectByName('MoonLake264').userData.bell.clone().project(eye);
   const b=document.querySelector('#valley canvas').getBoundingClientRect();
   return [b.left+(hit.x+1)*b.width/2,b.top+(1-hit.y)*b.height/2]
  });
  assert(xy[0]>0&&xy[0]<390&&xy[1]<650);
  await p.touchscreen.tap(xy[0]+12,xy[1]+8);
  await p.waitForFunction(()=>window.probe.scene.getObjectByName('MoonLake264').userData.phase==='saved',null,{timeout:10000});
  assert.equal(await p.getByRole('region',{name:'Осмотр'}).isVisible(),false);
  await check(8,'saved');await check(9,'saved');await p.getByRole('button',{name:'Повторить рыбалку'}).tap();await check(13,'warning');await p.getByRole('button',{name:'Ударить в колокол'}).tap();await check(15,'saved');
 }else{
  await check(9.8,'taken');await check(14,'swimming');await check(20,'quiet');
  await p.getByRole('button',{name:'Повторить рыбалку'}).tap({timeout:9000});await check(21,'fishing')
 }
 console.log('stats',await p.evaluate(()=>window.stats));
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
