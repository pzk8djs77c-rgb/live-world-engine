// Fixed scenic comparisons. Exposure, materials and lighting use the production
// renderer. Only the time of day and storm are controlled, with seasonal UI.
// The skipped draws and synthetic clock make these unsuitable for FPS claims.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const {BASE,CHROME,OUT='evidence/master-021c/climate',ONLY=''}=process.env
const scenes=[
 ['dawn','world-home','summer',.015],
 ['spring','world-home','spring',.282],
 ['summer','world-home','summer',.282],
 ['autumn','world-home','autumn',.282],
 ['winter','world-home','winter',.282],
 ['rain','world-home','summer',.282],
 ['wet','trail','summer',.31,true],
 ['sunset','world-home','summer',.51],
 ['night','world-home','summer',.75],
 ['fireflies','witch','summer',.75],
 ['holiday','world-home','winter',.75],
 ['fir','witch','winter',.75],
 ['moon','sky','winter',.75]
]
;(async()=>{
 fs.mkdirSync(OUT,{recursive:true})
 const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
 const errors=[],shots={}
 try{
  const p=await b.newPage({viewport:{width:720,height:454},deviceScaleFactor:1})
  p.setDefaultTimeout(450000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(-800))}})
  await p.route('**/hearth-256.html*',async req=>{
   const r=await req.fetch()
   await req.fulfill({response:r,body:(await r.text()).replaceAll('requestAnimationFrame(frame)','window.worldFrame=frame')})
  })
  await p.route('**/golden/entry256.js*',async req=>{
   const r=await req.fetch()
   const body=(await r.text()).replaceAll('requestAnimationFrame(render)','window.viewFrame=render')
    .replace('baseState=read(),','baseState={...read(),dayFraction:window.fraction,time:window.fraction*60,weather:"Ясно"},')
    .replace('const stress=diagnostics?', 'const stress=window.raining?"rain":diagnostics?')
    .replace('renderer.render(scene,eye);',`
     window.shot={cam,engine,picker,presets}
     if(window.paint){
      renderer.render(scene,eye)
      let holly=0,spruce=0
      scene.traverseVisible(o=>{if(o.name.startsWith('Holly'))holly++;if(/fir|fair/.test(o.name))spruce++})
      window.capture={frame,eye:eye.position.toArray(),focus:focus.toArray(),fov:eye.fov,
       calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...renderer.info.memory,
       day:s.day,time:s.dayFraction,season:season.mode,weather:s.weather,snow:season.snow,holly,spruce,
       night,moon:skyStats.moonInView,uri:canvas.toDataURL('image/jpeg',.91)}
     }
    `)
   await req.fulfill({response:r,body})
  })
  await p.goto(BASE+'/preview/master-002/hearth-256.html?view=world-home&world019=1&society019=1&creatures019=1&creatureart019=1&castle021=1&lair021=1&quality021c=balanced')
  await p.waitForFunction(()=>window.viewFrame&&window.worldFrame)
  await p.evaluate(()=>{window.now=performance.now();window.fraction=0;viewFrame(now)})
  for(const [id,view,mode,fraction,rain=id==='rain'] of scenes){
   if(ONLY&&!ONLY.split(',').includes(id))continue
   const {uri,...stat}=await p.evaluate(([view,mode,fraction,rain])=>{
    window.fraction=fraction;window.raining=rain
    const season=document.querySelector('#season')
    season.value=mode;season.dispatchEvent(new Event('change'))
    const {picker,cam,presets}=shot
    picker.value=view
    cam.aim(...presets[view],true)
    for(let i=0;i<42;i++){window.paint=i===41;viewFrame(window.now+=100)}
    return window.capture
   },[view,mode,fraction,rain])
   console.log(id,stat.eye,stat.weather,stat.calls,stat.triangles,stat.holly,stat.spruce)
   assert(stat.calls>0&&stat.triangles>0)
   if(mode==='winter')assert.equal(stat.snow,1)
   if(rain)assert.equal(stat.weather,'Буря')
   if(id==='moon')assert(stat.moon)
   if(view==='world-home'&&shots.dawn)assert.deepEqual(stat.eye,shots.dawn.eye)
   fs.writeFileSync(OUT+'/'+id+'.jpg',Buffer.from(uri.split(',')[1],'base64'))
   shots[id]=stat;fs.writeFileSync(OUT+'/shots.json',JSON.stringify(shots,null,1))
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
