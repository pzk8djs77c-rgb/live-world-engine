const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 for(const view of ['hearth']){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 page.on('pageerror',e=>console.log('ERROR',e.message));
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,500))});
 await page.goto('http://127.0.0.1:8111/preview/master-002/hearth-221.html?view='+view+'&start=morning');
 await page.waitForSelector('#valley[data-status="ready"]');
 await page.waitForTimeout(1400);
 const b=await page.screenshot({path:'shots/'+view+'.jpg',quality:84});
 console.log('SHOT',view,b.length);
 await page.close();
 }
 }finally{await browser.close()}
})()
