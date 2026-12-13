import * as T from './vendor/three.module.min.js';
import {river,halfWidth,ground} from './land.js';
import {seeded} from './paint.js';
import {NX,NZ,core,offsetAt,zAt,outerTiles,lodFor} from './world-003-grid.js';

// The original terrain stays byte-for-byte unchanged. Outer tile vertices at
// its boundary copy its position, paint, UV, snow displacement and normals.
const clamp=(v)=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const edgeDistance=(i,j)=>Math.max(0,-i,i-NX,-j,j-NZ);
export function createOuterWorld(scene,materials,look,inner){
  const source=inner.geometry.attributes;
  const shade=new T.Color(look.grass[1]),light=new T.Color(look.grass[0]),sunny=new T.Color(look.grass[2]),sand=new T.Color(look.sand);
  const c=new T.Color(),mat=new T.MeshLambertMaterial(),trunkMat=new T.MeshLambertMaterial({color:'#896a4d'});
  const crownGeo=new T.IcosahedronGeometry(1,0),trunkGeo=new T.CylinderGeometry(.7,1,1,5);
  const obj=new T.Object3D();
  const tiles=[];
  const spring=new T.Color('#a5cb86'),summer=new T.Color('#729a57'),autumn=new T.Color('#d19a43'),winter=new T.Color('#9cabb2'),tone=new T.Color();
  const palette=[spring,summer,autumn,winter];
  const vertex=(i,j)=>{
    if(core(i,j)){
      const n=j*(NX+1)+i;
      return {p:[source.position.getX(n),source.position.getY(n),source.position.getZ(n)],
      uv:[source.uv.getX(n),source.uv.getY(n)],c:[source.color.getX(n),source.color.getY(n),source.color.getZ(n)],
      d:[source.drift.getX(n),source.drift.getY(n)],n:[source.normal.getX(n),source.normal.getY(n),source.normal.getZ(n)]};
    }
    const z=zAt(j),off=offsetAt(i),x=river(z)+off,y=ground(x,z);
    const patches=.5+.24*Math.sin(x*.83+z*.46)+.17*Math.sin(z*.90-x*.44)+.09*Math.sin(x*2.83-z*.92);
    c.copy(shade).lerp(light,.25+patches*.59).lerp(sunny,patches*.48);
    c.lerp(sand,1-smooth((Math.abs(off)-halfWidth(z)-.22)/.87));
    // Interpolate colors and snow depth from the old edge over the first 3 cells.
    const blend=smooth(edgeDistance(i,j)/3),ci=Math.max(0,Math.min(NX,i)),cj=Math.max(0,Math.min(NZ,j)),n=cj*(NX+1)+ci;
    const depth=(.12+.11*patches+.045*Math.cos(2.7*x+1.4*z))*smooth((y+.05)/.60);
    const mix=(a,b)=>a+(b-a)*blend;
    const eps=.1,normal=new T.Vector3(ground(x-eps,z)-ground(x+eps,z),2*eps,ground(x,z-eps)-ground(x,z+eps)).normalize();
    return {p:[x,y,z],uv:[x*.56,z*.56],c:[mix(source.color.getX(n),c.r),mix(source.color.getY(n),c.g),mix(source.color.getZ(n),c.b)],d:[mix(source.drift.getX(n),depth),mix(source.drift.getY(n),1)],n:normal.toArray()};
  };
  function instances(parent,geometry,material,list){
    if(!list.length)return null;
    const m=new T.InstancedMesh(geometry,material,list.length);
    list.forEach((v,i)=>{obj.position.set(v.x,v.y,v.z);obj.scale.set(v.sx,v.sy,v.sz);obj.rotation.set(0,v.yaw,0);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);if(v.tint)m.setColorAt(i,v.tint)});
    m.computeBoundingSphere();parent.add(m);return m;
  }
  for(const t of outerTiles()){
    const pos=[],uv=[],col=[],drift=[],norm=[],idx=[],w=t.i1-t.i0+1;
    for(let j=t.j0;j<=t.j1;j++)for(let i=t.i0;i<=t.i1;i++){
      const v=vertex(i,j);pos.push(...v.p);uv.push(...v.uv);col.push(...v.c);drift.push(...v.d);norm.push(...v.n);
      if(i<t.i1&&j<t.j1){const k=(j-t.j0)*w+i-t.i0;idx.push(k,k+1,k+w,k+1,k+w+1,k+w)}
    }
    const geo=new T.BufferGeometry();
    for(const [name,arr,size] of [['position',pos,3],['uv',uv,2],['color',col,3],['drift',drift,2],['normal',norm,3]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,size));
    geo.setIndex(idx);geo.computeBoundingSphere();geo.boundingSphere.radius+=.35;
    const land=new T.Mesh(geo,materials.terrain);land.receiveShadow=true;scene.add(land);
    const near=new T.Group(),far=new T.Group();scene.add(near,far);near.visible=far.visible=false;
    const rnd=seeded((t.i0+41)*1837+(t.j0+53)*929);
    const trunks=[],dense=[],simple=[];
    const area=Math.abs((offsetAt(t.i1)-offsetAt(t.i0))*(zAt(t.j1)-zAt(t.j0)));
    const count=Math.min(36,Math.floor(area/58));
    for(let n=0;n<count;n++){
      const off=offsetAt(t.i0)+(offsetAt(t.i1)-offsetAt(t.i0))*rnd(),z=zAt(t.j0)+(zAt(t.j1)-zAt(t.j0))*rnd(),x=river(z)+off;
      if(Math.abs(off)<halfWidth(z)+2.1)continue;
      if(z>-56&&z<32&&Math.abs(off)<63)continue;
      // Preserve open glades and make forest density vary across the landscape.
      if(Math.sin(x*.12)+Math.cos(z*.10)<-.65)continue;
      const h=2.3+rnd()*3.5,y=ground(x,z),r=h*.31,yaw=rnd()*6.28;
      const tint=new T.Color().setRGB(.78+rnd()*.22,.84+rnd()*.16,.73+rnd()*.27);
      trunks.push({x,y:y+h*.34,z,sx:h*.038,sy:h*.68,sz:h*.038,yaw});
      simple.push({x,y:y+h*.76,z,sx:r*1.12,sy:h*.48,sz:r,yaw,tint});
      for(let k=0;k<3;k++){
        const a=yaw+k*2.094;
        dense.push({x:x+Math.sin(a)*r*.43,y:y+h*(.68+k*.075),z:z+Math.cos(a)*r*.43,sx:r*.77,sy:h*.31,sz:r*.77,yaw:a,tint});
      }
    }
    instances(near,trunkGeo,trunkMat,trunks);instances(near,crownGeo,mat,dense);instances(far,crownGeo,mat,simple);
    const cx=river((zAt(t.j0)+zAt(t.j1))/2)+(offsetAt(t.i0)+offsetAt(t.i1))/2,cz=(zAt(t.j0)+zAt(t.j1))/2;
    tiles.push({near,far,cx,cz,reach:Math.hypot(offsetAt(t.i1)-offsetAt(t.i0),zAt(t.j1)-zAt(t.j0))*.5+3,lod:'off',trees:simple.length});
  }
  let last=-Infinity,stats={near:0,far:0,trees:0};
  return (season,camera,now)=>{
    tone.setRGB(0,0,0);
    for(let i=0;i<4;i++){tone.r+=palette[i].r*season.weights[i];tone.g+=palette[i].g*season.weights[i];tone.b+=palette[i].b*season.weights[i]}
    mat.color.copy(tone);
    if(now-last<180)return stats;
    last=now;stats={near:0,far:0,trees:0};
    for(const t of tiles){const d=Math.max(0,Math.hypot(camera.position.x-t.cx,camera.position.z-t.cz)-t.reach);t.lod=lodFor(d,t.lod);t.near.visible=t.lod==='near';t.far.visible=t.lod==='far';if(t.lod!=='off'){stats[t.lod]++;stats.trees+=t.trees}}
    return stats;
  };
}
