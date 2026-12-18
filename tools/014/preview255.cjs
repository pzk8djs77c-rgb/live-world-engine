const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 fs.mkdirSync('shots',{recursive:true});
 const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status()+' '+r.url())});
 await page.addInitScript(()=>{window.rows=[];document.addEventListener('lwe-frame',e=>{window.rows.push(e.detail);if(window.rows.length>1000)window.rows.shift();document.querySelector('#valley output').hidden=true})});
 try{
  await page.goto('http://127.0.0.1:8765/preview/master-002/hearth-255.html?view=witch&metrics=1&season=summer&start=trade');
  await page.waitForFunction(()=>window.rows.length>=3,null,{timeout:100000});
  const stops=await page.evaluate(async()=>{const {stops,mark}=await import('/preview/master-002/golden/world255.js');return Object.fromEntries(Object.entries(stops).map(([k,[label,x,z,r,a,p]])=>['world-'+k,mark(x,z,r,a,p)]))});
  const observations=[];
  for(const name of ['witch','edge',...Object.keys(stops)]){
   await page.locator('#focus').selectOption(name);
   const target=stops[name]??(name==='witch'?[0,1.52]:[22,36.8]);
   await page.waitForFunction(([x,z])=>{const r=window.rows.at(-1);return r&&Math.hypot(r.target[0]-x,r.target[2]-z)<.7&&r.frontier.pending===0&&(!r.frontier.forest||r.frontier.forest.pending===0)},target,{timeout:90000});
   const r=await page.evaluate(()=>window.rows.at(-1));
   assert(r.clearance>0&&r.frontier.loaded>0&&r.triangles>0);
   assert(r.frontier.forest&&r.frontier.landmarks,'A3b telemetry missing');
   const expected={'world-home':'home','world-river':'river-village','world-stone':'stone-village','world-den':'den','world-manor':'manor'}[name];
   if(expected)assert(r.frontier.regions.sites.some(q=>q.key===expected&&q.visible),'Region not activated: '+expected);
   const land={'world-gate':'gate','world-ruins':'ruins','world-lodge':'lodge','world-road':'camp-0','world-lake':'lake-landing','world-farms':'farms'}[name];
   if(land)assert(r.frontier.landmarks.sites.some(q=>q.key===land&&q.visible),'Landmark not activated: '+land);
   observations.push({name,target:r.target,clearance:r.clearance,calls:r.calls,triangles:r.triangles,frontier:r.frontier});
   await page.screenshot({path:'shots/'+name+'.jpg',quality:80});
   console.log('VIEW255',JSON.stringify(observations.at(-1)));
  }
  await page.locator('#season').selectOption('winter');await page.waitForFunction(()=>window.rows.at(-1)?.season===3&&window.rows.at(-1)?.progress===1,null,{timeout:30000});
  await page.screenshot({path:'shots/winter.jpg'});
  await page.setViewportSize({width:844,height:390});
  await page.locator('#focus').selectOption('witch');await page.waitForFunction(()=>Math.hypot(window.rows.at(-1).target[0],window.rows.at(-1).target[2]-1.52)<.7&&window.rows.at(-1).frontier.pending===0,null,{timeout:90000});
  await page.screenshot({path:'shots/landscape.jpg'});
  assert(observations.some(q=>q.frontier.forest.trees>50),'Insufficient regional forest coverage');
  const atmosphere=[];
  for(const [phase,fraction] of [['dawn',.015],['dusk',.51],['night',.75]]){
   await page.setViewportSize({width:390,height:844});
   await page.goto('http://127.0.0.1:8765/preview/master-002/hearth-255.html?view=sky&metrics=1&season=summer&start='+phase);
   await page.waitForFunction(()=>window.rows.length>=3&&window.rows.at(-1)?.lighting?.moonInView!==undefined,null,{timeout:100000});
   const q=await page.evaluate(()=>window.rows.at(-1));assert(Math.abs(q.dayFraction-fraction)<.00001,'Incorrect clock at '+phase);
   if(phase==='night'){
    assert(q.lighting.night>.95&&q.lighting.stars>.5&&q.lighting.moon>.5&&q.lighting.moonInView,'Night sky missing');
    const ordinary=q.actors.filter(a=>a.region!==undefined||/^R/.test(String(a.id)));assert(ordinary.length>0&&ordinary.every(a=>a.inside),'Ordinary resident outdoors at midnight');
   }else assert(q.lighting[phase]>.5,'Twilight missing '+phase);
   await page.screenshot({path:'shots/sky-'+phase+'.jpg',quality:90});
   if(phase==='night'){await page.locator('#focus').selectOption('world-home');await page.waitForFunction(()=>window.rows.at(-1)?.frontier?.pending===0&&Math.hypot(window.rows.at(-1).target[0]+27,window.rows.at(-1).target[2]-137.5)<2,null,{timeout:90000});await page.screenshot({path:'shots/night-home.jpg',quality:90});}
   atmosphere.push({phase,fraction:q.dayFraction,lighting:q.lighting,actors:q.actors.length});
  }
  console.log('SKY255',JSON.stringify(atmosphere));
  const cemetery=[];
  for(const [phase,fraction] of [['dawn',.015],['graveRise',.60],['night',.75],['graveReturn',.93]]){
   await page.goto('http://127.0.0.1:8765/preview/master-002/hearth-255.html?view=graveyard&metrics=1&season=summer&start='+phase);
   await page.waitForFunction(()=>window.rows.length>=3&&window.rows.at(-1)?.frontier?.cemetery?.visible,null,{timeout:100000});
   const q=await page.evaluate(()=>window.rows.at(-1)),g=q.frontier.cemetery;
   assert(Math.abs(q.dayFraction-fraction)<.00001&&g.graves===4);
   if(phase==='dawn')assert(g.active===0);
   if(phase==='night')assert(g.active>0&&g.actors.some(p=>p.stage==='wander'));
   const v=q.actors.find(a=>a.id==='vampire'),w=q.actors.find(a=>a.id==='werewolf');assert(v&&w);
   if(phase==='dawn')assert(v.inside&&w.inside);
   if(phase==='night')assert(!v.inside&&!w.inside);
   await page.screenshot({path:'shots/cemetery-'+phase+'.jpg',quality:90});
   cemetery.push({phase,fraction:q.dayFraction,active:g.active,stages:g.actors.map(p=>p.stage),vampire:v.stage,werewolf:w.stage});
  }
  console.log('CEMETERY_BROWSER255',JSON.stringify(cemetery));
  const report={observations,atmosphere,cemetery,errors,storage:await page.evaluate(()=>localStorage.length),browser:true,device:false,architectureMounted:true,artAccepted:false};
  fs.writeFileSync('shots/report.json',JSON.stringify(report,null,2));console.log('REPORT255',JSON.stringify(report));
  assert.equal(report.storage,0);assert.equal(errors.length,0,errors.join('\n'));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
