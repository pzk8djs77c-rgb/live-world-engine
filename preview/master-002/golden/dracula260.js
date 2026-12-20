import * as T from '../foundation/vendor/three.module.min.js';
import kit from './kit260.js';
import {floor} from './terrain255.js';
import {world} from './world255.js';
import {manor} from '../foundation/geography243.js';
const {sin,cos,PI,hypot}=Math;
const [X,Z]=world(...manor),Y=floor(X,Z);
const ground=(x,z)=>floor(X+x,Z+z)-Y;
const stone=0x9b8394,base=0x766578,ash=0xc4a999,roof=0x443957,edge=0x28213c,gold=0xd69952,wine=0x962544,lit=0xffac49;
function pattern(tile,rnd){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const c=canvas.getContext('2d');
 c.fillStyle='#534a53';c.fillRect(0,0,512,512);
 const h=tile?32:64,w=tile?32:128;
 for(let j=0;j<=512/h;j++)for(let i=-1;i<512/w;i++){
  const x=i*w+(j%2)*w/2,y=j*h-h*.5;
  const g=c.createLinearGradient(x,y,x,y+h),a=.77+rnd()*.2;
  for(const [k,v] of [[0,154],[.13,205],[.8,245],[1,185]])g.addColorStop(k,'rgb('+[v*a,v*a,v*a].map(Math.round).join(',')+')');
  c.fillStyle=g;c.beginPath();c.roundRect(x+1,y+1,w-2,h-2,tile?[1,1,14,14]:5);c.fill();
  c.strokeStyle='rgba(255,244,221,.4)';c.stroke();
 }
 const pixels=c.getImageData(0,0,512,512),d=pixels.data;
 for(let i=0;i<d.length;i+=4){const f=(rnd()-.5)*27;for(let j=0;j<3;j++)d[i+j]+=f}
 c.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=2;return map;
}
export function castle(scene,U){
 let seed=123456;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const root=new T.Group();root.name='Dracula260';root.position.set(X,Y,Z);scene.add(root);
 const {block,round,shape,rock,strut,tri,arch,finish}=masonry(root,rnd);
 function asset(name,x,y,z,w,h,d,yaw=0){
  const [v,f]=kit[name],ps=v.map(([a,b,c])=>[x+a*w*cos(yaw)+c*d*sin(yaw),y+b*h,z+c*d*cos(yaw)-a*w*sin(yaw)]);
  const flag=name.startsWith('flag'),rocks=name==='rocks-large';
  for(let i=0;i<f.length;i+=4){
   const id=f[i],col=flag?(id===8?gold:wine):rocks?(id===4?0x65576b:base):id===10?roof:id===2?lit:edge;
   tri(col===lit?3:col===roof?2:rocks?1:0,ps[f[i+1]],ps[f[i+2]],ps[f[i+3]],col);
  }
 }
 function windowAt(x,y,z,w,h){
  arch(x,y-.07,z,w+.22,h+.26,ash,0);arch(x,y,z+.03,w+.09,h+.12,edge,0);
  arch(x,y+.045,z+.065,w,h,lit,3);
  block(x,y+h*.59,z+.1,w,.055,.05,edge);block(x,y,z+.1,.054,h,.05,edge);
  block(x,y-.11,z,w+.34,.12,.32,ash);
 }
 function lantern(x,y,z){
  round(x,y,z,.17,.12,.13,edge);round(x,y+.12,z,.114,.28,.145,lit,3,6);
  round(x,y+.4,z,.22,.21,.03,edge,0,6);round(x,y+.61,z,.04,.12,.01,gold);
 }
 // Facade, recessed portal, vaulted entry and tracery.
 block(0,-1.7,-.85,7.2,2.1,4.7,base,1);
 block(0,.35,-.85,6.6,5.25,4.4,stone,1);
 for(const y of [.5,3.2,5.37])block(0,y,-.85,6.88,.16,4.68,ash);
 asset('tower-square-top-roof-high-windows',0,5.47,-.85,7.25,2.86,5.35);
 for(const [w,h,c,z] of [[2.68,3.45,ash,1.56],[2.43,3.28,edge,1.6],[2.18,3.1,gold,1.64],[2,2.99,0x401b2c,1.68]])arch(0,.36,z,w,h,c,0);
 for(let i=-4;i<=4;i++)block(i*.2,.36,1.71,.025,2.85-.035*i*i,.04,edge);
 for(const s of [-1,1]){
  for(const y of [.8,2.22])block(s*.61,y,1.76,.73,.081,.075,gold);
  round(s*.17,1.51,1.81,.062,.1,.07,gold);
  windowAt(s*2.15,1,1.4,.62,1.83);windowAt(s*2.12,3.59,1.4,.72,1.49);
  lantern(s*1.48,1.35,1.82);
  block(s*1.46,0,1.51,.36,5.72,.39,base,1);
  round(s*1.46,5.7,1.51,.33,1.52,.012,roof,2,7);
  asset('flag-banner-long',s*2.84,2,1.58,1,1.11,.8,PI/2);
 }
 const rose=(x,y,r,c,k,z)=>{for(let i=0;i<24;i++){
  const pt=a=>[x+r*cos(a),y+r*sin(a),z];tri(k,[x,y,z],pt(i*PI/12),pt((i+1)*PI/12),c);
 }};
 rose(0,4.59,1.08,ash,0,1.57);rose(0,4.59,.968,edge,0,1.6);
 for(let i=0;i<10;i++){
  const a=i*PI/5;
  for(let j=0;j<6;j++)rose(cos(a)*(.34+j*.088),4.59+sin(a)*(.34+j*.088),.083+.072*sin(j*.64),i%2?0xff8152:0xffcb61,3,1.65+j*.002);
 }
 rose(0,4.59,.23,lit,3,1.69);
 function tower(x,z,r,h,spire){
  round(x,-1.65,z,r*1.21,2.65,r,base,1);
  round(x,1,z,r,h-1,r,stone,1);
  for(const y of [1,h-2.67,h-.38])round(x,y,z,r*1.07,.21,r*1.13,ash);
  round(x,h-.16,z,r,.35,1.23*r,edge);
  asset('tower-hexagon-roof',x,h+.12,z,2.85*r,spire/.83,2.85*r);
  round(x,h+spire,z,.095,.95,.012,gold);
  if(h>6)asset('flag',x,h+spire+.55,z,1,.95,3,-PI/2);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   block(x+r*cos(a),h-.82,z+r*sin(a),.25,.72,.24,base);
  }
  for(const y of [h-2.23,h-4.58])if(y>.6)windowAt(x,y,z+r+.02,.5,1.43);
  for(const s of [-1,1])for(const y of [h-2.1,h-4.5])if(y>.6){
   block(x+s*r,y,z,.09,1.16,.31,lit,3);block(x+s*r,y+.66,z,.12,.07,.37,edge);
  }
 }
 tower(-3.49,.18,1.13,5.01,2.91);tower(3.38,-.37,1.29,6.92,3.51);
 tower(-1.88,-2.36,1.42,8,3.42);tower(1.11,-2.61,.91,6.72,2.53);
 for(let i=0;i<6;i++)block(0,-.4,1.96+i*.36,2.68+i*.14,.83-i*.084,.39,i%2?ash:stone,1);
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const z=2+i*.74,x=s*(1.57+i*.1),y=.38-i*.103;
   block(x,-.45,z,.34,y+1.12,.36,base,1);block(x,y+.64,z,.46,.12,.48,ash);
   if(i%3===0)lantern(x,y+.75,z);
   if(i<3)strut([x,y+.56,z],[x+.1*s,y+.457,z+.74],.08,edge);
  }
  for(let i=0;i<7;i++){
   const x=s*(2.5+rnd()*3.32),z=2+rnd()*3.1;
   asset('rocks-large',x,ground(x,z)-.35,z,1.88,1.4+rnd(),1.72,rnd()*6);
  }
 }
 // Autumn tendrils, hanging leaves and lightning-split trees.
 for(const s of [-1,1]){
  for(let j=0;j<12;j++){
   let x=s*(.87+rnd()*2.57),y=5.61,z=1.86;
   const length=3+Math.floor(rnd()*10);
   for(let i=0;i<length;i++){
    const u=x+.09*sin(i+j),v=y-.15;
    strut([x,y,z],[u,v,z],.024,0x44333e);
    shape(rock,u+.08*(i%2?1:-1),v,z,.143,.162,.09,[0x872d53,0x65314f,0x964263,0x64465c][i%4]);
    x=u;y=v;
   }
  }
  for(const [x,z,r] of [[5.47*s,4.62,1],[6.26*s,.76,1.3],[6.9*s,7.36,.68]]){
   const y=ground(x,z);
   const p=(u,v,w)=>[x+s*u*r,y+v*r,z+w*r];
   const bark=0x392937;
   strut(p(0,-.34,0),p(.39,1.64,.12),.44*r,bark,.27*r);
   strut(p(.39,1.64,.12),p(-.04,3.55,0),.28*r,bark,.16*r);
   for(let j=0;j<6;j++){
    const a=PI*j/3;strut(p(0,.69,0),p(cos(a),-.13,sin(a)),.18*r,bark,.06*r);
    const v=j*.38+1.6,u=.39-(v-1.6)*.22,d=j%2?1:-1;
    const A=p(u,v,0),B=p(u+d*.71,v+.63,sin(a)*.67),C=p(u+d*1.35,v+.7,sin(a));
    strut(A,B,.147*r,bark,.1*r);strut(B,C,.108*r,bark,.055*r);
    strut(C,p(u+d*1.65,v+1.61,sin(a)),.064*r,bark,.012);
    strut(B,p(u+d*.59,v+1.32,sin(a)),.074*r,bark,.01);
   }
  }
 }
 finish();
 const wings=new T.BufferGeometry();
 wings.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.2,.1,0,.43,.06,0,.27,-.06,.04,.16,-.1,.07,0,-.08,.06],3));
 wings.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);
 const bats=new T.InstancedMesh(wings,new T.MeshBasicMaterial({side:T.DoubleSide,color:0x160f26}),16);
 bats.frustumCulled=false;root.add(bats);const o=new T.Object3D();

 return {update(s,eye){
  root.visible=hypot(eye.position.x-X,eye.position.z-Z)<82;
  if(!root.visible)return;
  const f=s.dayFraction,t=s.time;
  bats.visible=f>.54&&f<.96;
  if(!bats.visible)return;
  const e=Math.min(1,(f-.54)*20,(.96-f)*20);
  for(let i=0;i<8;i++){
   const a=t*(1+i*.047)+i*2.39;
   o.position.set(cos(a)*(3+i%3)*e,7.22+e*(sin(a*1.86)*1.23+.46*i),1+e*(sin(a)*3+2));
   for(const j of [0,1]){
    o.scale.set(j?-1:1,1,1);o.rotation.set(0,-a,(j?-1:1)*sin(15*t+i)*.93);o.updateMatrix();bats.setMatrixAt(i*2+j,o.matrix);
   }
  }
  bats.instanceMatrix.needsUpdate=true;
 },dispose(){root.removeFromParent();bats.dispose();root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})}};
}

