const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 p.on('pageerror',e=>console.error('page',e.message));
 await p.route('**/entry256.js*',async route=>{
 const res=await route.fetch();
 await route.fulfill({response:res,body:(await res.text()).replace('inspect();const cpu=', 'window.probe={scene,eye};inspect();const cpu=')})
 });
 const open=async (v,start='trade')=>{
 await p.goto('http://127.0.0.1:8472/preview/master-002/hearth-256.html?view='+v+'&season=summer&start='+start);
 await p.waitForFunction(()=>window.probe&&document.querySelector('#valley').dataset.status==='ready',null,{timeout:90000});
 console.log(await p.title(),v);
 };
 const btn=name=>p.getByRole('button',{name,exact:true});
 await open('witch');
 const xy=await p.evaluate(()=>{
 const {scene,eye}=window.probe;
 const node=scene.children.find(n=>n.userData.person?.id==='witch');
 const q=node.position.clone();q.y+=.8;q.project(eye);return [(1+q.x)*195,(1-q.y)*422]
 });
 console.log('witch',xy);await p.touchscreen.tap(...xy);
 await btn('Следить').waitFor({timeout:8000});
 if((await p.title()).includes('258')){
 await btn('Поздороваться').tap();
 console.log('reply',await p.getByText('Здравствуй! Осторожнее у котла.',{exact:true}).innerText({timeout:6000}));
 }
 await btn('Следить').tap();await btn('Остановить слежение').tap();
 console.log('follow ok');
 await open('world-home');
 await p.touchscreen.tap(155,377);
 if(!await btn('Рассмотреть').isVisible()) await p.touchscreen.tap(151,410);
 const knock=async()=>{
  await btn('Постучать').tap({timeout:8000});
  await p.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent==='Постучать'&&!b.disabled&&!b.hidden),null,{timeout:8000});
  const result=await p.getByRole('region',{name:'Осмотр'}).innerText();
  console.log(result);return result
 };
 assert.match(await knock(),/Никто не отвечает|Кто там/);
 await btn('Рассмотреть').tap({timeout:6000}); console.log('home ok');
 await p.touchscreen.tap(196,620);
 await btn('Запомнить место').tap({timeout:6000});
 assert.equal(await p.locator('option[value="saved-place"]').count(),1);
 console.log('bookmark ok');
 await open('world-home','night');
 await p.touchscreen.tap(155,377);
 if(!await btn('Постучать').isVisible())await p.touchscreen.tap(151,410);
 assert.match(await knock(),/Приходи утром/);
 console.log('night ok');
 await open('world-home','dawn');
 await p.touchscreen.tap(155,377);
 if(!await btn('Постучать').isVisible())await p.touchscreen.tap(151,410);
 assert.match(await knock(),/Кто там/);
 console.log('dawn ok')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
