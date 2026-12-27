import {T,V,root,pi,finish,xyz,local} from './stone.js'
import {dispose} from '../lair021/atelier.js'
import {ridge} from './rise.js'
import {fortress} from './citadel.js'
import {camera,views} from './camera.js'
export function castle(scene,host,picker,presets){
 const lens=camera(host,picker,presets)
 let group,kit,gate
 function load(){
  group=root(scene,'Court of the Kestrel',-465,23.5,130);group.rotation.y=pi/2
  kit=finish();ridge(group,kit.mat);gate=fortress(group,kit.mat)
 }
 function release(){
  if(!group)return
  dispose(group);kit.dispose()
  group=kit=gate=null
 }
 function update(s,poses,night,season,eye,dt,audio){
  const distance=eye.position.distanceTo(xyz(0,6,0))
  if(!group&&distance<125)load()
  if(group&&distance>158)release()
  if(!group)return
  kit.U.t.value=(s.day+s.dayFraction)*60
  kit.U.night.value=night;kit.U.season.value.fromArray(season.weights)
  return {view:picker.value,distance}
 }
 return {camera:lens.frame,update,dispose:release}
}
