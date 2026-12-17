const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const base='https://master-012-premium.live-world-engine.pages.dev/';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 for(const name of ['../hearth-render-242','../wilds242','art','players','path','lodge','forest','world','sound','slate','camera','shelter','encounters','districts','village']){
  const path=require('path').posix.normalize('preview/master-002/foundation/grove242/'+name+'.js');
  const expected=fs.readFileSync(path,'utf8');
  for(let i=0;i<32;i++){
   const r=await fetch(base+path+'?rev='+process.env.GITHUB_SHA+'-'+i);
   const actual=await r.text();
   if(r.ok&&actual===expected)break;
   if(i%5===0)console.log('pending',name,i,r.status,actual.length,expected.length);
   if(i===31)throw Error('Pages file mismatch '+name);
   await pause(3000)
  }
  console.log('MATCH deployed',name)
 }
 const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.on('pageerror',err=>{console.error(err);process.exitCode=1});
  page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,320))});
  await page.addInitScript(()=>{
   window.rows=[];
   document.addEventListener('lwe-frame',e=>{rows.push(e.detail);document.querySelector('#valley output').hidden=true});
   const connect=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(dest,...args){
    if(dest instanceof AudioDestinationNode){
     window.capture=this.context.createMediaStreamDestination();
     connect.call(this,capture);
     window.meter=this.context.createAnalyser();
     connect.call(this,meter);meter.fftSize=2048
    }
    return connect.call(this,dest,...args)
   };
   window.readLevel=()=>{
    const a=new Float32Array(2048);meter.getFloatTimeDomainData(a);
    return Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length)
   }
  });
  const url=base+'preview/master-002/hearth-242?view=witch&metrics=1&season=summer&start=trade';
  await page.goto(url);await page.waitForFunction(()=>rows.length>=3,null,{timeout:75000});
  const shot=async n=>{
   const b=await page.screenshot({path:'shots/'+n+'.jpg',quality:86});
   console.log('FRAME',n,b.length);
   for(const chunk of b.toString('base64').match(/.{1,4096}/g))console.log('IMG_'+n+' '+chunk)
  };
  console.log('MATCH focus',await page.evaluate(()=>rows.at(-1).target));
  assert((await page.evaluate(()=>rows.at(-1).target[2]))< -84);
  await shot('open');
  await page.locator('.mix>button').tap();
  await page.waitForFunction(()=>window.meter&&meter.context.state==='running'&&readLevel()>.001);
  console.log('AUDIO',await page.evaluate(()=>[meter.context.state,meter.context.sampleRate,readLevel()]));
  await page.locator('.mix input').last().fill('48');
  await page.locator('.mix section button').tap();await page.waitForTimeout(750);
  const silent=await page.evaluate(()=>readLevel());console.log('MUTE',silent);assert(silent<.001);
  await page.locator('.mix section button').tap();await page.waitForFunction(()=>readLevel()>.001);
  await page.touchscreen.tap(137,375);
  await page.evaluate(()=>{
   const r=new MediaRecorder(capture.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:64000});
   window.sample=new Promise(ok=>r.ondataavailable=async e=>{
    const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.readAsDataURL(e.data)
   });
   r.start();setTimeout(()=>r.stop(),10800)
  });
  const cdp=await page.context().newCDPSession(page);
  const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  const zoom=await page.evaluate(()=>rows.at(-1).cameraRadius);
  await touch('touchStart',[{x:141,y:415,id:1},{x:249,y:435,id:2}]);
  for(let i=1;i<=9;i++)await touch('touchMove',[{x:141-i*5,y:415,id:1},{x:249+i*5,y:435,id:2}]);
  await touch('touchEnd',[]);await page.waitForTimeout(950);
  const close=await page.evaluate(()=>rows.at(-1).cameraRadius);
  console.log('PINCH',zoom,close);assert(close<zoom*.88);await shot('close');
  const sample=await page.evaluate(()=>window.sample);
  fs.writeFileSync('shots/forest.webm', Buffer.from(sample,'base64'));
  console.log('AUDIO bytes',Buffer.from(sample,'base64').length);
  for(const chunk of sample.match(/.{1,4096}/g))console.log('IMG_sound '+chunk);
  await page.goto(url.replace('start=trade','start=night'));await page.waitForFunction(()=>rows.length>=3,null,{timeout:75000});
  await shot('night');
  const phase=await page.evaluate(()=>rows.at(-1).lighting.phase);
  console.log('NIGHT',phase);assert.equal(phase,'night');
  const day=await page.evaluate(()=>rows.at(-1).day);
  await page.locator('details.live-panel > summary').tap();
  for(let n=1;n<=3;n++){
   await page.locator('.live-step').tap();
   await page.waitForFunction(d=>rows.at(-1).day>=d,day+n)
  }
  console.log('MATCH calendar',day,await page.evaluate(()=>rows.at(-1).day));
  await page.goto(url.replace('view=witch','view=road'));
  await page.waitForFunction(()=>rows.length>=3,null,{timeout:75000});
  const focus=await page.evaluate(()=>rows.at(-1).landmark);
  console.log('MATCH camp',focus);assert.equal(focus,'Старый тракт');
 }finally{await browser.close()}
})()
