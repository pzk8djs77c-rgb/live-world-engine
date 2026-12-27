const fs=require('fs')
process.env.VIEW='world-home'
require('./browser.cjs')(async(p,url)=>{
 await p.addInitScript(()=>{window.m=[];document.addEventListener('lwe-frame',e=>{
  m.push(e.detail)
 })})
 await p.goto(url+'&metrics=1')
 await p.waitForFunction(()=>window.liveWorld020&&window.m.length>0,null,{timeout:210000})
 const view=async(key,count)=>{
  const n=await p.evaluate(k=>{const sel=document.getElementById('focus');sel.value=k;sel.dispatchEvent(new Event('change'));return m.length},key)
  await p.waitForFunction(i=>window.m.length>i,n+count,{timeout:240000})
  console.log(key,await p.evaluate(()=>{
   const stat=m.at(-1),summary=liveWorld020.inspect(),{frame,geometries,textures,calls,triangles,actors}=stat
   const samples=m.slice(-5)
   const avg=k=>+(samples.reduce((a,v)=>a+v[k],0)/samples.length).toFixed(2)
   return {frame,geometries,textures,calls,triangles,residents:summary.residents,creatures:summary.creatures,fort:summary.fort?.ready,cpu:avg('updateMs'),submission:avg('renderSubmitMs')}
  }))
 }
 await view('world-home',5)
 await view('witch',5)
 await view('castle_highlands',8)
 await view('hoard',6)
 await view('world-home',6)
})
