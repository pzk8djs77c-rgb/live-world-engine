const {chromium}=require('playwright')
const fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 const base=(process.env.BASE||'http://127.0.0.1:8241/world')+'/preview/master-002/golden/'
 await p.goto(base+'paths021/sheet.js')
 const entry=fs.readFileSync('preview/master-002/golden/entry256.js','utf8')
 const template=entry.split('root.innerHTML=`')[1].split('`;')[0]
 await p.evaluate(async ({base,template})=>{
  document.head.innerHTML='<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{background:#324e42} #valley button{min-height:44px;border:1px solid #987;border-radius:22px;color:white}#valley [hidden]{display:none!important}</style>'
  document.body.innerHTML='<div id="valley">'+template+'</div>'
  const root=document.querySelector('#valley'),picker=root.querySelector('#focus')
  const {createSheet,chart}=await import(base+'paths021/sheet.js'),T=await import(base+'../foundation/vendor/three.module.min.js')
  const {mount020}=await import(base+'runtime020.js'),scene=new T.Scene(),eye=new T.PerspectiveCamera(46,.46,.13,260),focus=new T.Vector3(-23,2,138)
  const {world,stops,mark}=await import(base+'world255.js')
  for(const [k,[name]] of Object.entries(stops))picker.add(new Option(name,"world-"+k))
  const presets=Object.fromEntries(Object.entries(stops).map(([k,[n,x,z]])=>['world-'+k,mark(x,z)]))
  Object.assign(presets,{market:[22,45,17,.22,.85],witch:[0,2.48,23,.02,.39]})
  const params=new URLSearchParams('world019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1')
  await mount020(params,scene,root,()=>({day:1,dayFraction:0}),picker,presets)
  eye.position.set(-14,28,161);eye.lookAt(focus);eye.updateMatrixWorld()
  window.sheet=createSheet({root,eye,focus,picker,presets})
  const {interact}=await import(base+'paths021/atlas.js')
  interact(sheet,{picker,presets,cam:{maxRange:184,to:{}},runtime:{markers:()=>[]}},new AbortController().signal)
  sheet.open()
  window.chart=chart
 },{base,template})
 for(const [width,height] of [[390,844],[320,640],[844,390]]){
  await p.setViewportSize({width,height})
  const data=await p.evaluate(()=>{
   sheet.draw()
   const {map,dialog,v}=sheet,a=chart(map.clientWidth,map.clientHeight,v)
   return {w:map.clientWidth,h:map.clientHeight,overflow:dialog.scrollWidth-dialog.clientWidth,error:Math.max(...sheet.sites.map(s=>{const [x,z]=a.invert(...a.project(s.x,s.z));return Math.hypot(s.x-x,s.z-z)})),sites:sheet.sites.length}
  })
  console.log(width,data);assert(data.w>200&&data.h>185&&data.error<1e-8&&data.sites>=12&&data.overflow<4)
  if(process.env.OUT)await p.screenshot({path:process.env.OUT+'/'+width+'.png'})
 }
 await p.setViewportSize({width:390,height:844})
 await p.locator('.atlas select').selectOption('castle_highlands')
 await p.locator('.atlas .go').tap()
 assert.equal(await p.locator('#focus').inputValue(),'castle_highlands')
 await p.locator('.atlas-toggle').tap()
 await p.locator('.atlas [aria-label="Приблизить карту"]').tap()
 await p.locator('.atlas .people').tap()
 assert.equal(await p.locator('.atlas .people').getAttribute('aria-pressed'),'false')
 await p.locator('.atlas canvas').first().tap({position:{x:105,y:176}})
 assert(await p.locator('.atlas .go').isVisible())
 await p.locator('.atlas .go').tap()
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
