const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const origin=process.env.PREVIEW_ORIGIN;
const root='/preview/master-002/';
const files=['hearth-255.html','golden/entry255.js','golden/terrain255.js','golden/world255.js','golden/expanse255.js','golden/forest255.js','golden/life255.js','golden/regional-life255.js','golden/regional-layout255.js','golden/village255.js','golden/night255.js','golden/cemetery255.js','golden/regions255.mjs','golden/landmarks255.js'];
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function compare(file){
 const expected=digest(fs.readFileSync('.'+root+file));
 const res=await fetch(origin+root+file+'?verify='+expected.slice(0,12),{cache:'no-store',signal:AbortSignal.timeout(12000)});
 const body=Buffer.from(await res.arrayBuffer());
 return {file,status:res.status,match:res.ok&&digest(body)===expected,url:res.url};
}
(async()=>{
 fs.mkdirSync('owner-shots',{recursive:true});
 let source;
 for(let i=0;i<6;i++){
  source=await Promise.all(files.map(file=>compare(file).catch(e=>({file,error:String(e),match:false}))));
  console.log('DEPLOY255',JSON.stringify(source));
  if(source.every(x=>x.match))break;
  if(i<5)await sleep(10000);
 }
 fs.writeFileSync('owner-shots/source.json',JSON.stringify(source,null,2));
 assert(source.every(x=>x.match),'Cloudflare deployment does not match checked-out runtime');
 const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[],results=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status()+' '+r.url())});
 await page.addInitScript(()=>{window.frames255=[];document.addEventListener('lwe-frame',e=>{window.frames255.push(e.detail);if(window.frames255.length>100)window.frames255.shift();document.querySelector('#valley output').hidden=true})});
 try{
 for(const [name,view,start] of [['cottage','witch','trade'],['settlement','world-home','trade'],['wilderness','world-forest','trade'],['night','sky','night'],['cemetery','graveyard','night']]){
  const url=origin+root+'hearth-255?view='+view+'&metrics=1&season=summer&start='+start+'&v=255';
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.frames255.length>=4&&window.frames255.at(-1)?.frontier?.pending===0&&window.frames255.at(-1)?.frontier?.forest?.pending===0,null,{timeout:60000});
  const q=await page.evaluate(()=>window.frames255.at(-1));
  assert(q.triangles>0&&q.clearance>0);
  if(name==='night')assert(q.lighting.night>.95&&q.lighting.moonInView);
  if(name==='cemetery')assert(q.frontier.cemetery.visible&&q.frontier.cemetery.active>0);
  await page.screenshot({path:'owner-shots/'+name+'.jpg',quality:90});
  results.push({name,url,dayFraction:q.dayFraction,calls:q.calls,triangles:q.triangles,lighting:q.lighting,activeUndead:q.frontier.cemetery.active});
 }
 const report={source,results,errors,storage:await page.evaluate(()=>localStorage.length),physicalDevice:false,artAccepted:false};
 fs.writeFileSync('owner-shots/report.json',JSON.stringify(report,null,2));console.log('OWNER255',JSON.stringify(report));
 assert.equal(report.storage,0);assert.equal(errors.length,0,errors.join('\n'));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
