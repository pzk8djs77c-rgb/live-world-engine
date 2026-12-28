const fs=require('fs')
fs.mkdirSync('flight',{recursive:true})
require('./browser.cjs')(async(p,url)=>{
 await p.route('**/golden/entry256.js*',async route=>{
 const res=await route.fetch();await route.fulfill({response:res,body:(await res.text()).replace('renderer.render(scene,eye);',`renderer.render(scene,eye);if(window.capture&&!--window.capture)window.resolve(canvas.toDataURL("image/jpeg",.92));`)})
 })
 await p.route('**/lair021/visit.js',async route=>{
 const res=await route.fetch();await route.fulfill({response:res,body:(await res.text()).replace('actor=rig(d,s.paused?0:dt,clock)',`if(window.flight){
   for(const [pose,t] of flight)actor=rig(pose,.0625,t)
   window.flight=null
   }else if(!window.played)actor=rig(d,s.paused?0:dt,clock)`)})
 })
 await p.goto(url);await p.waitForFunction(()=>window.liveWorld020?.inspect().lair?.ready)
 await p.evaluate(async()=>{
  const {simulation020}=await import('/preview/master-002/golden/runtime020.js')
  const s={dayFraction:0,day:1},g=simulation020({creatures019:true},s)
  window.track=[]
  for(let i=0;i<445;i++){
   s.day=1+Math.floor(i/240);s.dayFraction=i%240/240
   const d=g.frame(s,{},{index:1}).find(p=>p.kind==='dragon')
   if(i>=260)for(let j=0;j<4;j++)track.push([d,(i+j/4)*.25])
  }
 })
 for(const [name,time] of Object.entries({walk:74.75,jump:76.81,bank:80.25,glide:89.25,land:97.8,return:99.5})){
  const data=await p.evaluate(time=>new Promise(resolve=>{
    window.resolve=resolve;window.capture=2;window.played=true;window.flight=track.splice(0,track.findIndex(([,t])=>t>time))
  }),time)
  fs.writeFileSync('flight/'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));console.log(name)
 }
})
