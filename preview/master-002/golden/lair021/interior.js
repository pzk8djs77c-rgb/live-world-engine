// The cave has only one opening, towards +Z. Reject the outdoor world only
// after the whole viewing cone is inside the vault and points away from it.
// The daylight scene, simulation, pointer handling and shadows stay alive.
export function inward(eye){
 const w=eye.matrixWorld.elements
 const v=Math.tan(eye.fov*Math.PI/360)/eye.zoom
 return w[10]>v*(Math.abs(w[2])*eye.aspect+Math.abs(w[6]))+.015
}
export function interior(){
 const channel=23
 let saved=null
 const prepared=new WeakSet(),clipped=[]
 return {
  reset(){
   for(const g of clipped)g.setDrawRange(0,Infinity)
   clipped.length=0
   if(saved){saved.camera.layers.mask=saved.mask;saved=null}
  },
  mask(eye,group,t,origin,shell){
   if(t<.56||!group.visible||!inward(eye))return
   if(eye.position.z-origin.z>7||eye.position.y-origin.y>10)return
   // Loading is incremental, so tag each new subassembly once. All objects
   // retain layer zero for picking and ordinary rendering during the exit.
   for(const part of group.children)if(!prepared.has(part)){
    part.traverse(o=>o.layers.enable(channel))
    prepared.add(part)
   }
   if(shell)for(const {geometry:g} of shell.children){
    const limit=eye.position.z-origin.z<=2?g.userData.hall:g.userData.passage
    if(limit!=null){g.setDrawRange(0,limit);clipped.push(g)}
   }
   saved={camera:eye,mask:eye.layers.mask}
   eye.layers.set(channel)
  }
 }
}

// Put triangles fully behind each of the two portal planes at the end of
// the index buffer. Conservative minimum Z leaves every crossing triangle
// intact. No per-frame sorting, buffer uploads, or additional draw calls.
export function partition(g){
 const index=g.index.array,z=g.attributes.position.array
 const bins=new Uint8Array(index.length/3)
 let a=0,b=0
 for(let i=0;i<index.length;i+=3){
  const front=Math.min(z[index[i]*3+2],z[index[i+1]*3+2],z[index[i+2]*3+2])
  if(front<=2)a+=3
  else if(front<=7){bins[i/3]=1;b+=3}
  else bins[i/3]=2
 }
 const sorted=new index.constructor(index.length),cursor=[0,a,a+b]
 for(let i=0;i<index.length;i+=3){
  const bin=bins[i/3],j=cursor[bin]
  sorted[j]=index[i];sorted[j+1]=index[i+1];sorted[j+2]=index[i+2]
  cursor[bin]+=3
 }
 index.set(sorted)
 g.userData.hall=a;g.userData.passage=a+b
}
