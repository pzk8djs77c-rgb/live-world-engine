import * as T from '../foundation/vendor/three.module.min.js';
import {rng,PI,sin,cos,floor} from './land.js';
// Perched brass crescent, faceted blown glass, rose vines. All fused with the cottage.
export function charms(point,ids,limb,lift=0){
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
  if(!lift)lantern(x,3.89,2.02,.148);
  spriteVine(side);
 }
 function spriteVine(side){
  for(let i=0;i<4;i++){
   let last;
   for(let j=0;j<20;j++){
    const t=j/19,z=1.94+.08*cos(t*5+i)+.04*rnd();
    const x=side*([1.78,1.88,1.63,1.76][i]-t*[.66,.08,1.25,1.64][i]+.096*sin(6*t+i));
    const y=lift+[4.51,4.51,5.75,6.32][i]+[.09*sin(5*t),1.29*t,.25*sin(5*t),.55*sin(4*t)][i]+.06*rnd();
    if(last)limb(...last,.014,y-last[1],x-last[0],z-last[2],.013,0x557039,4);
    last=[x,y,z];
    const flower=rnd()<.13;
    for(let n=0;n<(flower?5:1);n++){
     const a=flower?n*1.257:j*2.39+2*rnd(),size=flower?.065:.077+rnd()*.068;
     const c=flower?(n%2?0xff8278:0xffb276):j%2?0x4c925f:0x84a647;
     const along=sin(a)*size,up=cos(a)*size;
     const b=point(x,y,z,c,.55,flower?0:3);
     for(const [u,v,w] of [[.25,.49,.038],[.82,.52,.056],[1.37,0,.048],[.82,-.52,.056],[.25,-.49,.038],[.66,0,.084]])point(x+along*u+up*v,y+up*u-along*v,z+w,c,.85+.3*u,flower?0:3);
     for(let k=0;k<6;k++)ids.push(b+k,b+6,b+(k+1)%6)
    }
   }
  }
 }
 const gold=0xffbc53;
 limb(0,lift+8.35,2.12,.032,.91,0,0,.022,0xd19340);
 for(let i=0;i<=26;i++){
  const t=i/26,a=2.16*(2*t-1);
  const k=point(-.35*cos(a),lift+9.28+.35*sin(a),2.13,gold,1,2);
  point(-.35*cos(a)+.149*sin(t*PI),lift+9.28+.35*sin(a),2.13,gold,1,2);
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
export function embers(scene,U,lift=0){
 const rnd=rng(775),pts=[],attrs=[];
 function sprite(x,y,z,w,style){pts.push(x,y,z);attrs.push(w,style,rnd())}
 for(const side of [-1,1])sprite(side*(lift?1.29:1.41),lift?4.22:3.91,lift?1.89:2.1,1.28,0);
 for(const s of [-1,1])sprite(.88*s,lift+5.06,2.11,1.57,0);
 sprite(0,lift+6.9,1.88,1.63,0);sprite(.52,3.22,3.8,1.12,2);
 for(let i=0;i<57;i++){
  const x=rnd()*12-6,z=rnd()*10;
  sprite(x,floor(x,z)+.39+rnd()*1.8,z,.055+rnd()*.105,1)
 }
 for(let i=0;i<13;i++)sprite(-.66,lift+8.6,-1.32,.83,3);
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
