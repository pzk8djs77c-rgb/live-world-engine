const {chromium}=require('playwright')
// Regenerate the clean atlas background after any geography/art change.
// Run with the preview server available, WRITE_PAPER=1 node tools/021c/paper.cjs.
// OUT is optional and saves the separate icon and compass overview for visual QA.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  const p=await b.newPage({viewport:{width:720,height:800}})
  const url=(process.env.BASE||'http://127.0.0.1:8241/world')+'/preview/master-002/golden/paths021/cartography.js'
  await p.goto(url)
  const result=await p.evaluate(async url=>{
   const {paper,icon,compass}=await import(url)
   const start=performance.now(),page=paper(),delay=performance.now()-start
   let webp,quality
   for(quality of [.93,.91,.89,.87,.85]){
    webp=page.toDataURL('image/webp',quality)
    if(webp.length<1333333)break
   }
   const frame=document.createElement('canvas');frame.width=720;frame.height=800
   const c=frame.getContext('2d')
   c.drawImage(page,0,0,720,800)
   compass(c,63,69,34)
   const seals=['castle_highlands','dragon_peaks','forest-path','vampire_manor','graveyard','hoard','mage_spire','world-home','werewolf_hollow','witch','knight','caravan','world-bridge','point']
   seals.forEach((v,j)=>icon(c,v,34+j*50,704,46))
   return {delay,webp,quality,width:page.width,height:page.height,cached:paper()===page,png:frame.toDataURL()}
  },url)
  assert.equal(result.width,1800);assert.equal(result.height,2000);assert(result.cached)
  assert(result.webp.startsWith('data:image/webp;base64,'))
  const buf=Buffer.from(result.webp.split(',')[1],'base64')
  result.bytes=buf.length
  assert(result.bytes<1e6,'Paper atlas exceeds 1 MB')
  if(process.env.WRITE_PAPER==='1')fs.writeFileSync(path.resolve(__dirname,'../../preview/master-002/golden/paths021/paper.webp'),buf)
  delete result.webp
  if(process.env.OUT)fs.writeFileSync(process.env.OUT,Buffer.from(result.png.split(',')[1],'base64'))
  delete result.png;console.log(result)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
