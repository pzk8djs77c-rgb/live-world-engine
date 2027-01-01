import {ground} from './world019/lattice020.js'
// C1 — one stylized celestial clock for the whole expanded world.
// Fraction zero is 06:00, .5 is 18:00. No simulation writes.
import * as T from '../foundation/vendor/three.module.min.js';
import {world} from './world255.js';
import {floor} from './terrain255.js';
import {camp} from '../foundation/grove242/path.js';
import {camps} from '../foundation/grove242/camps244.js';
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
export function createSky(scene,light){
 const soft=scene.userData.atmosphere021c?.lightEnabled
 const top=new T.Color(),horizon=new T.Color(),twilightColor=new T.Color(),moonDir=new T.Vector3();
 const U={skyWeather:{value:Number(!!scene.userData.atmosphere021c?.weatherEnabled)},mist:light.haze,time:light.tick,top:{value:top},horizon:{value:horizon},twilightColor:{value:twilightColor},moonDir:{value:moonDir},stars:{value:0},phase:{value:-1},moonGlow:{value:0},twilight:{value:0},cloud:{value:0}};
 const mat=new T.ShaderMaterial({
  uniforms:U,side:T.BackSide,depthWrite:false,depthTest:false,toneMapped:false,
  vertexShader:`varying vec3 ray;
  void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 ray;
  uniform vec3 mist;uniform float time;uniform vec3 top,horizon,twilightColor,moonDir;
  uniform float skyWeather,stars,moonGlow,twilight,cloud,phase;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){
   vec3 d=normalize(ray);float up=clamp(d.y,0.,1.);
   vec3 col=mix(horizon,top,smoothstep(-.06,.70,d.y));
   col=mix(col,twilightColor,twilight*.57*exp(-abs(d.y-.04)*8.));
   vec2 grid=vec2(atan(d.x,d.z)*44.,d.y*63.);
   float seed=hash(floor(grid));
   vec2 p=fract(grid)-vec2(.24+.52*seed,.24+.52*fract(seed*17.37));
   float r=length(p);
   float star=(1.-smoothstep(.018,.112,r))*step(.813,seed)*smoothstep(.01,.20,d.y);
   col+=vec3(.69,.80,1.)*stars*star*(.68+.32*seed+.14*sin(time*1.7+seed*77.));
   float md=length(d-moonDir);
   float disk=(1.-smoothstep(.042,.045,md))*smoothstep(-.03,.04,d.y);
   float halo=pow(max(0.,1.-md/.235),2.);
   float texture=.90+.055*sin(d.x*327.+sin(d.z*141.)*2.)+.035*cos(d.y*187.);
   col+=vec3(.35,.48,.8)*halo*moonGlow*.36;
   if(phase>=0.){
    vec3 side=normalize(cross(moonDir,vec3(0.,1.,0.)));
    float terminator=dot(d,side)/.044;
    disk*=.22+.78*smoothstep(-.06,.06,terminator+2.*phase-1.);
   }
   col=mix(col,vec3(.96,.93,.79)*texture,disk*moonGlow);
   float clouds=smoothstep(.35,.7,sin(d.x*13.+d.z*9.+time*.015)*.30+sin(d.z*23.-d.x*7.)*.2+.5);
   col=mix(col,horizon,cloud*clouds*.42*smoothstep(.03,.24,d.y));
   if(skyWeather>.5&&d.y>.025){
    vec2 flow=d.xz/max(.08,d.y+.13)*vec2(2.4,4.1)+time*vec2(.033,.014);
    float shape=sin(flow.x+.67*sin(flow.y))+sin(flow.y+sin(flow.x*1.6)*.52)+.28*cos(flow.x*3.1-flow.y*2.);
    float edge=smoothstep(.83,1.66,shape+cloud*.3)*smoothstep(.025,.25,d.y)*(1.-halo);
    vec3 tint=mix(vec3(1.,.98,.89),twilightColor,twilight*.63);
    col=mix(col,mix(tint,horizon,.68*cloud),edge*(.47+.24*cloud)*(1.-stars*.88));
   }
   col=mix(mist,col,smoothstep(.002,.19,d.y));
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
  if(soft){top.lerp(twilightColor,.20*(q.dawn+q.dusk));horizon.lerp(twilightColor,.44*(q.dawn+q.dusk))}
  U.phase.value=q.phase??-1;moonDir.fromArray(q.moon);U.stars.value=q.stars;U.moonGlow.value=q.moonGlow;U.twilight.value=q.dawn+q.dusk;U.cloud.value=q.cloud;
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
 for(const [u,v] of [camp,...camps]){
  const [x,z]=world(u+1.67,v);anchors.push({x,z,y:floor(x,z)+.91,hearth:true})
 }
 for(const [u,v] of [[122,-50],[76,-108],[-26,29.3],[23,-34],[-36,-68],[67,14]]){
  const [x,z]=world(u,v);anchors.push({x,z,y:floor(x,z)+1.4,site:true})
 }
 const material=new T.MeshBasicMaterial({color:0xffbd62});
 const lamps=new T.InstancedMesh(new T.SphereGeometry(.105,8,6),material,8);
 const o=new T.Object3D();
 for(let i=1;i<=8;i++){const a=anchors[i];o.position.set(a.x,a.y,a.z);o.updateMatrix();lamps.setMatrixAt(i-1,o.matrix)}
 lamps.computeBoundingSphere();scene.add(lamps);
 const light=new T.PointLight(0xffa64c,0,9,2);scene.add(light);
 return (eye,night,time,focus)=>{
  let nearest=null,d=Infinity;
  for(const a of anchors.slice(1)){const r=Math.hypot(a.x-focus.x,a.z-focus.z);if(r<d){nearest=a;d=r}}
  lamps.visible=night>.18;
  if(scene.userData.atmosphere021c?.lightEnabled){
   lamps.visible=night>.02;material.transparent=true
   material.opacity=smooth((night-.02)/.30)
  }
  if(nearest){light.position.set(nearest.x,nearest.y,nearest.z);light.color.setHex(nearest.site&&nearest.x===60?0x8795ee:0xff9a38);light.intensity=(night*17+(nearest.hearth?6:0))*(.94+.06*Math.sin(time*5))*(1-smooth((d-11)/13))}
  return {localLights:light.intensity>.01?1:0,lanterns:lamps.visible?8:0};
 };
}

// A fixed set of low, broad ribbons and particles in world coordinates.
// Wrapping the lattice around the observer avoids per-chunk transparent meshes.
export function atmosphere(scene,U){
 const amount={value:0},gust={value:0};
 const air=scene.userData.atmosphere021c
 const uniforms={...U,amount,gust,breeze:air?.breeze||{value:new T.Vector4(0,0,0,0)}};
 const points=new T.BufferGeometry(),seed=[];
 for(let i=0;i<278;i++)seed.push(Math.sin(i*31.21)*472.22,Math.cos(i*13.873)*729.1,i*.7931);
 points.setAttribute('position',new T.Float32BufferAttribute(seed,3));points.setDrawRange(0,248);
 const dust=new T.Points(points,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
  vertexShader:`
  uniform vec3 focus;uniform vec4 season,breeze;uniform float night,tick,gust;varying vec4 col;varying float streak;
  void main(){
   vec3 r=fract(position);
   float cold=season.w;
   float rain=gust*(1.-cold);
   vec2 drift=vec2(.34*sin(tick*.72+r.z*75.)+tick*cold*.032,.48*sin(tick*.44+r.x*31.));
   drift+=breeze.xy*(.5-sin(tick*.38+r.y*7.))*(cold+rain);
   streak=breeze.z;
   vec2 offset=mod(position.xy+drift-focus.xz+12.,24.)-12.;
   float glow=(.52+.48*sin(6.28*r.x+tick*2.7))*night*(1.-cold)*(1.-rain);
   float fall=fract(r.z-tick*(.081+.039*r.x+rain*.34));
   float y=mix(-.43+sin(tick*.8+r.z*18.)*.56,fall*14.-3.,max(cold,rain));
   vec4 v=viewMatrix*vec4(focus+vec3(offset.x,y,offset.y),1.);
   col=vec4(mix(vec3(1.,.79,.21),vec3(.8,.92,1.),cold+rain),clamp(max(cold*.9+rain*.4,glow),0.,1.)*(1.-smoothstep(8.5,12.,length(offset))));
   gl_Position=projectionMatrix*v;gl_PointSize=clamp((58.+30.*r.y*cold+92.*streak)/max(.1,-v.z),1.,8.);
  }`,
  fragmentShader:`varying vec4 col;varying float streak;void main(){vec2 delta=gl_PointCoord-.5;delta.x=(delta.x-streak*.2*delta.y)*(1.+2.4*streak);float a=1.-smoothstep(.07,.5,length(delta));gl_FragColor=vec4(col.rgb,col.a*a);
  #include <colorspace_fragment>
  }`
 }));
 dust.frustumCulled=false;dust.renderOrder=5;scene.add(dust);
 const g=new T.PlaneGeometry(1,1);
 const mist=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`uniform float tick,amount,night;varying vec2 tile;varying float opacity;
  void main(){
   vec4 v=viewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   float seed=instanceMatrix[3].x;
   v.xy+=position.xy*vec2(16.+cos(seed)*5.,2.2+sin(seed)*.6);
   v.x+=sin(tick*.135+seed)*2.;
   opacity=amount*smoothstep(3.,11.,-v.z)*(1.-smoothstep(37.,54.,-v.z));tile=uv;
   gl_Position=projectionMatrix*v;
  }`,
  fragmentShader:`varying vec2 tile;varying float opacity;uniform vec3 haze;uniform float night;
  void main(){
   float density=1.-smoothstep(.0,.51,length(tile-.5));
   gl_FragColor=vec4(mix(haze,vec3(.73,.82,1.),.3),opacity*density);
   #include <colorspace_fragment>
  }`
 }),25);
 mist.frustumCulled=false;mist.renderOrder=4;scene.add(mist);
 const transform=new T.Matrix4();let key=null;
 return (focus,celestial,storm,season,clear=false)=>{
  const soft=scene.userData.atmosphere021c?.lightEnabled
  amount.value=clear?0:soft?.18*celestial.dawn+.09*celestial.dusk+.066*celestial.night+.08*storm:.30*celestial.dawn+.12*celestial.night+.1*storm;
  gust.value=storm;
  const quality=scene.userData.quality021c;
  if(quality){
   points.setDrawRange(0,Math.round(248*quality.particles));
   mist.count=Math.min(mist.instanceMatrix.count,Math.round(25*quality.mist));
   amount.value*=Math.max(1,quality.mist);
  }
  dust.visible=celestial.night>.04||season.snow>.05||storm>.05;
  mist.visible=amount.value>.01;
  if(!mist.visible)return;
  const x=Math.floor(focus.x/8),z=Math.floor(focus.z/8);
  if(key===100*x+z)return;
  key=100*x+z;let n=0;
  for(let i=x-2;i<=x+2;i++)for(let j=z-2;j<=z+2;j++){
   const X=i*8+2*sin(i*7+j),Z=j*8+2*Math.cos(i+3*j);
   const base=air?.weatherEnabled?ground(X,Z):floor(X,Z)
   mist.setMatrixAt(n++,transform.makeTranslation(X,Math.max(.15,base)+.72,Z));
  }
  mist.instanceMatrix.needsUpdate=true
 }
}
const sin=Math.sin;
