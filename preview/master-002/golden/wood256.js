import {meadow} from './meadow256.js';
import * as T from '../foundation/vendor/three.module.min.js';
import {rng,clamp,sin,cos,hypot,PI,floor,gap as originalGap} from './land.js';
import {gap} from './land251.js';
import {floor as newFloor} from './terrain255.js';
import {project,village} from './layout251.js';
import {outerWood} from './forest255.js';
// Alpha-tested brush atlas. Each crown is built in depth, never a flattened scene.
function atlas(){
 const c=document.createElement('canvas'),s=c.getContext('2d'),rand=rng(78453);c.width=2048;c.height=1024;
 function oval(x,y,r,h,tilt,fill){
  s.beginPath();s.ellipse(x,y,r,h,tilt,0,6.284);s.fillStyle=fill;s.fill()
 }
 function tuft(x,y,r,k,p){
  const g=s.createLinearGradient(x,y-r*.8,x,y+r*.6);
  g.addColorStop(0,'rgb('+[k*1.14,k*1.18,k].join(',')+')');g.addColorStop(1,'rgb('+[k*.6,k*.72,k*.74].join(',')+')');
  oval(x,y,r,r*.73,0,g);
  for(let i=0;i<32;i++){
   const a=rand()*6.28,dist=.67+rand()*.32,u=x+dist*r*cos(a),v=y+dist*r*.69*sin(a);
   oval(u,v,r*(.105+rand()*.16),r*(.09+rand()*.097),a,g)
  }
  for(let i=0;i<65;i++){
   const a=rand()*6.28,d=Math.sqrt(rand()),u=x+d*r*cos(a),v=y+d*r*.72*sin(a);
   oval(u,v,r*(.025+rand()*.088),r*.035,a*.6,p&&i%5===0?'#ffecca91':i%3?'#ffffdd31':'#16143e20')
  }
 }
 for(let i=0;i<8;i++){
  s.save();s.translate((i%4)*512,Math.floor(i/4)*512);s.beginPath();s.rect(0,0,512,512);s.clip();
  if(i<2){
   for(let j=0;j<7;j++){
    const y=418-j*48,w=(203-j*25)*(i?.85:1),v=130+j*13;
    for(let b=0;b<2;b++){
     const grad=s.createLinearGradient(0,y-131,0,y+54);
     grad.addColorStop(0,'#2c3c4d');grad.addColorStop(.7,'#8e9f8b');grad.addColorStop(1,'#c7c795');
     s.fillStyle=grad;s.beginPath();s.moveTo(256,y-117);
     for(let q=-14;q<=14;q++){
      const u=q/14,ex=256+u*w,ey=y+(rand()-.5)*35+24*Math.abs(u)+b*14;
      s.quadraticCurveTo(ex-8,ey-23,ex,ey);s.lineTo(ex+3,ey-18)
     }
     s.closePath();s.fill();
     for(let q=0;q<170;q++){
      const u=rand()*2-1,ex=256+u*w,ey=y+20*Math.abs(u)-rand()*55*(1-Math.abs(u));
      oval(ex,ey,4+12*rand(),1+rand()*3,u<0?-.75:.75,q%3?'#fffbd526':'#142c4e35')
     }
    }
   }
  }else if(i<=4){
   tuft(256,246,191,124,i===4);
   for(let l=0;l<4;l++){
    const count=[5,4,3,2][l];
    for(let j=0;j<count;j++)tuft(256+(j-(count-1)*.5)*75+rand()*25-12,348-l*75+rand()*41-20,62+rand()*34,137+l*23+rand()*28,i===4);
   }
  }else if(i===5||i===6){
   for(let j=0;j<11;j++){
    const u=rand()*2-1,x=256+u*137,y=90+240*rand(),dx=u*(25+rand()*57);
    const g=s.createLinearGradient(0,y,0,480);g.addColorStop(0,'#fffada');g.addColorStop(1,'#838c63');
    s.fillStyle=g;s.beginPath();const bottom=399+rand()*99;s.moveTo(x,bottom);s.quadraticCurveTo(x,y+47,x+dx,y);
    s.quadraticCurveTo(x+31,y+91,x+10+15*rand(),bottom);s.fill();
    if(i===6&&j%4===0){for(let k=0;k<5;k++)oval(x+dx+cos(k*1.257)*19,y+sin(k*1.257)*19,18,14,k*1.257,'#ffe6b1');oval(x+dx,y,12,12,0,'#dc7638')}
   }
  }else{
   for(let j=0;j<6;j++){
    const a=PI*(j/5-.5)*.83+rand()*.23;
    for(let l=0;l<12;l++){
     const t=l/12,x=256+sin(a)*t*222,y=473-(315+rand()*80)*t*cos(a*.8),r=(1-t)*36+8;
     for(let side of [-1,1])oval(x+side*r*.6,y,r,9,side*-.6,'#cfdfad')
    }
   }
  }
  s.restore()
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
}
export function grow(scene,U){
 const rand=rng(219),trees=[],rows=[];
 function leaf(x,y,z,w,h,kind,tint,motion){rows.push([x,y,z,w,h,kind,tint,motion])}
 function tree(x,z,h,spruce,bloom){
  const y=floor(x,z);trees.push([x,z,h]);
  const c=spruce?[0x428477,0x33786e,0x53886c,0x558a73]:bloom?[0xffb193,0xf5ada2]:[0x76ad67,0x96b95d,0x5da879,0x8db960];
  const tint=c[Math.floor(rand()*c.length)];
  if(spruce){
   leaf(x,y+.052*h,z,h*.78,h,rand()>.5?0:1,tint,.018);
   for(let j=0;j<4;j++){const a=j*1.57+rand();leaf(x+h*.122*cos(a),y+.126*h,z+h*.122*sin(a),h*.44,h*(.45+.23*rand()),1,tint,.026)}
  }else{
   for(let j=0;j<6;j++){
    const a=j*1.257,r=j===5?0:h*.208;
    leaf(x+r*cos(a),y+h*(j===5?.49:.27+.13*rand()),z+r*sin(a),h*.63,h*.61,bloom?4:2+j%2,tint,.018)
   }
  }
 }
 for(let i=0;i<4600;i++){
  const x=-21+rand()*58,z=-21+rand()*62,d=hypot(x,z-1.6);
  if(d<5.4||originalGap(x,z)<2.13||hypot(x-22,z-25)<8||trees.some(([u,v])=>(u-x)**2+(v-z)**2<6.1))continue;
  if((x> -3.1&&x<3.6&&z>2&&z<13)||x>4.5&&x<11.5&&z>-1&&z<4.2)continue;
  const h=3.1+rand()*3.2+clamp((-z-3)/7)*2;
  tree(x,z,h,rand()<.61,rand()<.16)
 }
 for(let j=0;j<6700;j++){
  const x=rand()*42-11,z=rand()*45-10,d=hypot(x,z-2.1),f=originalGap(x,z);
  if(f<.84||d<2.2||hypot(x-22,z-25)<6||x<2.6&&x>-2.6&&z<3.5&&z>-2.2)continue;
  const y=floor(x,z),size=.28+rand()*.47,k=rand(),border=f<2||d<5;
  if(k<.22&&!border&&hypot(x-7.85,z-1.72)>2.7)leaf(x,y-.16,z,size*2.35,size*1.94,2,rand()<.5?0x5e9554:0x78a151,.026);
  else leaf(x,y-.023,z,size*1.3,size*(.52+rand()*.48),k<.33?7:k>.89?6:5,k>.89?0xffdda1:rand()>.5?0x98c653:0x82b662,.14)
 }
 for(let i=0;i<580;i++){
  const x=-5+rand()*10,z=-2+rand()*10,d=originalGap(x,z);
  if(d<.74||hypot(x,z-2.7)<1.9||absCabin(x,z))continue;
  leaf(x,floor(x,z)-.028,z,.24+rand()*.46,.2+rand()*.26,i%5?5:6,i%5?0xbcd765:i%3?0xffcc88:0xff9f88,.11)
 }
 // Remap only the existing spatial presentation; preserve authored crown shapes.
 for(const a of rows){const [x,y,z]=a,[X,Z]=project(x,z);a[0]=X;a[2]=Z;a[1]=newFloor(X,Z)+y-floor(x,z)}
 for(const a of trees){const [X,Z]=project(a[0],a[1]);a[0]=X;a[1]=Z}
 // Remove trees whose projected crowns occupy the new route or village.
 const keep=(x,z)=>gap(x,z)>2.35&&hypot(x-village[0],z-village[1])>12;
 for(let i=trees.length-1;i>=0;i--)if(trees[i][1]>9&&!keep(trees[i][0],trees[i][1]))trees.splice(i,1);
 for(let i=rows.length-1;i>=0;i--){const a=rows[i];if(a[2]>9&&(a[5]<5?!keep(a[0],a[2]):gap(a[0],a[2])<.95||hypot(a[0]-village[0],a[2]-village[1])<10))rows.splice(i,1)}
 // Supplement the stretched forest buffer with the same atlas, not new materials.
 const extra=rng(25171);
 for(let i=0,n=0;i<1400&&n<95;i++){
  const x=-12+extra()*46,z=10+extra()*32;
  if(!keep(x,z)||trees.some(([u,v])=>(u-x)**2+(v-z)**2<7.8))continue;
  const h=3.4+extra()*2.9,y=newFloor(x,z),tint=extra()>.5?0x76ad67:0x53886c;
  trees.push([x,z,h]);for(let j=0;j<5;j++){const a=j*1.257,rad=j===4?0:h*.18;leaf(x+rad*cos(a),y+h*(j===4?.5:.31),z+rad*sin(a),h*.63,h*.61,2+j%2,tint,.018)}n++;
 }
 const air=scene.userData.atmosphere021c
 U.crownFalloff={value:0}
 U.groveSeasons={value:Number(!!air?.seasonsEnabled)}
 if(air?.lightEnabled)U.groveFog=air.haze
 if(air?.weatherEnabled)U.groveWind=air.breeze
 const map=atlas(),mat=new T.ShaderMaterial({uniforms:{...U,atlas:{value:map}},alphaToCoverage:true,side:T.DoubleSide,
 vertexShader:`
 uniform float crownFalloff; uniform float groveSeasons; uniform vec4 groveWind; uniform vec2 groveFog; uniform float tick,night,range;uniform vec3 focus;uniform vec4 season;
 attribute vec3 base,ink;attribute vec4 kind;varying vec3 tint;varying vec2 tile;varying float fog;
 void main(){
  float i=kind.z;
  tile=(vec2(mod(i,4.),1.-floor(i/4.))+.006+uv*.988)/vec2(4.,2.);
  vec3 p=base;
  vec3 ray=cameraPosition-focus;
  float t=clamp(dot(p.xz-focus.xz,ray.xz)/max(.01,dot(ray.xz,ray.xz)),0.,1.);
  vec3 at=focus+ray*t;
  float hiding=(1.-smoothstep(1.75,4.4,length(at.xz-p.xz)))*smoothstep(.0,.26,t)*(1.-smoothstep(p.y+kind.y*.68,p.y+kind.y+1.5,at.y));
  float h=kind.y*(1.-hiding*.997);
  // A negative motion code marks an outer-ring subsidiary brush stroke.
  // Keep the principal silhouette while its secondary leaves ease away.
  if(kind.w<0.)h*=1.-smoothstep(crownFalloff-9.,crownFalloff,length(base.xz-focus.xz));
  float nearLod=1.-smoothstep(15.,43.,length(cameraPosition-p));
  if(i>4.5)h*=(1.-smoothstep(range+10.,range+20.,length(cameraPosition-p)))* (.61+.39*nearLod)*(1.-season.w*.42);
  vec3 right=normalize(vec3(ray.z,0.,-ray.x));
  p+=right*kind.x*(uv.x-.5)*(i<4.5?h/kind.y:.5+.5*h/kind.y);
  p.y+=uv.y*h;
  if(i<4.5)p.y-=kind.y*.89*hiding;
  if(i<1.5)p.xz+=normalize(ray.xz)*h*.076;
  float overhead=smoothstep(.62,1.,normalize(ray).y);
  p.xz-=normalize(ray.xz)*h*(uv.y*(i>4.5?.6:i<1.5?.04:.15)+overhead*(uv.y-.47)*.76);
  p.x+=sin(tick*1.54+base.x*.93+base.z*.6)*h*abs(kind.w)*uv.y;
  p.xz+=groveWind.xy*sin(tick*1.63+base.x*.16+base.z*.41)*abs(kind.w)*h*uv.y*uv.y*1.3;
  vec3 hue=ink*(1.-.085*groveWind.w);
  float f=i<1.5?.22:i>4.5?.58:1.;
  float red=fract(sin(dot(floor(base.xz),vec2(12.,37.)))*425.7);
  hue=mix(hue,vec3(.98,.44-.31*red,.065),season.z*f);
  hue=mix(hue,vec3(.86,.43,.48),season.x*float(i>1.5&&i<4.5&&red>.66));
  if(groveSeasons>.5){
   float broad=step(1.5,i)*(1.-step(4.5,i));
   hue=mix(hue,vec3(.28,.65,.14),.32*season.x*broad*(1.-step(.66,red)));
   hue=mix(hue,vec3(1.,.72,.66),season.x*broad*step(.81,red)*smoothstep(.28,.77,uv.y));
   hue=mix(hue,mix(vec3(.94,.49,.038),vec3(.51,.053,.025),red),broad*season.z*.71);
  }
  hue=mix(hue,vec3(1.,1.16,1.3),season.w*(.59+.4*uv.y));
  if(groveSeasons>.5){
   float branch=1.-step(1.5,i);
   float rim=smoothstep(.35,.8,fract(uv.y*5.7+.23*abs(uv.x-.5)));
   hue=mix(hue,vec3(.31,.52,.52),branch*season.w*(1.-rim)*.32);
  }
  tint=hue*mix(.77,1.68,uv.y)*mix(vec3(1.),vec3(.115,.19,.33),night);
  vec4 v=viewMatrix*vec4(p,1.);
  fog=groveFog.y>0.?smoothstep(groveFog.x,groveFog.y,-v.z):smoothstep(range*.76+2.,range+23.,-v.z);
  if(groveFog.y>0.)tint*=vec3(1.+night*.26,1.+night*.18,1.+night*.11);
  gl_Position=projectionMatrix*v;
 }`,
 fragmentShader:`
 uniform sampler2D atlas;uniform vec3 haze;varying vec2 tile;varying vec3 tint;varying float fog;
 void main(){
  vec4 c=texture2D(atlas,tile);
  if(c.a<.32)discard;
  gl_FragColor=vec4(mix(c.rgb*tint*1.39,haze,fog),smoothstep(.29,.64,c.a));
  #include <colorspace_fragment>
 }`});
 if(scene.userData.continuity)scene.userData.canopy021c=mat;
 // Spatial groups, fixed GPU buffers and view-frustum culling.
 const buckets=new Map();
 for(const a of rows){const key=Math.floor(a[0]/13)+100*Math.floor(a[2]/13);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(a)}
 function cards(group){
  const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry()),bases=[],kinds=[],colors=[],box=new T.Box3();
  for(const [x,y,z,w,h,i,tint,motion] of group){
   bases.push(x,y,z);kinds.push(w,h,i,motion);colors.push(...new T.Color(tint).toArray());box.expandByPoint(new T.Vector3(x,y,z))
  }
  for(const [n,a,m] of [['base',bases,3],['kind',kinds,4],['ink',colors,3]])g.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(a),m));
  g.instanceCount=group.length;g.boundingSphere=box.expandByScalar(6).getBoundingSphere(new T.Sphere());scene.add(new T.Mesh(g,mat))
 }
 for(const group of buckets.values())cards(group)
 // Local landmark groups use the same paint, depth and camera fade as the cottage.
 trees.cluster=group=>{if(group.length)cards(group)};
 trees.garden=meadow(scene,U,mat,trees);trees.updateOuter=outerWood(scene,mat);
 return trees
}
const absCabin=(x,z)=>Math.abs(x)<2.2&&z<2.28&&z> -2.44;
