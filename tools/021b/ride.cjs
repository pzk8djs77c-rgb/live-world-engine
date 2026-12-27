require('./browser.cjs')(async p=>{
 await p.goto('http://127.0.0.1:8210/preview/master-002/golden/castle021/camera.js')
 console.log(await p.evaluate(async()=>{
 const {castle}=await import('/preview/master-002/golden/castle021/castle.js')
 const {courtSound}=await import('/preview/master-002/golden/castle021/sound.js')
 const {T,V,xyz}=await import('/preview/master-002/golden/castle021/stone.js')
 const {views}=await import('/preview/master-002/golden/castle021/camera.js')
 const host=document.body;host.innerHTML='<canvas></canvas><select><option>castle_highlands</option><option>edge</option></select><button id="plus"></button><button id="minus"></button><button id="tilt"></button>'
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(),picker=host.querySelector('select'),v=castle(scene,host,picker,{}),f=V()
 const poses=[{id:'knight0',kind:'knight',state:'smithing',position:xyz(7.7,0,-4.21)}]
 const step=()=>{v.camera(eye,f,1/30);return v.update({day:1,dayFraction:.11},poses,0,{weights:[0,1,0,0],snow:0},eye,1/30)}
 let freed=0,loaded=0,transits=0,gpu=0,peak=0
 const cycles=[]
 for(let i=0;i<2;i++){
  picker.value='castle_highlands';for(let j=0;j<4;j++)step()
  let bytes=0
  scene.traverse(o=>{if(o.geometry){
   loaded++;o.geometry.addEventListener('dispose',()=>freed++)
   bytes+=(o.geometry.index?.array.byteLength||0)+Object.values(o.geometry.attributes).reduce((a,v)=>a+v.array.byteLength,0)
  }})
  gpu=Math.max(gpu,bytes)
  for(const key of Object.keys(views)){
   picker.value=key
   let count=0,previous=eye.position.clone()
   while(step().transition){
    peak=Math.max(peak,eye.position.distanceTo(previous));previous.copy(eye.position)
    if(++count>150)throw Error('camera travel')
   }
   if(count)transits++
  }
  host.querySelector('.castle-controls button:nth-of-type(2)').click()
  for(let j=0;j<180;j++)step()
  if(!step().follow)throw Error('follow')
  picker.value='edge';eye.position.set(0,0,0);step()
  cycles.push([loaded,freed,scene.children.length])
 }
 v.dispose()
 if(freed!==loaded||scene.children.length)throw Error('dispose')
 const ctx=new OfflineAudioContext(2,44100*4,44100),a=courtSound()
 const audio={ctx:new Proxy(ctx,{get:(o,k)=>k==='state'?'running':typeof o[k]==='function'?o[k].bind(o):o[k]}),activeVoices:0,maxVoices:6}
 eye.position.copy(xyz(5,2,-1));eye.lookAt(xyz(8,1,-1))
 a.update(audio,eye,poses,0,2.4);a.update(audio,eye,poses,2,2.8)
 const voices=audio.activeVoices,res=await ctx.startRendering()
 const power=[0,1].map(k=>res.getChannelData(k).reduce((a,b)=>a+b*b,0))
 if(power[1]<.04||power[1]===power[0]||voices>6)throw Error('audio '+[power,voices])
 return {cycles,transits,peak,bytes:gpu,power,voices}
 }))
})
