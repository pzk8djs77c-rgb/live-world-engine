import * as T from '../vendor/three.module.min.js';
import {surface} from '../wilds242.js?r=242b';
const {sin,cos,PI}=Math;
export function slate(scene){
 const y=surface(16,-87),pos=[],colors=[],idx=[],c=new T.Color();
 function point(a,t,out,col,k){
  const u=t/12, r=2.86*Math.pow(Math.max(.001,1-u),1.51)+out+.09*cos(a*3+u*3)*(1-u);
  pos.push(16+r*sin(a)-u*u*(.66+u*.44),y+2.35+3.75*u+(.15*cos(3*a)-.06*cos(5*a))*(1-u),-87+r*.78*cos(a));
  c.set(col).multiplyScalar(k*(.88+.23*cos(a+.83)));colors.push(c.r,c.g,c.b)
 }
 // Each individually curved tile has an overlapping lip and a darker bevel.
 for(let j=0;j<12;j++){
  const n=Math.max(8,Math.floor(34*(1-j/13))),h=PI/n;
  for(let i=0;i<n;i++){
   const a=(2*i+(j%2))*h,shade=[0x336578,0x395c76,0x38677a,0x477387,0x415c77,0x42697c][(i*17+j*11+i*j)%6];
   for(let l=0;l<4;l++)for(let q=-2;q<=2;q++){
    const b=pos.length/3,edge=.04*q*q;
    point(a+q*h*.505,j+[edge-.16,edge-.19,edge+.02,1.21][l],[.009,.122,.106,-.013][l],l===0?0x282639:shade,[.44,1.22,1,.65][l]*(1-.033*q*q));
    if(q>-2&&l)idx.push(b,b-1,b-6,b,b-6,b-5)
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals();
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 m.layers.set(1);scene.add(m);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
 for(const [a,v] of [[0,1],[.12,.66],[.33,.27],[.73,.049],[1,0]])g.addColorStop(a,'rgba(255,255,255,'+v+')');
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
 const map=new T.CanvasTexture(canvas),glows=[];
 for(const [x,h,z,r,color] of [[-1.08,1.46,1.67,2.2,0xff983b],[1.08,1.46,1.67,2.2,0xff983b],[0,2.06,1.99,1.83,0xffb447],[.35,.8,3.12,1.56,0x46f9c8],[-1.67,.43,2.37,1,0xff8e32],[1.67,.43,2.37,1,0xff8e32],[-3.13,1.52,4.52,1.72,0xff9839],[2.43,1.52,4.4,1.72,0xff9842]]){
  const s=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  s.position.set(16+x,surface(16+x,-87+z)+h,-87+z);s.scale.setScalar(r);s.layers.set(1);scene.add(s);glows.push(s);
 }
 // A single, depth-tested wisp with overlapping lobes, dispersed by the prevailing wind.
 const plume=new T.BufferGeometry(),puffs=new Float32Array(11*3);
 plume.setAttribute('position',new T.BufferAttribute(puffs,3));
 const smoke=new T.Points(plume,new T.PointsMaterial({map,color:0xfff4db,size:1.04,transparent:true,opacity:.32,depthWrite:false}));
 smoke.layers.set(1);smoke.frustumCulled=false;scene.add(smoke);
 const dust=new T.BufferGeometry(),dots=new Float32Array(81);
 dust.setAttribute('position',new T.BufferAttribute(dots,3));
 const flies=new T.Points(dust,new T.PointsMaterial({map,color:0xffe979,size:.24,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
 flies.layers.set(1);flies.frustumCulled=false;scene.add(flies);
 return (time,night,near,winter)=>{
  smoke.visible=m.visible=near;
  if(near){
   for(let j=0;j<11;j++){
    const u=(time*.286+j/11)%1;
    puffs[j*3]=17.37+u*(.59+.24*sin(time*1.85-u*6))+.41*u*u;
    puffs[j*3+1]=y+5.04+1.12*u+.94*u*u;
    puffs[j*3+2]=-87.32+.18*u*cos(time-u*5)
   }
   plume.attributes.position.needsUpdate=true;
   smoke.material.opacity=.32-.18*night
  }
  m.material.color.setRGB(1+.48*night+1.2*winter,1+.48*night+.82*winter,1+.54*night+.69*winter);
  for(const s of glows){s.visible=near;s.material.opacity=.13+.63*night+.04*sin(time*6+s.position.x)}
  flies.visible=near&&night>.07&&winter<.6;
  if(flies.visible){
   for(let i=0;i<27;i++){
    dots[i*3]=16+5.4*sin(i*2.39+time*.063);dots[i*3+1]=y+1.39+.72*sin(i+time*.74);dots[i*3+2]=-85+3.7*cos(i*13.4+time*.1)
   }
   dust.attributes.position.needsUpdate=true;flies.material.opacity=night*.86
  }
 }
}
