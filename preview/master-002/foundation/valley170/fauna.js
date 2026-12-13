import * as T from '../vendor/three.module.min.js';
import {brush} from './brush.js';
// One decorative flock per visible yard. No entries in the regional roster,
// inventory or save. Ground pecking pivots about the neck, wings about roots.
export function flock(group,floor,region){
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const clock={value:0},snow={value:0};
 mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{clock,snow});
   shader.vertexShader='uniform float clock,snow;attribute vec2 coat;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float id=floor(coat.x*.1);
    float part=coat.x-10.*id;
    float t=clock+id*9.;
    if(id<4.){
      float a=t*.66;
      float peck=pow(max(0.,cos(t*3.1)),3.)*1.32;
      if(part==1.){
        vec2 p=transformed.xy-vec2(.09,.218);
        transformed.xy=vec2(dot(p,vec2(cos(peck),sin(peck))),dot(p,vec2(-sin(peck),cos(peck))))+vec2(.09,.218);
      }
      transformed.y+=.21*snow+.017*abs(sin(t*8.));
      vec2 p=transformed.xz;
      transformed.xz=vec2(dot(p,vec2(cos(a),-sin(a))),dot(p,vec2(sin(a),cos(a))));
      transformed.xz+=vec2(.53*sin(a),-.53*cos(a))+vec2(id==0.?1.1:id==1.?-2.8:.0,id==0.?3.47:id==1.?4.62:2.1);
    }else{
      transformed.y+=abs(position.z)*.74*sin(t*9.4);
      float a=clock*.53+id*.135;
      vec2 p=transformed.xz;
      transformed.xz=vec2(dot(p,vec2(cos(a),-sin(a))),dot(p,vec2(sin(a),cos(a))));
      transformed+=vec3(7.*sin(a)-1.,4.57+.26*id+.35*sin(t),-5.*cos(a)-2.5);
    }
   `);
 };
 const batch=brush(group,mat),p=batch.put;
 for(let i=0;i<3;i++){
   const k=i*10,c=[0xfff0cc,0xc45c26,0xf6bf65][i],comb=0xda3625;
   p('block',c,0,.209,0,.161,.129,.117,k);
   p('rock',c,.137,.321,0,.081,.12,.089,k+1);
   p('bud',comb,.139,.436,0,.06,.044,.032,k+1);
   p('bud',0xff9834,.225,.33,0,.071,.036,.048,k+1);
   for(const a of [-1,1]){
     p('bud',0x342628,.166,.377,a*.068,.018,.018,.018,k+1);
     p('bud',0xffbb39,.02,.067,a*.051,.025,.089,.018,k);
     p('bud',i===1?0x2a5457:0xcd7432,-.134,.292,a*.037,.079,.119,.052,k,[0,0,.73]);
   }
 }
 for(let i=4;i<=8;i++){
   const k=i*10;
   p('bud',0x252742,0,0,0,.225,.066,.059,k);
   for(const a of [-1,1]){
     batch.tri([.127,0,0],[-.12,.02,0],[-.064,.161,a*.469],0x293950,k);
     batch.tri([-.058,0,0],[-.164,0,0],[-.33,.038,a*.108],0x263244,k);
   }
 }
 const mesh=batch.finish();mesh.frustumCulled=false;mesh.position.y=floor(0,0);
 return (t,s,dist)=>{clock.value=t+region*2;snow.value=s.snow;mesh.visible=dist<31};
}
