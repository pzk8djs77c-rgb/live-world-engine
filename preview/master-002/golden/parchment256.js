import {doorPaths,roundBends,districts270} from './placement270.js';
// One red-channel coverage atlas, shared by the brush scatter and footpath shader.
// Sample the geographic paths after projection so curved walks follow the traveller.
import * as T from '../foundation/vendor/three.module.min.js';
import {rng,clamp,smooth} from './land252.js';
import {line,world,local,roads,trails,limits,districts} from './world255.js';
import {generateCell} from './forest255.js';
import {coreLayout,regionalLayout} from './regional-layout255.js';
import {lots} from './layout252.js';
const {floor,min,max,hypot,sin,cos}=Math;
export const centres=[[-6,1],[38,-62],[-26,54],[81,-10]].map(p=>world(...p));
const contact=[],cache=new Map();
export function stand(i,j){
 const key=i+100*j;
 if(!cache.has(key)){
  if(cache.size>=128)cache.delete(cache.keys().next().value);
  cache.set(key,generateCell(i,j));
 }
 return cache.get(key);
}
// Spanning neighbours avoid discontinuities in diffuse canopy shade at tile edges.
export function nearby(x,z){
 const [a,b]=local(x,z),i=floor(a/18),j=floor(b/18),u=a-18*i,v=b-18*j;
 const list=[];
 for(let m=i-(u<7);m<=i+(u>11);m++)for(let n=j-(v<7);n<=j+(v>11);n++)list.push(...stand(m,n).trees);
 return list
}
export function occlusion(x,z){
 let d=0;
 for(const t of nearby(x,z)){
  let u=(x-t.x-.74),v=(z-t.z+.62);
  const c=max(0,1-(u*u+v*v)/(.52*t.h*t.h));d+=c*c*.54;
 }
 for(const [a,b,w,h] of contact){
  if(Math.abs(x-a)>w||Math.abs(z-b)>h)continue;
  d+=max(0,1-((x-a)/w)**2-((z-b)/h)**2)*.86;
 }
 return min(.78,d)
}
let mask;
const W=1536,H=2048,sx=W/(limits[2]-limits[0]+32),sz=H/(limits[3]-limits[1]+32),X=limits[0]-16,Z=limits[1]-16;
export function track(x,z){
 const i=floor((x-X)*sx),j=floor((z-Z)*sz);
 return i<0||j<0||i>=W||j>=H?0:mask[j*W+i]/255
}
let maps;
// Curves use rendered metres. Sample the full road centreline in the same
// projection as the terrain so the shared mask reaches the main trail.
export function approaches({tower,yard,castle}){
 const result=[];
 function stroke(x,z,points,width){
  const [a,b]=world(x,z);
  const pts=points.map(([u,v])=>new T.Vector3(a+u,0,b+v));
  const curve=new T.CatmullRomCurve3(pts);
  result.push([curve.getPoints(48).map(p=>[p.x,p.z]),width]);
 }
 if(tower){
  const [a,b]=world(192,141),[u,v]=world(203.5,145-1.5*33/23);
  stroke(192,141,[[0,4.87],[0,5.78],[.68,7.44],[2.5,8.48],[5.25,8.56],[8.2,7.77],[10.23,6.52],[u-a,v-b]],1.72);
  stroke(192,141,[[-1.38,5.27],[0,5.34],[1.38,5.27]],1.17);
 }
 if(yard){
  const [a,b]=world(189,-116),[u,v]=world(189,-105+3*16/27);
  stroke(189,-116,[[0,-.45],[.03,1.08],[.34,3.54],[-.18,5.6],[0,7.1],[.5,9.42],[u-a,v-b]],1.5);
 }
 if(castle){
  stroke(122,-53,[[0,3.44],[0,4.86],[-.46,6.66],[-1.75,7.97],[-4,9.6]],1.81);
  stroke(122,-53,[[-1.12,3.89],[0,4.04],[1.12,3.89]],1.22);
 }
 return result;
}
export function parchment(sites={}){
 if(maps)return maps;
 const canvas=document.createElement('canvas'),s=canvas.getContext('2d',{willReadFrequently:true});
 canvas.width=W;canvas.height=H;
 s.scale(sx,sz);s.translate(-X,-Z);s.lineJoin=s.lineCap='round';
 const lines=[...roads.map(q=>[roundBends(q.map(p=>world(...p))),2.12]),...trails.map(q=>{
  const end=q.at(-1),trim=sites.castle&&end[0]===122&&end[1]===-48;
  return [roundBends((trim?q.slice(0,-1):q).map(p=>world(...p))),1.25]
 }),...approaches(sites)];
 function draw(q,w=1){lines.push([q.map(p=>world(...p)),w])}
 if(!sites.castle){
 draw([[122,-48],[122,-53]],1.95);
 draw([[118.4,-50],[122,-49],[125.6,-50]],.84);
 }
 draw([[23,-31],[23,-34],[23,-36]],1.48);
 draw([[-26,31],[-26,28]],1.37);
 for(const {h,points} of doorPaths()){
  contact.push([...h.p,3.3,3.2]);lines.push([points,.94])
 }
 for(const l of districts270)for(const a of l.stations)contact.push([...a.p,1.43,1.42]);
 for(const [p,w] of [
  [[[-30.45,131.08],[-29.81,132.13],[-27.98,132.54]],1.12],
  [[[-21.74,133.95],[-22.74,134.11],[-23.89,136.43],[-24.32,137.56]],1.16],
  [[[-29,143.52],[-26.22,143.59],[-22.03,144.08],[-20.4,145.05]],2.72],
  [[[28.86,39.89],[28.33,37.87],[28.25,36.8]],1.07],
  [[[27.36,44.38],[25.77,45.66],[22,45.16]],1.08],
  [[[-47,229],[-46.03,231.13],[-43.88,231.32]],1.03],
  [[[70,125.5],[68.9,127.13],[66,127.82]],1.15]
 ])lines.push([roundBends(p),w]);
 for(const [u,v,w,d] of [[122,-53,8,7],[76,-110,7,5],[-26,28,4,4],[67,14,7,2],[-9.45,-3.65,3,3],[23,-34,3,3]])contact.push([...world(u,v),w,d]);
 for(let j=8;j>=0;j--){
  s.strokeStyle='rgba(255,255,255,'+(.105+(8-j)**2*.008)+')';
  for(const [p,w] of lines){
   s.beginPath();s.moveTo(...p[0]);for(let k=1;k<p.length;k++)s.lineTo(...p[k]);
   s.lineWidth=w*(.62+.166*j);s.stroke()
  }
 }
 const data=s.getImageData(0,0,W,H).data;mask=new Uint8Array(W*H);
 for(let i=0;i<mask.length;i++)mask[i]=data[i*4+3];
 const roadsMap=new T.DataTexture(mask,W,H,T.RedFormat);
 roadsMap.minFilter=T.LinearMipMapLinearFilter;roadsMap.magFilter=T.LinearFilter;roadsMap.generateMipmaps=true;roadsMap.needsUpdate=true;
 // Wrap brush strokes over all edges. Large washes and pebble marks have separate
 // scales and mip chains from the geographic mask.
 const rnd=rng(38766);canvas.width=canvas.height=512;
 s.fillStyle='#808080';s.fillRect(0,0,512,512);
 for(let i=0;i<7400;i++){
  const wide=i<490, r=wide?6+rnd()*40:.5+rnd()**3*6.6;
  const x=512*rnd(),y=512*rnd(),a=rnd()*3,h=r*(.36+.45*rnd());
  const ink=wide?(i%2?'#eecc951e':'#143a7725'):(i%3?'#fff5b34d':'#3723504a');
  for(const u of [x,x<256?x+512:x-512])for(const v of [y,y<256?y+512:y-512]){
   if(u< -r||u>512+r||v< -r||v>512+r)continue;
   s.fillStyle=ink;s.beginPath();s.ellipse(u,v,r,h,a,0,6.284);s.fill()
  }
 }
 const brush=new T.CanvasTexture(canvas);brush.wrapS=brush.wrapT=T.RepeatWrapping;brush.anisotropy=4;
 return maps={stroke:{value:brush},tracks:{value:roadsMap},bounds256:{value:new T.Vector4(X,Z,sx/W,sz/H)}}
}
