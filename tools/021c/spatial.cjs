const assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  const p=await b.newPage(),path=process.env.BASE+'/preview/master-002/golden/'
  await p.goto(path+'continuity/spatial.js')
  const data=await p.evaluate(async path=>{
   const {field,soundscape}=await import(path+'continuity/spatial.js')
   const {T}=await import(path+'lair021/atelier.js')
   const eye=new T.PerspectiveCamera()
   eye.position.set(-488,41,125);eye.updateMatrixWorld()
   const channel=async muted=>{
    const c=new OfflineAudioContext(2,44100*3,44100)
    const ctx=new Proxy(c,{get:(o,k)=>k==='state'?'running':typeof o[k]==='function'?o[k].bind(o):o[k]})
    const a={ctx,activeVoices:0,maxVoices:6,muted}
    const mix=soundscape(a)
    mix.update({day:3,dayFraction:.019},{snow:0},.2,eye,eye.position,[])
    const voices=a.activeVoices,output=await c.startRendering()
    mix.dispose()
    return {voices,remaining:a.activeVoices,power:[0,1].map(i=>output.getChannelData(i).reduce((sum,x)=>sum+x*x,0))}
   }
   const off=await channel(true),on=await channel(false)
   const source=new T.Vector3(-473,41,125),left=field(source,eye,36)
   eye.rotation.y=Math.PI;eye.updateMatrixWorld()
   const right=field(source,eye,36)
   eye.position.x=-198
   return {off,on,left,right,far:field(source,eye,36)}
  },path)
  console.log(data)
  assert.equal(data.off.voices,0);assert.equal(data.off.power[0]+data.off.power[1],0)
  assert(data.on.power[1]>.1&&data.on.power[1]>data.on.power[0])
  assert(data.on.voices<=3&&data.on.remaining===0)
  assert(data.left.pan>0&&data.right.pan<0&&data.far.level===0)
 }finally{await b.close()}
})()
