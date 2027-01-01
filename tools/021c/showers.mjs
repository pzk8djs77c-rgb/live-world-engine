import assert from 'node:assert/strict'
import * as T from '../../preview/master-002/foundation/vendor/three.module.min.js'
import {atmosphere} from '../../preview/master-002/golden/continuity/atmosphere.js'
const s=new T.Scene(),sky=atmosphere(s),sun=new T.DirectionalLight(),hemi=new T.HemisphereLight()
const mill=new T.Group();mill.name='Brod-0';mill.position.set(1,2,-3);s.add(mill)
const sample=(t,storm,snow=0)=>{
 sky.light({},{r:18},hemi,sun,0,.1,storm,t,{snow})
 return sky.breeze.value.w
}
const dry=sample(0,0),wet=sample(9,1),damp=sample(10,0),late=sample(98,0,1)
assert(dry===0&&wet>.6&&damp>0&&damp<wet&&late<.001)
assert(s.getObjectByName('Brod mill chimney').visible)
sky.dispose();assert.equal(s.children.length,1)
const off=atmosphere(s,new URLSearchParams('weather021c=0'));assert.equal(off.weatherEnabled,false)
off.dispose();s.remove(mill);console.log({dry,wet,damp,late,remaining:s.children.length})
