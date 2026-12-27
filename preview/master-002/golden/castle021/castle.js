import {retinue} from './knights.js'
import {courtyard} from './yard.js'
import {T,V,root,pi,finish,xyz,local} from './stone.js'
import {dispose} from '../lair021/atelier.js'
import {ridge} from './rise.js'
import {fortress} from './citadel.js'
import {camera,views} from './camera.js'
export function castle(scene,host,picker,presets){
 const lens=camera(host,picker,presets)
 let group,kit,gate,hammer,watch
 function load(){
  group=root(scene,'Court of the Kestrel',-465,23.5,130);group.rotation.y=pi/2
  kit=finish();ridge(group,kit.mat);gate=fortress(group,kit.mat);hammer=courtyard(group,kit.mat);watch=retinue(group,kit.mat)
 }
 function release(){
  if(!group)return
  dispose(group);kit.dispose()
  group=kit=gate=hammer=watch=null
 }
 function update(s,poses,night,season,eye,dt,audio){
  const distance=eye.position.distanceTo(xyz(0,6,0))
  if(!group&&distance<125)load()
  if(group&&distance>158)release()
  if(!group)return
  kit.U.t.value=(s.day+s.dayFraction)*60
  hammer.rotation.x=poses.some(p=>p.kind==='knight'&&p.state==='smithing')?-.64+.64*Math.cos(kit.U.t.value*4):0
  watch.paint(poses,kit.U.t.value,dt,night)
  kit.U.night.value=night;kit.U.season.value.fromArray(season.weights)
  return {view:picker.value,distance}
 }
 return {camera:lens.frame,update,dispose:release}
}
