const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const base='https://master-013e-contact.live-world-engine.pages.dev/',root='preview/master-002/';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 fs.mkdirSync('shots',{recursive:true});
 const gallery=false;
 const check=async path=>{
  const expected=fs.readFileSync(path,'utf8');
  for(let i=0;i<42;i++){
   const url=path.endsWith('index.html')?path.replace('index.html',''):path;
   const r=await fetch(base+url+'?rev='+process.env.GITHUB_SHA+'-'+i);
   if(r.ok&&(await r.text())===expected){console.log('MATCH',path);return}
   if(i%6===0)console.log('pending',path,r.status,i);
   await pause(3000)
  }
  throw Error('Pages file mismatch '+path)
 };
 await Promise.all(['entry254','life254','actions254','camera251','wood251','land252','art252','layout252','stations252','charms','familiar'].map(n=>check(root+'golden/'+n+'.js')));
 if(gallery)await check('evidence/master-013a/index.html');
 const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.on('pageerror',err=>{console.error(err);process.exitCode=1});
  page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,320))});
  page.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())});
  await page.addInitScript(()=>{
   window.rows=[];window.timings=[];
   const connect=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(destination,...args){
    if(destination instanceof AudioDestinationNode){
     window.level=this.context.createAnalyser();
     connect.call(this,level)
    }
    return connect.call(this,destination,...args)
   };
   document.addEventListener('lwe-frame',e=>{rows.push(e.detail);document.querySelector('#valley output').hidden=true});
   addEventListener('pointermove',()=>timings.push(performance.now()),true)
  });
  const url=base+root+'hearth-254?view=witch&metrics=1&season=summer&start=trade&v=254';
  console.log('OPEN',url);
  await page.goto(url);await page.waitForFunction(()=>rows.length>=3,null,{timeout:75000});
  const shot=async n=>{
   const b=await page.screenshot({path:'shots/'+n+'.jpg',quality:90});
   console.log('FRAME',n,b.length);
   for(const chunk of b.toString('base64').match(/.{1,4096}/g))console.log('IMG_'+n+' '+chunk)
  };
  await shot('open');
  await page.waitForFunction(()=>rows.some(d=>d.actors.some(a=>a.stage==='trade'&&a.id!=='witch')));
  const client=await page.context().newCDPSession(page);
  const send=(type,...touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
  const finger=(x,y,id=1)=>({x,y,id,radiusX:2,radiusY:2});
  await send('touchStart',finger(139,422),finger(251,422,2));
  for(let i=1;i<=9;i++)await send('touchMove',finger(139-i*6,422-i),finger(251+i*6,422+i,2));
  await send('touchEnd');
  await page.waitForFunction(()=>rows.at(-1).cameraRadius<11);
  await shot('pinch');
  await send('touchStart',finger(221,465));
  for(let i=1;i<=6;i++)await send('touchMove',finger(221-i*12,465-i*4));
  await send('touchEnd');
  await page.locator('#focus').selectOption('wide');
  await page.waitForFunction(()=>rows.at(-1).cameraRadius>33.4);
  await page.locator('#season').selectOption('winter');
  await page.waitForFunction(()=>rows.at(-1).season===3&&rows.at(-1).progress===1);
  await shot('winter');
  const sound=page.locator('#valley .mix button').first();
  await sound.tap();
  await page.waitForFunction(()=>window.level?.context.state==='running');
  await page.waitForTimeout(600);
  console.log('AUDIO',await page.evaluate(()=>{
   const a=new Float32Array(level.fftSize);level.getFloatTimeDomainData(a);
   return Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length)
  }));
  await sound.tap();
  await page.locator('#focus').selectOption('edge');
  await page.waitForFunction(()=>rows.at(-1).target[2]>36.4);
  await shot('settlement');
  await page.locator('#focus').selectOption('market');
  await page.waitForFunction(()=>rows.at(-1).target[2]>44.6);
  await page.locator('#season').selectOption('summer');
  await page.waitForFunction(()=>rows.at(-1).season===1&&rows.at(-1).progress===1);
  await shot('market');
  await page.locator('#focus').selectOption('work');
  await page.waitForFunction(()=>Math.abs(rows.at(-1).target[0]-13.3)<.4&&Math.abs(rows.at(-1).target[2]-36.1)<.4);
  await shot('work');
  await page.locator('#focus').selectOption('junction');
  await page.waitForFunction(()=>Math.abs(rows.at(-1).target[0]-9.2)<.5&&Math.abs(rows.at(-1).target[2]-40)<.5);
  await shot('junction');
  await page.locator('#valley .pause').tap();
  await page.waitForTimeout(600);
  const stats=await page.evaluate(()=>{
   const tail=rows.at(-1);
   const times=timings.map(t=>rows.find(r=>r.time>=t)?.complete-t).filter(Number.isFinite);
   return {frames:rows.length,load:tail.loadMs,paused:tail.dayFraction===rows.at(-2).dayFraction,
    subjects:tail.actors.map(a=>a.id),clearance:Math.min(...rows.map(r=>r.clearance)),
    calls:Math.max(...rows.map(r=>r.calls)),triangles:Math.max(...rows.map(r=>r.triangles)),times,
    storage:localStorage.length,buffer:document.querySelector('#valley canvas').width}
  });
  console.log('REPORT',JSON.stringify(stats));assert(stats.paused&&stats.clearance>0&&stats.times.length&&stats.storage===0);
  fs.writeFileSync('shots/trace.json',JSON.stringify(await page.evaluate(()=>rows)));
  await page.setViewportSize({width:844,height:390});await page.waitForTimeout(600);
  await shot('landscape');
  if(!gallery){
   await page.setViewportSize({width:390,height:844});
   await page.goto(base+root+'hearth-254?view=witch&metrics=1&season=summer&start=night&v=254');
   await page.waitForFunction(()=>rows.length>=4&&rows.at(-1).lighting.night>.96);
   await shot('night')
  }
  // A separate morning run samples real planner work, rather than stopping
  // at the first contact frame during the cumulative UI smoke.
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+root+'hearth-254?view=work&metrics=1&season=summer&start=morning&light=day&v=254');
  await page.waitForFunction(()=>rows.length>=3,null,{timeout:75000});
  let coverage=true;
  try{
   await page.waitForFunction(()=>rows.reduce((n,r)=>n+r.actors.filter(a=>a.workContact?.strike).length,0)>=8,null,{timeout:160000});
  }catch(e){coverage=false;console.log('CONTACT COVERAGE INCOMPLETE',e.message)}
  const contact=await page.evaluate(()=>{
   const all=rows.flatMap(r=>r.actors.filter(a=>a.workContact).map(a=>({id:a.id,progress:a.progress,...a.workContact})));
   const strikes=all.filter(a=>a.strike),best=strikes.length?Math.min(...strikes.map(a=>a.miss)):null;
   const sorted=strikes.map(a=>a.miss).sort((a,b)=>a-b);
   return {all,summary:{samples:all.length,strikes:strikes.length,best,median:sorted.length?sorted[Math.floor(sorted.length/2)]:null,withinPoint12:strikes.filter(a=>a.miss<=.12).length,improved:strikes.filter(a=>a.miss<a.initialMiss).length}};
  });
  fs.writeFileSync('shots/contact.json',JSON.stringify(contact,null,2));
  console.log('CONTACT254',JSON.stringify({...contact.summary,coverage}));
  await shot('work-contact');
  // Quality gate is intentionally independent of the UI smoke.
  assert(coverage&&contact.summary.strikes>=8,'Insufficient strike coverage');
  assert(contact.summary.withinPoint12>=Math.ceil(contact.summary.strikes*.7),'Contact quality below provisional .12-unit gate');
  if(gallery){
   await page.goto(base+'evidence/master-013a/');
   await page.waitForFunction(()=>document.querySelector('video')?.readyState>=1);
   await page.locator('[data-v="winter"]').tap();
   await page.locator('[data-v="day"]').tap();
   await page.locator('[data-v="wide"]').tap();
   await page.waitForFunction(()=>document.querySelector('#frame').src.endsWith('day-winter-wide.jpg')&&document.querySelector('#frame').naturalWidth===390);
   const report=await page.evaluate(()=>[document.title,document.querySelector('video').duration,document.documentElement.scrollWidth,innerWidth]);
   console.log('GALLERY',report);assert(report[1]>6&&report[2]<=report[3])
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
