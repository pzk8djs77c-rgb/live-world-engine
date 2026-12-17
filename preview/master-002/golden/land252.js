import * as T from '../foundation/vendor/three.module.min.js';
import {trail} from '../foundation/grove242/path.js';
import {project,unproject,projectPath,distance,roadLocal,lanesLocal,village} from './layout252.js';
import {market,center} from './stations252.js';
export const {sin,cos,hypot,PI,max,min,abs,atan2}=Math;
export const clamp=(n,a=0,b=1)=>max(a,min(b,n)), smooth=u=>(u=clamp(u),u*u*(3-2*u));
export function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
// Local east / south, origin at the existing witch house (16,-87).
export const way=projectPath(trail.map(([x,z])=>[x-16,z+87]).slice(1));
export const mainRoad=projectPath(roadLocal),lanes=lanesLocal.map(projectPath);
export function gap(x,z){return Math.min(distance(x,z,way),distance(x,z,mainRoad),...lanes.map(p=>distance(x,z,p)))}
function relief(x,z){
 const [ox,oz]=unproject(x,z);
 const h=2.43+.87*smooth((oz-6)/17);
 const wild=1.6*sin(.29*x+.4)*cos(.22*z)+.61*sin(.49*z+x*.16)+.34*sin(x*.93-z*.33)+.17*cos(z*1.1+x*.69);
 const ridge=1.4+3*smooth((-z-3)/10)+1.55*sin(.16*x+.22*z);
 const blend=smooth((hypot(x,z-1.6)-5)/5)*smooth((gap(x,z)-1.9)/4.3)*smooth((hypot(x-village[0],z-village[1])-12)/5);
 const meadow=smooth((hypot(x-7.85,z-1.72)-3.28)/3.18);
 return h+blend*(meadow*(wild+ridge)+(1-meadow)*.14)
}
const step=.65,NX=125,NZ=145,x0=-32.5,z0=-26,heights=new Float32Array(NX*NZ);
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)heights[j*NX+i]=relief(x0+i*step,z0+j*step);
export function floor(x,z){
 const u=clamp((x-x0)/step,0,NX-1.00001),v=clamp((z-z0)/step,0,NZ-1.00001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*NX+i;
 const l=heights[k+1],m=heights[k+NX];
 return a+b<=1?heights[k]*(1-a-b)+l*a+m*b:heights[k+NX+1]*(a+b-1)+l*(1-b)+m*(1-a)
}
export function geometry(blockX,blockZ){
 const pts=[],uv=[],ids=[];
 const sx=(NX-1)/4,sz=(NZ-1)/4;
 for(let a=0;a<=sz;a++)for(let b=0;b<=sx;b++){
  const i=b+blockX*sx,j=a+blockZ*sz,k=pts.length/3;
  pts.push(x0+step*i,heights[j*NX+i],z0+step*j);uv.push(i/(NX-1),j/(NZ-1));
  if(a&&b)ids.push(k-sx-2,k-1,k-sx-1,k-sx-1,k-1,k)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);
 // Same centred normal on both sides of every tile boundary.
 const normals=[],normal=new T.Vector3();
 for(let k=0;k<pts.length;k+=3){
  const x=pts[k],z=pts[k+2];
  normal.set(floor(x-step,z)-floor(x+step,z),step*2,floor(x,z-step)-floor(x,z+step)).normalize();
  normals.push(normal.x,normal.y,normal.z)
 }
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.computeBoundingBox();return g
}
export function paint(trees,objects){
 const rnd=rng(473),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');canvas.width=1792;canvas.height=2048;
 ctx.scale(canvas.width/((NX-1)*step),canvas.height/((NZ-1)*step));ctx.translate(-x0,-z0);
 function dot(x,z,w,h,color,angle=0){ctx.beginPath();ctx.ellipse(x,z,w,h,angle,0,6.284);ctx.fillStyle=color;ctx.fill()}
 function stain(x,z,w,color){
  const g=ctx.createRadialGradient(x,z,0,x,z,w);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');ctx.fillStyle=g;ctx.fillRect(x-w,z-w,w*2,w*2)
 }
 ctx.fillStyle='#387164';ctx.fillRect(x0,z0,(NX-1)*step,(NZ-1)*step);
 for(const [x,z,r,c] of [[0,2,14,'#89b264'],[1,3,7,'#b4ce71'],[village[0],village[1],18,'#b7be72']])stain(x,z,r,c);
 for(let i=0;i<2100;i++)stain(-22+64*rnd(),-22+64*rnd(),.5+rnd()*3,i%3?'#98c55641':'#19484956');
 function path(w,c,points){
  ctx.beginPath();ctx.moveTo(...points[0]);for(const q of points.slice(1))ctx.lineTo(...q);
  ctx.lineJoin=ctx.lineCap='round';ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()
 }
 for(let i=24;i>0;i--){const c=i>10?'#acc55b1e':i>6?'#ceb26456':i>2?'#e1ba7e80':'#f1cc93aa';
  path(1+i*.154,c,way);path(1.7+i*.17,c,mainRoad);for(const l of lanes)path(1.2+i*.14,c,l);
  path(1+i*.154,c,[[-.25,2.1],[-.35,3.6],[.65,4.65]]);
 }
 // A modest common, painted into the ground rather than floating geometry.
 stain(center[0],center[1],3.4,'#c7ae79c7');
 stain(market[0],market[1],3.7,'#c9b481d9');
 const yardRng=rng(252);
 for(const [X,Z,R] of [[...center,2.1],[...market,2.75]]){
  for(let i=0;i<96;i++){
   const a=yardRng()*6.283,r=R*Math.sqrt(yardRng()),x=X+r*cos(a),z=Z+r*sin(a),w=.05+yardRng()*.16;
   dot(x,z,w,w*.64,i%3?'#a38c6855':'#f3d9a577',a);
  }
 }
 for(let i=0;i<22000;i++){
  const [x,z]=project(-9+rnd()*40,-6+rnd()*40),d=gap(x,z),r=.012+rnd()**3*.165;
  dot(x,z,r,r*(.3+rnd()*.5),d<.8?(i%2?'#b97f4b51':'#ffeba977'):(i%3?'#ecf58632':'#123f3624'),rnd()*3)
 }
 for(let i=0;i<350;i++){
  const j=1+Math.floor(rnd()*(way.length-1)),p=way[j-1],q=way[j],u=rnd(),x=p[0]*(1-u)+q[0]*u+rnd()*1.8-.9,z=p[1]*(1-u)+q[1]*u+rnd()*1.4-.7;
  const r=.028+.124*rnd(),a=rnd()*3;dot(x,z,r,r*.61,'#aa785f82',a);dot(x,z-.024,r,r*.61,'#ffdea084',a)
 }
 for(const [x,z,h] of trees){stain(x-.54,z-.65,h*.76,'#11393487');stain(x,z,h*.36,'#102732aa')}
 for(const [x,z,r] of objects)stain(x,z,r,'#382733b9');
 for(let i=0;i<120;i++)stain(-5+10*rnd(),-2+10*rnd(),.12+rnd()*.68,'#fff6a32d');
 const map=new T.CanvasTexture(canvas);map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
