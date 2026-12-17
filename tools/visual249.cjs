const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
 fs.mkdirSync('shots',{recursive:true});
 const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const results=[];
 try{
 for(const view of ['witch','road','den','manor','river-village','stone-village']){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1200))});
  await page.addInitScript(()=>{document.addEventListener('lwe-frame',e=>{window.__lastFrame=e.detail;window.__frameCount=(window.__frameCount||0)+1},true)});
  try{
   const url='http://127.0.0.1:8111/preview/master-002/hearth-249.html?view='+view+'&metrics=1&still=1&quality=low'+(['den','manor'].includes(view)?'&start=night&light=night':'');
   await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
   await page.waitForSelector('#valley[data-status="ready"]',{timeout:45000});
   await page.waitForFunction(()=>window.__frameCount>=8,{timeout:45000});
   const data=await page.evaluate(()=>window.__lastFrame);
   await page.screenshot({path:'shots/'+view+'.jpg',quality:80,timeout:30000});
   results.push({view,landmark:data.landmark,triangles:data.triangles,calls:data.calls,frameCpuMs:data.frameCpuMs,conditions:data.conditions,errors});
  }catch(e){results.push({view,error:e.message,errors})}
  finally{await page.close();fs.writeFileSync('shots/report.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results.at(-1)))}
 }
 }finally{await browser.close()}
 if(results.some(r=>r.error||r.errors.length))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
