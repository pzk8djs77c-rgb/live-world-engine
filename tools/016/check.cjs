const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error('page',e.message)});
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,2000));if(/shader|webgl/i.test(m.text()))errors.push(m.text())}});
 await p.addInitScript(()=>document.addEventListener('lwe-frame',e=>{const {calls,triangles}=e.detail;window.stats={calls,triangles}}));
 await p.route('**/entry256.js*',async route=>{
 const res=await route.fetch();
 await route.fulfill({response:res,body:(await res.text()).replace('inspect();const cpu=', 'window.probe={scene,eye};inspect();const cpu=')})
 });
 const open=async (v,start='trade',flags='env259=1&npc259=1&events259=1',season='summer')=>{
 await p.goto('http://127.0.0.1:8472/preview/master-002/hearth-256.html?view='+v+'&metrics=1&season='+season+'&start='+start+'&'+flags);
 await p.waitForFunction(()=>window.probe&&document.querySelector('#valley').dataset.status==='ready',null,{timeout:90000});
 console.log(await p.title(),v,season,flags,await p.evaluate(()=>window.stats));
 assert.equal(await p.locator('.live-panel details:has(>summary:text("Хроника"))').count(),flags.includes('events259=1')?1:0);
 await p.screenshot({path:'frames259/'+v+'-'+start+'-'+season+'-'+(flags.includes('env259=1')?'on':'off')+'.png'});
 };
 const btn=name=>p.getByRole('button',{name,exact:true});
 if(process.argv[2]==='touch'){
 await open('witch');
 const xy=await p.evaluate(()=>{
 const {scene,eye}=window.probe;
 const node=scene.children.find(n=>n.userData.person?.id==='witch');
 const q=node.position.clone();q.y+=.8;q.project(eye);return [(1+q.x)*195,(1-q.y)*422]
 });
 console.log('witch',xy);await p.touchscreen.tap(...xy);
 await btn('Следить').waitFor({timeout:8000});
 if((await p.title()).includes('259')){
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
 assert.match(await knock(),/В доме ещё спят\./);
 console.log('dawn ok');
 await knock();assert.match(await knock(),/потише/);
 await p.locator('details.live-panel > summary').tap();
 await p.locator('.live-panel details:has(>summary:text("Хроника")) > summary').tap();
 const firstEntry=p.locator('.live-panel details[open]:has(>summary:text("Хроника")) p').first();
 await firstEntry.waitFor({state:'visible',timeout:12000});
 console.log('chronicle content',await firstEntry.innerText());
 await p.screenshot({path:'frames259/chronicle.png'});
 console.log('chronicle ok');
 }else for(const v of process.argv[2]==='stone'?['world-gate','world-stone','world-ridge']:['world-forest','world-valley','witch']){
  const season=v==='world-ridge'||v==='world-forest'?'winter':'summer';
  for(const flags of ['env259=0','env259=1&npc259=1&events259=1'])await open(v,'trade',flags,season);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
