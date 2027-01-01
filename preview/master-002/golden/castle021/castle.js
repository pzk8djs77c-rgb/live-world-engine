import {weather} from "./weather.js"
import {courtSound} from "./sound.js"
import {retinue} from './knights.js'
import {courtyard} from './yard.js'
import {T,V,root,pi,finish,xyz,local} from './stone.js'
import {dispose} from '../lair021/atelier.js'
import {ridge} from './rise.js'
import {fortress} from './citadel.js'
import {camera,views} from './camera.js'
export function castle(scene,host,picker,presets){
 const lens=camera(host,picker,presets)
 let group,kit,gate,hammer,watch,fx,sound,terrain,inner,people
 function load(){
  group=root(scene,'Court of the Kestrel',-465,23.5,130);group.rotation.y=pi/2
  kit=finish();terrain=ridge(group,kit.mat);gate=fortress(group,kit.mat);sound=courtSound()
  inner=root(group,'Court detail');people=root(group,'Garrison')
 }
 function release(){
  if(!group)return
  scene.userData.warm?.cancel(group)
  sound.dispose();lens.set(null);people=inner=terrain=fx=sound=null;dispose(group);kit.dispose()
  group=kit=gate=hammer=watch=null
 }
 function update(s,poses,night,season,eye,dt,audio){
  const distance=eye.position.distanceTo(xyz(0,6,0))
  const {previewTarget:to,warm}=scene.userData
  const approaching=warm&&to&&Math.hypot(to.x+422,to.z-129)<15
  const fresh=!group
  if(!group&&(distance<125||approaching)){load();warm?.scan(group)}
  if(group&&distance>158&&!approaching)release()
  if(!group)return
  group.visible=distance<=158
  if(views[picker.value]&&scene.fog){
   scene.fog.near=Math.max(26,distance*.79)
   scene.fog.far=Math.max(97,distance+49)
  }
  kit.U.t.value=(s.day+s.dayFraction)*60
  if(!hammer&&(distance<111||(!fresh&&approaching))){hammer=courtyard(inner,kit.mat);fx=weather(group,kit);warm?.scan(group)}
  else if(hammer&&!watch){watch=retinue(people,kit.mat);lens.set(watch.rigs)}
  if(!group.visible)return
  terrain(local(eye.position))
  inner.visible=distance<104
  people.visible=distance<45
  gate.position.y=3.68-1.11*night
  sound.update(audio,eye,poses,kit.U.t.value,gate.position.y)
  fx?.(kit.U.t.value,night,season)
  if(hammer)hammer.rotation.x=poses.some(p=>p.kind==='knight'&&p.state==='smithing')?-.64+.64*Math.cos(kit.U.t.value*4):0
  watch?.paint(poses,kit.U.t.value,dt,night)
  kit.U.night.value=night;kit.U.season.value.fromArray(season.weights)
  return {view:picker.value,distance,...lens.inspect(),ready:!!watch}
 }
 return {observe:lens.observe,camera:lens.frame,update,dispose(){release();lens.dispose()}}
}
