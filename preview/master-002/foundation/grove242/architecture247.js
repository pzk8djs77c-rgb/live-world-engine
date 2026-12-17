import * as T from '../vendor/three.module.min.js';
import {surface} from '../wilds245.js';
import {den,manor} from '../geography243.js';
function makeMesh(){
 const position=[],color=[];
 const rgb=h=>[16,8,0].map(n=>{const c=((h>>n)&255)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});
 function tri(a,b,c,h,t=1){position.push(...a,...b,...c);const v=rgb(h).map(x=>x*t);color.push(...v,...v,...v)}
 function quad(a,b,c,d,h,t=1){tri(a,b,c,h,t);tri(a,c,d,h,t)}
 function block(x,y,z,w,h,d,c){
  const X=x-w/2,U=x+w/2,Y=y,Z=z-d/2,V=z+d/2,H=y+h;
  const a=[X,Y,Z],b=[U,Y,Z],e=[U,Y,V],f=[X,Y,V],A=[X,H,Z],B=[U,H,Z],E=[U,H,V],F=[X,H,V];
  quad(a,b,B,A,c,.87);quad(b,e,E,B,c,.94);quad(e,f,F,E,c,1);quad(f,a,A,F,c,.92);quad(A,B,E,F,c,1.08);quad(f,e,b,a,c,.72)
 }
 function prism(x,y,z,n,r,h,c,r2=r,a0=Math.PI/n){
  const lower=[],upper=[];for(let i=0;i<n;i++){const a=i*2*Math.PI/n+a0;lower.push([x+r*Math.cos(a),y,z+r*Math.sin(a)]);upper.push([x+r2*Math.cos(a),y+h,z+r2*Math.sin(a)])}
  for(let i=0;i<n;i++){const j=(i+1)%n;quad(lower[i],lower[j],upper[j],upper[i],c,.85+.14*Math.cos(i*1.6));tri([x,y+h,z],upper[i],upper[j],c,1.06);tri([x,y,z],lower[j],lower[i],c,.7)}
 }
 return {position,color,tri,quad,block,prism,get triangles(){return position.length/9}};
}
export function caveGeometry(){
 const m=makeMesh(),{tri,quad}=m,N=16;
 const layers=[{z:1.55,rx:1.55,ry:2.55,ox:3.85,oy:3.6},{z:-.1,rx:1.55,ry:2.38,ox:4.45,oy:4.5},{z:-2.3,rx:1.32,ry:1.94,ox:4.7,oy:5.0},{z:-4.3,rx:.86,ry:1.24,ox:3.2,oy:3.5}];
 const inner=[],outer=[],rock=[0x656574,0x73717e,0x565663,0x777580,0x696875];
 for(let k=0;k<layers.length;k++){const l=layers[k],I=[],O=[];
  for(let i=0;i<=N;i++){const a=Math.PI*i/N,s=Math.sin(a),c=Math.cos(a),w=1+.065*Math.sin(i*3.1+k*.8),v=1+.12*Math.sin(i*2.7+k*1.8);
   I.push([l.rx*c*w,l.ry*s*w,l.z+.05*Math.sin(i*2)]);O.push([l.ox*c*v,l.oy*s*v-.08,l.z+.24*Math.sin(i*1.7+k)]);
  }inner.push(I);outer.push(O)
 }
 for(let i=0;i<N;i++){
  quad(inner[0][i],inner[0][i+1],outer[0][i+1],outer[0][i],rock[i%5]);
  for(let k=1;k<layers.length;k++){
   quad(outer[k-1][i],outer[k-1][i+1],outer[k][i+1],outer[k][i],rock[(i+k*2)%5],.88+.12*Math.sin(i+k));
   quad(inner[k-1][i+1],inner[k-1][i],inner[k][i],inner[k][i+1],0x383641,.9-k*.15);
  }
  tri([0,.02,-4.42],inner[3][i],inner[3][i+1],0x201e29,.78);
  quad(inner[3][i],outer[3][i],outer[3][i+1],inner[3][i+1],0x545360);
 }
 for(let k=1;k<layers.length;k++)for(const i of [0,N])quad(inner[k-1][i],outer[k-1][i],outer[k][i],inner[k][i],0x4b4954);
 quad([-1.55,.015,1.55],[1.55,.015,1.55],[.86,.015,-4.3],[-.86,.015,-4.3],0x35323a);
 return m;
}
export function estateGeometry(){
 const m=makeMesh(),{tri,quad,block,prism}=m;
 const stone=0x817d87,trim=0xaaa19d,slate=0x393947,wood=0x40303a,glass=0x533c57;
 // Main hall has a real recessed entrance: no wall across its opening.
 block(0,-.045,-.62,6.45,.25,4.55,0x55515c);
 block(-1.88,.18,.99,2.52,3.98,.9,stone);block(1.88,.18,.99,2.52,3.98,.9,stone);
 block(0,2.66,.99,1.24,1.5,.9,stone);
 block(0,.18,-2.62,6.3,3.98,.38,stone);
 for(const side of [-1,1])block(side*3.01,.18,-.62,.35,3.98,3.62,stone);
 // Tall pitched roof, with thickness at the eaves and individual slate seams.
 const W=3.43,Y=4.18,H=6.03,Z=-2.94,F=1.56;
 for(const side of [-1,1]){
  quad([side*W,Y,Z],[side*W,Y,F],[0,H,F],[0,H,Z],slate);
  quad([side*W,Y-.14,Z],[side*W,Y-.14,F],[side*W,Y,F],[side*W,Y,Z],trim,.66);
  for(let row=1;row<=7;row++){const u=row/8,x=side*W*u,y=H+(Y-H)*u+.027;quad([x-.018,y,Z],[x+.018,y,Z],[x+.018,y,F],[x-.018,y,F],0x73707b,.67)}
 }
 for(const z of [Z,F])tri([-W,Y,z],[W,Y,z],[0,H,z],stone,.84);
 block(0,H-.035,(Z+F)/2,.16,.13,F-Z+.1,0x66606c);
 // Hexagonal towers, cornices and polygonal pointed roofs.
 for(const side of [-1,1]){
  const x=side*2.85,z=.46,n=8;
  prism(x,.02,z,n,.86,5.25,0x6d6877);
  for(const y of [.22,1.65,3.14,4.86,5.25])prism(x,y,z,n,.94,.13,trim);
  prism(x,5.38,z,n,1.06,2.22,slate,.045);
  prism(x,7.58,z,6,.06,.36,0x8e7c68,.022);
  // Buttresses do not occupy the doorway.
  block(side*3.23,.14,-1.37,.42,2.9,.54,0x706b78);
 }
 // Facade stone joints: relief, not coplanar duplicate wall faces.
 for(let row=0;row<8;row++){const y=.37+row*.43;
  for(const side of [-1,1]){
   const x=side*1.82;block(x,y,1.45,2.38,.038,.045,0x5d5964);
   for(let j=0;j<3;j++){const v=side*(.91+j*.72+(row%2)*.13);if(Math.abs(v)<2.64)block(v,y+.04,1.45,.035,.37,.043,0x5d5964)}
  }
 }
 // Recessed inner door sits back from the facade, arch voussoirs follow the opening.
 block(0,.19,.53,1.1,2.35,.14,wood);
 for(let i=0;i<5;i++)block(-.44+i*.22,.24,.615,.023,2.18,.025,0x8a6e68);
 for(const side of [-1,1])block(side*.66,.17,1.51,.18,1.81,.22,trim);
 for(let i=0;i<9;i++){
  const a=i*Math.PI/9,b=(i+1)*Math.PI/9,point=(r,t)=>[r*Math.cos(t),1.96+r*Math.sin(t),1.65];
  quad(point(.57,a),point(.57,b),point(.77,b),point(.77,a),i%2?trim:0x9b9091);
 }
 for(const side of [-1,1])for(const y of [1.01,2.85]){
  const x=side*1.52;
  block(x,y,1.47,.66,.92,.1,trim);block(x,y+.09,1.535,.45,.69,.085,glass);
  tri([x-.33,y+.92,1.56],[x+.33,y+.92,1.56],[x,y+1.25,1.56],trim);
  tri([x-.225,y+.88,1.57],[x+.225,y+.88,1.57],[x,y+1.1,1.57],glass);
  block(x,y+.09,1.595,.044,.86,.036,trim);
  block(x,y+.39,1.595,.44,.038,.036,trim);
 }
 for(let j=0;j<3;j++)block(0,.025,1.62+j*.27,1.53+j*.14,.16-j*.038,.4,0x918a8b);
 // Modest graveyard to either side of the walkway, within the graded pad.
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const x=side*(2.55+.18*Math.sin(i*2)),z=2.85+i*.88;
  block(x,-.025,z,.79,.12,.64,0x575958);block(x,.095,z-.18,.38,.65,.15,0x96928c);
  block(x,.58,z-.18,.54,.11,.18,0x9e9693);block(x,.66,z-.18,.11,.27,.15,0x9e9693);
 }
 return m;
}
export function architecture(scene){
 const sites=[[den,caveGeometry()],[manor,estateGeometry()]];
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const meshes=sites.map(([q,d])=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.position,3));g.setAttribute('color',new T.Float32BufferAttribute(d.color,3));g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,material);mesh.position.set(q[0],surface(...q),q[1]);mesh.layers.set(1);mesh.visible=false;scene.add(mesh);return mesh;
 });
 return (near)=>{meshes[0].visible=near(...den,37);meshes[1].visible=near(...manor,40);return {triangles:sites.reduce((n,q,i)=>n+(meshes[i].visible?q[1].triangles:0),0),visible:meshes.filter(m=>m.visible).length}};
}
