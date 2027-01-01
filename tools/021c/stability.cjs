const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1})
 const errors=[];p.on('pageerror',e=>errors.push(e.stack))
 const base=process.env.BASE+'/preview/master-002/golden/'
 await p.goto(base+'lair021/visit.js'+(process.env.QUALITY?'?quality=1':''))
 await p.evaluate(async base=>{
  const {visit}=await import(base+'lair021/visit.js'),{travel}=await import(base+'paths021/navigation.js')
  const {T,V}=await import(base+'lair021/atelier.js'),{simulation020}=await import(base+'runtime020.js')
  const {control}=await import(base+'camera255.js'),{install}=await import(base+'paths021/atlas.js')
  const root=document.body;root.id='valley'
  document.head.innerHTML='<meta name="viewport" content="width=device-width, initial-scale=1"><style>button{min-height:44px}</style>'
  root.innerHTML='<canvas></canvas><select><option>hoard</option><option>dragon_peaks</option><option>edge</option><option>castle_highlands</option></select><button id="plus"></button><button id="minus"></button><button id="tilt"></button>'
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(46,390/844,.1,225),picker=root.querySelector('select')
  const presets={'world-home':[0,0],edge:[0,0,20],hoard:[485,-397,31,.1,.24],dragon_peaks:[485,-405,35]}
  const nav=travel(root,picker,presets,true,true),focus=V(),canvas=root.querySelector('canvas')
  const s={day:1,dayFraction:0,paused:false},sim=simulation020({creatures019:true},s)
  const {castle}=await import(base+'castle021/castle.js')
  const {CreatureAudio019D}=await import(base+'creatureart019/audio.js')
  const audio=new CreatureAudio019D(),fort=castle(scene,root,picker,presets)
  const v=visit(scene,root,picker,null,sim.manager)
  const camera={floor:()=>19.5,limits:[-600,-500,570,800],maxRange:184},cam=control(canvas,eye,focus,camera)
  picker.value='pass021';cam.aim(...presets.pass021,true)
  picker.onchange=()=>{const v=presets[picker.value];if(v)cam.aim(...v)}
  const atlas=install({root,canvas,picker,eye,focus,cam,presets,params:new URLSearchParams(),runtime:{camera,lair:v,fortress:fort,markers:()=>[{kind:'dragon',name:'Дракон',id:'mountain',x:485,z:-405} ]}})
  const [go,back]=root.querySelectorAll('.dragon-controls button'),manual=root.querySelector('.visit-site')
  const choose=id=>{picker.value=id;picker.dispatchEvent(new Event('change'))}
  const renderer=new T.WebGLRenderer({canvas}),sun=new T.DirectionalLight()
  renderer.setSize(160,110,false)
  scene.add(sun)
  const free={},refs=[]
  for(const name of ['BufferGeometry','Material','Texture','WebGLRenderTarget']){
   const fn=T[name].prototype.dispose
   free[name]=0
   T[name].prototype.dispose=function(){free[name]++;return fn.apply(this,arguments)}
  }
  const count={entered:0,exited:0,castles:0,maps:0,flights:0,follow:0,sounds:0,seasons:0,quality:0,frames:0}
  const actors=sim.frame(s,{},{index:1}),dragon=actors.find(a=>a.kind==='dragon')
  const qs=new URLSearchParams(location.search)
  if(qs.has('quality')){
   const {installQuality}=await import(base+'continuity/quality.js')
   const panel=document.createElement('details');panel.className='live-panel';root.append(panel)
   installQuality({root,scene,sun,renderer,params:new URLSearchParams()})
  }
  let out,season,peak=0
  function step(n){
   for(let j=0;j<n;j++){
    const dt=.1,pose=cam.tick(dt)
    nav.frame(eye,focus,dt,cam);v.camera(eye,focus,dt,pose);fort.camera(eye,focus,dt);atlas.frame(dt)
    out=v.update(dragon,s,dt,0,eye,audio)
    fort.update(s,actors,0,season,eye,dt,audio)
    count.frames++
   }
  }
  function check(ok,msg){if(!ok)throw Error([msg,JSON.stringify(count),picker.value,out?.progress,JSON.stringify(cam.pose)].join(' '))}
  function draw(){
   renderer.render(scene,eye)
   for(const node of scene.children)if(node.isGroup)refs.push(new WeakRef(node))
  }
  window.resources=()=>({...count,dom:root.querySelectorAll('*').length,...renderer.info.memory,programs:renderer.info.programs.length,...free,peakVoices:peak,voices:audio.activeVoices,retained:refs.filter(w=>w.deref()).length})
  window.round=n=>{
   season={index:n%4,weights:[0,1,2,3].map(i=>+(i===n%4))};count.seasons++
   const q=root.querySelector('[name=mode]')
   if(q){q.value=['high','balanced','fast','auto'][n%4];q.dispatchEvent(new Event('change'));count.quality++}
   audio.unlock();audio.muted=false
   for(let j=0;j<8;j++)audio.play('magic_chime',[0,0,0],[0,0,0])
   peak=Math.max(peak,audio.activeVoices)
   audio.muted=true;count.sounds++
   for(const dest of ['pass021','castle_highlands']){
    root.querySelector('.atlas-toggle').click()
    const list=root.querySelector('.atlas select')
    list.value=dest;list.dispatchEvent(new Event('change'))
    root.querySelector('.atlas .go').click();count.maps++;count.flights++
    step(160)
    if(dest==='pass021'){
     choose('hoard');step(170);check(out?.progress===1,'enter');count.entered++;draw()
     back.click();step(96);check(out?.progress===0,'exit');count.exited++
    }else{
     check(scene.children.some(o=>o.name==='Court of the Kestrel'),'castle')
     count.castles++;draw()
     cam.assist.observe('knight');step(5);cam.assist.stop();count.follow++
    }
   }
   choose('edge');count.flights++;step(151);renderer.render(scene,eye)
   check(!scene.children.some(o=>o.isGroup),'unload')
  }
  window.finish=()=>{v.dispose();fort.dispose();audio.dispose();renderer.dispose();scene.remove(sun);return {...free,children:scene.children.length}}
 },base)
 const cdp=await p.context().newCDPSession(p)
 const samples=[]
 for(let i=-1;i<20;i++){
  if(i>=0)await p.evaluate(n=>window.round(n),i)
  if([-1,0,4,9,14,19].includes(i)){
   await p.waitForTimeout(600)
   await cdp.send('HeapProfiler.collectGarbage')
   const sample={...await p.evaluate(()=>window.resources()),...await cdp.send('Memory.getDOMCounters')}
   samples.push(sample);console.log(JSON.stringify(sample))
  }
 }
 console.log(await p.evaluate(()=>finish()))
 const a=samples[2],z=samples.at(-1)
 for(const k of ['dom','textures','geometries','programs','jsEventListeners','retained'])assert(z[k]<=a[k]+1,k)
 assert.equal(z.entered,20);assert.equal(z.exited,20);assert.equal(z.castles,20)
 assert(z.maps>=30&&z.flights>=30&&z.sounds>=10&&z.follow>=10&&z.seasons>=10)
 if(process.env.QUALITY)assert(z.quality>=10)
 if(!process.env.AUDIT)assert.equal(z.retained,0)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
