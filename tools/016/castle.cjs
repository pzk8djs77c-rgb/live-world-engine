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
 await route.fulfill({response:res,body:(await res.text()).replace('inspect();const cpu=', 'window.probe={scene,eye};inspect();const cpu=')})
 });
 const open=async (v,start='trade',flags='env259=1&npc259=1&events259=1',season='summer')=>{
 await p.goto('http://127.0.0.1:8472/preview/master-002/hearth-256.html?view='+v+'&metrics=1&season='+season+'&start='+start+'&'+flags);
 await p.waitForFunction(()=>window.probe&&document.querySelector('#valley').dataset.status==='ready',null,{timeout:90000});
 console.log(await p.title(),v,season,flags,await p.evaluate(()=>window.stats));
 assert.equal(await p.locator('.live-panel details:has(>summary:text("Хроника"))').count(),flags.includes('events259=1')?1:0);
 await p.screenshot({path:'frames259/'+v+'-'+start+'-'+season+'-'+(flags.includes('env259=1')?'on':'off')+'.png'});
 };
 const view=process.argv[2],phase='trade';
 await open(view,phase,'tower262=1&env259=1&env259_pines=0&npc259=1');
 const coverage=await p.evaluate(async()=>{
  const {approaches,track}=await import('/preview/master-002/golden/parchment256.js');
  return approaches({castle:true,yard:true,tower:true}).map(([pts])=>Math.min(...pts.map(([x,z])=>track(x,z))));
 });
 console.log('path coverage',coverage);
 assert(coverage.length===5&&coverage.every(v=>v>.85));
 if(view==='tower'){
 assert(await p.evaluate(()=>window.probe.scene.getObjectByName('Observatory262')?.visible));
 await p.touchscreen.tap(195,422);
 await p.getByRole('button',{name:'Зажечь звёзды'}).click({timeout:8000});
 await p.waitForFunction(()=>window.probe.scene.getObjectByName('Observatory262').userData.active);
 await p.waitForFunction(()=>window.probe.scene.getObjectByName('Observatory262').children.find(o=>o.isInstancedMesh).count===72);
 }
 console.log('stats',await p.evaluate(()=>window.stats));
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
