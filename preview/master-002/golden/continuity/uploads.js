// Diagnostics only. Observe existing calls without issuing any synchronous GL reads.
export function instrument(gl,signal){
 let sample
 const remove=[]
 function reset(){sample={bufferKiB:0,buffers:0,textures:0,programs:0,compileMs:0,uploadMs:0,linkCheckMs:0,slowestMs:0,api:null}}
 reset()
 for(const name of ['compileShader','linkProgram','getProgramParameter','getUniformLocation','bufferData','bufferSubData','texImage2D','texSubImage2D','texStorage2D','generateMipmap']){
  const fn=gl[name]
  if(typeof fn!=='function')continue
  function trace(...args){
   const t=performance.now(),out=fn.apply(this,args),ms=performance.now()-t
   if(ms>sample.slowestMs){sample.slowestMs=ms;sample.api=name}
   if(name.startsWith('get'))sample.linkCheckMs+=ms
   else if(name==='linkProgram'||name==='compileShader'){
    sample.compileMs+=ms
    if(name==='linkProgram')sample.programs++
   }else{
    sample.uploadMs+=ms
    if(name.startsWith('buffer')){
     sample.buffers++
     const i=name==='bufferData'?1:2,a=args[i]
     const size=a?.BYTES_PER_ELEMENT||1
     const bytes=args[4]?args[4]*size:Math.max(0,(a?.byteLength||0)-(args[3]||0)*size)
     sample.bufferKiB+=bytes/1024
    }else if(name!=='generateMipmap')sample.textures++
   }
   return out
  }
  try{
   gl[name]=trace
   if(gl[name]===trace)remove.push(()=>{if(gl[name]===trace)gl[name]=fn})
  }catch{}
 }
 signal.addEventListener('abort',()=>remove.forEach(fn=>fn()),{once:true})
 return ()=>{const data=sample;reset();return remove.length?data:null}
}
