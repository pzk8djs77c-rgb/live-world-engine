const post=(n,b)=>fetch('/'+n,{method:'POST',body:b instanceof Blob?b:JSON.stringify(b)});
const pic=(c,n)=>new Promise(ok=>c.toBlob(blob=>post(n+'.jpg',blob).then(ok),'image/jpeg',.955))
window.onerror=(msg,url,line)=>console.error(msg,url,line)
window.onunhandledrejection=e=>console.error(e.reason,e.reason.stack)
const paramsD=new URL(location).searchParams;
let stopsD=[],kD=0,busyD=false,waitD=0,lastD=[],shotsD=[],stableD=0;
document.addEventListener('lwe-frame',async e=>{
 if(busyD)return;
 const q=e.detail, f=document.querySelector('#focus');
 if(!stopsD.length){
  stopsD=paramsD.has('list')?paramsD.get('list').split(','):[...f.options].map(o=>o.value).filter(s=>!['sky','close','wide','deer','junction'].includes(s));
  if(!['dawn','dusk','night','graveRise','graveReturn'].includes(paramsD.get('start')))document.querySelector('.pause').click();
  f.value=stopsD[0];f.onchange();
 }
 let now=[...q.target,q.cameraRadius,...q.camera];
 stableD=now.every((v,i)=>Math.abs(v-lastD[i])<.009)?stableD+1:0;lastD=now;
 if(++waitD<5||waitD<130&&(stableD<2||q.frontier.pending||q.frontier.forest.pending||q.frontier.herbs?.pending))return;
 busyD=true;let id=stopsD[kD];
 await pic(e.target,id);shotsD.push({id,f:q.frame,ms:q.time,day:q.dayFraction,clearance:q.clearance,calls:q.calls,tri:q.triangles,geo:q.geometries,tex:q.textures,sky:q.lighting,frontier:q.frontier,storage:localStorage.length});
 if(++kD===stopsD.length){await post('metrics.json',shotsD);post('done',{});return}
 f.value=stopsD[kD];f.onchange();waitD=stableD=0;busyD=false;
})
