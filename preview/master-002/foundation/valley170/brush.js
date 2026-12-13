import * as T from '../vendor/three.module.min.js';
import {shapes} from '../geometry.js';
// Static, indexed batches. Bake wrap light and colour variation at creation;
// seasonal colour, frost and soft displacement stay in the vertex shader.
const library={...shapes,spire:new T.CylinderGeometry(.035,1,1,8),
  tent:new T.CylinderGeometry(.03,1,1,4,1,false,Math.PI*.25),
  drum:new T.CylinderGeometry(1,1,1,14),flared:new T.CylinderGeometry(1,.73,1,9),
  mill:new T.CylinderGeometry(.67,1,1,12),block:new T.DodecahedronGeometry(1,0)};
const lane=new T.Vector3(),v=new T.Vector3(),normal=new T.Vector3(),rot=new T.Quaternion(),m=new T.Matrix4(),e=new T.Euler();
const color=new T.Color(),up=new T.Vector3(0,1,0),light=new T.Vector3(-.57,.79,.48).normalize();
export const wood=0x663428, oak=0xa5542a, gold=0xffbb4a,cream=0xffe6ac,iron=0x393344;
export function paints(dabs){
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 const weights={value:new T.Vector4()},clock={value:0},snow={value:0};
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{dabs:{value:dabs},weights,clock,snow});
  shader.vertexShader='varying vec3 patina; attribute vec2 coat; uniform vec4 weights; uniform float clock,snow;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float kind=coat.x;
   float mask=coat.y;
   patina=vec3(position.xy*vec2(.51,.68)+position.z*vec2(.39,.21),kind);
   float lum=dot(color,vec3(.26,.64,.10));
   if(kind==1. || kind==2. || kind==8.){
     vec3 copper=mix(vec3(1.62,.21,.038),vec3(2.42,1.05,.072),clamp(color.r*3.,0.,1.));
     vColor=mix(vColor,copper*lum,weights.z);
     vec3 bud=kind==8.?vec3(2.64,.77,1.29)*lum+vec3(.107,.025,.02):vColor*vec3(1.06,1.17,1.09);
     vColor=mix(vColor,bud,weights.x);
     if(kind==2.)transformed.x+=mask*sin(position.z*3.+position.x*5.+clock*2.7)*.036;
   }
   if(kind==3.)vColor*=vec3(1.,1.-.19*weights.z,1.);
   if(kind==6.)vColor=mix(vColor,vec3(.24,.57,.07),weights.x*.86);
   if(kind==4.)vColor+=vec3(1.,.34,.042)*(.46+1.68*weights.w+.7*weights.z);
   if(kind==7.) transformed.z+=mask*.041*sin(position.x*3.+clock*3.);
   if(kind!=4.){
    float snowCover=smoothstep(.04,1.,mask*snow*1.25);
    vColor=mix(vColor,vec3(.78,.93,1.25)*(.55+mask*.62),snowCover);
    transformed.y+=snow*mask*(kind==2.?.032:.087);
   }
   vColor*=vec3(1.+weights.z*.16,1.-weights.z*.086,1.-weights.z*.17);
   vColor*=mix(vec3(1.),vec3(.58,.71,1.06),weights.w);
  `);
  shader.fragmentShader='varying vec3 patina; uniform sampler2D dabs;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float brush=texture2D(dabs,patina.xy).g;
    diffuseColor.rgb*=mix(.81+.43*brush,.52+1.15*brush,step(.5,patina.z));
  `);
 };
 mat.userData.board=dabs;
 mat.userData.set=(s,t)=>{weights.value.fromArray(s.weights);snow.value=s.snow;clock.value=t};
 return mat;
}
export function brush(parent,material){
 const xyz=[],rgb=[],coat=[],idx=[];
 function vertex(p,c,f,k,u){
   xyz.push(p.x,p.y,p.z);
   rgb.push(c.r*f,c.g*f,c.b*f+.012*Math.max(0,1-f));
   coat.push(k,u);
 }
 function put(name,tint,x,y,z,w,h,d,k=0,r=null){
   const g=library[name],a=g.attributes.position,b=g.attributes.normal;
   const q=r?.isQuaternion?r:rot.setFromEuler(e.set(...(r||[0,0,0])));
   m.compose(v.set(x,y,z),q,lane.set(w,h,d));color.set(tint);
   const first=xyz.length/3,green=k===1||k===8||k===3;
   for(let i=0;i<a.count;i++){
     v.fromBufferAttribute(a,i).applyMatrix4(m);
     normal.fromBufferAttribute(b,i).applyQuaternion(q);
     const dot=normal.dot(light),ny=normal.y;
     const f=(.48+.65*Math.max(0,dot)+.09*ny)*(green?1.05+.47*a.getY(i):1);
     vertex(v,color,f,k,green?.52+.46*ny:Math.max(0,ny));
   }
   if(g.index)for(const i of g.index.array)idx.push(first+i);
   else for(let i=0;i<a.count;i++)idx.push(first+i);
 }
 function beam(a,b,width,tint=wood,depth=width){
   lane.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const length=lane.length();
   rot.setFromUnitVectors(up,lane.normalize());
   put('box',tint,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,length,depth,0,rot);
 }
 function tri(a,b,c,tint,k=2,f=.8){
   color.set(tint);const start=xyz.length/3;
   vertex(v.fromArray(a),color,.48*f,k,0);
   vertex(v.fromArray(b),color,.81*f,k,.32);
   vertex(v.fromArray(c),color,1.34*f,k,1);
   idx.push(start,start+1,start+2);
 }
 function finish(){
   if(!idx.length)return;
   const g=new T.BufferGeometry();
   for(const [name,data,size] of [['position',xyz,3],['color',rgb,3],['coat',coat,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
   g.setIndex(idx);g.computeBoundingBox();g.computeBoundingSphere();g.boundingSphere.radius+=.35;
   const mesh=new T.Mesh(g,material);parent.add(mesh);return mesh;
 }
 return {put,beam,tri,finish};
}
