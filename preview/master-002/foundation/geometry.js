import * as T from './vendor/three.module.min.js';

const box=new T.BoxGeometry(), log=new T.CylinderGeometry(1,1,1,9);
const bud=new T.OctahedronGeometry(1),twig=new T.CylinderGeometry(.63,1,1,5,1,true);
const rock=new T.IcosahedronGeometry(1,0);
function bladeGeometry(){
  const g=new T.BufferGeometry(),pts=[],idx=[];
  for(let n=0;n<3;n++){
    const a=n*2.39,dx=Math.sin(a),dz=Math.cos(a),base=pts.length/3;
    pts.push(-dz*.31,-.5,dx*.31,dz*.31,-.5,-dx*.31,dx*.35-dz*.17,.12,dz*.35+dx*.17,dx*.35+dz*.17,.12,dz*.35-dx*.17,dx*.85,.48,dz*.85);
    for(const i of [0,1,2,1,3,2,2,3,4])idx.push(base+i);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
const tuft=bladeGeometry();
const distantCrown=new T.IcosahedronGeometry(1,0);
const crown=new T.IcosahedronGeometry(1,1);
const col=[], tint=new T.Color(), pos=crown.attributes.position;
for(let i=0;i<pos.count;i++){
  const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
  const a=1+.07*Math.sin(6*x+3*y)*Math.cos(5*z-2*y);
  pos.setXYZ(i,x*a,y*a,z*a);
  tint.set('#809979').lerp(new T.Color('#fff5b4'),(y+1)*.49);
  col.push(tint.r,tint.g,tint.b);
}
crown.setAttribute('color',new T.Float32BufferAttribute(col,3));
// Preserve the smooth sphere normals under the small hand-shaped perturbation.
// Three overlapping leaf blades produce an irregular outline around nearby crowns.
const spray=new T.BufferGeometry(),leafVerts=[],leafTint=[];
for(let n=0;n<3;n++){
  const a=n*.94-.85,dx=Math.sin(a),dy=Math.cos(a),sx=dy*.23,sy=-dx*.23;
  const vertices=[[0,0,0],[dx*.52-sx,dy*.52-sy,.07],[dx*.53,dy*.55,.14],[dx*.55+sx,dy*.55+sy,.07],[dx,dy,.03]];
  for(const [ids,c] of [[[0,1,2,1,4,2],'#c6da9a'],[[0,2,3,2,4,3],'#ffe7a6']]){
    for(const k of ids){leafVerts.push(...vertices[k]);const col=new T.Color(c);leafTint.push(col.r,col.g,col.b)}
  }
}
spray.setAttribute('position',new T.Float32BufferAttribute(leafVerts,3));spray.setAttribute('color',new T.Float32BufferAttribute(leafTint,3));spray.computeVertexNormals();
const fir=new T.BufferGeometry(),firPts=[],firColors=[];
for(let n=0;n<11;n++){
  const a=n*Math.PI*2/11,b=(n+1)*Math.PI*2/11,m=(a+b)/2;
  const pt=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
  const tip=[0,.50,0],left=pt(a,.73,-.37),right=pt(b,.73,-.37),lobe=pt(m,1,-.47-.06*Math.sin(n*2)),crest=pt(m,.49,-.015);
  for(const [tri,c] of [[[tip,crest,left],'#e6edc5'],[[tip,right,crest],'#d2dfc0'],[[left,crest,lobe],'#c7dab8'],[[crest,right,lobe],'#afc9b2']]){
    const tint=new T.Color(c);for(const v of tri){firPts.push(...v);firColors.push(tint.r,tint.g,tint.b)}
  }
}
fir.setAttribute('position',new T.Float32BufferAttribute(firPts,3));
fir.setAttribute('color',new T.Float32BufferAttribute(firColors,3));fir.computeVertexNormals();
const farColors=[];
for(const v of distantCrown.attributes.position.array.filter((_,i)=>i%3===1)){
  const c=new T.Color('#a7bb9c').lerp(new T.Color('#fff5c3'),(v+1)*.5);
  farColors.push(c.r,c.g,c.b);
}
distantCrown.setAttribute('color',new T.Float32BufferAttribute(farColors,3));
export const shapes={box,log,bud,twig,rock,tuft,crown,distantCrown,spray,fir};
export const vec=(x,y,z)=>new T.Vector3(x,y,z);
const up=vec(0,1,0), scratch=new T.Object3D(), q=new T.Quaternion(), dx=new T.Vector3();

export class Batch {
  constructor(parent,materials){this.parent=parent;this.mat=materials;this.buckets=new Map();this.surfaces=new Map()}
  put(shape,material,colour,x,y,z,sx,sy,sz,rotation=null,frame=null){
    scratch.position.set(x,y,z);scratch.scale.set(sx,sy,sz);
    if(rotation?.isQuaternion)scratch.quaternion.copy(rotation);
    else scratch.rotation.set(...(rotation||[0,0,0]));
    scratch.updateMatrix();
    const m=scratch.matrix.clone();
    if(frame)m.premultiply(frame);
    const key=shape+':'+material;
    if(!this.buckets.has(key))this.buckets.set(key,{shape,material,instances:[]});
    this.buckets.get(key).instances.push([m,colour]);
  }
  beam(a,b,width,depth,colour,frame=null,round=false){
    dx.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const length=dx.length();
    q.setFromUnitVectors(up,dx.normalize());
    this.put(round?(width<=.17?'twig':'log'):'box','solid',colour,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,length,depth,q,frame);
  }
  face(points,uv,material,colour,frame=null){
    if(!this.surfaces.has(material))this.surfaces.set(material,{p:[],uv:[],c:[]});
    const s=this.surfaces.get(material), c=new T.Color(colour);
    for(let k=1;k+1<points.length;k++)for(const i of [0,k,k+1]){
      const v=vec(...points[i]);if(frame)v.applyMatrix4(frame);
      s.p.push(v.x,v.y,v.z);s.uv.push(...uv[i]);s.c.push(c.r,c.g,c.b);
    }
  }
  flush({cast=true,receive=true}={}){
    for(const {shape,material,instances} of this.buckets.values()){
      const mesh=new T.InstancedMesh(shapes[shape],this.mat[material],instances.length);
      instances.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,tint.set(c))});
      mesh.castShadow=cast;mesh.receiveShadow=receive;this.parent.add(mesh);
      this.mat.registerSeason?.(mesh,material);
    }
    for(const [key,s] of this.surfaces){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(s.p,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(s.uv,2));
      geo.setAttribute('color',new T.Float32BufferAttribute(s.c,3));geo.computeVertexNormals();
      const mat=this.mat[key].clone();mat.vertexColors=true;mat.side=T.DoubleSide;
      const mesh=new T.Mesh(geo,mat);mesh.castShadow=cast;mesh.receiveShadow=receive;this.parent.add(mesh);
      this.mat.registerSeason?.(mesh,key);
    }
    this.buckets.clear();this.surfaces.clear();
  }
}
export function localFrame(x,y,z,yaw=0,s=1){
  const o=new T.Object3D();o.position.set(x,y,z);o.rotation.y=yaw;o.scale.setScalar(s);o.updateMatrix();return o.matrix.clone();
}
