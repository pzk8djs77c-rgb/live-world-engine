import {heathMargin} from './continuity/hem.js'
import * as T from '../foundation/vendor/three.module.min.js';
import {streaming,coverage,predictor} from './world019/lattice020.js'
import {X,Z,cells,geometry,deckSegments,northWeight,waterLevel,floor,vertexHeight} from './terrain255.js';
import {local} from './world255.js';
import {shore} from './expanse255.js';
import {parchment,occlusion} from './parchment256.js';
const graphics=new URLSearchParams(globalThis.location?.search).get('graphics021c')!=='0'
// Clip the original triangles. Adjacent water triangles share the same exact
// wet vertex or shoreline cut. Normals are upward on this horizontal plane.
function indexedWater(g){
 const p=g.attributes.position,index=g.index.array,vertices=[],depth=[],faces=[]
 const remap=new Map(),wet=[],n=p.count
 const add=(key,x,z,d)=>{
  let i=remap.get(key)
  if(i==null){i=depth.length;remap.set(key,i);vertices.push(x,waterLevel,z);depth.push(d)}
  wet.push(i)
 }
 for(let k=0;k<index.length;k+=3){
  wet.length=0
  for(let j=0;j<3;j++){
   const a=index[k+j],b=index[k+(j+1)%3],ya=p.getY(a),yb=p.getY(b),low=ya<waterLevel
   if(low)add(a,p.getX(a),p.getZ(a),waterLevel-ya)
   if(low!==(yb<waterLevel)){
    const t=(waterLevel-ya)/(yb-ya)
    add(n+Math.min(a,b)*n+Math.max(a,b),p.getX(a)+(p.getX(b)-p.getX(a))*t,p.getZ(a)+(p.getZ(b)-p.getZ(a))*t,0)
   }
  }
  for(let j=1;j+1<wet.length;j++)faces.push(wet[0],wet[j],wet[j+1])
 }
 if(!faces.length)return null
 const out=new T.BufferGeometry(),up=new Float32Array(vertices.length)
 for(let i=1;i<up.length;i+=3)up[i]=1
 out.setIndex(faces);out.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 out.setAttribute('normal',new T.BufferAttribute(up,3));out.setAttribute('riverDepth',new T.Float32BufferAttribute(depth,1))
 out.computeBoundingBox();out.computeBoundingSphere()
 return out
}
export function waterGeometry(g){
 if(graphics)return indexedWater(g)
 const p=g.attributes.position,index=g.index.array,out=[],depth=[];
 for(let k=0;k<index.length;k+=3){
  const tri=[0,1,2].map(n=>{const i=index[k+n];return [p.getX(i),p.getY(i),p.getZ(i)]});
  const wet=[];
  for(let j=0;j<3;j++){
   const a=tri[j],b=tri[(j+1)%3],inside=a[1]<waterLevel,next=b[1]<waterLevel;
   if(inside)wet.push([a[0],waterLevel,a[2],waterLevel-a[1]]);
   if(inside!==next){const t=(waterLevel-a[1])/(b[1]-a[1]);wet.push([a[0]+(b[0]-a[0])*t,waterLevel,a[2]+(b[2]-a[2])*t,0])}
  }
  for(let j=1;j+1<wet.length;j++)for(const v of [wet[0],wet[j],wet[j+1]]){out.push(v[0],v[1],v[2]);depth.push(v[3])}
 }
 if(!out.length)return null;
 const result=new T.BufferGeometry();result.setAttribute('position',new T.Float32BufferAttribute(out,3));result.setAttribute('riverDepth',new T.Float32BufferAttribute(depth,1));result.computeVertexNormals();result.computeBoundingBox();result.computeBoundingSphere();return result;
}
// The presentation shader consumes soil, normals and position. Avoid the
// legacy per-vertex path, RGB and UV pass while retaining every triangle.
export function surfaceGrid({i,j,i1,j1}){
 const w=i1-i+1,h=j1-j+1,g=new T.BufferGeometry(),n=new T.Vector3()
 const p=new Float32Array(w*h*3),normals=new Float32Array(p.length),idx=new Uint16Array((w-1)*(h-1)*6)
 let k=0,t=0
 for(let b=j;b<=j1;b++)for(let a=i;a<=i1;a++,k++){
  const x=X[a],z=Z[b]
  p[3*k]=x;p[3*k+1]=vertexHeight(a,b);p[3*k+2]=z
  n.set(floor(x-.65,z)-floor(x+.65,z),1.3,floor(x,z-.65)-floor(x,z+.65)).normalize().toArray(normals,3*k)
  if(a>i&&b>j){
   idx[t++]=k-w-1;idx[t++]=k-1;idx[t++]=k-w
   idx[t++]=k-w;idx[t++]=k-1;idx[t++]=k
  }
 }
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(normals,3))
 g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingBox();g.computeBoundingSphere()
 return g
}
export function terrain(scene,U,northMap){
 const resources=parchment()
 const air=scene.userData.atmosphere021c
 resources.colourSeason={value:Number(!!air?.seasonsEnabled)}
 const riverWeather=air?.breeze||{value:new T.Vector4(0,0,0,0)}
 const reflections={value:Number(!!air?.weatherEnabled)}
 resources.riverWeather=riverWeather
 resources.reflections=reflections
 const waterQuality=resources.waterQuality={value:1}
 function ground(north){
  const mat=new T.MeshLambertMaterial();
  mat.customProgramCacheKey=()=>north?'north':'outer';
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,U,resources,{northMap:{value:northMap}});
   s.vertexShader='attribute vec3 soil; varying vec3 W,field;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nW=position;field=soil;');
   s.fragmentShader='uniform sampler2D stroke,tracks,northMap;uniform vec4 season,bounds256,riverWeather;uniform vec3 haze;uniform float colourSeason;varying vec3 W,field;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 p=W.xz;
    float wash=texture2D(stroke,p/31.3).r-.5;
    float grain=texture2D(stroke,(p+vec2(wash*.33))/8.6).r-.5;
    float stipple=texture2D(stroke,p.yx/4.7).r-.5;
    float h=wash*.84+grain*.36;
    float sunlit=clamp(.57+.14*sin(p.x*.44+p.y*.34)+.14*sin(p.y*.77-p.x*.23)+h*1.14-field.z*.68,0.,1.);
    vec3 grass=mix(vec3(.045,.157,.128),vec3(.445,.611,.136),sunlit);
    float dry=smoothstep(103.,183.,p.x)*(1.-smoothstep(-52.,9.,p.y));
    float oasis=1.-smoothstep(10.,30.,length((p-vec2(70.,120.))*vec2(.88,1.))+4.*wash);
    float tea=1.-smoothstep(9.,23.,length(p-vec2(-47.,222.4))+4.*wash);
    float grove=1.-smoothstep(7.,23.,length(p-vec2(22.,36.8))+4.*wash);
    float violet=smoothstep(40.,87.,p.x)*(1.-smoothstep(66.,88.,p.y));
    grass=mix(grass,vec3(.102,.166,.185)+.45*h,violet*.58);
    grass=mix(grass,vec3(.60,.34,.125)+h,dry*.78);
    grass=mix(grass,vec3(.56,.35,.088)+.61*h,season.z*.71);
    grass*=mix(vec3(1.),vec3(.91,1.14,.91),season.x);
    vec3 rock=mix(vec3(.155,.12,.17),vec3(.43,.39,.33),clamp(.5+h*1.74,0.,1.));
    float cliff=smoothstep(.15,.55,field.y+wash*.38+smoothstep(8.,20.,W.y)*.41);
    vec3 land=mix(grass,rock,cliff);
    land=mix(land,vec3(.79,.583,.324)+h*.59,1.-smoothstep(.19,.62,W.y+grain*.25));
    float lane=texture2D(tracks,(p-bounds256.xy+vec2(grain,wash)*.58)*bounds256.zw).r;
    float path=smoothstep(.12,.87,lane+h*.28);
    vec3 trail=mix(vec3(.519,.326,.146),vec3(.85,.612,.322),lane)+vec3(.86,.66,.48)*(grain*.52+stipple*.36);
    land=mix(land,vec3(.11,.29,.103)+.22*h,grove*.68);
    land=mix(land,vec3(.28,.51,.133)+h*.38,tea*.61);
    land=mix(land,vec3(.83,.521,.235)+.38*h,oasis);
    trail=mix(trail,vec3(.48,.237,.099)+.35*h,grove);
    trail=mix(trail,vec3(.63,.517,.433)+.26*h,tea);
    trail=mix(trail,vec3(.901,.697,.363)+h*.33,oasis);
    vec3 meadow=mix(land,trail,path)*(1.-field.z*.62)*(1.+grain*.33+stipple*.25);
    ${north?`vec2 uvN=clamp((p+vec2(32.5,26.))/vec2(80.6,93.6),.002,.998);
    vec3 cover=texture2D(northMap,uvN).rgb;
    float town=smoothstep(15.,32.,p.y);
    meadow=mix(meadow,cover*(1.+stipple*.19)*(1.+season.z*vec3(.59,-.23,-.48)),field.x*(1.-town*.63));
    path=max(path,smoothstep(.05,.4,cover.r-cover.g)*field.x);`:''}
    if(colourSeason>.5){
     float leaves=smoothstep(.13,.21,stipple-.36*grain+.5*wash)*(1.-smoothstep(.56,.97,path));
     meadow=mix(meadow,mix(vec3(.57,.104,.026),vec3(.98,.55,.09),.4+grain),leaves*.73*season.z);
     meadow*=1.-.12*season.x*(1.-path);
    }
    float wet=riverWeather.w*(1.-season.w);
    float pool=wet*path*smoothstep(.115,.19,-wash-.33*grain);
    meadow=mix(meadow*(1.-wet*(.13+.14*path)),haze*.58+vec3(.019,.032,.05),pool);
    float frost=max(season.w*.94,smoothstep(16.,22.,W.y+wash*6.)*.87);
    vec3 snow=vec3(.7,.82,.96)*(.81+.62*meadow.g-.35*path-.42*field.z-.48*cliff+.5*grain);
    diffuseColor.rgb=max(vec3(.014),mix(meadow,snow,frost));
    ${heathMargin(false)}
   `);
  };
  return mat
 }
 const landMat=ground(false),northMat=ground(true);
 const waterMat=new T.MeshLambertMaterial({side:T.DoubleSide});
 waterMat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U,resources);
  s.vertexShader='attribute float riverDepth; varying vec3 P;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nP=vec3(position.xz,riverDepth);');
  s.fragmentShader='varying vec3 P;uniform sampler2D stroke;uniform vec4 season,riverWeather;uniform vec3 haze;uniform float tick,reflections,waterQuality;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float w=texture2D(stroke,vec2(P.x*.077,P.y*.46+tick*.036)).r;
   float m=waterQuality<.62?w:texture2D(stroke,vec2(P.x*.19+tick*.019,P.y*.52-tick*.048)).r;
   if(waterQuality>1.)m=mix(m,texture2D(stroke,P.xy*.82+vec2(.02,-.05)*tick).r,.19);
   float d=max(0.,P.z+(m+w-1.)*.22);
   float crest=(1.-smoothstep(.0,.052,abs(d-.044+.018*sin(tick*1.8+P.x*1.7))));
   vec3 water=mix(vec3(.282,.734,.605),vec3(.034,.32,.399),smoothstep(.0,1.13,d));
   water+=vec3(.38,.48,.47)*crest+vec3(.27,.53,.47)*(m+w-.93)*.73+smoothstep(.64,.79,m)*.24;
   if(reflections>.05){
    float angle=1.-clamp(cameraPosition.y/max(1.,length(cameraPosition-vec3(P.x,0.,P.y))),0.,1.);
    float wave=.5+.5*sin(P.y*8.+m*7.-tick*1.83+P.x*1.79);
    water=mix(water,haze,reflections*(.12+.23*angle+.12*riverWeather.z)*(.8+.34*wave));
    water+=vec3(.25,.32,.28)*reflections*smoothstep(.73,.92,.49*wave+.39*w+.17*m);
    water+=vec3(.31,.38,.38)*smoothstep(.64,.8,w+.09*wave)*(1.-smoothstep(.071,.33,d));
    if(waterQuality>.66&&riverWeather.z>.03){
     vec2 grid=P.xy*1.8;
     float f=fract(dot(floor(grid),vec2(.517,.389))+tick*1.63);
     float ripple=abs(length(fract(grid)-.5)-.44*f);
     water+=vec3(.18,.26,.29)*(1.-smoothstep(.0,.063,ripple))*(1.-f)*riverWeather.z;
    }
   }
   diffuseColor.rgb=mix(water,vec3(.5,.71,.83)+.39*(w-.5),season.w*.89);
  `);
 };
 const tiles=[...cells()].map(q=>({...q,x0:X[q.i],x1:X[q.i1],z0:Z[q.j],z1:Z[q.j1],land:null,water:null,seen:0}));
 if(streaming)for(const q of tiles){q.xs=X.slice(q.i,q.i1+1);q.zs=Z.slice(q.j,q.j1+1)}
 const cover=streaming?coverage(scene,landMat,tiles,floor,false):null
 const predict=predictor(),near=[],stale=[]
 let generation=0,live=0;
 const dist=(q,x,z)=>Math.hypot(Math.max(q.x0-x,0,x-q.x1),Math.max(q.z0-z,0,z-q.z1));
 function load(q){
  const g=streaming?surfaceGrid(q):geometry(q),p=g.attributes.position,w=new Float32Array(p.count*3);let north=false;
  for(let k=0;k<p.count;k++){const x=p.getX(k),z=p.getZ(k);w[3*k]=northWeight(x,z,shore(...local(x,z)));north||=w[3*k]>0;w[3*k+1]=1-g.attributes.normal.getY(k);w[3*k+2]=occlusion(x,z)}
  g.setAttribute('soil',new T.BufferAttribute(w,3));
  q.land=new T.Mesh(g,north?northMat:landMat);q.land.receiveShadow=true;q.land.userData.place="Земля";scene.add(q.land);
  const wet=waterGeometry(g);if(wet){q.water=new T.Mesh(wet,waterMat);q.water.userData.place="Вода";scene.add(q.water)}
  live++;
 }
 function drop(q){if(!q.land)return;scene.remove(q.land);cover?.cancel(q.land.geometry);q.land.geometry.dispose();q.land=null;if(q.water){scene.remove(q.water);q.water.geometry.dispose();q.water=null}live--}
 // Decks follow the explicit legacy height samples. Shared cross-sections
 // avoid individual plank gaps. Decorative rails/abutments are later work.
 const groups=[];
 for(const seg of deckSegments()){
  const last=groups.at(-1),p=last?.at(-1);
  if(p&&Math.hypot(p[0]-seg.a[0],p[2]-seg.a[2],p[1]-seg.a[1])<1e-5)last.push(seg.b);
  else groups.push([seg.a,seg.b]);
 }
 const bridgeMat=new T.MeshLambertMaterial({color:0x95724f,side:T.DoubleSide});
 for(const points of groups){
  const v=[],idx=[];
  for(let i=0;i<points.length;i++){
   const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;
   for(const side of [-1,1])v.push(p[0]+side*dz/l*1.1,p[1],p[2]-side*dx/l*1.1);
   if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,bridgeMat);mesh.receiveShadow=true;mesh.userData.place="Мост";scene.add(mesh)
 }
 return (eye,focus,initial=false)=>{
  generation++;
  waterQuality.value=scene.userData.quality021c?.water??1;
  if(air?.weatherEnabled)reflections.value=scene.userData.quality021c?.reflections??1;
  const range=Math.max(50,U.range.value+32),ahead=streaming?predict(focus):null
  const goal=streaming&&scene.userData.previewTarget
  near.length=stale.length=0;cover?.reset()
  for(const q of tiles){
   const d=dist(q,eye.position.x,eye.position.z),centre=dist(q,focus.x,focus.z)
   const visible=d<range||centre<30
   const dest=goal?dist(q,goal.x,goal.z):Infinity
   const lead=ahead?dist(q,ahead.x,ahead.z):Infinity
   const wanted=visible||lead<40||dest<38
   if(wanted){
    q.seen=generation
    if(!q.land){
     q.d=Math.min(d,centre,lead+8,dest+24);q.visible=visible
     near.push(q)
    }
   }else if(q.land)stale.push(q)
   else q.waiting=false
   if(q.land){q.land.visible=visible;if(q.water)q.water.visible=visible}
  }
  near.sort((a,b)=>a.d-b.d)
  let built=0,covered=0
  for(const q of near){
   if(streaming?built>=(initial?6:3):!initial&&built>=3&&q.d>21){
    if(cover&&q.visible){cover.include(q);covered++;q.waiting=true}
    continue
   }
   load(q);built++
   q.land.visible=q.visible;if(q.water)q.water.visible=q.visible
   if(q.waiting&&q.d>32)cover?.refine(q,q.land.geometry)
   q.waiting=false
  }
  cover?.finish()
  if(streaming||live>90){
   stale.sort((a,b)=>a.seen-b.seen)
   let released=0
   for(const q of stale){
    if(streaming?stale.length-released<=12&&(generation-q.seen<=32||released>=3):live<=75)break
    drop(q);released++
   }
  }
  return {loaded:live,pending:Math.max(0,near.length-built),bridges:groups.length,covered,built}
 }
}
