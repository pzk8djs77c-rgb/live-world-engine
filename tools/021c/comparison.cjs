// Serve both unmodified checkouts under one localhost origin, or use BASE for
// the respective checkout. Inject only the course and a read-only frame probe.
const fs=require('fs'),{chromium}=require('playwright')
const {BASE='http://127.0.0.1:8241/world',OUT='comparison.json',CHROME='/usr/bin/chromium'}=process.env
;(async()=>{
 const b=await chromium.launch({executablePath:CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
 try{
 const p=await b.newPage({viewport:{width:390,height:600},isMobile:true,hasTouch:true,deviceScaleFactor:1})
 p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-800))})
 const course=fs.readFileSync('preview/master-002/golden/continuity/route.js','utf8').replaceAll('export ','')
 await p.route('**/golden/entry256.js*',async req=>{
  const res=await req.fetch()
  let s=(await res.text()).replace('function render(now){',course+`
    let epoch=null,prev;const records=[];
    function render(now){
     if(frame>=10&&!window.finished){
      if(epoch===null)epoch=now;
      const t=(now-epoch)/duration;
      cam.aim(...fly(t),true)
     }
  `).replace('renderer.render(scene,eye);',`renderer.render(scene,eye);
   if(epoch!==null&&!window.finished){
    if(prev!=null)records.push({ms:now-prev,t:now-epoch,...renderer.info.render,...renderer.info.memory,pose:{...cam.pose}})
    prev=now
    if(now-epoch>=duration)window.finished={summary:summarize(records),records}
   }`)
  await req.fulfill({response:res,body:s})
 })
 await p.goto(BASE+'/preview/master-002/hearth-256.html?view=world-home&start=dawn&season=summer&world019=1&society019=1&creatures019=1&creatureart019=1&castle021=1&lair021=1')
 await p.waitForFunction(()=>window.finished,null,{timeout:390000})
 const result=await p.evaluate(()=>window.finished)
 console.log(result.summary);fs.writeFileSync(OUT,JSON.stringify(result))
 }finally{await b.close()}
})()
