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
  // Allocate real Three shadow attachments and check that every replaced
  // target is disposed and freed in WebGL, including across mode changes.
  renderer.shadowMap.enabled=true
  sun.castShadow=true;sun.position.set(1,2,3)
  const camera=new T.PerspectiveCamera(45,1,.1,20)
  camera.position.z=5
  const caster=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial())
  caster.castShadow=caster.receiveShadow=true
  scene.add(caster,sun)
  const modes=[],unique=new Set(),textures=[]
  let disposed=0
  function draw(){
   renderer.render(scene,camera)
   const target=sun.shadow.map
   if(!target||target.width!==sun.shadow.mapSize.x)throw Error('wrong shadow target')
   if(!unique.has(target)){
    unique.add(target)
    target.addEventListener('dispose',()=>disposed++)
   }
   textures.push(renderer.info.memory.textures)
  }
  draw()
  for(let i=0;i<3;i++)for(const mode of ['fast','high','balanced','auto']){
   write('mode',mode);draw()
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
  draw()
  sun.shadow.dispose()
  const remaining=renderer.info.memory.textures
  renderer.dispose()
  return {count,modes,restored,locked,reset,after,targets:{created:unique.size,disposed,textures,remaining}}
 },url)
 console.log(info.targets)
 assert(info.targets.created>=10&&info.targets.created===info.targets.disposed)
 assert.equal(info.targets.remaining,0)
 assert.equal(Math.max(...info.targets.textures),Math.min(...info.targets.textures))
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
