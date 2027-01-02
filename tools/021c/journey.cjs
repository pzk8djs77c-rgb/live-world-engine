// Exercise a menu round-trip with both real simulation clocks. Hold RAF and skip GPU draws.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {BASE,CHROME}=process.env
;(async()=>{
 const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1})
  p.setDefaultTimeout(300000)
  const errors=[]
  p.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('dialog',async d=>{errors.push(d.message());console.error(d.message());await d.accept()})
  await p.route('**/hearth-256.html*',async req=>{
   const r=await req.fetch()
   await req.fulfill({response:r,body:(await r.text()).replaceAll('requestAnimationFrame(frame)','window.worldFrame=frame')})
  })
  await p.route('**/golden/entry256.js*',async req=>{
   const r=await req.fetch()
   const body=(await r.text()).replace('await renderer.compileAsync(scene,eye);preheat?.scan(scene,false);','').replaceAll('requestAnimationFrame(render)','window.viewFrame=render').replace('renderer.render(scene,eye);','window.game={cam,read,actions,picker,presets,seasonUI};')
   await req.fulfill({response:r,body})
  })
  await p.goto(BASE+'/preview/master-002/world-021c.html')
  await p.locator('#sites').tap()
  await p.getByText('Хижина ведьмы',{exact:true}).tap()
  const tick=async()=>{
   await p.waitForFunction(()=>window.viewFrame&&window.worldFrame)
   return p.evaluate(()=>{
    let t=performance.now()
    for(let i=0;i<5;i++){t+=100;worldFrame(t);viewFrame(t)}
    return {view:game.picker.value,pose:game.cam.pose,time:game.read().time,speed:game.read().speed,season:game.seasonUI.value}
   })
  }
  const start=await tick()
  console.log('arrival',start)
  assert.equal(start.view,'witch')
  const original=await p.evaluate(()=>{
   document.querySelector('.live-panel .speed').click()
   game.seasonUI.value='winter';game.seasonUI.dispatchEvent(new Event('change'))
   game.cam.aim(game.cam.pose.x+2,game.cam.pose.z+2,13,.4,.7,true)
   return {pose:game.cam.pose,season:game.seasonUI.value,time:game.read().time,speed:game.read().speed}
  })
  await p.locator('.live-panel > summary').tap()
  await p.locator('.live-panel > p > a').tap()
  await p.waitForURL('**/world-021c.html')
  const stored=await p.evaluate(()=>{const data=JSON.parse(localStorage.getItem('lwe.021c.journey.v1'));return data&&{camera:data.camera,label:data.label,speed:data.core.speed,time:data.core.visualTime/1000,season:data.season}})
  console.log('stored',stored)
  assert(stored)
  assert.deepEqual(stored.camera,['x','z','r','a','p'].map(k=>original.pose[k]))
  assert.equal(stored.speed,original.speed)
  assert.equal(stored.time,original.time)
  await p.locator('#resume').tap()
  const end=await tick()
  console.log('resume',end)
  assert.equal(end.view,start.view)
  for(const k of ['x','z','r','a','p'])assert(Math.abs(original.pose[k]-end.pose[k])<.001)
  assert.equal(end.season,original.season)
  assert.equal(end.speed,original.speed)
  assert(end.time>=stored.time)
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
