require('./browser.cjs')(async p=>{
 await p.goto('http://127.0.0.1:8210/preview/master-002/golden/lair021/echo.js')
 console.log(await p.evaluate(async()=>{
 const {acoustics}=await import('/preview/master-002/golden/lair021/echo.js')
 const ctx=new OfflineAudioContext(2,44100*4,44100),a=acoustics()
 const audio={ctx:new Proxy(ctx,{get:(o,k)=>k==='state'?'running':typeof o[k]==='function'?o[k].bind(o):o[k]}),activeVoices:0,maxVoices:6}
 
 
 a.update(audio,'sleeping',1,.84,true,.87);a.update(audio,'waking',1.5,.87,true,.87)
 a.update(audio,'flying',1.6,.93,true,.87);const voices=audio.activeVoices
 const res=await ctx.startRendering();a.dispose()
 const power=[0,1].map(k=>res.getChannelData(k).reduce((a,b)=>a+b*b,0))
 if(power[1]<.04||power[1]<=power[0]||voices>6)throw Error('audio '+[power,voices])
 return {power,voices}
 }))
})
