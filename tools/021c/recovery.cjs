const assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
 try{
  const errors=[],p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  p.setDefaultTimeout(155000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.goto(process.env.BASE+'/preview/master-002/hearth-256.html?view=world-home&start=trade&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1&test021c=1')
  await p.waitForFunction(()=>window.liveBenchmark021c&&document.querySelector('#valley').dataset.status==='ready')
  await p.evaluate(()=>{
   const c=document.querySelector('#valley canvas')
   window.samples=[];window.app=window.liveWorld020
   c.addEventListener('lwe-frame',e=>samples.push(e.detail.calls))
   c.addEventListener('webglcontextlost',()=>window.lost=true)
   c.addEventListener('webglcontextrestored',()=>window.restored=true)
   window.ext=c.getContext('webgl2').getExtension('WEBGL_lose_context')
   liveBenchmark021c.start()
  })
  await p.waitForFunction(()=>samples.length>=4)
  await p.evaluate(()=>ext.loseContext())
  await p.waitForFunction(()=>window.lost)
  const n=await p.evaluate(()=>samples.length)
  await p.setViewportSize({width:844,height:390})
  await p.waitForTimeout(1000)
  assert.equal(await p.evaluate(()=>samples.length),n)
  await p.evaluate(()=>ext.restoreContext())
  await p.waitForFunction(n=>window.restored&&samples.length>=n+4,n)
  const state=await p.evaluate(()=>{
   liveBenchmark021c.stop()
   return {same:app===liveWorld020,calls:samples.at(-1),status:liveBenchmark021c.status,frames:liveBenchmark021c.report().summary.frames}
  })
  console.log(state,errors)
  assert(state.same&&state.calls>0&&state.status==='stopped')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
