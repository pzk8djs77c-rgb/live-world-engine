// One texture or one shader variant per frame. Never wait for the GPU.
// compile() submits the program; the normal draw queries readiness later.
// A cancelled journey must drop references to destination resources.
export function warmQueue(renderer,scene,eye){
 const queue=[],textures=new WeakSet(),seen=new WeakMap()
 const shader=!!renderer.getContext().getExtension('KHR_parallel_shader_compile')
 function texture(map,owner){
  if(!map?.isTexture||map.isRenderTargetTexture||!map.image||textures.has(map)||queue.length>=64)return
  textures.add(map);queue.push({owner,map})
 }
 function scan(owner,compile=true){
  owner.traverse(o=>{
   if(!o.material||queue.length>=64)return
   for(const mat of Array.isArray(o.material)?o.material:[o.material]){
    const variant=o.isInstancedMesh?(o.instanceColor?4:2):1
    const bits=seen.get(mat)||0
    if(bits&variant)continue
    seen.set(mat,bits|variant)
    for(const k of ['map','normalMap','alphaMap','emissiveMap','roughnessMap'])texture(mat[k],owner)
    for(const u of Object.values(mat.uniforms||{}))texture(u?.value,owner)
    if(shader&&compile&&o.isMesh&&!o.children.length&&queue.length<64)queue.push({owner,o})
   }
  })
 }
 return {scan,get length(){return queue.length},
  clear(){queue.length=0},
  cancel(owner){for(let i=queue.length-1;i>=0;i--)if(queue[i].owner===owner)queue.splice(i,1)},
  step(){
   const item=queue.shift()
   if(!item)return
   const {map,o}=item
   if(map){if(map.image&&map.image.complete!==false)renderer.initTexture(map)}
   else if(o.parent)renderer.compile(o,eye,scene)
  }}
}
