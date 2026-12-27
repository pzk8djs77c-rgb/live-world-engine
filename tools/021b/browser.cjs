const {chromium}=require('playwright')
module.exports=async(fn,portrait=!!process.env.MOBILE)=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
 try{
 const p=await b.newPage({viewport:portrait?{width:390,height:844}:{width:864,height:588},ignoreHTTPSErrors:true,isMobile:portrait,hasTouch:true,deviceScaleFactor:+process.env.DPR||1})
 p.on('pageerror',e=>console.log('ERROR',e.stack));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!m.text().includes('stall'))console.log(m.text().slice(0,600))})
 const url=(process.env.BASE||'http://127.0.0.1:8210')+'/preview/master-002/hearth-256'+(process.env.BASE?'':'.html')+'?view='+ (process.env.VIEW||'hoard')+'&world019=1&society019=1&creatures019=1&creatureart019=1&season=summer&start='+(process.env.START||'dawn')+(process.env.OLD?'':'&lair021=1&castle021=1')
 p.setDefaultTimeout(240000)
 await fn(p,url);
 }finally{await b.close()}
}
