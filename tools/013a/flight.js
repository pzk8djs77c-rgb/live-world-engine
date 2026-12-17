function flight(){
 const sends=[],trace=[];
 let count=0;
 document.addEventListener('lwe-frame',e=>{
  const d=e.detail,canvas=e.target,i=count++-5;
  if(i<0||i>99)return;
  if(i===0)canvas.setPointerCapture=()=>{};
  const touch=(type,id,x,y)=>canvas.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:id,clientX:x,clientY:y,pointerType:'touch',cancelable:true,bubbles:true}));
  if(i===6){touch('down',1,137,422);touch('down',2,253,422)}
  if(i>=7&&i<=80){
   const f=(i-7)/73,s=Math.sin(Math.PI*f)**2,q=58+57*s,x=195-21*Math.sin(f*2*Math.PI);
   touch('move',1,x-q,422-5*s);touch('move',2,x+q,422+5*s)
  }
  if(i===81){touch('up',1,137,422);touch('up',2,253,422)}
  trace.push([d.time,d.cameraRadius,d.dayFraction,...d.camera,...d.target]);
  sends.push(new Promise(res=>canvas.toBlob(b=>res(post('frame'+String(i).padStart(3,'0')+'.jpg',b)),'image/jpeg',.965)));
  if(i===99)Promise.all(sends).then(()=>post('flight.json',trace)).then(()=>post('done',{}))
 })
}
