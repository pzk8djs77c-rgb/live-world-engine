const assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
 try{
 const errors=[],p=await b.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true,deviceScaleFactor:2})
 p.on('pageerror',e=>errors.push(e.message))
 const url=process.env.BASE+'/preview/master-002/golden/continuity/quality.js'
 await p.goto(url)
 const info=await p.evaluate(async url=>{
  document.head.innerHTML='<meta name="viewport" content="width=device-width, initial-scale=1">'
  document.body.innerHTML='<section id="valley"><details class="live-panel"><summary>Мир</summary></details><div class="mix"><input type="range" value="62"></div></section>'
  const {installQuality}=await import(url),T=await import(new URL('../../foundation/vendor/three.module.min.js',url))
  const scene=new T.Scene(),sun=new T.DirectionalLight(),renderer=new T.WebGLRenderer(),root=document.querySelector('#valley')
  renderer.setSize(300,220,false);sun.shadow.mapSize.set(1024,1024)
  const mount=(opt='')=>installQuality({root,sun,scene,renderer,params:new URLSearchParams('settings021c=1&'+opt)})
  let q=mount()
  const write=(k,v)=>{
   const el=root.querySelector('[name="'+k+'"]');el.value=v
   el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input'))
  }
  const modes=[]
  for(let i=0;i<3;i++)for(const mode of ['fast','high','balanced','auto']){
   write('mode',mode)
   modes.push([mode,renderer.getPixelRatio(),sun.shadow.mapSize.x,q.state.density])
  }
  const nodes=[...root.querySelectorAll('.q021 details select')]
  for(const node of nodes)write(node.name,node.options[1].value)
  write('ambient',23);write('creatures',46);write('ui',17)
  const count=Object.keys(q.state).length,stored=JSON.stringify(q.state)
  q.dispose();q=mount()
  const restored=stored===JSON.stringify(q.state)
  q.dispose();q=mount('test021c=1')
  const locked=q.state.fps===0&&q.state.density===1&&q.state.dpr===1.7
  q.dispose();q=mount()
  root.querySelector('.q021 button').click()
  const reset=JSON.stringify(q.state)
  q.dispose();q=mount()
  const after=JSON.stringify(q.state)
  return {count,modes,restored,locked,reset,after}
 },url)
 assert.equal(info.count,13);assert(info.restored&&info.locked)
 assert.equal(info.reset,info.after)
 assert.deepEqual(info.modes.slice(0,4),[['fast',1.55,768,.72],['high',2,1536,1.1],['balanced',1.7,1024,1],['auto',1.7,1024,1]])
 for(const [width,height] of [[375,812],[390,844],[430,932],[844,390]]){
  await p.setViewportSize({width,height})
  assert(await p.locator('.q021').evaluate(el=>el.scrollWidth-el.clientWidth<3))
 }
 assert.deepEqual(errors,[])
 console.log('four layouts, 12 changes, 13 preferences, benchmark lock and reset',info.reset)
 }finally{await b.close()}
})()
