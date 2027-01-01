// Logical travel integration, not a performance benchmark. Real runtime and in-game
// 120 s tour. Drive the two RAF clocks manually and skip GPU draws during replay.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {BASE,CHROME,STEP='100',AUDIT}=process.env
;(async()=>{
 const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.route('**/hearth-256.html*',async req=>{
   const r=await req.fetch()
   await req.fulfill({response:r,body:(await r.text()).replaceAll('requestAnimationFrame(frame)','window.worldFrame=frame')})
  })
  await p.route('**/golden/entry256.js*',async req=>{
   const r=await req.fetch()
   const body=(await r.text()).replaceAll('requestAnimationFrame(render)','window.viewFrame=render').replace('renderer.render(scene,eye);','window.pose={...cam.pose,tracking:cam.assist.tracking,flying:cam.assist.flying};')
   await req.fulfill({response:r,body})
  })
  await p.goto(BASE+'/preview/master-002/hearth-256.html?view=world-home&start=trade&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1&test021c=1')
  await p.waitForFunction(()=>window.viewFrame&&window.worldFrame,null,{timeout:150000})
  const result=await p.evaluate(ms=>{
   let time=performance.now(),prior='',events=[]
   function tick(){
    time+=ms;worldFrame(time);viewFrame(time)
   }
   tick()
   const start=time
   liveBenchmark021c.start()
   while(liveBenchmark021c.status==='running'&&time-start<125000){
    tick()
    const c=liveWorld020.inspect()?.lair
    const key=[document.querySelector('#focus').value,pose.tracking,pose.flying,c?.direction,c?.approach!=null].join(' ')
    if(prior!==key){
     prior=key
     events.push([(time-start)/1000,key,Math.round(pose.x),Math.round(pose.z)])
    }
   }
   return {events,stages:liveBenchmark021c.report().stages.map(s=>[s.id,s.completed])}
  },+STEP)
  console.log(JSON.stringify(result))
  assert.deepEqual(errors,[])
  assert.equal(result.stages.length,11)
  if(!AUDIT)assert(result.stages.every(s=>s[1]))
 }finally{await b.close()}
})()
