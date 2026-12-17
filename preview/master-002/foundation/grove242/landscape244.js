import * as T from '../vendor/three.module.min.js';
import {surface,shore} from '../wilds244.js';
import {edges} from '../roads230.js';
import {spurs} from '../routes230.js';
import {secretTrails,pathDistance} from '../geography243.js';
import {camp,trail} from './path.js?r=242b';
import {camps,campDistance} from './camps244.js';

export function roadRows(path,width,step=.46){
 const runs=[];let rows=[];
 const flush=()=>{if(rows.length>=2)runs.push(rows);rows=[]};
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
  if(!d)continue;
  if(a.length>2&&b.length>2){flush();continue}
  const n=Math.ceil(d/step);
  for(let j=0;j<=n;j++){
   if(j===0&&rows.length)continue;
   rows.push([a[0]+dx*j/n,a[1]+dz*j/n]);
  }
 }
 flush();
 return runs.map(run=>run.map(([x,z],i)=>{
  const a=run[Math.max(0,i-1)],b=run[Math.min(run.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;
  return {x,z,nx:dz/len,nz:-dx/len,width:width*(1+.11*Math.sin(x*.71+z*.48)+.055*Math.sin(x*2.7-z*.83))};
 }));
}

export function roadPaths(){
 const paths=edges.map(e=>({path:e[2],width:.89}));
 for(const path of spurs.slice(3,-1))paths.push({path,width:.46});
 for(const path of secretTrails){
  const [a,b]=path,d=Math.hypot(b[0]-a[0],b[1]-a[1]),f=2.2/d;
  paths.push({path:[[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],...path.slice(1)],width:.47});
 }
 paths.push({path:[[16.9,-55.66],[16.77,-56.7],[16.1,-57.62],[15.4,-58.56],[15.3,-59.6]],width:.35});
 paths.push({path:[[23,-81.75],...trail.slice(6)],width:.5});
 return paths;
}
export function landscapeRoads(scene){
 const paths=roadPaths(),pts=[],rgb=[],idx=[],color=new T.Color(),samples=[];
 const cross=[-1,-.78,-.47,0,.47,.78,1],colors=[0x888052,0xb69b69,0xb29661,0xc3b27e,0xb29661,0xb69b69,0x888052];
 for(const {path,width} of paths)for(const run of roadRows(path,width)){
  let previous=-1;
  for(let i=0;i<run.length;i++){
   const q=run[i],{x,z,nx,nz}=q;
   if(shore(x,z)<.2){previous=-1;continue}
   const start=pts.length/3;
   for(let j=0;j<cross.length;j++){
    const k=cross[j],u=x+k*q.width*nx,v=z+k*q.width*nz;
    const h=surface(u,v)+.056;
    pts.push(u,h,v);
    color.set(colors[j]).multiplyScalar(.92+.045*Math.sin(u*2.2+v*.85)+.03*Math.sin(v*4.2-u));
    rgb.push(color.r,color.g,color.b);
    if(previous>=0&&j){idx.push(previous+j-1,previous+j,start+j,previous+j-1,start+j,start+j-1)}
   }
   previous=start;
   if(i%4===0&&width>.65)samples.push(q);
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);geo.computeVertexNormals();
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const mesh=new T.Mesh(geo,material);mesh.layers.set(1);scene.add(mesh);
 const herbs=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
 const cells=new Map(),rand=(x,z,k)=>{const a=Math.sin(x*173.7+z*117.3+k*19.81)*43758.5453;return a-Math.floor(a)};
 const settlements=[[-8,4.7],[-26,54],[38,-62],[81,-10]];
 for(const q of samples)for(const side of [-1,1])for(let n=0;n<3;n++){
  const d=q.width+.43+rand(q.x,q.z,n+side*7)*.98;
  const x=q.x+side*q.nx*d+(rand(q.x,q.z,n+4)-.5)*.37,z=q.z+side*q.nz*d+(rand(q.x,q.z,n+5)-.5)*.37;
  if(settlements.some(p=>Math.hypot(x-p[0],z-p[1])<10)||Math.hypot(x-16,z+85)<14||Math.hypot(x-camp[0],z-camp[1])<4||campDistance(x,z)<4||shore(x,z)<1.4)continue;
  if(paths.some(({path,width})=>pathDistance(x,z,path)<width+.28))continue;
  const key=Math.floor(x/12)+':'+Math.floor(z/12);
  if(!cells.has(key))cells.set(key,{pos:[],rgb:[],idx:[],x:Math.floor(x/12)*12+6,z:Math.floor(z/12)*12+6});
  const c=cells.get(key),y=surface(x,z)-.018,h=.13+.22*rand(x,z,0);
  for(let j=0;j<5;j++){
   const a=rand(x,z,j+9)*Math.PI*2,ux=Math.cos(a),uz=Math.sin(a),w=.022+.017*rand(x,z,j+2),l=h*(.68+.48*rand(x,z,j+6)),k=c.pos.length/3;
   c.pos.push(x-uz*w,y,z+ux*w,x+uz*w,y,z-ux*w,x+ux*l*.55,y+l,z+uz*l*.55);
   color.set([0x648f46,0x85a957,0x9ab963,0x537e48][Math.floor(rand(x,z,j+1)*4)]);
   for(const v of [.63,.78,1.08])c.rgb.push(color.r*v,color.g*v,color.b*v);
   c.idx.push(k,k+1,k+2);
  }
 }
 const chunks=[];
 for(const c of cells.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(c.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(c.rgb,3));g.setIndex(c.idx);g.computeBoundingSphere();
  const m=new T.Mesh(g,herbs);m.layers.set(1);m.visible=false;scene.add(m);chunks.push({...c,m});
 }
 const snowColor=new T.Color(0xc8dbff),grassColor=new T.Color(),grassNight=new T.Color(0x677a98),grassSnow=new T.Color(0xcddbe8);
 function update(season,camera,lighting){
  material.color.set(0xffffff).lerp(snowColor,season.snow*.55);
  grassColor.set(0xffffff).lerp(grassSnow,season.snow*.85).lerp(grassNight,lighting.night*.83);
  herbs.color.copy(grassColor);
  const x=camera.position.x,z=camera.position.z;
  const near=chunks.map(c=>({c,d:Math.hypot(c.x-x,c.z-z)})).filter(q=>q.d<20).sort((a,b)=>a.d-b.d).slice(0,5);
  const chosen=new Set(near.map(q=>q.c));for(const c of chunks)c.m.visible=chosen.has(c);
  return {roadTriangles:idx.length/3,grassChunks:near.length,grassTriangles:near.reduce((n,q)=>n+q.c.idx.length/3,0)};
 }
 return {mesh,update};
}
