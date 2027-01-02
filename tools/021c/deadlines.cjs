// Feed a deterministic sequence of frame gaps through the live diagnostics UI.
// No WebGL performance claims. The camera acknowledgements below are fixtures.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  const p=await b.newPage()
  const src=process.env.BASE+'/preview/master-002/golden/continuity/tour.js'
  await p.goto(src)
  const result=await p.evaluate(async src=>{
   const {installTour}=await import(src)
   document.body.innerHTML='<details><div class="tour"></div></details><dialog class="atlas"><select><option>castle_highlands</option></select><button class="go"></button></dialog><button class="atlas-toggle"></button><div class="dragon-controls"><button></button></div>'
   let session,inside=false
   const picker={value:'world-home',dispatchEvent(){if(this.value==='hoard')inside=true}}
   const cam={assist:{stop(){this.tracking=null},observe(){this.tracking='knight1'}},pose:{},to:{},maxRange:184}
   const map=document.querySelector('dialog')
   document.querySelector('.atlas-toggle').onclick=()=>map.showModal()
   document.querySelector('.go').onclick=()=>{picker.value='castle_highlands';map.close()}
   document.querySelector('.dragon-controls button').onclick=()=>inside=false
   const panel={el:document.querySelector('details'),attach(s){session=s}}
   installTour(panel,{root:document.body,picker,cam,params:new URLSearchParams(),seasonUI:{value:'auto'},read:()=>({paused:false}),presets:{'world-home':[]}})
   const app=window.liveBenchmark021c
   const tick=ms=>session.frame({ms,calls:1,triangles:2},{cameraRadius:184},{cave:inside?1:0,fortress:true},true)
   app.start();tick(1);tick(30500);tick(90000)
   const overshoot=app.report()
   app.start();tick(100);session.suspend();tick(75000);tick(30);app.stop()
   const partial=app.report()
   document.querySelector('.tour select').value='untimed'
   app.start();tick(1)
   for(let i=0;i<50&&app.status==='running';i++)tick(10000)
   const free=app.report()
   return {overshoot,partial,free}
  },src)
  const {overshoot,partial,free}=result
  assert.equal(overshoot.stages.length,11)
  assert.deepEqual(overshoot.stages.map(s=>s.frames),[1,0,0,1,0,0,0,0,0,0,0])
  assert.equal(overshoot.stages[0].status,'late')
  assert.equal(overshoot.stages[1].status,'skipped')
  assert.equal(overshoot.stages[3].actualStartMs,30500)
  assert.equal(overshoot.onTime,0)
  assert.equal(partial.stages[0].status,'interrupted')
  assert.equal(partial.summary.duration,30)
  assert.equal(free.mode,'untimed')
  assert.equal(free.onTime,11)
  assert(free.summary.duration>120000)
  console.log('PASS 120.5 s in two intervals, 9 skipped, 2 late. Resume gap ignored. Untimed UI 11/11 with fixture acknowledgements.')
 }finally{await b.close()}
})()
