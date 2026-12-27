process.env.MOBILE='1';process.env.VIEW='castle_highlands'
const assert=require('node:assert/strict')
require('./browser.cjs')(async(p,url)=>{
 const wait=async src=>p.waitForFunction('window.liveWorld020 && ('+src.replaceAll('@','liveWorld020.inspect().fort')+')',null,{timeout:360000})
 const snap=async key=>{
  console.log(key,JSON.stringify(await p.evaluate(()=>liveWorld020.inspect().fort)))
  await p.screenshot({path:'shots/'+key+'.jpg',quality:90,timeout:85000})
 }
 await p.goto(url);await wait('@?.ready')
 await snap('mobile-castle')
 await p.locator('.castle-controls button:nth-of-type(2)').tap()
 await wait('@.follow && !@.transition')
 await snap('mobile-knight')
 await p.locator('#focus').selectOption('world-home')
 await wait('!@')
 console.log('PASS mobile')
})
