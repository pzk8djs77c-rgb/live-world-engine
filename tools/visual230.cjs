const {chromium}=require('playwright');
(async()=>{
 try{
 const u='https://master-011-roads.live-world-engine.pages.dev/preview/master-002/hearth-230.html';
 const response=await fetch(u,{signal:AbortSignal.timeout(10000)});
 console.log('DEPLOY',response.status,response.url,(await response.text()).includes('hearth-entry-230'))
 }catch(e){console.log('DEPLOY',e.message)}
 const path="preview/master-002/foundation/wild230/world.js";
 const expected=require('fs').readFileSync(path,'utf8');
 let ready=false;
 for(let i=0;i<20;i++){
 const response=await fetch('https://master-011-roads.live-world-engine.pages.dev/'+path+'?build='+process.env.GITHUB_SHA);
 if(await response.text()===expected){ready=true;break}
 await new Promise(resolve=>setTimeout(resolve,3000))
 }
 if(!ready)throw Error('Cloudflare version mismatch');
 console.log('PASS Cloudflare world.js exact match');
 const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 for(const view of ["trade","crossing","lodge","stars","witch","ruins"]){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 page.on('pageerror',e=>{console.log('ERROR',e.message);process.exitCode=1});
 page.on('console',m=>{if(m.type()==='error'||m.text().startsWith('METRIC'))console.log(m.text().slice(0,500))});
 const response=await page.goto('https://master-011-roads.live-world-engine.pages.dev/preview/master-002/hearth-230.html?view='+(view==='trade'?'witch':view)+'&metrics=1&still=1&start='+(['den','manor','stars'].includes(view)?'night':view==='trade'?'trade':'morning'));
 console.log('PASS',response.status(),page.url()); await page.waitForSelector('#valley[data-status="ready"]');
 await page.evaluate(()=>new Promise(resolve=>document.addEventListener('lwe-frame',e=>{console.log('METRIC',JSON.stringify(e.detail.frontier));resolve()},{once:true})));
 await page.locator('#valley output').evaluate(el=>el.hidden=true);
 await page.waitForTimeout(500);
 const b=await page.screenshot({path:'shots/'+view+'.jpg',quality:62});
 console.log('SHOT',view,b.length);
 for (const part of b.toString('base64').match(/.{1,4096}/g))console.log('FRAME_'+view+' '+part);
 if(view==='stars')console.log('PROBE',await page.evaluate(async()=>{
 const [T,{frontier},{validateRoutes,routeFor},{planVillage}]=await Promise.all(['vendor/three.module.min.js','wild230/world.js','roads230.js','wild230/village.js'].map(x=>import('./foundation/'+x)));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),render=frontier(scene,document.createElement('div'));
 const phases=new Set(),messages=new Set(),days=[],max=[0,0,0,0,0];
 let routes;try{routes=validateRoutes()}catch(e){routes=e.message}
 for(let day=1;day<=8;day++){
 const world={day,weather:day===6?'Буря':'Ясно'};
 const plan=planVillage(['травник','пекарь','лесоруб','портной','торговец'].map((job,i)=>({id:'p'+(i+1),age:24+i,homeLot:i%4,job})),{food:30,wood:50},world);
 days.push(plan.sample(.3,{winter:0}).poses.filter(p=>p.stage==='trade').length);
 camera.position.set(44,8,-49);
 for(let i=0;i<240;i++){
 const t=i/240;
 const r=render({...world,dayFraction:t},{snow:day===5?1:0},camera,{night:t>.57&&t<.96?1:0});
 for(const key in r.fauna)phases.add(key);
 if(r.recent)messages.add(r.recent);
 r.parts.forEach((v,j)=>max[j]=Math.max(v,max[j]));
 if(Object.values(r.fauna).reduce((a,b)=>a+b,0)!==25)throw Error('fauna count')
 }
 }
 return JSON.stringify({days,phases:[...phases],routes,max,bypass:routeFor(1,3,true).length>routeFor(1,3).length,messages:[...messages]})
}));
 await page.close();
 }
 }finally{await browser.close()}
})()
