import assert from 'node:assert/strict'
import * as T from '../../preview/master-002/foundation/vendor/three.module.min.js'
import {skyState,atmosphere as weather} from '../../preview/master-002/golden/night256.js'
import {penumbra,atmosphere} from '../../preview/master-002/golden/continuity/atmosphere.js'
const scene=new T.Scene(),sky=atmosphere(scene)
scene.userData.atmosphere021c=sky
const haze=weather(scene,{}),sun=new T.DirectionalLight(),hemi=new T.HemisphereLight()
let n=0
for(const snow of [0,1])for(const storm of [0,1])for(const r of [6,14,55,184])for(let i=0;i<120;i++){
 const c=skyState(i/120,storm),fog={}
 sun.intensity=2.28-1.78*c.night;hemi.intensity=1.94-.88*c.night
 sky.light(fog,{r},hemi,sun,c.night,c.dusk+c.dawn,storm,i,{snow})
 assert(fog.far>fog.near+15&&hemi.intensity>1.3&&sun.intensity>.5)
 n++
}
for(const v of [0,60,-20])for(const f of [.01,.25,.49,.75])haze({x:v,z:v},skyState(f),0,{snow:0})
const shade=penumbra(),g={visible:true,userData:{d:10},canopy:[{x:0,z:0,h:8}]}
shade.update([g],{x:0,z:0},true,{x:.12,y:-.17})
assert(Math.max(...shade.tex.image.data)>165)
console.log({samples:n,maskBytes:shade.tex.image.data.length})
shade.dispose();sky.dispose()
