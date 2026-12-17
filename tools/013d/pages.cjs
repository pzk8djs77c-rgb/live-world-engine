const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const base='https://master-013d-residents.live-world-engine.pages.dev/',root='preview/master-002/';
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
 await Promise.all(['entry253','life253','actions253','camera251','wood251','land252','art252','layout252','stations252','charms','familiar'].map(n=>check(root+'golden/'+n+'.js')));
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
  const url=base+root+'hearth-253?view=witch&metrics=1&season=summer&start=trade&v=253';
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
  // Observe the actual planner over two days; no injected stage or fake actor.
  const startDay=await page.evaluate(()=>rows.at(-1).day);
  await page.waitForFunction(d=>rows.some(r=>r.day>=d&&r.actors.some(a=>a.stage==='chop'&&a.workContact)),startDay,{timeout:145000}).catch(()=>console.log('CONTACT not observed in time window'));
  const contacts=await page.evaluate(()=>rows.flatMap(r=>r.actors.filter(a=>a.workContact).map(a=>({id:a.id,stage:a.stage,...a.workContact}))));
  console.log('CONTACT',JSON.stringify({samples:contacts.length,closest:contacts.length?Math.min(...contacts.map(c=>c.miss)):null,strikes:contacts.filter(c=>c.lift<.08).map(c=>c.miss).slice(0,60)}));
  await shot('work-later');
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
   await page.goto(base+root+'hearth-253?view=witch&metrics=1&season=summer&start=night&v=253');
   await page.waitForFunction(()=>rows.length>=4&&rows.at(-1).lighting.night>.96);
   await shot('night')
  }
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
