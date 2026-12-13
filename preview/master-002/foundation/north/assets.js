import * as T from '../vendor/three.module.min.js';

// Reader for our offline profile only. No external buffers, textures or decoders.
export async function library(url){
  const res=await fetch(url);
  if(!res.ok)throw Error('Missing local model '+url);
  const bin=await res.arrayBuffer(),header=new DataView(bin),read=i=>header.getUint32(i,true);
  if(read(0)!==0x46546c67||read(4)!==2||read(8)!==bin.byteLength||read(16)!==0x4e4f534a)throw Error('GLB header');
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,20,read(12))));
  const begin=28+read(12);
  if(read(begin-4)!==0x004e4942||doc.buffers.length!==1||doc.buffers[0].uri)throw Error('Expected embedded GLB');
  function attr(id,type,n,format){
    const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],stride=n*type.BYTES_PER_ELEMENT;
    if(v.buffer!==0||a.componentType!==format||v.byteStride&&v.byteStride!==stride||a.count*stride>v.byteLength)throw Error('Invalid accessor');
    const data=new type(bin,begin+(v.byteOffset||0)+(a.byteOffset||0),n*a.count);
    return new T.BufferAttribute(data,n,!!a.normalized);
  }
  const geo={};
  for(const mesh of doc.meshes){
    const p=mesh.primitives[0],a=p.attributes,g=new T.BufferGeometry();
    g.setAttribute('position',attr(a.POSITION,Float32Array,3,5126));
    g.setAttribute('color',attr(a.COLOR_0,Uint8Array,4,5121));
    g.setAttribute('detail',attr(a._INFO,Uint8Array,4,5121));
    g.setIndex(attr(p.indices,Uint16Array,1,5123));g.computeBoundingBox();
    g.userData=mesh.extras||{};geo[mesh.name]=g;
  }
  return geo;
}
