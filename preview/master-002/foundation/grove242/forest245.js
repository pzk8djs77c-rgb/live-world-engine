import * as T from '../vendor/three.module.min.js';
import {surface,shore,border,trail as terrainTrail} from '../wilds244.js';
import {roadPaths} from './landscape244.js';
import {pathDistance,siteClearance} from '../geography243.js';
import {campDistance} from './camps244.js';
import {camp} from './path.js?r=242b';
const CELL=12,MAX_TRI=1440;
function randomFor(x,z){let seed=(Math.imul(Math.floor(x*1024),73856093)^Math.imul(Math.floor(z*1024),19349663)^245012)>>>0;return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export function buildPatch(cx,cz,anchors,env){
 const pos=[],rgb=[],wind=[],idx=[],plants=[],counts={grass:0,fern:0,shrub:0,moss:0,root:0,flower:0};
 const {surface,allowed}=env,rnd=randomFor(cx,cz),sin=Math.sin,cos=Math.cos,TAU=Math.PI*2;
 const pick=a=>a[Math.floor(rnd()*a.length)];
 function color(h){return [16,8,0].map(n=>{const c=((h>>n)&255)/255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)})}
 function v(x,y,z,c,tint,w=0,green=1){pos.push(x,y,z);rgb.push(...c.map(q=>q*tint));wind.push(w,green);return pos.length/3-1}
 function tri(a,b,c){idx.push(a,b,c)}
 function leaf(x,y,z,a,l,h,w,c,bend=.04){
  const u=cos(a),q=sin(a),i=v(x,y,z,c,.52),j=v(x+u*l*.48-q*w,y+h*.54,z+q*l*.48+u*w,c,.92,bend*.45),k=v(x+u*l*.48+q*w,y+h*.54,z+q*l*.48-u*w,c,1.08,bend*.45),m=v(x+u*l,y+h,z+q*l,c,1.23,bend);
  tri(i,j,k);tri(j,m,k)
 }
 function dome(x,y,z,r,h,c,green=1){
  const rings=[[-.025,.66,.6],[h*.32,1,.78],[h*.72,.69,1.03]],n=7,start=pos.length/3,a0=rnd()*TAU;
  for(let k=0;k<rings.length;k++)for(let i=0;i<n;i++){const a=a0+TAU*i/n,[up,rad,t]=rings[k],f=r*rad*(.88+.24*rnd());v(x+cos(a)*f,y+up,z+sin(a)*f,c,t*(.9+.2*rnd()),green?.008:0,green)}
  for(let k=1;k<rings.length;k++)for(let i=0;i<n;i++){const a=start+(k-1)*n+i,b=start+(k-1)*n+(i+1)%n;tri(a,a+n,b);tri(b,a+n,b+n)}
  const top=v(x,y+h,z,c,1.13,.008*green,green);for(let i=0;i<n;i++)tri(start+2*n+i,top,start+2*n+(i+1)%n)
 }
 function root(x,z,y,a,l,c){
  const u=cos(a),q=sin(a),endX=x+u*l,endZ=z+q*l;
  if(!allowed(endX,endZ,.12))return false;
  const start=pos.length/3;
  for(let j=0;j<4;j++){
   const f=j/3,X=x+u*l*f,Z=z+q*l*f,Y=surface(X,Z),w=.15*(1-f)+.022;
   v(X-q*w,Y-.018,Z+u*w,c,.67,0,0);v(X,Y+.21*(1-f)**2+.012,Z,c,1,0,0);v(X+q*w,Y-.018,Z-u*w,c,.84,0,0);
   if(j)for(let k=0;k<2;k++){const i=start+(j-1)*3+k;tri(i,i+3,i+1);tri(i+1,i+3,i+4)}
  }return true
 }
 const palettes={grass:[0x789f4d,0x93b75e,0x5d8746,0xa0b970],fern:[0x628d4f,0x81ad58,0x477b49],shrub:[0x3f7853,0x54894f,0x658e52],moss:[0x7d9950,0x72965c,0x526d49]};
 function mark(kind,x,z){counts[kind]++;plants.push({kind,x,z})}
 const local=anchors.filter(a=>Math.floor(a.x/CELL)===cx&&Math.floor(a.z/CELL)===cz).slice(0,12);
 for(const a of local){
  if(idx.length/3>MAX_TRI-155)break;
  const x=a.x,z=a.z,y=surface(x,z);
  if(!allowed(x,z,.8)||Math.abs(y-a.y)>.45)continue;
  const bark=color(0x795742);
  for(let i=0;i<3;i++){const angle=i*TAU/3+rnd()*.55;if(root(x,z,y,angle,.56+.42*rnd(),bark))mark('root',x,z)}
  const angle=rnd()*TAU,X=x+cos(angle)*.8,Z=z+sin(angle)*.8;
  if(allowed(X,Z,.38)){dome(X,surface(X,Z)-.035,Z,.26+.13*rnd(),.12,color(pick(palettes.moss)));mark('moss',X,Z)}
 }
 // Blend open ground with clusters near actual trunks. Everything is stable
 // for the same cell even if the viewer leaves and later returns.
 for(let i=0;i<88&&idx.length/3<MAX_TRI-150;i++){
  const tree=local[i%Math.max(1,local.length)],around=tree&&i%4!==0,a=rnd()*TAU,r=1.05+2.9*rnd();
  const x=around?tree.x+cos(a)*r:cx*CELL+.4+rnd()*(CELL-.8),z=around?tree.z+sin(a)*r:cz*CELL+.4+rnd()*(CELL-.8);
  if(Math.floor(x/CELL)!==cx||Math.floor(z/CELL)!==cz)continue;
  if(plants.some(q=>q.kind!=='root'&&Math.hypot(q.x-x,q.z-z)<.48))continue;
  const roll=rnd(),kind=roll<.56?'grass':roll<.77?'fern':roll<.89?'shrub':roll<.96?'moss':'flower',rad=kind==='shrub'?.75:kind==='fern'?.62:kind==='moss'?.4:.31;
  if(!allowed(x,z,rad)||local.some(t=>Math.hypot(t.x-x,t.z-z)<.57))continue;
  const y=surface(x,z)-.023;
  if(kind==='grass'){const h=.13+.29*rnd(),c=color(pick(palettes.grass));for(let j=0;j<6;j++)leaf(x,y,z,rnd()*TAU,h*.55,h*(.58+.51*rnd()),h*.12,c,h*.11)}
  if(kind==='fern'){const c=color(pick(palettes.fern)),size=.42+.17*rnd();for(let j=0;j<5;j++){const a=j*TAU/5+rnd()*.3,u=cos(a),w=sin(a);for(let k=0;k<4;k++){const f=k/4,h=size*.53*sin(f*1.65),r=size*f,l=size*.25*(1-f*.65);for(const side of [-1,1])leaf(x+u*r,y+h,z+w*r,a+side*1.06,l,l*.23,l*.24,c,.023)}}}
  if(kind==='shrub'){const c=color(pick(palettes.shrub));for(let j=0;j<3;j++){const a=j*TAU/3;dome(x+.19*cos(a),y,z+.19*sin(a),.31+.12*rnd(),.35+.24*rnd(),c)}}
  if(kind==='moss')dome(x,y,z,.22+.15*rnd(),.09+.07*rnd(),color(pick(palettes.moss)));
  if(kind==='flower'){const c=color(0x78a05b),petal=color(pick([0xe5cc8d,0xe9ddd0,0xc0aacb]));for(let j=0;j<3;j++){const X=x+.09*cos(j*2.1),Z=z+.09*sin(j*2.1),h=.17+.09*rnd();leaf(X,y,Z,j,.025,h,.013,c,.02);for(let k=0;k<5;k++)leaf(X,y+h,Z,k*TAU/5,.045,.02,.025,petal,.022)}}
  mark(kind,x,z);
 }
 return {pos,rgb,wind,idx,plants,counts,triangles:idx.length/3};
}
export function chooseCells(x,z,available,limit,prior=[]){
 const previous=new Set(prior);
 return available.map(q=>({q,d:Math.hypot(x-(q.cx+.5)*CELL,z-(q.cz+.5)*CELL)})).filter(a=>a.d<(previous.has(a.q.key)?24:20)).sort((a,b)=>(a.d-(previous.has(a.q.key)?2:0))-(b.d-(previous.has(b.q.key)?2:0))||a.q.key.localeCompare(b.q.key)).slice(0,limit).map(a=>a.q);
}
export function forestFloor(scene,anchors){
 const groups=new Map();
 for(const a of anchors){
  const cx=Math.floor(a.x/CELL),cz=Math.floor(a.z/CELL),key=cx+':'+cz;
  if(!groups.has(key))groups.set(key,{cx,cz,key,anchors:[]});
  groups.get(key).anchors.push(a);
 }
 const available=[...groups.values()].filter(q=>q.anchors.length>=2);
 const protectedSites=[[-8,4.7,23],[-26,54,13],[38,-62,13],[81,-10,13],[16,-85,17],[camp[0],camp[1],5],[23,-34,5],[-26,29,6],[67,14,10],[19,49,7],[-38,-76,5]];
 const paths=roadPaths();
 function allowed(x,z,r){
  if(border(x,z)<2.6||shore(x,z)<2+r||siteClearance(x,z)<r||campDistance(x,z)<4+r)return false;
  if(protectedSites.some(([a,b,d])=>Math.hypot(x-a,z-b)<d+r))return false;
  if(terrainTrail(x,z)<1.9+r||paths.some(q=>pathDistance(x,z,q.path)<q.width*1.17+1.05+r))return false;
  const h=surface(x,z);
  return h<15.2&&Math.abs(h-surface(x+.55,z))<.55&&Math.abs(h-surface(x,z+.55))<.55;
 }
 const uniforms={forestTime:{value:0},forestNight:{value:0},forestSnow:{value:0},forestFall:{value:0}};
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader='uniform float forestTime,forestNight,forestSnow,forestFall; attribute vec2 brushWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float gust=sin(forestTime*1.7+position.x*.86+position.z*.49)+.28*sin(forestTime*3.1-position.z*.7);
   transformed.xz+=vec2(.78,.32)*gust*brushWind.x;
   float green=brushWind.y;
   vColor.rgb=mix(vColor.rgb,vColor.rgb*vec3(1.38,.79,.53),green*forestFall);
   vColor.rgb=mix(vColor.rgb,vec3(.69,.78,.86)*(.65+.25*vColor.g),green*forestSnow*.92);
   vColor.rgb*=mix(vec3(1.),vec3(.27,.36,.48),forestNight);
  `);
 };
 mat.customProgramCacheKey=()=> 'forest-floor-245';
 const cache=new Map();let selected=[],stamp=-Infinity,clock=0,created=0;
 function build(q){
  const d=buildPatch(q.cx,q.cz,q.anchors,{surface,allowed});
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(d.pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(d.rgb,3));
  geo.setAttribute('brushWind',new T.Float32BufferAttribute(d.wind,2));
  geo.setIndex(d.idx);geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,mat);mesh.layers.set(1);mesh.visible=false;scene.add(mesh);
  const entry={mesh,triangles:d.triangles,last:++clock};cache.set(q.key,entry);created++;return entry;
 }
 return (s,light,camera,target,radius,quality,now,time)=>{
  uniforms.forestTime.value=time;uniforms.forestNight.value=light.night;
  uniforms.forestSnow.value=s.snow;uniforms.forestFall.value=s.autumn;
  const limit=quality===0?3:quality===1?4:6;
  // Do not add fine details to the existing hand-painted grove, panoramas,
  // or settlement views. A cache miss builds at most one chunk per 90 ms.
  if(radius>34||Math.hypot(target.x-16,target.z+85)<17){
   for(const e of cache.values())e.mesh.visible=false;selected=[];
   return {chunks:0,triangles:0,cached:cache.size,created};
  }
  if(now-stamp>=90||now<stamp){
   stamp=now;const wanted=chooseCells(target.x,target.z,available,limit,selected);selected=wanted.map(q=>q.key);
   const missing=wanted.find(q=>!cache.has(q.key));if(missing)build(missing);
   const keep=new Set(selected);
   while(cache.size>24){
    const old=[...cache.entries()].filter(([k])=>!keep.has(k)).sort((a,b)=>a[1].last-b[1].last)[0];if(!old)break;
    scene.remove(old[1].mesh);old[1].mesh.geometry.dispose();cache.delete(old[0]);
   }
  }
  const visible=new Set(selected.slice(0,limit));let chunks=0,triangles=0;
  for(const [key,e] of cache){e.mesh.visible=visible.has(key)&&e.triangles>0;if(e.mesh.visible){e.last=++clock;chunks++;triangles+=e.triangles}}
  return {chunks,triangles,cached:cache.size,created};
 };
}
