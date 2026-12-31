const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1})
 const errors=[];p.on('pageerror',e=>errors.push(e.stack))
 const base=process.env.BASE+'/preview/master-002/golden/'
 await p.goto(base+'lair021/visit.js')
 await p.evaluate(async base=>{
  const {visit}=await import(base+'lair021/visit.js'),{travel}=await import(base+'paths021/navigation.js')
  const {T,V}=await import(base+'lair021/atelier.js'),{simulation020}=await import(base+'runtime020.js')
  const {control}=await import(base+'camera255.js'),{install}=await import(base+'paths021/atlas.js')
  const root=document.body;root.id='valley'
  document.head.innerHTML='<meta name="viewport" content="width=device-width, initial-scale=1"><style>button{min-height:44px}</style>'
  root.innerHTML='<canvas></canvas><select><option>hoard</option><option>dragon_peaks</option><option>edge</option></select><button id="plus"></button><button id="minus"></button><button id="tilt"></button>'
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(46,390/844,.1,225),picker=root.querySelector('select')
  const presets={'world-home':[0,0],edge:[0,0,20],hoard:[485,-397,31,.1,.24],dragon_peaks:[485,-405,35]}
  const nav=travel(root,picker,presets,true,false),focus=V(),canvas=root.querySelector('canvas')
  const s={day:1,dayFraction:0,paused:false},sim=simulation020({creatures019:true},s)
  const v=visit(scene,root,picker,null,sim.manager)
  const camera={floor:()=>19.5,limits:[-600,-500,570,800],maxRange:184},cam=control(canvas,eye,focus,camera)
  picker.value='pass021';cam.aim(...presets.pass021,true)
  picker.onchange=()=>{const v=presets[picker.value];if(v)cam.aim(...v)}
  const atlas=install({root,canvas,picker,eye,focus,cam,presets,params:new URLSearchParams(),runtime:{camera,lair:v,markers:()=>[{kind:'dragon',name:'Дракон',id:'mountain',x:485,z:-405} ]}})
  const [go,back]=root.querySelectorAll('.dragon-controls button'),manual=root.querySelector('.visit-site')
  const choose=id=>{picker.value=id;picker.dispatchEvent(new Event('change'))}
  let frames=0,d=sim.frame(s,{},{index:1}).find(p=>p.kind==='dragon'),out,completed=0,exited=0,freed=0
  const check=(ok,message)=>{if(!ok)throw Error([completed,frames,message,picker.value,go.textContent,JSON.stringify(out)].join(' '))}
  function step(n=1){
   for(let i=0;i<n;i++){
    frames++;const dt=1/24
    const pose=cam.tick(dt);nav.frame(eye,focus,dt,cam);v.camera(eye,focus,dt,pose);atlas.frame(dt)
    out=v.update(d,s,dt,0,eye)
    check(Number.isFinite(eye.position.length()+eye.fov),'invalid camera')
   }
  }
  window.step=step
  window.run=()=>{
   for(let n=0;n<10;n++){
    choose('pass021');step(115)
    if(n===2||n===6){cam.aim(485,-384,n===2?14:119,.24,.68,true);picker.value='free021';step(6)}
    check(manual.style.display==='block'&&manual.textContent==='Войти в пещеру','missing manual button')
    if(n===6||n===7)for(let i=n===6?1:329;i<=(n===6?328:447);i++){
     s.day=1+Math.floor(i/240);s.dayFraction=i%240/240
     d=sim.frame(s,{},{index:1}).find(p=>p.kind==='dragon');step(1)
    }
    if(n===1){root.querySelector('.atlas-toggle').click();const list=root.querySelector('.atlas select');list.value='hoard';list.dispatchEvent(new Event('change'));root.querySelector('.atlas .go').click()}
    else if(n===8)cam.assist.observe('dragon')
    else if(n%3===0)choose('hoard')
    else manual.click()
    step(112)
    if(n===4){go.click();step(10);check(out.direction===0,'pause');go.click()}
    step(255)
    check(out.progress===1,'enter');completed++
    root.querySelector('#tilt').click();root.querySelector('#plus').click();step(6)
    scene.traverse(o=>o.geometry?.addEventListener('dispose',()=>freed++))
    back.click();step(227);check(out.progress===0,'exit');exited++
   }
   choose('edge');step(412)
   v.dispose();check(scene.children.length===0&&freed>0,'release')
   return {frames,completed,exited,freed,remaining:scene.children.length}
  }
  step(6)
 },base)
 await p.locator('.atlas-toggle').tap()
 await p.locator('.atlas [aria-label="Закрыть карту"]').tap()
 console.log(await p.evaluate(()=>run()))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