export function masonry(root,rnd){
 const batches=Array.from({length:4},()=>({p:[],c:[],uv:[]}));
 const tmp=new T.Color(),cube=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(1,0);
 const A=new T.Vector3(),B=new T.Vector3(),up=new T.Vector3(0,1,0),quat=new T.Quaternion();
 function tri(k,a,b,c,color){
  const dst=batches[k];tmp.set(color);
  A.fromArray(b).sub(B.fromArray(a));B.fromArray(c).sub(new T.Vector3(...a));A.cross(B).normalize();
  const vertical=Math.abs(A.y)>.85,side=Math.abs(A.x)>.7;
  for(const p of [a,b,c]){
   dst.p.push(...p);dst.c.push(tmp.r,tmp.g,tmp.b);
   dst.uv.push((side?p[2]:p[0])*.42,(vertical?p[2]:p[1])*.42);
  }
 }
 function shape(g,x,y,z,w,h,d,col,k=0,q=null){
  const v=g.attributes.position,idx=g.index?.array,arr=[];
  for(let i=0;i<v.count;i++){
   A.fromBufferAttribute(v,i);A.x*=w;A.y*=h;A.z*=d;if(q)A.applyQuaternion(q);
   arr.push([x+A.x,y+A.y,z+A.z]);
  }
  for(let i=0;i<(idx?.length??v.count);i+=3)tri(k,arr[idx?.[i]??i],arr[idx?.[i+1]??i+1],arr[idx?.[i+2]??i+2],col);
 }
 function block(x,y,z,w,h,d,c,k=0){shape(cube,x,y+h/2,z,w,h,d,c,k)}
 function round(x,y,z,r,h,t,c,k=0,n=12){
  const g=new T.CylinderGeometry(t,r,h,n);shape(g,x,y+h/2,z,1,1,1,c,k);g.dispose();
 }
 function strut(p,q,r,color,t=r){
  const v=new T.Vector3(...q).sub(new T.Vector3(...p)),h=v.length();
  const g=new T.CylinderGeometry(t,r,h,6);quat.setFromUnitVectors(up,v.normalize());
  shape(g,(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,1,1,1,color,0,quat);g.dispose();
 }
 function arch(x,y,z,w,h,c,k){
  const pt=(s,i)=>[x+s*w*.5*(1-(i/5)**2),y+h*(.68+.32*i/5),z];
  block(x,y,z,w,h*.685,.026,c,k);
  for(const s of [-1,1])for(let i=0;i<5;i++)tri(k,[x,y+h*.68,z],pt(s,i),pt(s,i+1),c);
 }
 function finish(skipEmpty=false){
 for(const [k,dst] of batches.entries()){
  if(skipEmpty&&!dst.p.length)continue;
  const g=new T.BufferGeometry();
  for(const [key,a,n] of [['position',dst.p,3],['color',dst.c,3],['uv',dst.uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(a,n));
  g.computeVertexNormals();
  const options={vertexColors:true,side:T.DoubleSide};
  if(k===1||k===2)options.map=pattern(k===2,rnd);
  const m=k===3?new T.MeshBasicMaterial(options):new T.MeshLambertMaterial(options);
  const obj=new T.Mesh(g,m);obj.receiveShadow=obj.castShadow=k!==3;root.add(obj);
 }
 cube.dispose();rock.dispose();
 }
 return {block,round,shape,rock,strut,tri,arch,finish};
}
