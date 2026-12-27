require('./browser.cjs')(async p=>{
 await p.goto('http://127.0.0.1:8210/preview/master-002/golden/lair021/echo.js')
 console.log(await p.evaluate(async()=>{
 const {visit}=await import('/preview/master-002/golden/lair021/visit.js')
 const {T,V}=await import('/preview/master-002/golden/lair021/atelier.js')
 const host=document.body;host.innerHTML='<canvas></canvas><select><option>hoard</option><option>edge</option></select><button id="plus"></button><button id="minus"></button><button id="tilt"></button>'
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(),picker=host.querySelector('select'),v=visit(scene,host,picker,null,{}),f=V()
 const [go,back]=host.querySelectorAll('.dragon-controls button')
 const step=()=>{v.camera(eye,f,1/30,picker.value==='edge'?{x:0,z:0}:{x:485,z:-405});return v.update({state:'sleeping'},{paused:false},1/30,0,eye)}
 for(let i=0;i<5;i++)step()
 let count=0;scene.traverse(o=>o.geometry?.addEventListener('dispose',()=>count++))
 const results=[]
 for(let i=0;i<2;i++){
 go.click();for(let j=0;j<269;j++)step();if(step().progress!==1)throw Error('entry')
 back.click();for(let j=0;j<269;j++)step()
 const r=step();if(r.progress||r.detail)throw Error('exit')
 results.push([r.detail,r.coins,count])
 }
 picker.value='edge';for(let i=0;i<80;i++)step()
 v.dispose()
 if(!count||scene.children.length)throw Error('dispose')
 return {results,remaining:scene.children.length,freed:count}
 }))
})
