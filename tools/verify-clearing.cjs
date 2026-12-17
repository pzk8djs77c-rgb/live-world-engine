const fs=require('fs'),assert=require('assert/strict');
const {chromium}=require('playwright');
const origin='https://master-012-premium.live-world-engine.pages.dev/';
const dir='evidence/master-012-2/';
(async()=>{
 for(let i=0;i<42;i++){
  const r=await fetch(origin+dir+'?rev='+process.env.GITHUB_SHA+'-'+i);
  if(r.ok&&await r.text()===fs.readFileSync(dir+'index.html','utf8'))break;
  if(i===41)throw Error('Missing gallery');
  await new Promise(resolve=>setTimeout(resolve,3000))
 }
 const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.on('pageerror',err=>{console.error(err);process.exitCode=1});
  await page.goto(origin+dir);
  await page.evaluate(()=>document.querySelectorAll('img').forEach(x=>x.loading='eager'));
  await page.waitForFunction(()=>[...document.images].every(x=>x.complete&&x.naturalWidth===390));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth===390));
  await page.touchscreen.tap(150,84);
  for(const name of ['video','audio']){
   await page.locator(name).evaluate(x=>x.play());
   await page.waitForFunction(n=>document.querySelector(n).currentTime>.25,name);
   console.log('MATCH playback',name,await page.locator(name).evaluate(x=>{x.pause();return x.duration}))
  }
  await page.addInitScript(()=>{
   const connect=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(node,...args){
    if(node instanceof AudioDestinationNode){
     window.sourceType=this.constructor.name;
     window.meter=this.context.createAnalyser();
     connect.call(this,meter);meter.fftSize=2048
    }
    return connect.call(this,node,...args)
   }
  });
  await page.locator('nav a').first().tap();
  await page.waitForSelector('#valley[data-status="ready"]',{timeout:75000});
  await page.locator('.mix>button').tap();
  await page.waitForFunction(()=>window.meter&&meter.context.state==='running');
  const actual=await page.evaluate(async()=>{
    const s=new Float32Array(2048);let max=0;
    for(let i=0;i<90;i++){
     meter.getFloatTimeDomainData(s);
     for(const v of s)max=Math.max(max,Math.abs(v));
     await new Promise(resolve=>setTimeout(resolve,33));
    }
    return [window.sourceType,max]
  });
  console.log('AUDIO',actual);assert.equal(actual[0],'DynamicsCompressorNode');assert(actual[1]>.005&&actual[1]<1)
 }finally{await browser.close()}
})()
