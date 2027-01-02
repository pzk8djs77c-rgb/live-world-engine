const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1})
 const base=process.env.BASE+'/preview/master-002/golden/'
 await p.goto(base+'camera255.js')
 await p.evaluate(async base=>{
  document.head.innerHTML='<meta name="viewport" content="width=device-width, initial-scale=1">'
  document.body.innerHTML='<canvas style="position:fixed;inset:0;width:100%;height:100%;touch-action:none"></canvas>'
  const {control}=await import(base+'camera255.js'),{T,V}=await import(base+'lair021/atelier.js')
  const {groundAnchor}=await import(base+'../foundation/grove242/camera246.js')
  const eye=new T.PerspectiveCamera(46,390/844,.1,420)
  const c=window.cam=control(document.querySelector('canvas'),eye,V(),{floor:()=>2,maxRange:184,limits:[-500,-500,500,500]})
  c.assist.enabled=true;c.assist.stop=()=>{c.assist.flying=false}
  window.tick=n=>{
   for(let i=0;i<n;i++){c.tick(1/60);if(eye.position.y<=2)throw Error('ground')}
   const {x,z,r,a,p}=c.pose
   const [u,v]=groundAnchor({x:195,y:200},{width:innerWidth,height:innerHeight,fov:eye.fov},a,r,p+(1.04-p)*Math.min(1,Math.max(0,(r-35)/77)))
   return {...c.pose,anchor:[x+u,z+v],flying:c.assist.flying,scrollY}
  }
 },base)
 const client=await p.context().newCDPSession(p)
 const touch=(type,...pts)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))})
 const tick=n=>p.evaluate(n=>window.tick(n),n)
 for(const [width,height] of [[375,812],[390,844],[430,932],[844,390]]){
  await p.setViewportSize({width,height})
  await p.evaluate(()=>{cam.assist.flying=true;cam.aim(12,145,35,.23,.55,true)})
  await touch('touchStart',[100,250]);await touch('touchMove',[160,280]);await touch('touchEnd')
  const pan=await tick(60),stop=await tick(60)
  assert(!pan.flying&&pan.scrollY===0&&Math.abs(pan.x-12)>.3)
  const drift=Math.hypot(pan.x-stop.x,pan.z-stop.z)
  assert(drift<.02)
  await touch('touchStart',[50,200],[340,200])
  await touch('touchMove',[183,196],[207,204]);await touch('touchEnd')
  const far=await tick(240)
  assert(Math.abs(far.r-184)<.02&&Math.abs(far.a-pan.a)>.1)
  await touch('touchStart',[180,196],[210,204])
  await touch('touchMove',[64,130],[326,270]);await touch('touchEnd')
  const near=await tick(240)
  assert(near.r>6&&near.r<32&&near.scrollY===0)
  const error=Math.max(...[near,far].map(s=>Math.hypot(...s.anchor.map((a,i)=>a-stop.anchor[i]))))
  console.log({width,height,drift,far:far.r,near:near.r,turn:near.a-stop.a,error})
  assert(error<.00001)
 }
 }finally{await b.close()}
})()
