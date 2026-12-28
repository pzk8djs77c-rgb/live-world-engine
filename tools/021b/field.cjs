const fs=require('fs')
process.env.VIEW=process.env.VIEW||'overview021'
const out=process.env.OUT||'field';fs.mkdirSync(out,{recursive:true})
require('./browser.cjs')(async(p,url)=>{
 await p.route('**/golden/entry256.js*',async route=>{
 const res=await route.fetch();await route.fulfill({response:res,body:(await res.text()).replace('renderer.render(scene,eye);',`renderer.render(scene,eye);window.game={scene,eye,focus,cam,renderer,engine,s};if(window.capture&&!--window.capture)window.resolve([canvas.toDataURL("image/jpeg",.92),{...renderer.info.render,...renderer.info.memory,pose:cam.pose,eye:eye.position.toArray()}]);`)})
 })
 await p.goto(url)
 await p.waitForFunction(()=>window.liveWorld020&&window.game)
 const shots={overview:[-23.2,138.43,144,.29,.56],cross:[305,-231,32,2.52,.62],high:[395,-337,38,-.94,.53],pass:[485,-390,44,-.17,.39],west:[-341,110,33,1.54,.48],hill:[-422,129,48,1.34,.57],east:[396,40,34,-1.96,.6],manor:[460,62,32,.23,.43],front:[460,65,21,.084,.33],widepass:[380,-320,133,-1,.78]}
 for(const [name,v] of Object.entries(shots)){
  if(process.env.ONLY&&!process.env.ONLY.split(',').includes(name))continue
  const [data,stat]=await p.evaluate(v=>new Promise(resolve=>{
   window.resolve=resolve;window.capture=5;game.cam.aim(...v,true)
  }),v)
  fs.writeFileSync(out+'/'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'));console.log(name,JSON.stringify(stat))
 }
})
