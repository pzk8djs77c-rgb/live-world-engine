const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 for(const view of ["manor","den","witch","glade"]){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 page.on('pageerror',e=>console.log('ERROR',e.message));
 page.on('console',m=>{if(m.type()==='error'||m.text().startsWith('METRIC'))console.log(m.text().slice(0,500))});
 await page.goto('http://127.0.0.1:8111/preview/master-002/hearth-230.html?view='+view+'&metrics=1&still=1&start='+(['den','manor','stars'].includes(view)?'night':'morning'));
 await page.waitForSelector('#valley[data-status="ready"]');
 await page.evaluate(()=>new Promise(resolve=>document.addEventListener('lwe-frame',e=>{console.log('METRIC',JSON.stringify(e.detail.frontier));resolve()},{once:true})));
 await page.locator('#valley output').evaluate(el=>el.hidden=true);
 await page.waitForTimeout(500);
 const b=await page.screenshot({path:'shots/'+view+'.jpg',quality:62});
 console.log('SHOT',view,b.length);
 for (const part of b.toString('base64').match(/.{1,4096}/g))console.log('FRAME_'+view+' '+part);
 await page.close();
 }
 }finally{await browser.close()}
})()
