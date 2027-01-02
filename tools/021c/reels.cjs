// Fixed 100 ms clocks for the game's own two RAF callbacks. The renderer is
// submitted only for selected frames. These are NOT real-time performance data.
// Run selected TAKES independently. MERGE=1 validates and joins the four logs.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const {BASE,CHROME,OUT='evidence/master-021c/reels',TAKES='road,life,dragon,winter',MERGE}=process.env
fs.mkdirSync(OUT,{recursive:true})
const takes={
 road:['world-home','trade','summer',[
  [4,'map',[.6,1.1,1.6,2.1]],
  [1,'road',[2.4,2.9,3.4,3.9,4.4,4.9,5.4,5.9,6.4,7,8,9,10]],
  [7,'court',[11.6,12.6,13.6,14.6]]]],
 life:['world-home','','summer',[
  [2,'village',[8,10,12,14]],
  [5,'resident',[17,18.3,19.5,20.2]],
  [6,'cart',[25,26.5,28,30]],
  [13,'night',[39,41,43,45]],
  [3,'witch',[68,70,72,74]],
  [11,'reaction',[127,128.4,129.2,130,130.8,131.6]]]],
 dragon:['hoard','','summer',[
  [8,'wake',[43,45.6,46.6,47.6,49]],
  [9,'exit',[67,69,71,73,75.2]],
  [10,'flight',[75.6,76.4,77.4,78.6,88,113,125,129.7,131.6]],
  [12,'return',[240,243.2,246,251,256,258.5,261,264,267,269]]]],
 winter:['world-home','dusk','winter',[
  [14,'winter',[1.1,2.8,4.4,6.2,8.2]]]]
}
function merge(){
 const all=Object.keys(takes).flatMap(name=>JSON.parse(fs.readFileSync(OUT+'/'+name+'.json')))
 for(const [, , , scenes] of Object.values(takes))for(const [scene,,times] of scenes){
  const frames=all.filter(f=>f.scene===scene)
  assert.deepEqual(frames.map(f=>f.seconds),times)
  for(let i=0;i<frames.length;i++){
   const f=frames[i],last=frames[i-1]
   assert(fs.statSync(OUT+'/'+f.file).size>5000&&f.triangles>0)
   if(last)assert(Math.abs(((f.day-last.day)+(f.dayFraction-last.dayFraction))*60-(f.seconds-last.seconds))<.001,'calendar discontinuity in '+f.file)
  }
 }
 assert(all.some(f=>f.scene===1&&f.view==='castle_highlands'))
 assert(all.filter(f=>f.scene===4).every(f=>f.map))
 assert(all.some(f=>f.scene===7&&f.fort))
 assert(all.some(f=>f.scene===5&&f.tracking==='person:0:0'))
 assert(all.some(f=>f.scene===6&&f.tracking==='wagon021c'))
 assert(all.some(f=>f.scene===11&&f.reactions.some(([id,action])=>id==='person:0:2'&&action?.includes('Дракон'))))
 assert(all.some(f=>f.scene===13&&f.night>.7))
 assert(all.some(f=>f.scene===14&&f.season==='winter'))
 for(const state of ['waking','exiting_cave','taking_off','flying','landing','entering_cave','sleeping'])assert(all.some(f=>f.take==='dragon'&&f.dragon===state),state)
 all.sort((a,b)=>a.scene-b.scene||a.seconds-b.seconds)
 fs.writeFileSync(OUT+'/frames.json',JSON.stringify(all))
 console.log('Verified',all.length,'WebGL frames, 14 sequences')
}
async function shoot(browser,take){
 const [view,start,season,scenes]=takes[take],frames=[]
 const page=await browser.newPage({viewport:{width:640,height:414},deviceScaleFactor:1,hasTouch:true})
 page.setDefaultTimeout(450000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await page.route('**/hearth-256.html*',async req=>{
  const r=await req.fetch()
  await req.fulfill({response:r,body:(await r.text()).replaceAll('requestAnimationFrame(frame)','window.worldFrame=frame')})
 })
 await page.route('**/golden/entry256.js*',async req=>{
  const r=await req.fetch()
  const body=(await r.text()).replaceAll('requestAnimationFrame(render)','window.viewFrame=render')
   .replace('renderer.render(scene,eye);',`
    window.direct={cam,picker,s}
    if(window.paint){
     renderer.render(scene,eye)
     const stats=liveWorld020.inspect(),markers=runtime.markers(),tracking=cam.assist.tracking
     const animal=markers.find(m=>m.id==='mountain')
     const target=markers.find(m=>m.id===tracking)
     const minute=Math.floor((360+1440*s.dayFraction)%1440)
     window.snap={day:s.day,clock:String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0'),
      dayFraction:s.dayFraction,weather:s.weather,season:season.mode,night,view:picker.value,
      map:root.querySelector('.atlas')?.open,eye:eye.position.toArray(),focus:focus.toArray(),fov:eye.fov,
      visibleResidents:world.actors.filter(a=>a.visible&&!a.inside).length,tracking,target,
      dragon:animal?.state,position:animal?[animal.x,animal.y,animal.z]:null,entry:stats.lair?.progress,fort:stats.fort?.ready,
      reactions:markers.filter(m=>stats.reactions?.includes(m.id)).map(m=>[m.id,m.activity]),
      calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
      data:window.withUI?null:canvas.toDataURL('image/jpeg',.84)}
    }`)
  await req.fulfill({response:r,body})
 })
 const url=BASE+'/preview/master-002/hearth-256.html?view='+view+'&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1&patrol021c=1&quality021c=0&season='+season+'&start='+start+(take==='dragon'?'&follow021c=mountain':'')
 await page.goto(url)
 await page.waitForFunction(()=>window.worldFrame&&window.viewFrame)
 console.log('ready',take)
 await page.evaluate(()=>{
  window.clock0=performance.now();window.step=0
  viewFrame(clock0)
  if(direct.s.paused)document.querySelector('#valley .pause').click()
 })
 for(const [scene,name,times] of scenes)for(const seconds of times){
  if(process.env.MATCH&&!process.env.MATCH.split(',').includes(String(seconds)))continue
  const step=Math.round(seconds*10)
  const {data,...info}=await page.evaluate(({take,step,scene})=>{
   const $=s=>document.querySelector('#valley '+s)
   const change=(e,v)=>{e.value=v;e.dispatchEvent(new Event('change'))}
   const watch=id=>{if(!direct.cam.assist.observe(id))throw Error('Missing target '+id)}
   window.withUI=scene===4
   while(window.step<step){
    const j=++window.step
    if(take==='road'){
     if(j===4)$('.atlas-toggle').click()
     if(j===8)$('.atlas [aria-label="Приблизить карту"]').click()
     if(j===13)$('.atlas [aria-label="Вся карта"]').click()
     if(j===18)change($('.atlas select'),'castle_highlands')
     if(j===25)$('.atlas .go').click()
     if(j===101)change(direct.picker,'castle-yard')
    }
    if(take==='life'){
     if(j===142)watch('person:0:0')
     if(j===203)watch('wagon021c')
     if(j===302)change(direct.picker,'world-home')
     if(j===480)change(direct.picker,'witch')
     if(j===800)change(direct.picker,'world-home')
     if(j===1200)watch('person:0:2')
    }
    window.paint=j===step
    const t=clock0+j*100
    worldFrame(t);viewFrame(t)
   }
   return window.snap
  },{take,step,scene})
  const file=String(scene).padStart(2,'0')+'-'+name+'-'+String(step).padStart(4,'0')+'.jpg'
  if(data)fs.writeFileSync(OUT+'/'+file,Buffer.from(data.split(',')[1],'base64'))
  else await page.screenshot({path:OUT+'/'+file,quality:88})
  frames.push({file,take,scene,step,seconds,...info})
  fs.writeFileSync(OUT+'/'+take+'.json',JSON.stringify(frames))
  console.log(file,info.clock,info.view,info.tracking,info.target?.activity,info.dragon,info.entry,info.visibleResidents,info.reactions.length)
 }
 assert.deepEqual(errors,[])
 await page.close()
}
;(async()=>{
 if(MERGE)return merge()
 const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
 try{for(const t of TAKES.split(','))await shoot(b,t)}finally{await b.close()}
 if(TAKES.split(',').length===4)merge()
})()
