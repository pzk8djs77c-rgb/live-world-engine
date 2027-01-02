// Production UI and WebGL: render a settled frame at each viewport. Hold its
// game clock while interacting with the DOM. These pictures are not FPS data.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const {BASE,CHROME,OUT='evidence/master-021c/interface'}=process.env
;(async()=>{
 const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
 try{
  fs.mkdirSync(OUT,{recursive:true})
  const errors=[],p=await b.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true,deviceScaleFactor:1})
  p.setDefaultTimeout(480000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.route('**/hearth-256.html*',async req=>{
   const r=await req.fetch()
   await req.fulfill({response:r,body:(await r.text()).replaceAll('requestAnimationFrame(frame)','window.worldFrame=frame')})
  })
  await p.route('**/golden/entry256.js*',async req=>{
   const r=await req.fetch()
   const body=(await r.text()).replaceAll('requestAnimationFrame(render)','window.viewFrame=render')
    .replace('renderer.render(scene,eye);','if(window.draw)renderer.render(scene,eye);')
    .replace('antialias:true,alpha:false','antialias:true,alpha:false,preserveDrawingBuffer:true')
   await req.fulfill({response:r,body})
  })
  await p.goto(BASE+'/preview/master-002/hearth-256.html?view=world-home&start=trade&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1&diagnostics021c=1')
  await p.waitForFunction(()=>window.viewFrame&&window.worldFrame)
  await p.evaluate(()=>{
   window.clock=performance.now()
   window.playFrames=(n,paint=false)=>{
    for(let i=1;i<=n;i++){window.draw=paint&&i===n;clock+=100;worldFrame(clock);viewFrame(clock)}
   }
   playFrames(12)
  })
  const panel=p.locator('.live-panel'),opener=panel.locator(':scope > summary'),g=p.locator('.gauge')
  const hit=el=>el.evaluate(n=>{
   const r=n.getBoundingClientRect()
   return r.x>=0&&r.right<=innerWidth+1&&r.y>=0&&r.bottom<=innerHeight+1&&n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  })
  for(const [width,height] of [[375,812],[390,844],[430,932],[844,390]]){
   await p.setViewportSize({width,height})
   await p.waitForFunction(()=>document.querySelector('#valley canvas').width===innerWidth)
   await g.evaluate(e=>e.hidden=true)
   if(process.env.MOBILE_TRAVEL==='1'){
    // Additional simulation + hit-target checks. No FPS or rendering assertions.
    const advance=n=>p.evaluate(n=>{
     playFrames(n)
     const w=liveWorld020.inspect()
     return {site:document.querySelector('#focus').value,progress:w.lair?.progress,scrollY}
    },n)
    await p.locator('.atlas-toggle').tap()
    await p.locator('.atlas select').evaluate(sel=>{
     const opt=[...sel.options].find(s=>s.value.startsWith('watch:')&&s.text.includes('Маг'))||[...sel.options].find(s=>s.value.startsWith('watch:person:'))
     if(!opt)throw Error('missing target')
     sel.value=opt.value;sel.dispatchEvent(new Event('change'))
    })
    await p.locator('.portrait021c button').last().tap()
    const watch=await advance(75)
    const cancel=p.locator('[aria-label="Завершить наблюдение"]')
    const follow=await hit(cancel),target=await cancel.textContent()
    assert(follow)
    await cancel.tap()
    await p.locator('.atlas-toggle').tap()
    await p.locator('.atlas select').selectOption('pass021')
    await p.locator('.atlas .go').tap()
    const arrival=await advance(75)
    const enter=p.locator('.visit-site'),leave=p.locator('.dragon-controls button').last()
    assert(arrival.site==='pass021'&&await hit(enter))
    await enter.tap()
    const inside=await advance(140)
    assert(inside.progress===1&&await hit(leave))
    await leave.tap()
    const outside=await advance(100)
    assert(outside.progress===0&&outside.scrollY===0)
    console.log(JSON.stringify({width,height,watch,target,follow,arrival,inside,outside}))
    continue
   }
   await p.evaluate(()=>playFrames(12,true))
   const shot=name=>p.screenshot({path:OUT+'/'+name+width+'.jpg',quality:86})
   await shot('play')
   const obscured=await p.evaluate(()=>[...document.querySelectorAll('#valley nav>*,#valley footer button,#valley #focus,#valley .atlas-toggle,#valley .mix>button')].filter(el=>{
    const r=el.getBoundingClientRect()
    if(!r.width||el.classList.contains('day'))return false
    return !el.contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5))
   }).map(el=>el.outerHTML.slice(0,75)))
   await opener.tap()
   await panel.locator('[name=mode]').evaluate(node=>node.scrollIntoView({block:'center'}))
   const quality=await hit(panel.locator('[name=mode]'))
   const spill=await panel.evaluate(e=>e.scrollWidth-e.clientWidth)
   await shot('quality')
   await panel.evaluate(e=>e.open=false)
   await p.locator('.atlas-toggle').tap()
   await p.locator('.atlas [aria-label="Приблизить карту"]').tap()
   await shot('atlas')
   const atlas=await hit(p.locator('.atlas [aria-label="Закрыть карту"]'))
   await p.locator('.atlas select').evaluate(sel=>{
    const opt=[...sel.options].find(s=>s.value.startsWith('watch:person:0:'))||[...sel.options].find(s=>s.value.startsWith('watch:person:'))
    if(!opt)throw Error('missing resident')
    sel.value=opt.value;sel.dispatchEvent(new Event('change'))
   })
   const card=await hit(p.locator('[aria-label="Закрыть карточку"]'))
   await shot('card')
   await p.locator('[aria-label="Закрыть карточку"]').tap()
   await g.evaluate(e=>{e.hidden=false;e.open=true;e.scrollTop=0})
   await g.locator('.primary').tap()
   await p.evaluate(()=>playFrames(17,true))
   await shot('diagnostics')
   const stop=await hit(g.locator('.primary'))
   const area=await g.evaluate(e=>e.clientWidth*e.clientHeight/(innerWidth*innerHeight))
   await g.locator('.primary').tap()
   const stopped=await p.evaluate(()=>liveBenchmark021c.status==='stopped'&&scrollY===0)
   console.log(JSON.stringify({width,height,obscured,quality,spill,atlas,card,stop,area,stopped}))
   if(!(quality&&spill<3&&atlas&&card&&stop&&area<.15&&stopped&&!obscured.length))errors.push(width)
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
