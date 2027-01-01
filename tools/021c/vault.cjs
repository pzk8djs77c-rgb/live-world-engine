// Fixed world time and a fixed animation step. These captures compare image
// parity and submissions in the real renderer; they are not a frame-rate test.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
 const pair=[]
 try{
 for(const enabled of [0,1]){
  const errors=[],p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(-800))}})
  await p.route('**/hearth-256.html*',async req=>{
   const r=await req.fetch()
   await req.fulfill({response:r,body:(await r.text()).replace('if(!paused){acc+=dt*speed','if(false){acc+=dt*speed')})
  })
  await p.route('**/golden/entry256.js*',async req=>{
   const r=await req.fetch()
   const body=(await r.text()).replace('dt=Math.min(.12,elapsed*.001)','dt=.12').replace('renderer.render(scene,eye);',`
    if(frame===5)root.querySelector('.dragon-controls button').click()
    if(frame===100||!frame){
     renderer.render(scene,eye)
     if(frame===100)window.capture={frame,eye:eye.position.toArray(),mask:eye.layers.mask,
      calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...renderer.info.memory,
      cave:liveWorld020.inspect().lair.progress,uri:canvas.toDataURL('image/png')}
    }
   `)
   await req.fulfill({response:r,body})
  })
  await p.goto(process.env.BASE+'/preview/master-002/hearth-256.html?view=hoard&start=trade&world019=1&society019=1&creatures019=1&creatureart019=1&castle021=1&lair021=1&quality021c=0&vault021c='+enabled)
  await p.waitForFunction(()=>window.capture,null,{timeout:240000})
  const {uri,...stat}=await p.evaluate(()=>capture)
  if(process.env.OUT)fs.writeFileSync(process.env.OUT+enabled+'.png',Buffer.from(uri.split(',')[1],'base64'))
  console.log({enabled,...stat})
  assert.deepEqual(errors,[]);assert.equal(stat.cave,1)
  pair.push(stat)
  await p.close()
 }
 assert.deepEqual(pair[0].eye,pair[1].eye)
 assert(pair[1].calls<pair[0].calls&&pair[1].triangles<pair[0].triangles)
 }finally{await b.close()}
})()
