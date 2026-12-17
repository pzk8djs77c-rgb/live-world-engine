import * as T from '../foundation/vendor/three.module.min.js';
import {rng,PI,sin,cos,floor} from './land.js';
// Perched brass crescent, faceted blown glass, rose vines. All fused with the cottage.
export function charms(point,ids,limb){
 const rnd=rng(206);
 const band=(l,k)=>ids.push(l,l+1,k,k,l+1,k+1);
 function lantern(x,y,z,r){
  const n=6;
  limb(x,y-.12,z,.006,.56,0,0,.009,0x684337);
  let prev;
  for(const [w,h,glass] of [[.06,-1.69,0],[.41,-1.26,0],[.8,-1.17,0],[1,.49,1],[1.22,.58,0],[.37,1.32,0],[0,1.53,0]]){
   const ring=[];
   for(let i=0;i<=n;i++){
    const a=2*PI*i/n;
    ring.push(point(x+r*w*sin(a),y+r*h,z+r*w*cos(a),glass?0xffbe56:0xb66b2b,glass?1:.86+.12*cos(a),glass?2:0));
    if(i&&prev)ids.push(prev[i-1],prev[i],ring[i],ring[i],ring[i-1],prev[i-1])
   }
   prev=ring
  }
 }
 for(const side of [-1,1]){
  const x=side*1.41;
  lantern(x,3.89,2.02,.148);
  for(let i=0;i<4;i++){
   const Y=4.46+i*.61;
   const X=side*(1.85-.15*i);
   for(let j=0;j<27;j++){
    const k=j/27,x=X+side*(.21*cos(k*4)-k*(.54+.38*i)),y=Y+.33*sin(k*4)-.39*k,z=1.89+.065*sin(k*6);
    const flower=j%8===1;
    const c=flower?0xff9578:j%2?0x438456:0x719d49;
    const a=sin(j*3.47)*1.3,dx=.096*cos(a),dy=.137*sin(a);
    const b=point(x,y,z,c,.45);
    point(x+dy,y-dx,z+.076,c,.95);point(x-dy,y+dx,z+.087,c,1.22);
    point(x+dx*1.8,y+dy*1.8,z+.04,c,1.2);point(x+dx,y+dy,z+.117,c,1);
    ids.push(b,b+1,b+4,b,b+4,b+2,b+1,b+3,b+4,b+2,b+4,b+3)
   }
  }
 }
 const gold=0xffbc53;
 limb(0,8.35,2.12,.032,.91,0,0,.022,0xd19340);
 for(let i=0;i<=26;i++){
  const t=i/26,a=2.16*(2*t-1);
  const k=point(-.35*cos(a),9.28+.35*sin(a),2.13,gold,1,2);
  point(-.35*cos(a)+.149*sin(t*PI),9.28+.35*sin(a),2.13,gold,1,2);
  if(i)band(k-2,k)
 }
 for(let i=0;i<15;i++){
  const t=i/14,x=.09+.51*sin(i*7.5),z=2.1+t*2.9,y=floor(x,z),r=.064+rnd()*.23;
  if((x-.52)**2+(z-3.8)**2<.41)continue;
  const b=point(x,y+.046,z,0xe1bb93);
  for(let j=0;j<=7;j++){
   const a=j*6.283/7,u=.87+rnd()*.24;
   point(x+r*sin(a)*u,y-.012,z+r*.61*cos(a)*u,0xc3a080);
   if(j)ids.push(b,b+j,b+j+1)
  }
 }
}
// A single soft additive pass for wisps, embers and lantern spill.
export function embers(scene,U){
 const rnd=rng(775),pts=[],attrs=[];
 function sprite(x,y,z,w,style){pts.push(x,y,z);attrs.push(w,style,rnd())}
 for(const side of [-1,1])sprite(side*1.41,3.91,2.1,1.28,0);
 sprite(0,6.9,1.88,1.63,0);sprite(.52,3.22,3.8,1.12,2);
 for(let i=0;i<57;i++){
  const x=rnd()*12-6,z=rnd()*10;
  sprite(x,floor(x,z)+.39+rnd()*1.8,z,.055+rnd()*.105,1)
 }
 for(let i=0;i<13;i++)sprite(-.66,8.6,-1.32,.83,3);
 for(let i=0;i<14;i++)sprite(.5+rnd()*.31-.15,3.15,3.8+rnd()*.24-.12,.067+rnd()*.097,4);
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry());
 for(const [k,a] of [['base',pts],['particle',attrs]])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(a),3));
 g.instanceCount=pts.length/3;g.boundingSphere=new T.Sphere(new T.Vector3(0,5,4),11);
 const m=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
 uniform float tick,night;
 attribute vec3 base,particle;varying vec4 dye;varying vec2 coord;
 void main(){
  float i=particle.y,t=tick+particle.z*58.,r=particle.x;
  vec3 p=base;coord=uv*2.-1.;
  dye=vec4(1.,.51,.13,.29+night*.49);
  if(i==1.){p.x+=.43*sin(t*.71);p.y+=.21*cos(t);dye=vec4(1.,.87,.28,(.5+.5*cos(t*2.3))*(.4+night));}
  if(i==2.)dye=vec4(.05,1.,.79,.32+.1*cos(t*3.));
  if(i>=3.){
   float u=fract(t*(i==3.?.24:.74));
   p.y+=u*(i==3.?3.:1.09);
   p.x+=u*(i==3.?1.6:.16)+.09*sin(t*2.);
   r*=.59+u*1.71;
   dye=i==3.?vec4(1.,.91,.83,.14*sin(u*3.14)):vec4(.47,1.,.76,.81*sin(u*3.14));
  }
  vec4 v=viewMatrix*vec4(p,1.);v.xy+=position.xy*r;gl_Position=projectionMatrix*v;
 }`,fragmentShader:`
 varying vec4 dye;varying vec2 coord;
 void main(){float a=max(0.,1.-length(coord));gl_FragColor=vec4(dye.rgb,dye.a*a*a);}
 `});scene.add(new T.Mesh(g,m))
}
