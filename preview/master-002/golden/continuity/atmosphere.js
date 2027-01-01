import * as T from '../../foundation/vendor/three.module.min.js'

// One 16 KiB, single-channel canopy mask. Snap its projection to metres
// so sampling stays still when the eye turns. Far trees share the same LOD.
export function penumbra(){
 const side=128,data=new Uint8Array(side*side)
 const tex=new T.DataTexture(data,side,side,T.RedFormat)
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 const centre=new T.Vector2(10000,10000)
 let pending=false,age=0,lastX=0,lastY=0
 function stamp(x,z,r,density){
  x+=64-centre.x-.5;z+=64-centre.y-.5
  const rr=r*r
  for(let j=Math.max(0,Math.ceil(z-r));j<=Math.min(127,z+r);j++)
   for(let i=Math.max(0,Math.ceil(x-r));i<=Math.min(127,x+r);i++){
    const t=1-((x-i)**2+(z-j)**2)/rr
    if(t>0){const k=i+side*j;data[k]=Math.max(data[k],density*t*t*(3-2*t))}
   }
 }
 function update(plots,p,dirty,light){
  age++;pending||=dirty
  const moved=Math.abs(centre.x-p.x)>8||Math.abs(centre.y-p.z)>8
  if(!moved&&age<4)return
  if(!moved&&!pending&&Math.hypot(light.x-lastX,light.y-lastY)<.03)return
  pending=false;age=0;data.fill(0)
  lastX=light.x;lastY=light.y
  centre.set(Math.round(p.x),Math.round(p.z))
  for(const g of plots.values())if(g.visible&&g.userData.d<93){
   for(const {x,z,h} of g.canopy){
    stamp(x,z,1.7,251)
    stamp(x+h*lastX,z+h*lastY,h*.59,166)
    if(lastX*lastX+lastY*lastY>.32)stamp(x+h*lastX*.58,z+h*lastY*.58,h*.45,111)
   }
  }
  tex.needsUpdate=true
 }
 return {centre,tex,update,dispose:()=>tex.dispose()}
}

export function atmosphere(scene,flags=new URLSearchParams()){
 const lightEnabled=flags.get('light021c')!=='0'
 const projection=new T.Vector2(.12,-.17),haze={value:new T.Vector2(16,54)}
 const wind={value:new T.Vector4()}
 function light(fog,pose,hemi,sun,night,twilight,storm,time,season){
  const snow=season.snow||0
  wind.value.set(time,storm*(1-snow),night,snow)
  if(!lightEnabled)return
  const r=pose.r
  fog.near=r*(.91-.075*twilight)+2.5
  fog.far=Math.max(fog.near+16,Math.min(124+r*.92,r*1.24+39-9*storm-4*night))
  haze.value.set(fog.near,fog.far)
  hemi.intensity+=.32*night+.11*twilight-.14*snow*(1-night)
  hemi.color.r+=night*.065;hemi.color.g+=night*.042
  sun.intensity+=.13*night-.22*snow*(1-night)
  sun.color.g+=.067*twilight;sun.color.b+=.045*twilight
  const scale=(.39+.34*twilight)/Math.max(4,sun.position.y-sun.target.position.y)
  projection.set((sun.target.position.x-sun.position.x)*scale,(sun.target.position.z-sun.position.z)*scale).clampLength(0,1.28)
 }
 return {wind,light,haze,projection,lightEnabled,dispose(){}}
}
