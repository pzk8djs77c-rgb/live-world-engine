const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
  const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:375,height:812}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  await p.goto(process.env.BASE+'/evidence/master-021c/')
  await p.waitForSelector('#episode option:nth-child(16)',{state:'attached'})
  for(const [width,height] of [[375,812],[390,844],[430,932],[844,390],[1420,860]]){
   await p.setViewportSize({width,height})
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  }
  await p.setViewportSize({width:390,height:844})
  const n=await p.evaluate(async()=>{
   await Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()}))
   const files=new Set()
   for(let j=1;j<=16;j++){
    const $=id=>document.getElementById(id)
    $('episode').value=String(j)
    $('episode').dispatchEvent(new Event('change'))
    for(let i=0;i<=+$('scrub').max;i++){
     await $('shot').decode()
     files.add($('shot').src)
     $('next').click()
    }
    $('prev').click()
    if($('scrub').value!==$('scrub').max)throw Error('wrap')
   }
   return files.size
  })
  assert.equal(n,90)
  await p.locator('#play').tap()
  await p.waitForFunction(()=>+document.getElementById('scrub').value>0)
  await p.locator('#play').tap()
  await p.goto(process.env.BASE+'/evidence/master-021c/?scene=15')
  await p.waitForSelector('#shot[src*="tracking/09-exit"]')
  assert.deepEqual(errors,[])
  console.log('PASS 16 episodes, 90 JPEG frames, static originals, next, previous, play, pause, five viewport widths')
 }finally{await b.close()}
})()
