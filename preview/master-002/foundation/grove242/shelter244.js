import * as T from '../vendor/three.module.min.js';
import {surface} from '../wilds244.js';
import {camp} from './path.js?r=242b';
// Bowed canvas, hand-sewn hem, folded flaps and shaded inner walls in one batch.
export function shelter(scene,site=camp,variant=0){
 const pos=[],rgb=[],idx=[],col=new T.Color();
 function point(x,y,z,c,value){
  pos.push(x,y,z);col.set(c).multiplyScalar(value);rgb.push(col.r,col.g,col.b)
 }
 function patch(n,m,paint){
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const k=pos.length/3;paint(i/n,j/m);
   if(i&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
 }
 for(const sign of [-1,1]){
  patch(24,16,(u,v)=>{
   const sag=Math.sin(Math.PI*u),f=Math.sin(v*Math.PI);
   const p=Math.cos(u*6*Math.PI);
   const x=(v-.127*f+.023*f*p)*sign,y=1.61-1.5*v-sag*(.134+.045*p)*(.89-.38*v);
   point(x,y,(u-.5)*2.59,v>.93||u<.05||u>.95?0x735838:v>.84?0xd89e50:[0x53817a,0x897452,0x647b61][variant%3],.85+.15*p+.14*sign+.12*v)
  });
  patch(8,10,(u,v)=>point(u*v*sign,1.58-1.5*v,-1.23,0x354849,.6+.23*u));
  patch(12,16,(u,v)=>{
   const d=(.54*u+.46)*v;
   point(sign*d,1.57-1.49*v,1.21+.068*Math.sin(13*u+v)*v,u<.12?0x925434:0xd9b876,.9+.28*Math.sin(13*u+v))
  })
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 m.position.set(site[0],surface(...site),site[1]);m.layers.set(1);scene.add(m);return m
}
