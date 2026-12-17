// Local WebKitGTK test hook. Inject before the first script, only on the QA server.
// ?metrics=1&season=summer&start=trade&view=witch&qa=matrix&light=day or night.
// ?metrics=1&season=summer&start=trade&view=witch&qa=days with natural lighting.
const post=(n,b)=>fetch('/'+n,{method:'POST',body:b instanceof Blob?b:JSON.stringify(b)});
const pic=(c,n)=>new Promise(ok=>c.toBlob(blob=>post(n+'.jpg',blob).then(ok),'image/jpeg',.955));
const qa=new URLSearchParams(location.search).get('qa'),rows=[],taken=[],sends=[],faults=[];
const $=q=>document.querySelector('#valley '+q);
const choose=(q,v)=>{const s=$(q);s.value=v;s.dispatchEvent(new Event('change'))};
window.onerror=(msg,url,line)=>faults.push([msg,url,line]);
window.onunhandledrejection=e=>faults.push(String(e.reason));
const seasons=['summer','autumn','winter','spring'],views=['witch','close','wide'],zoom=[18,8,34];
let start,phase='opening',v=0,s=0,ended=false,initial,stamp,begin,low=1e3,high=0,lastD,seen={},lastEvent='',h0;
const finish=async(report)=>{
 ended=true;await Promise.all(sends);
 await post('report.json',{...report,faults,unchanged:h0===JSON.stringify(localStorage)});
 post('done',{})
};
document.addEventListener('lwe-frame',e=>{
 if(ended)return;
 const d=e.detail,canvas=e.target;
 if(!start){
  start=d.time;initial=d;h0=JSON.stringify(localStorage);stamp=0;
  if(qa==='days'){$('.speed').click();$('.speed').click()}
 }
 const delta=d.time-(lastD?.time??d.time);lastD=d;
 low=Math.min(low,d.clearance);high=Math.max(high,delta);
 if(d.clearance<=0||!d.camera.every(Number.isFinite))faults.push([d.frame,d.clearance]);
 if(qa==='matrix'){
  rows.push([phase,d.time,delta,d.updateMs,d.renderSubmitMs,d.gpuMs,d.calls,d.triangles,d.programs,d.geometries,d.textures,d.cameraRadius,d.season,d.progress,d.clearance]);
  if(d.frame===6){$('.pause').click();phase='steady';return}
  if(d.frame<32)return;
  if(Math.abs(d.cameraRadius-zoom[v])>.003||d.progress<1||d.season!==[1,2,3,0][s])return;
  const tag=seasons[s]+'-'+views[v];taken.push([tag,d.frame,d.dayFraction,d.lighting.night,d.camera,d.target]);
  sends.push(pic(canvas,tag));
  if(++v===3){
   if(++s===4){finish({initial,rows,taken,low,high});return}
   v=0;choose('#season',seasons[s]);phase='season-'+seasons[s]
  }else phase='view-'+views[v];
  choose('#focus',views[v]);return
 }
 if(qa==='days'){
  const t=d.day+d.dayFraction;
  const era=Math.floor(Math.max(0,t-initial.day-initial.dayFraction)*16);
  if(stamp!==era){stamp=era;choose('#focus',['witch','close','deer','trail','edge','wide','edge','witch'][era%8])}
  const actions=d.actors.map(a=>[a.id,a.stage,a.clip||'',a.prop||'',a.item||''].join('/')).join(',');
  const q=d.actors.find(a=>a.id==='R13');
  for(const a of d.actors){
   if(a.visible&&!Number.isFinite(a.lift))faults.push([d.frame,a.id,a.lift]);
   const id=a.id;seen[id]??={};
   seen[id][a.stage]=(seen[id][a.stage]||0)+1
  }
  if(actions!==lastEvent||d.frame%15===0||t-initial.day-initial.dayFraction>=3){
   rows.push([d.frame,d.day,d.dayFraction,q?.x,q?.z,actions,d.clearance,d.geometries,d.textures,d.calls,d.triangles]);lastEvent=actions
  }
  if(t-initial.day-initial.dayFraction>=3)finish({initial,rows,seen,low,high,frames:d.frame,ms:d.time-start});
  return
 }
 if(d.frame===5){sends.push(pic(canvas,'view'));finish({d})}
});
