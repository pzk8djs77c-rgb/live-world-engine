const fs=require('fs'),{chromium}=require('playwright')
const shots={
 overview:[-23.2,138.43,144,.29,.56],village:[-23.2,138.43,26,.59,.56],witch:[0,1.52,18,.28,.56],trail:[11,13,16,.63,.74],
 west:[-341,110,33,1.54,.48],hill:[-422,129,48,1.34,.57],gate:[-451,130,38,1.45,.54],
 moor:[-443,342,36,.94,.57],south:[-211,560,38,.44,.49],mageRoad:[322,552,32,-2.5,.5],tower:[455,680,43,.32,.55],
 east:[396,40,34,-1.96,.6],manor:[460,62,32,.23,.43],spur:[369,-125,21,-.1,.42],graves:[420,-275,32,.32,.55],
 cross:[305,-231,32,2.52,.62],high:[395,-337,38,-.94,.53],pass:[485,-390,44,-.17,.39],widepass:[380,-320,133,-1,.78],
 north:[59,-302,27,.13,.52],ice:[-185,-346,18,1,.41],magic:[-366,-294,28,.79,.43],ruins:[-460,-355,37,.32,.94],far:[-512,713,64,.1,.76],
 near:[-341,110,10,1.7,.26],pan:[320,537,184,.1,1.04],close:[.02,3.04,6.1,.08,.39],home:'world-home',stone:'world-stone',river:'world-river',market:'market',bridge:'world-bridge',lake:'world-lake',farms:'world-farms',fields:'world-south',forest:'world-forest',glade:'world-glade',lodge:'world-lodge',crossing:'world-crossing',observatory:[455,680,54,-1.23,.51],crypt:[420,-278,19,.49,.43]}
const env=process.env,output=env.OUT||'survey',log={}
fs.mkdirSync(output,{recursive:true})
async function run(){
 const b=await chromium.launch({executablePath:env.CHROME||'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
 try{
 const w=Number(env.W||640),h=Number(env.H||402)
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:w<h,hasTouch:true,deviceScaleFactor:1})
 p.setDefaultTimeout(180000)
 p.on('pageerror',e=>console.error(e.stack));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-900))})
 if(env.FIXED)await p.route('**/hearth-256.html*',async req=>{
  const res=await req.fetch()
  await req.fulfill({response:res,body:(await res.text()).replaceAll('requestAnimationFrame(frame)','window.worldFrame=frame')})
 })
 await p.route('**/golden/entry256.js*',async route=>{
 const res=await route.fetch()
 let code=await res.text()
 if(env.FIXED)code=code.replaceAll('requestAnimationFrame(render)','window.viewFrame=render')
 await route.fulfill({response:res,body:code.replace('renderer.render(scene,eye);',`if(!window.capture||window.capture===1||!${!!env.FIXED})renderer.render(scene,eye);window.game={scene,eye,focus,cam,renderer,engine,s,presets};if(window.capture&&!--window.capture)window.resolve([canvas.toDataURL("image/jpeg",.88),{...renderer.info.render,...renderer.info.memory,pose:cam.pose,eye:eye.position.toArray(),clock:s.dayFraction,weather:s.weather,terrain:liveWorld020.inspect().terrain,stamp:performance.now()}]);`)})
 })
 const url=(env.BASE||'http://127.0.0.1:8241/world')+'/preview/master-002/hearth-256.html?view=overview021&world019=1&society019=1&creatures019=1&creatureart019=1&season='+(env.SEASON||'summer')+'&start='+(env.START||'dawn')+'&lair021=1&castle021=1'+(env.EXTRA||'')
 await p.goto(url)
 if(env.FIXED){
  await p.waitForFunction(()=>window.viewFrame)
  await p.evaluate(()=>{window.stamp=performance.now();viewFrame(stamp)})
 }
 await p.waitForFunction(()=>window.game);console.log('started',url)
 for(const [name,v] of Object.entries(shots)){
  if(env.ONLY&&!env.ONLY.split(',').includes(name))continue
  if(name==='pan'&&!(await p.evaluate(()=>game.cam.maxRange>=174)))continue
  const [data,stat]=await p.evaluate(([v,n])=>new Promise(resolve=>{
   window.resolve=resolve;window.capture=n;game.cam.aim(...(typeof v==='string'?game.presets[v]:v),true)
   if(window.viewFrame)for(let j=0;j<n;j++)viewFrame(window.stamp+=50)
  }),[v,Number(env.N||6)])
  if(w<h)await p.screenshot({path:output+'/'+name+'.jpg',quality:88})
  else fs.writeFileSync(output+'/'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'))
  log[name]=stat;console.log(name,stat.calls,stat.triangles,stat.terrain.activeChunks,stat.terrain.pendingChunks,stat.stamp.toFixed())
  fs.writeFileSync(output+'/shots.json',JSON.stringify(log,null,1))
 }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
