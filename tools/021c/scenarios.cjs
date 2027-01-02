// WebGL visual verification, not a performance benchmark. Real runtime and in-game
// 120 s tour. Drive the two RAF clocks manually and submit selected frames to WebGL.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {BASE,CHROME,STEP='100',AUDIT}=process.env
;(async()=>{
 const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1})
  const errors=[],assets=new Set()
  p.on('response',r=>{
   const name=new URL(r.url()).pathname
   if(r.status()>=400)errors.push([r.status(),name])
   if(r.ok()&&r.url().startsWith(BASE+'/'))assets.add(name.slice(new URL(BASE).pathname.length))
  })
  p.on('requestfailed',r=>errors.push([r.url(),r.failure()?.errorText]))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-600))})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.route('**/hearth-256.html*',async req=>{
   const r=await req.fetch()
   await req.fulfill({response:r,body:(await r.text()).replaceAll('requestAnimationFrame(frame)','window.worldFrame=frame')})
  })
  await p.route('**/golden/entry256.js*',async req=>{
   const r=await req.fetch()
   const body=(await r.text()).replaceAll('requestAnimationFrame(render)','window.viewFrame=render').replace('renderer.render(scene,eye);','if(window.snap){renderer.render(scene,eye);window.observation={location:picker.value,eye:eye.position.toArray(),tracking:cam.assist.tracking,flying:cam.assist.flying,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...renderer.info.memory,weather:s.weather,season:season.index,night,frame};window.jpg=canvas.toDataURL("image/jpeg",.86)}')
   await req.fulfill({response:r,body})
  })
  await p.goto(BASE+'/preview/master-002/hearth-256.html?view=world-home&start=trade&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1&test021c=1')
  await p.waitForFunction(()=>window.viewFrame&&window.worldFrame,null,{timeout:400000})
  const fs=require('fs'),out=process.env.OUT||'evidence/master-021c/route'
  fs.mkdirSync(out,{recursive:true})
  const shots={}
  await p.evaluate(()=>{window.t=performance.now();worldFrame(t);viewFrame(t)})
  for(const name of (process.env.MODES||'normal,winter,night,rain,max,flight,crowd,travel').split(',')){
   await p.evaluate(name=>{
    document.querySelector('.tour select').value=name
    window.count=0;liveBenchmark021c.start()
   },name)
   const times=name==='normal'?[8,17,28,39,41,49.8,58,69.8,84,95,109.8,119.8,120.4]:[8,42,82,120.4]
   for(const at of times){
    const sample=await p.evaluate(at=>{
     while(count<Math.round(10*at)&&liveBenchmark021c.status==='running'){
      window.snap=++count===Math.round(10*at)
      t+=100;worldFrame(t);viewFrame(t)
     }
     const w=liveWorld020.inspect()
     return {...window.observation,time:count/10,cave:w.lair?.progress,dragon:w.lair?.state,coins:w.lair?.coins,map:document.querySelector('.atlas')?.open,jpg:window.jpg}
    },at)
    const {jpg,...data}=sample
    const id=name+'-'+String(Math.round(at*10)).padStart(4,'0')
    if(name==='normal'&&data.map)await p.screenshot({path:out+'/'+id+'.jpg',quality:90})
    else fs.writeFileSync(out+'/'+id+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
    shots[id]=data
    console.log(id,data.location,data.cave,data.triangles,data.map)
    fs.writeFileSync(out+'/shots.json',JSON.stringify(shots))
   }
   const stages=await p.evaluate(()=>liveBenchmark021c.report().stages.map(s=>[s.id,s.completed,s.reachedMs]))
   console.log(name,JSON.stringify(stages))
   fs.writeFileSync(out+'/'+name+'.json',JSON.stringify({controlledStepMs:100,stages},null,2))
   if(name==='normal'){
    assert(stages.length===11&&stages.every(s=>s[1]))
    assert(shots['normal-0410'].map&&shots['normal-0950'].cave===1)
    assert(shots['normal-1098'].cave===0&&shots['normal-1198'].location==='world-home')
   }
  }
  fs.writeFileSync(out+'/assets.json',JSON.stringify({resources:[...assets].sort(),errors},null,2))
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
