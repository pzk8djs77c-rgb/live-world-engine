import * as T from '../vendor/three.module.min.js';
import {surface} from '../wilds242.js?r=242b';
const {sin,cos,hypot,max,min,PI}=Math, TAU=2*PI;
const smooth=x=>(x=max(0,min(1,x)),x*x*(3-2*x));
import {camp,trail} from './path.js?r=242b';
const walk=[[16,-85],...trail.slice(1)];
function edge(x,z){
 let d=99;
 for(let i=1;i<walk.length;i++){
  const [a,b]=walk[i-1],[u,v]=walk[i],dx=u-a,dz=v-b,f=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  d=min(d,hypot(x-a-dx*f,z-b-dz*f))
 }
 return d-.55-.12*sin(2*x+z)-.08*sin(x*3-z*5)
}
// Vertex tints are in linear light. One index buffer for each distance band.
export function forest(scene,ground){
 let seed=45124;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=arr=>arr[Math.floor(rand()*arr.length)];
 const trees=[],meshes=[],ink=new T.Color(),t={value:0},night={value:0},fall={value:0},snow={value:0},focus={value:new T.Vector3()};
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false});
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{gust:t,dark:night,autumn:fall,snow,focus});
  s.vertexShader='uniform float gust,dark,autumn,snow; uniform vec3 focus; attribute vec4 stem; attribute vec2 paint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float wobble=sin(gust*1.52+position.x*.82+position.z*.28)+.32*sin(gust*2.7+position.z*2.3);
   transformed.xz+=vec2(.78,.34)*wobble*paint.x;
   float green=paint.y;
   vColor.rgb=mix(vColor.rgb,vColor.rgb*vec3(1.69,.75,.66),green*autumn);
   vColor.rgb=mix(vColor.rgb,vec3(.69,.82,.92)*(.62+vColor.g),snow*green);
   vColor.rgb*=mix(vec3(1.),vec3(.16,.27,.39),dark);
   if(stem.w>0.){
   vec2 axis=cameraPosition.xz-focus.xz;
   float along=clamp(dot(stem.xz-focus.xz,axis)/max(.01,dot(axis,axis)),0.,1.);
   vec3 hit=mix(focus,cameraPosition,along);
   float cover=(1.-smoothstep(1.15,3.8,length(stem.xz-hit.xz)))*smoothstep(.0,.32,along)*(1.-smoothstep(stem.w-.4,stem.w+1.6,hit.y));
   transformed=mix(transformed,stem.xyz-vec3(0.,.26,0.),cover*.999);
   }
  `)
 };
 let pos=[],rgb=[],meta=[],paint=[],idx=[],anchor=[0,-50,0,-40];
 function vert(x,y,z,c,k=1,w=0,g=1){
  ink.set(c);rgb.push(ink.r*k,ink.g*k,ink.b*k);pos.push(x,y,z);meta.push(...anchor);paint.push(w,g);return pos.length/3-1
 }
 function finish(range){
  const geo=new T.BufferGeometry();
  for(const [key,a,n] of [['position',pos,3],['color',rgb,3],['stem',meta,4],['paint',paint,2]])geo.setAttribute(key,new T.Float32BufferAttribute(a,n));
  geo.setIndex(idx);const m=new T.Mesh(geo,mat);m.layers.set(1);m.userData.range=range;scene.add(m);meshes.push(m);
  pos=[];rgb=[];meta=[];paint=[];idx=[]
 }
 // Rings describe asymmetric crowns, bark flares, draped skirts and moss.
 function rings(x,y,z,n,levels,c,g=1,wind=.02,irregular=.13){
  const offset=rand()*6.28;
  for(let j=0;j<levels.length;j++){
   const [h,r,k,ruffle=0,shift=0]=levels[j];
   for(let i=0;i<n;i++){
    const a=offset+i*TAU/n,w=r*(1+irregular*(.71*sin(a*3+1.1)+.57*cos(a*5)+.4*rand()));
    const b=vert(x+w*cos(a)+shift,y+h+ruffle*(i%2?.34:-.66)*(.65+.65*rand()),z+w*sin(a),c,k*(.73+.32*sin(a-1)+.22*rand()),wind*j/(levels.length-1),g);
    if(j){const f=i===n-1?b-n+1:b+1;idx.push(b-n,b,f,f,f-n,b-n)}
   }
  }
  // Close crowns and stone caps for top-down and reverse orbits.
  const top=pos.length/3-n;
  for(let i=2;i<n;i++)idx.push(top,top+i-1,top+i)
 }
 function leaf(x,y,z,a,r,h,width,c,wind=.03,g=1){
  const u=cos(a),v=sin(a),dx=u*r,dz=v*r;
  const b=vert(x,y,z,c,.43,0,g);
  vert(x+dx*.44-v*width,y+h*.61,z+dz*.44+u*width,c,.91,wind*.5,g);
  vert(x+dx*.44+v*width,y+h*.61,z+dz*.44-u*width,c,1.04,wind*.5,g);
  vert(x+dx,y+h,z+dz,c,1.48,wind,g);
  idx.push(b,b+1,b+2,b+1,b+3,b+2)
 }
 for(let i=0;i<580;i++){
  const a=TAU*rand(),r=5.1+9.3*rand(),x=15.9+cos(a)*r,z=-85+sin(a)*r*.85;
  if(z> -76.3||x<9||x>26.7||edge(x,z)<1.12||trees.some(q=>hypot(x-q.x,z-q.z)<1.71))continue;
  const h=(.68+rand()*.41)*(z> -83?3.6:r<7?5.15:7.3),w=h*(.185+.087*rand()),y=surface(x,z);
  if(z> -82&&x>12&&x<19.7&&z< -76.3)continue;
  const spruce=rand()>.24||z> -83;
  trees.push({x,y,z,h,w});anchor=[x,y,z,y+h];
  rings(x,y,z,8,[[-.38,.46,.43],[.21,.31,.71],[1.3,.185,1],[h*.76,.096,.52]],0x89503c,0,0);
  for(let i=0;i<5;i++){
   const a=i*1.26+rand()*.35,u=cos(a),v=sin(a),l=.59+rand()*.65;
   const b=vert(x,y+.58,z,0x87583e,.8,0,0);
   vert(x-v*.26,y-.08,z+u*.26,0x513325,.68,0,0);
   vert(x+v*.26,y-.08,z-u*.26,0x6a4830,.77,0,0);
   vert(x+u*l,surface(x+u*l,z+v*l)+.025,z+v*l,0x685039,.81,0,0);
   idx.push(b,b+1,b+3,b,b+3,b+2)
  }
  if(spruce){
   const c=pick([0x31735e,0x41865f,0x407660,0x518852,0x3d7c6a]);
   for(let l=0;l<5;l++){
    const H=h*(.18+l*.137),R=w*(1-.146*l),k=.67+.16*l;
    rings(x,y+H,z,14,[[0,.61*R,.3*k],[.02,R,1.04*k,R*.43],[.37*R,.73*R,1.17*k,R*.19],[h*.31,.023,.55*k]],c,.56,.052,.12);
    if(r<10.5)for(let f=0;f<17;f++){
     const a=f*2.399+l*.752,L=R*(.93+.26*rand()),D=.42*R;
     const b=vert(x+D*cos(a),y+H+.73*R,z+D*sin(a),c,.51*k,.025,.6);
     for(const j of [-1,1])vert(x+.816*R*cos(a+.266*j),y+H+.235*R,z+.816*R*sin(a+.266*j),c,(.95+.19*j)*k,.034,.6);
     vert(x+L*cos(a),y+H+R*(rand()*.22-.17),z+L*sin(a),c,k*(1.15+.48*rand()),.042,.63);
     idx.push(b,b+1,b+2,b+1,b+3,b+2)
    }
   }
  }else{
   const c=pick([0x80ae52,0x639f57,0x539565,0x81a84b]);
   for(let j=0;j<6;j++){
    const a=j*2.4,r=w*(.73+rand()*.27),d=j===5?0:w*.66;
    rings(x+d*cos(a),y+h*(.53+j*.066),z+d*sin(a),9,[[-.52*r,.22*r,.36],[0,r,.76,.22],[r*.64,r*.8,1.07,.2],[r,.12,1.31]],c,1,.057,.21);
    for(let i=0;i<33;i++){
     const b=i*2.39,dist=r*rand()*.96;
     leaf(x+d*cos(a)+cos(b)*dist,y+h*(.53+j*.066)+.92*r-.66*dist*dist/r,z+d*sin(a)+sin(b)*dist,b,.38*r,.23*r,.142*r,c,.06)
    }
   }
  }
 }
 finish(54);anchor=[0,-50,0,-40];
 const bushes=[];
 for(let i=0;i<200;i++){
  const x=7+rand()*19,z=-94+rand()*17,d=hypot(x-15.6,z+85);
  if(edge(x,z)<.69||d<4+rand()||d>10.9||x<9)continue;
  const y=surface(x,z),r=.28+.64*rand(),a=rand()*6.28;
  bushes.push([x,z,r]);
  const stone=rand()<.26;
  rings(x,y,z,7,[[-.17,.77*r,.46],[.23*r,r,.79],[.68*r,.79*r,.97],[r,.14*r,1.21]],stone?0x799088:pick([0x39815a,0x548f4e,0x427b52]),stone?.12:1,.009,.21);
  if(stone)rings(x-.07,y+.61*r,z,7,[[0,r*.73,.76],[.33*r,r*.55,1],[.42*r,.05,1.19]],0x81a948);
  else for(let j=0;j<9;j++){
   const angle=a+j*2.4,u=cos(angle),v=sin(angle),rise=rand(),distance=r*(.25+.49*rise);
   const cx=x+distance*u,cy=y+r*(.8+.26*sin(j*4+a)-.18*rise),cz=z+distance*v;
   // Rounded clusters follow the bush volume, with folded leaves on the sun side.
   const tint=[0x679f4f,0x598f48,0x779f47,0x699e43][j%4];
   for(let k=0;k<4;k++){
    const b=angle+k*1.57,l=r*(.25+.11*cos(j+k)),dx=cos(b)*l,dz=sin(b)*l;
    const i=vert(cx,cy-.16*r,cz,tint,.39,.005);
    for(const [f,w,h] of [[.45,.42,.25],[.45,-.42,.25],[.86,.31,.32],[.86,-.31,.32],[1,0,.33]])
     vert(cx+dx*f-dz*w,cy+(h-.14)*r,cz+dz*f+dx*w,tint,(.58+.71*f+.21*w)*(.85+.24*cos(j)),.008+.032*f)
    idx.push(i,i+1,i+2,i+1,i+2,i+3,i+3,i+2,i+4,i+3,i+4,i+5)
   }
  }
 }
 finish(39);
 for(let i=0;i<1810;i++){
  const x=9+rand()*14,z=-91.8+rand()*14,d=hypot(x-15.5,z+85),e=edge(x,z);
  if(e<.02||d>9.6||d<1.6||x<14&&x>11.5&&z> -86&&z< -83||d<3.6&&rand()<.37)continue;
  const y=surface(x,z)-.028,scale=min(1,e+.31)*(.49+.51*rand())*(d<4?.41:.87),h=scale*(.18+.31*rand());
  const c=pick([0x86b45b,0x72a04e,0x8db659,0x9ac368,0x659952,0x83ad61]);
  for(let j=0;j<4;j++){
   const a=rand()*TAU,r=.05+rand()*h,H=h*(.45+rand()*.69);
   if(j<2||d<6.7)leaf(x,y,z,a,r,H,h*.153,c,h*.133)
  }
  if(rand()<.094){
   const petal=pick([0xffcb71,0xffeee0,0xf6a3a3,0xcdabff,0xfff4bf]);
   for(let j=0;j<3;j++){
    const X=x+rand()*.28,Z=z+rand()*.28,H=h*(1.3+rand()*.55);
    leaf(X,y,Z,0,.03,H,.014,0x819447,.014);
    for(let n=0;n<5;n++)leaf(X+.03,y+H,Z,n*1.257,.064,.03,.025,petal,.014);
    rings(X+.03,y+H,Z,5,[[0,.028,.9],[.036,.016,1.5]],0xffb834,1,.014)
   }
  }
 }
 for(let i=0;i<72;i++){
  const x=9+rand()*14,z=-91+rand()*13,d=hypot(x-15.5,z+85);
  if(d<3.6||edge(x,z)<.38)continue;
  const y=surface(x,z);
  for(let j=0;j<6;j++){
   const a=j*1.047+rand()*.4,r=.38+.41*rand(),u=cos(a),v=sin(a);
   for(let k=0;k<6;k++){
    const f=k/6,w=.17*(1-f*.71);
    for(const j of [-1,1])leaf(x+u*f*r,y+.57*r*sin(1.94*f),z+v*f*r,a+j*1.05,w,.08,w*.26,0x94c655,.022)
   }
  }
 }
 finish(28);
 // Screen the lower approach with light, widely spaced firs. Independent
 // bounds let the whole stand drop out on the close, forward-facing view.
 const margin=[];
 for(let i=0;i<320&&margin.length<64;i++){
  const x=9+rand()*19,z=-76.5+rand()*14.7;
  if(hypot(x-camp[0]-.4,z-camp[1])<3.12||edge(x,z)<1.92||x>24&&z> -70||hypot(x-17,z+55)<8.7||margin.some(([a,b])=>hypot(a-x,b-z)<1.91))continue;
  const y=surface(x,z),h=(3.12+rand()*2.9)*(.38+.62*smooth((hypot(x-15,z+76)-2.5)/4)),w=h*(.25+rand()*.07),col=pick([0x36705a,0x498756,0x32745b,0x548751]);
  anchor=[x,y,z,y+h];margin.push([x,z]);
  rings(x,y,z,5,[[-.27,.206,.6],[h*.52,.107,.89]],0x684433,0,0);
  for(let l=0;l<3;l++){
   const r=w*(1-.23*l);
   rings(x,y+h*(.18+l*.207),z,8,[[0,r,.68+.15*l,r*.29],[.38*r,r*.78,.95+.14*l],[.41*h,.018,.8+.15*l]],col,.7,.033,.1)
  }
 }
 finish(58);
 anchor=[0,-50,0,-40];
 for(let i=0;i<334;i++){
  const a=rand()*TAU,r=1.3+rand()*2.48,x=camp[0]+cos(a)*r+.41,z=camp[1]+sin(a)*r;
  if(z> -59&&x>14&&x<17||hypot(x-16.97,z+60.65)<.78||x<16.55&&x>14.15&&z> -62.1&&z< -59.3)continue;
  const y=surface(x,z),h=.14+rand()*.21;
  for(let n=0;n<4;n++)leaf(x,y-.025,z,rand()*TAU,h*.86,h,h*.18,n%2?0x76a24d:0x9abd56,.03)
 }
 finish(27);
 meshes.at(-1).userData.camp=true;
 // Bake the path, dappled sun, contact shade and moss into one mipmapped ground wash.
 const tile=document.createElement('canvas');tile.width=tile.height=768;
 const ctx=tile.getContext('2d');ctx.scale(32,32);ctx.translate(-4,97);
 function stain(x,z,r,c){
  const f=ctx.createRadialGradient(x,z,0,x,z,r);f.addColorStop(0,c);f.addColorStop(1,'transparent');
  ctx.fillStyle=f;ctx.fillRect(x-r,z-r,r*2,r*2)
 }
 ctx.fillStyle='#3c7955';ctx.fillRect(4,-97,24,24);
 stain(16,-85,9.3,'#b1ce61');stain(16,-83,6,'#a8c654');
 for(let i=0;i<440;i++)stain(4+24*rand(),-97+24*rand(),.5+rand()*1.5,pick(['#91bf5638','#44894847','#f5e27831','#264f4930']));
 ctx.beginPath();ctx.moveTo(...walk[0]);
 for(let i=1;i<walk.length-1;i++){let [x,z]=walk[i],[a,b]=walk[i+1];ctx.quadraticCurveTo(x,z,(a+x)/2,(b+z)/2)}
 ctx.lineTo(...walk.at(-1));ctx.lineCap='round';
 for(const [w,c] of [[1.79,'#aaad58'],[1.48,'#c8af68'],[1.18,'#d7b575'],[.82,'#e1bd81']]){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
 for(let i=0;i<5300;i++){
  const x=4+24*rand(),z=-97+24*rand(),e=edge(x,z);
  ctx.fillStyle=e<0?pick(['#ae724c60','#ffdea677']):pick(['#22523939','#cce67646']);
  ctx.beginPath();ctx.ellipse(x,z,.02+rand()*.114,.017+rand()*.04,rand()*3,0,TAU);ctx.fill()
 }
 for(const {x,z,w} of trees){stain(x+.7,z-.7,2.4*w,'#0c394781');stain(x,z,w,'#0a292da8')}
 for(const [x,z,w] of bushes)stain(x,z,w*1.71,'#143625ba');
 for(const [x,z,r] of [[16,-87,3.7],[15,-87,2.9],[16.4,-84,.86],[12.6,-84,1.8]])stain(x,z,r,'#3e25258a');
 const tex=new T.CanvasTexture(tile);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const prior=ground.onBeforeCompile;
 ground.onBeforeCompile=function(s,r){
  prior.call(this,s,r);s.uniforms.groveMap={value:tex};
  s.vertexShader='varying vec2 lawn;\n'+s.vertexShader.replace('#include <project_vertex>','lawn=position.xz;\n#include <project_vertex>');
  s.fragmentShader='varying vec2 lawn; uniform sampler2D groveMap;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
    vec2 at=(lawn-vec2(4.,-97.))/24.;
    float blend=1.-smoothstep(.329,.49,length(at-.5));
    vec3 dye=texture2D(groveMap,at).rgb;
    dye*=mix(vec3(.86,1.,1.),vec3(1.5,.76,.63),seasonWeights.z);
    diffuseColor.rgb=mix(diffuseColor.rgb,dye,blend*(1.-cover*.94));
    #include <normal_fragment_begin>
  `)
 };
 ground.customProgramCacheKey=()=> 'apothecary-ground-242';
 return (time,s,light,camera,target)=>{
  t.value=time;night.value=light.night;fall.value=s.autumn;snow.value=s.snow;focus.value.copy(target);
  const d=hypot(camera.position.x-16,camera.position.z+85);
  const framing=hypot(target.x-16,target.z+85)<14;
  for(const m of meshes)m.visible=m.userData.camp?hypot(camera.position.x-camp[0],camera.position.z-camp[1])<27&&!framing:d<m.userData.range||framing&&m.userData.range>=39;
 }
}
