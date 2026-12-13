// Exercise the source geometry used to build world-004 without a GPU.
import assert from 'node:assert/strict';
import * as T from '../../preview/master-002/foundation/vendor/three.module.min.js';
import {summer} from '../../preview/master-002/foundation/paint.js';
import {landscape} from '../../preview/master-002/foundation/land.js';
import {Batch} from '../../preview/master-002/foundation/geometry.js';
import {liveHomes} from '../../preview/master-002/foundation/buildings.js';
import {createOuterWorld} from '../../preview/master-002/foundation/world-003-land.js';
import {outerTiles,NX,NZ,core} from '../../preview/master-002/foundation/world-003-grid.js';
const scene=new T.Scene(),materials={terrain:new T.MeshLambertMaterial()};
landscape(scene,new Batch(scene,materials),materials,summer,liveHomes,true);
const inner=scene.children.find(m=>m.material===materials.terrain);
createOuterWorld(scene,materials,summer,inner);
const meshes=scene.children.filter(m=>m.material===materials.terrain && m!==inner);
const tiles=outerTiles();
assert.equal(meshes.length,48);
assert.equal(meshes.length,tiles.length);
const seen=new Map(),border=new Set();
let triangles=0, shared=0;
function attributes(geo,index){
  const values=[];
  for(const name of ['position','normal','uv','color','drift']){
    const a=geo.attributes[name], k=index*a.itemSize;
    values.push(...a.array.subarray(k,k+a.itemSize));
  }
  assert.ok(values.every(Number.isFinite));
  return values;
}
for(const [n,t] of tiles.entries()){
  let idx=0;
  const g=meshes[n].geometry;
  triangles+=g.index.count/3;
  for(let j=t.j0;j<=t.j1;j++)for(let i=t.i0;i<=t.i1;i++){
    const key=i+','+j, values=attributes(g,idx++);
    if(core(i,j)){
      border.add(key);
      assert.deepEqual(values,attributes(inner.geometry,j*(NX+1)+i));
    }
    if(seen.has(key)){shared++;assert.deepEqual(values,seen.get(key))}
    seen.set(key,values);
  }
  assert.equal(idx,g.attributes.position.count);
}
assert.equal(border.size,2*(NX+NZ));
assert.equal(triangles,30528);
console.log(JSON.stringify({tiles:tiles.length,triangles,distinctCoreBoundaryVertices:border.size,duplicateTileVerticesCompared:shared,attributeMismatches:0},null,2));
