const fs=require('fs')
process.env.VIEW=process.env.VIEW||'castle_highlands'
const out=process.env.OUT||'shots';fs.mkdirSync(out,{recursive:true})
require('./browser.cjs')(async(p,url)=>{
 await p.route('**/golden/entry256.js*',async route=>{
 const res=await route.fetch();await route.fulfill({response:res,body:(await res.text()).replace('function mountValley(read,actions){','function mountValley(readGame,actions){const read=()=>({...readGame(),...window.sim});').replace('renderer.render(scene,eye);',`renderer.render(scene,eye);window.game={scene,eye,focus,cam,renderer,engine,s};if(window.capture&&!--window.capture)window.resolve([canvas.toDataURL("image/jpeg",.92),{...renderer.info.render,...renderer.info.memory,...liveWorld020.inspect().fort,f:s.dayFraction,season:U.season.value.toArray()}]);`)})
 })
 await p.route('**/castle021/camera.js',async route=>{
 const res=await route.fetch();await route.fulfill({response:res,body:(await res.text()).replace('if(flight){','if(flight&&window.skipTravel)flight.time=flight.duration;if(flight){')})
 })
 await p.addInitScript(()=>{window.sim={dayFraction:.193,time:11.58,day:1}})
 await p.goto(url)
 await p.waitForFunction(()=>window.liveWorld020?.inspect().fort?.ready&&window.game)
 const shots={pan:'castle_highlands',road:'castle-road',gate:'castle-gate',yard:'castle-yard',training:'castle-training',forge:'castle-forge',wall:'castle-wall',tower:'castle-tower',portrait:'castle-yard',night:'castle_highlands',watch:'castle-wall',winter:'castle_highlands',winteryard:'castle-yard',autumn:'castle-road',spring:'castle-yard'}
 for(const [name,key] of Object.entries(shots)){
  if(process.env.ONLY&&!process.env.ONLY.split(',').includes(name))continue
  const [data,stat]=await p.evaluate(([name,key])=>new Promise(resolve=>{
   window.resolve=resolve;window.capture=name==='night'?12:name==='watch'?5:name==='winter'?9:2
   const picker=document.querySelector('#focus');picker.value=key;picker.dispatchEvent(new Event('change'))
   const f=name==='watch'?.836:name==='night'?.76:.213
   window.sim={dayFraction:f,time:f*60,day:name.startsWith('winter')||['autumn','spring'].includes(name)?2:1}
   const sel=document.querySelector('#season');sel.value=name.startsWith('winter')?'winter':['autumn','spring'].includes(name)?name:'summer';sel.onchange()
   game.engine.update(game.s,performance.now());game.engine.start.at-=game.engine.duration
   window.skipTravel=true
   if(name==='portrait')document.querySelector('.castle-controls button:nth-of-type(2)').click()

  }),[name,key])
  fs.writeFileSync(out+'/'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));console.log(name,JSON.stringify(stat))
 }
})
