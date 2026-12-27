const fs=require('fs')
require('./browser.cjs')(async(p,url)=>{
 await p.route('**/lair021/visit.js',async route=>{
 const res=await route.fetch()
 let s=(await res.text()).replace('const close=Math.hypot(pose.x',`if(window.testPose){[t,angle,tilt,r]=window.testPose;dir=0;az=angle;el=tilt;radius=r;window.testPose=null}
 const close=Math.hypot(pose.x`).replace("actor=rig(d,s.paused?0:dt,clock)", "actor=rig(window.wake?{...d,state:'alert'}:d,window.wake?8:s.paused?0:dt,clock)")
 await route.fulfill({response:res,body:s})
 })
 await p.route('**/golden/entry256.js*',async route=>{
 const res=await route.fetch();await route.fulfill({response:res,body:(await res.text()).replace('renderer.render(scene,eye);',`renderer.render(scene,eye);if(window.capture&&!--window.capture)window.resolve([canvas.toDataURL("image/jpeg",.91),{...renderer.info.render,...renderer.info.memory,...liveWorld020.inspect().lair}]);`)})
 })
 await p.goto(url)
 await p.waitForFunction(()=>window.liveWorld020?.inspect().lair?.ready)
 const shots={outside:[0,.12,.19,7.65],tunnel:[.539,.12,.19,7.65],panorama:[.717,.12,.19,7.65],dragon:[1,.12,.19,7.65],profile:[1,1.26,.32,7.62],close:[1,-.28,.116,4.92],wake:[1,.13,.194,8.29]}
 for(const [name,pose] of Object.entries(shots)){
 const [data,stat]=await p.evaluate(([name,pose])=>new Promise(resolve=>{window.resolve=resolve;window.testPose=pose;window.capture=name==='wake'?2:1;window.wake=name==='wake'}),[name,pose])
 fs.writeFileSync('shots/'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));console.log(name,stat.calls,stat.triangles)
 }
})
