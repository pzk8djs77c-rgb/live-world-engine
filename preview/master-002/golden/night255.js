// C1 — one stylized celestial clock for the whole expanded world.
// Fraction zero is 06:00, .5 is 18:00. No simulation writes.
import * as T from '../foundation/vendor/three.module.min.js';
import {world} from './world255.js';
import {floor} from './terrain255.js';
import {sites} from '../foundation/world-art-001a-villages.js';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
export function skyState(f,storm=0,mist=0){
 f=((f%1)+1)%1;
 const solar=Math.sin(f*Math.PI*2),night=smooth((.055-solar)/.40);
 const twilight=(1-smooth(Math.abs(solar)/.35));
 const dawn=twilight*(f<.25||f>.75?1:0),dusk=twilight-dawn;
 const angle=(f-.75)*Math.PI*2,cloud=clamp(storm*.85+mist*.20);
 // Moon moves independently of camera, follows a gentle visible arc.
 const az=1.1+angle*.72,alt=.19+.26*Math.cos(angle);
 const moon=[Math.sin(az)*Math.cos(alt),Math.sin(alt),Math.cos(az)*Math.cos(alt)];
 return {night,dawn,dusk,stars:smooth((night-.32)/.68)*(1-cloud),moonGlow:smooth((night-.1)/.9)*(1-cloud*.83),moon,cloud};
}
export function createSky(scene){
 const top=new T.Color(),horizon=new T.Color(),twilightColor=new T.Color(),moonDir=new T.Vector3();
 const U={top:{value:top},horizon:{value:horizon},twilightColor:{value:twilightColor},moonDir:{value:moonDir},stars:{value:0},moonGlow:{value:0},twilight:{value:0},cloud:{value:0}};
 const mat=new T.ShaderMaterial({
  uniforms:U,side:T.BackSide,depthWrite:false,depthTest:false,toneMapped:false,
  vertexShader:`varying vec3 ray;
  void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 ray;
  uniform vec3 top,horizon,twilightColor,moonDir;
  uniform float stars,moonGlow,twilight,cloud;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){
   vec3 d=normalize(ray);float up=clamp(d.y,0.,1.);
   vec3 col=mix(horizon,top,smoothstep(-.06,.70,d.y));
   col=mix(col,twilightColor,twilight*.57*exp(-abs(d.y-.04)*8.));
   vec2 grid=vec2(atan(d.x,d.z)*64.,d.y*105.);
   float seed=hash(floor(grid));
   vec2 p=fract(grid)-vec2(.24+.52*seed,.24+.52*fract(seed*17.37));
   float r=length(p);
   float star=(1.-smoothstep(.030,.135,r))*step(.84,seed)*smoothstep(.01,.20,d.y);
   col+=vec3(.69,.80,1.)*stars*star*(.55+.45*seed);
   float md=length(d-moonDir);
   float disk=(1.-smoothstep(.034,.039,md))*smoothstep(-.03,.04,d.y);
   float halo=pow(max(0.,1.-md/.19),3.);
   float texture=.90+.055*sin(d.x*327.+sin(d.z*141.)*2.)+.035*cos(d.y*187.);
   col+=vec3(.35,.48,.8)*halo*moonGlow*.36;
   col=mix(col,vec3(.96,.93,.79)*texture,disk*moonGlow);
   float clouds=smoothstep(.35,.7,sin(d.x*13.+d.z*9.)*.30+sin(d.z*23.-d.x*7.)*.2+.5);
   col=mix(col,horizon,cloud*clouds*.42*smoothstep(.03,.24,d.y));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 });
 const mesh=new T.Mesh(new T.SphereGeometry(110,40,20),mat);
 mesh.frustumCulled=false;mesh.renderOrder=-1000;scene.add(mesh);
 const dayTop=new T.Color('#83b7d0'),nightTop=new T.Color('#10182e'),dayHorizon=new T.Color('#b6c9b9'),nightHorizon=new T.Color('#39465f'),dawnTint=new T.Color('#f5c29e'),duskTint=new T.Color('#e6a184'),winter=new T.Color('#c4d6e0');
 return (eye,q,season)=>{
  mesh.position.copy(eye.position);top.copy(dayTop).lerp(nightTop,q.night);
  horizon.copy(dayHorizon).lerp(winter,(season.snow??0)*.45).lerp(nightHorizon,q.night);
  twilightColor.copy(dawnTint).lerp(duskTint,q.dusk/(q.dawn+q.dusk+.00001));
  moonDir.fromArray(q.moon);U.stars.value=q.stars;U.moonGlow.value=q.moonGlow;U.twilight.value=q.dawn+q.dusk;U.cloud.value=q.cloud;
  return {stars:q.stars,moon:q.moonGlow,moonDirection:q.moon};
 };
}
// Two dynamic local lights maximum: existing cottage hearth + pooled nearest
// civic light. Emissive lanterns are instanced geometry, not individual lights.
export function createNightLights(scene){
 const anchors=[{x:.1,z:2.84,y:4.51,witch:true}];
 for(const p of [{x:-6,z:1},...sites]){
  for(const [dx,dz] of [[-1.42,5.07],[2.4,2.45]]){
   const [x,z]=world(p.x+dx,p.z+dz);anchors.push({x,z,y:floor(x,z)+1.85});
  }
 }
 const material=new T.MeshBasicMaterial({color:0xffbd62});
 const lamps=new T.InstancedMesh(new T.SphereGeometry(.105,8,6),material,anchors.length-1);
 const o=new T.Object3D();
 for(let i=1;i<anchors.length;i++){const a=anchors[i];o.position.set(a.x,a.y,a.z);o.updateMatrix();lamps.setMatrixAt(i-1,o.matrix)}
 lamps.computeBoundingSphere();scene.add(lamps);
 const light=new T.PointLight(0xffa64c,0,9,2);scene.add(light);
 return (eye,night,time)=>{
  let nearest=null,d=Infinity;
  for(const a of anchors.slice(1)){const r=Math.hypot(a.x-eye.position.x,a.z-eye.position.z);if(r<d){nearest=a;d=r}}
  lamps.visible=night>.18;
  if(nearest){light.position.set(nearest.x,nearest.y,nearest.z);light.intensity=night*12*(.94+.06*Math.sin(time*5))*(1-smooth((d-16)/20))}
  return {localLights:light.intensity>.01?1:0,lanterns:lamps.visible?anchors.length-1:0};
 };
}
