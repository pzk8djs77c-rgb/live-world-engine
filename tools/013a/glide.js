function glide(){
 let log=[],k=0,canvas,issues=[],radius;
 document.addEventListener('lwe-frame',e=>{
  const d=e.detail,canvas=e.target;
  const ev=(type,id,x,y)=>canvas.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:id,clientX:x,clientY:y,pointerType:'touch',cancelable:true,bubbles:true}));
  if(k===0)canvas.setPointerCapture=()=>{};
  if(k===15)ev('down',1,238,440)
  if(k>=16&&k<34)ev('move',1,238-5*(k-15),440+2*(k-15))
  if(k===34)ev('up',1,148,476)
  if(k===46){ev('down',2,134,410);ev('down',3,259,426)}
  if(k>=47&&k<66){ev('move',2,134-(k-46)*3,410);ev('move',3,259+(k-46)*3,426)}
  if(k===66){ev('up',2,77,410);ev('up',3,316,426)}
  if(k>=10)log.push([d.time,d.calls,d.triangles,d.frontierCpuMs,d.renderSubmitMs,d.frontier.buffers.uploadBytes,...d.camera,...d.target,d.cameraRadius,d.dayFraction])
  if(++k===102)post('track.json',log).then(()=>post('done',{}))
 })
}
