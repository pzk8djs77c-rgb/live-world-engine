import {V,T,pi,xyz,clamp,smooth,mix,local} from './stone.js'
export const views={
 castle_highlands:['Замок рыцарей',[27,20.8,61],[0,9.3,1],43],
 'castle-road':['Тракт к воротам',[-26,4.7,41],[-3,3.8,14],55],
 'castle-gate':['Главные ворота',[4.46,3.72,29.3],[0,3.83,13.71],55],
 'castle-yard':['Внутренний двор',[4.22,7.89,11],[0,2.1,-.94],62],
 'castle-training':['Ристалище',[3.41,2.75,3.14],[8.46,1.25,5.44],64],
 'castle-forge':['Кузница',[6.36,2.25,-.32],[9.32,1.36,-3.58],66],
 'castle-wall':['Крепостная стена',[-12.06,7.36,8.71],[-16.11,5.59,2],55],
 'castle-tower':['Донжон',[-9.38,12.54,10.36],[0,12.25,-6.61],59]
}
export function camera(host,picker,presets){
 for(const [id,[name,,q]] of Object.entries(views)){
  if(id!=='castle_highlands')picker.add(new Option(name,id))
  const p=xyz(...q);presets[id]=[p.x,p.z,35,.29,.45]
 }
 let last,angle=0,zoom=1,raise=0,active=false
 function frame(eye,focus,dt){
  const key=picker.value,v=views[key]
  if(!v){if(active){eye.fov=eye.aspect<1?46:37;eye.updateProjectionMatrix();active=false}return}
  if(key!==last){last=key;angle=0;zoom=1;raise=0}
  active=true
  const portrait=eye.aspect<.86
  const a=V(...v[1]),b=V(...v[2]),offset=a.clone().sub(b).applyAxisAngle(V(0,1,0),angle)
  if(portrait&&key==='castle_highlands')zoom=1.28
  a.copy(b).addScaledVector(offset,zoom);a.y+=raise
  eye.position.copy(xyz(...a.toArray()));focus.copy(xyz(...b.toArray()));eye.fov=portrait?Math.min(83,v[3]+23):v[3]
  eye.updateProjectionMatrix();eye.lookAt(focus);eye.updateMatrixWorld(true)
 }
 return {frame}
}
