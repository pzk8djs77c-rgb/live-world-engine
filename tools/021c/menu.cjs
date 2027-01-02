const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
  const p=await b.newPage({isMobile:true,hasTouch:true,deviceScaleFactor:1})
  const errors=[],links=new Set()
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',e=>{if(e.status()>=400)errors.push([e.status(),e.url()])})
  const out=process.env.OUT;if(out)fs.mkdirSync(out,{recursive:true})
  const capture=(key,w)=>out?p.screenshot({path:out+'/'+key+w+'.jpg',quality:90}):null
  await p.goto(process.env.BASE+'/preview/master-002/world-021c.html')
  for(const [width,height] of [[375,812],[390,844],[430,932],[844,390],[1440,850]]){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(650)
   assert.equal(await p.locator('#resume').getAttribute('aria-disabled'),'true')
   const dims=await p.evaluate(()=>[innerWidth,innerHeight,document.body.scrollWidth,document.body.scrollHeight])
   console.log(width,dims)
   assert(dims[2]<=width+1&&dims[3]<=height+1)
   await capture('home',width)
   for(const [name,count] of [['sites',15],['seasons',6],['info',3]]){
    await p.locator('#'+name).tap()
    await p.waitForFunction(()=>[...document.images].every(img=>img.complete))
    await p.waitForTimeout(280)
    const result=await p.evaluate(()=>({urls:[...document.querySelectorAll('a[href]')].map(n=>n.href),
     images:[...document.images].every(n=>n.naturalWidth>0),spill:document.querySelector('dialog').scrollWidth-document.querySelector('dialog').clientWidth,
     small:[...document.querySelectorAll('a,button')].filter(n=>n.offsetHeight<44).map(n=>n.textContent)}))
    console.log(name,result.images,result.spill,result.small)
    assert.equal(result.urls.length,count+3)
    assert(result.images&&result.spill<2&&!result.small.length)
    for(const url of result.urls){
     const u=new URL(url)
     if(u.pathname.endsWith('/evidence/master-021c/')){
      assert.equal(name,'info')
      continue
     }
     assert(u.pathname.endsWith('/hearth-256.html')||u.pathname.endsWith('/hearth-256'))
     for(const k of ['world019','society019','creatures019','creatureart019','castle021','lair021'])assert.equal(u.searchParams.get(k),'1')
     links.add(url)
    }
    await capture(name,width)
    await p.locator('#back').tap()
   }
  }
  assert.deepEqual(errors,[])
  for(const url of links){
   const response=await p.request.get(url)
   assert.equal(response.status(),200)
   assert((await response.text()).includes('entry256.js'))
   await response.dispose()
  }
  console.log(links.size,'unique launch URLs checked, HTTP 200 and entry256.js present')
  if(out)fs.writeFileSync(out+'/links.json',JSON.stringify([...links]))
 }finally{await b.close()}
})()
