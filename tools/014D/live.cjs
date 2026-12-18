const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const origin='https://master-014-art.live-world-engine.pages.dev', root='/preview/master-002/';
const files=['hearth-256.html',...fs.readdirSync('.'+root+'golden').filter(s=>s.endsWith('256.js')).map(s=>'golden/'+s)];
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 fs.mkdirSync('proof',{recursive:true});
 const source=[];
 for(let i=0;i<12;i++){
  source.length=0;
  await Promise.all(files.map(async file=>{
   const expected=hash(fs.readFileSync('.'+root+file));
   try{
    const r=await fetch(origin+root+file+'?verify='+expected.slice(0,12),{cache:'no-store',signal:AbortSignal.timeout(10000)});
    const actual=hash(Buffer.from(await r.arrayBuffer()));source.push({file,expected,actual,match:r.ok&&actual===expected})
   }catch(e){source.push({file,expected,match:false})}
  }));
  const misses=source.filter(q=>!q.match);
  console.log('PUBLIC',source.length,misses.map(q=>q.file).join(' '));
  if(!misses.length)break;
  if(i<11)await wait(10000);
 }
 fs.writeFileSync('proof/source.json',JSON.stringify(source));assert(source.every(q=>q.match));
 const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[],photos=[],assets=new Set();
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status()+' '+r.url()); if(r.url().includes('.glb'))assets.add(r.url())});
 await page.addInitScript(()=>{
  window.frames256=[];document.addEventListener('lwe-frame',e=>{window.frames256.push(e.detail);if(window.frames256.length>160)window.frames256.shift();document.querySelector('#valley output').hidden=true})
 });
 const open=async query=>{
  await page.goto(origin+root+'hearth-256?'+query,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#valley[data-status="ready"]',{timeout:60000})
 };
 const settled=async n=>page.waitForFunction(n=>{
  const q=window.frames256.at(-1),f=q?.frontier;
  return q?.frame>n&&f.pending+f.herbs.pending+f.forest.pending===0
 },n,{timeout:85000});
 const photo=async name=>{
  const q=await page.evaluate(()=>window.frames256.at(-1));assert(q.triangles>0&&q.clearance>0);
  photos.push({name,draws:q.calls,tri:q.triangles,day:q.dayFraction,clearance:q.clearance,moon:q.lighting.moonInView,active:q.frontier.cemetery.active,load:q.loadMs});
  await page.screenshot({path:'proof/'+name+'.jpg',quality:90});return q
 };
 try{
  await open('view=witch&season=summer&start=trade&v=256');
  await page.screenshot({path:'proof/launch.jpg',quality:91});
  assert.equal(await page.title(),'Ивовый Брод · 256');
  await open('view=world-home&season=summer&start=trade&metrics=1&v=256');await settled(7);
  const a=await photo('home');
  const cdp=await page.context().newCDPSession(page);
  const touch=(type,...xy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:xy.map(([x,y],id)=>({x,y,id}))});
  await touch('touchStart',[166,410]);for(let i=1;i<=5;i++)await touch('touchMove',[166+21*i,410+15*i]);await touch('touchEnd');
  await settled(a.frame+9);const b=await photo('drag');assert(Math.hypot(a.target[0]-b.target[0],a.target[2]-b.target[2])>.25);
  await touch('touchStart',[115,400],[255,400]);await touch('touchMove',[74,390],[303,416]);await touch('touchEnd');await settled(b.frame+9);
  const c=await photo('pinch');assert(c.cameraRadius<b.cameraRadius-1);
  await page.setViewportSize({width:844,height:390});await page.selectOption('#focus','world-bridge');await settled(c.frame+30);
  const d=await photo('landscape');assert.equal(await page.evaluate(()=>document.querySelector('#valley canvas').width),844);
  const intervals=await page.evaluate(()=>frames256.slice(1).map((q,i)=>q.time-frames256[i].time));
  await page.setViewportSize({width:390,height:844});
  await open('view=sky&season=winter&start=night&metrics=1&v=256');await settled(4);const e=await photo('moon');
  assert(e.lighting.moonInView&&e.lighting.stars>.1);
  await page.selectOption('#focus','graveyard');await settled(e.frame+37);const f=await photo('graves');assert(f.frontier.cemetery.active>0&&f.frontier.cemetery.visible);
  const storage=await page.evaluate(()=>localStorage.length);assert.equal(storage,0);
  intervals.sort((a,b)=>a-b);
  const report={origin,matched:source.length,photos,storage,assets:assets.size,errors,physicalDevice:false,software:'Chrome SwiftShader',n:intervals.length,p50:intervals[Math.floor(intervals.length*.5)],p95:intervals[Math.floor(intervals.length*.95)]};
  console.log('RESULT256',JSON.stringify(report));fs.writeFileSync('proof/report.json',JSON.stringify(report));
  assert.equal(errors.length,0,errors.join('\n'))
 }finally{if(errors.length)console.log(errors.slice(0,4));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
