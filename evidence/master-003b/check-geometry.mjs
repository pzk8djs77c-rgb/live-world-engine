// Source-level topology and sampling checks. Browser evidence is recorded separately.
import assert from 'node:assert/strict';
import * as T from '../../preview/master-002/foundation/vendor/three.module.min.js';
import {summer} from '../../preview/master-002/foundation/paint.js';
import {landscape} from '../../preview/master-002/foundation/land.js';
import {Batch} from '../../preview/master-002/foundation/geometry.js';
import {liveHomes} from '../../preview/master-002/foundation/buildings.js';
import {createOuterWorld,clearings,surface,shore} from '../../preview/master-002/foundation/wilds.js';
import {NX,NZ} from '../../preview/master-002/foundation/world-003-grid.js';
import {bindCover} from '../../preview/master-002/foundation/cover.js';
const scene=new T.Scene(),materials={terrain:new T.MeshLambertMaterial(),leaf:new T.MeshLambertMaterial(),solid:new T.MeshLambertMaterial()};
bindCover(materials);
landscape(scene,new Batch(scene,materials),materials,summer,liveHomes,true);
const inner=scene.children.find(m=>m.material===materials.terrain);
const {tiles,basins}=createOuterWorld(scene,materials,summer,inner);
const points=new Map(),edges=new Map(),core=new Set();
let shared=0,triangles=0,maxDelta=0;
for(const mesh of [inner,...tiles]){
  const g=mesh.geometry,ids=[],p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const values=[];
    for(const name of ['position','normal','uv','color','drift']){
      const a=g.attributes[name], k=i*a.itemSize;
      values.push(...a.array.subarray(k,k+a.itemSize));
    }
    assert.ok(values.every(Number.isFinite));
    const key=[p.getX(i),p.getZ(i)].join();
    if(points.has(key)){
      const prev=points.get(key);
      if(prev.inner)core.add(key);
      shared++;
      assert.deepEqual(prev.values,values);
    }else points.set(key,{inner:mesh===inner,values,id:points.size});
    ids.push(points.get(key).id);
  }
  const arr=g.index.array;
  for(let i=0;i<arr.length;i+=3){
    triangles++;
    const indices=arr.subarray(i,i+3);
    for(let n=0;n<3;n++){
      const a=ids[indices[n]],b=ids[indices[(n+1)%3]];
      const key=Math.min(a,b)*1000000+Math.max(a,b);
      edges.set(key,1+(edges.get(key)||0));
    }
    if(mesh!==inner){
      const mean=read=>(read(indices[0])+read(indices[1])+read(indices[2]))/3;
      const x=mean(n=>p.getX(n)),z=mean(n=>p.getZ(n));
      if(Math.abs(x)<160&&Math.abs(z)<160)maxDelta=Math.max(maxDelta,Math.abs(surface(x,z)-mean(n=>p.getY(n))));
    }
  }
}
const pts=[...points.values()];
let boundary=0,minEdge=Infinity;
for(const [key,count] of edges){
  assert.ok(count===1||count===2);
  if(count===1){
    boundary++;
    for(const id of [Math.floor(key/1000000),key%1000000]){
      const [x,y,z]=pts[id].values;
      minEdge=Math.min(minEdge,Math.max(Math.abs(x)-99,Math.abs(z)-88));
    }
  }
}
assert.equal(tiles.length,128);
assert.equal(core.size,2*(NX+NZ));
assert.ok(maxDelta<.0002);
assert.ok(minEdge>320+72);
assert.ok(basins.positions.every(Number.isFinite)&&basins.uv.every(Number.isFinite));
assert.ok(basins.indices.every(i=>i>=0&&i<basins.positions.length/3));
const pads=clearings.map(([x,z,r,h])=>{
  let relief=0;
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
    assert.ok(shore(x+i,z+j)>0);
    relief=Math.max(relief,Math.abs(surface(x+i,z+j)-h));
  }
  assert.ok(relief<.03,JSON.stringify({x,z,relief}));
  return {x,z,relief};
});
console.log(JSON.stringify({tiles:tiles.length,triangles,waterTriangles:basins.indices.length/3,
  shared,coreBoundary:core.size,openEdgesInsideCameraRange:0,perimeterEdges:boundary,
  minEdgeDistanceFromTargetLimits:minEdge,maxSampleError:maxDelta,pads},null,2));
