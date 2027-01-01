import assert from 'node:assert/strict'
import * as T from '../../preview/master-002/foundation/vendor/three.module.min.js'
import {atmosphere} from '../../preview/master-002/golden/continuity/atmosphere.js'
import {createSeasonController019} from '../../preview/master-002/golden/world019/seasons.js'
import {ground} from '../../preview/master-002/golden/world019/lattice020.js'
import {laneClearance} from '../../preview/master-002/golden/paths021/lanes.js'
import {SeasonEngine} from '../../preview/master-002/foundation/seasons.js'
const s=new T.Scene(),sky=atmosphere(s),eye=new T.PerspectiveCamera()
s.userData.atmosphere021c=sky;eye.position.set(465,18,-374)
const seasons=createSeasonController019(s,{roads021c:true},{legacyHeightFn:ground})
const buds=s.getObjectByName('world019-spring-blossoms'),m=new T.Matrix4(),v=new T.Vector3()
for(let i=0;i<buds.count;i++){
 buds.getMatrixAt(i,m);v.setFromMatrixPosition(m)
 assert(laneClearance(v.x,v.z)>.499)
}
for(const mode of ['spring','summer','autumn','winter']){
 const season=new SeasonEngine({mode}).update({day:3},0)
 const stats=seasons.update(season,.7,eye,17,new T.Vector3(460,10,-378))
 assert.equal(stats.mode,mode);assert.equal(stats.particlesVisible,true)
 assert.equal(stats.festiveVisible,mode==='winter')
 assert.equal(stats.blossomsVisible,mode==='spring')
}
assert.equal(seasons.garlandPositions.length,56)
sky.dispose();seasons.dispose();assert.equal(s.children.length,0)
console.log({bulbs:seasons.garlandPositions.length,blossoms:buds.count,remaining:s.children.length})
