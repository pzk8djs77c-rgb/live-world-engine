import * as T from '../vendor/three.module.min.js';
import {planVillage,jobs,DAY,noise} from './village.js?r=242b';
import {geometry,profile} from '../life221/tailor.js';
const {sin,cos,min,max,PI}=Math;
const N=16,J=11;
const wood=0x8c4a28,cut=0xf5b95c,metal=0x586371;
function motion(q,p,t,stride,out){
 const step=q.activity==='walk',s=q.stage,beat=sin(stride*2*PI/.99+p.n);
 const phase=t*(4.4+noise(p.n,4))+p.n*3.1,f=sin(phase),pulse=(1-cos(phase))*.5;
 const left=max(0,cos(stride*2*PI/.99+p.n)),right=max(0,-cos(stride*2*PI/.99+p.n));
 let lean=p.old?.118:.025,head=-lean+.05*sin(phase*.56),yaw=.22*sin(phase*.27+p.n),drop=0;
 let a=-.09,b=-.09,l=-.19,r=-.19,open=.14,leg=0,k1=.06,k2=.06,sit=0,roll=.024*f;
 if(step){a+=.57*beat;b-=.57*beat;leg=.59*beat;k1+=.66*left;k2+=.66*right;lean+=.095;drop+=.035*Math.abs(beat)}
 if(q.item||['pick','place','sort','draw','unload','offer','take','warming'].includes(s)){
  a=b=-.98+.09*f;l=r=-.78;open=-.17;
  if(s==='pick'||s==='place'||s==='draw'||s==='unload'){lean+=.59;drop-=.067;head+=.11;k1=k2=.5}
  if(s==='offer'||s==='take'){a=b=-1.24;l=r=-.45}
 }
 if(q.tool)b=-.71;
 if(s==='chop'){a=-.6;b=-2.43+.92*pulse;r=-.38;lean+=.36*pulse;drop-=.028*pulse;head=-.14;open=.035}
 if(s==='plane'){a=-1.21+.38*f;b=a+.06;r=l=-.37;open=-.09;lean+=.41-.19*f;head=.13}
 if(s==='repair'||s==='chisel'){a=-1.07;b=-1.33+.65*f;r=-.46;lean+=.38+.14*f;head=.12}
 if(s==='garden'||s==='plant'||s==='reap'||s==='tidy'){a=-.74;b=-1.31+.46*f;lean+=.47+.13*f;head=.11}
 if(s==='gather'){a=-.84;b=-1.24+.32*f;lean+=.62;head=.14;k1=k2=.36}
 if(s==='bake'){a=b=-1.02+.31*f;l=r=-.46;lean+=.18}
 if(s==='sew'){a=-1.22;b=-1.16+.19*f;l=r=-1.02;open=-.12;lean+=.28;head=.24}
 if(s==='equip'){lean+=.45;b=-1.21}
 if(s==='eat'){b=-.83-.38*pulse;r=-1.64-.24*pulse;open=-.11;head+=.19*pulse}
 if(s==='wave'){b=-2.29+.11*f;open=.39+.23*f;r=-.45}
 if(s==='speak'){b=-.63+.29*f;r=-.82-.22*f;open=.22-.12*f;head+=.143*f;yaw*=.42}
 if(s==='listen'||s==='wait'){head+=.119*sin(phase*.68);yaw*=.39}
 if(s==='rest'||s==='sit'){lean+=.11;head+=.17+.09*f;b=-.49;a=-.51}
 if(s==='sit'){sit=1;drop-=.075;a=b=-.85;l=r=-.56}
 if(s==='play'){drop+=.12*max(0,f);a=-.61+.56*f;b=-.61-.56*f;open=.72}
 out.set([lean,head,yaw,drop,a,b,l,r,open,leg,k1,k2,sit,roll]);
}
// All residents share a single indexed mesh per LOD and one matrix texture.
// Matrix rows remain keyed to the roster even as residents enter buildings.
export function players(root,floor,set,metrics=false){
 const data=new Float32Array(16*J*N),atlas=new T.DataTexture(data,4*J,N,T.RGBAFormat,T.FloatType);
 const mat=new T.MeshLambertMaterial({vertexColors:true});
 mat.customProgramCacheKey=()=> 'north-tailor-1';
 mat.onBeforeCompile=shader=>{
  shader.uniforms.palette={value:atlas};
  shader.vertexShader=`
   uniform highp sampler2D palette;
   attribute float joint;
   mat4 boneMatrix(float id){
    ivec2 uv=ivec2(4*(int(id)%11),int(id)/11);
    return mat4(texelFetch(palette,uv,0),texelFetch(palette,uv+ivec2(1,0),0),
     texelFetch(palette,uv+ivec2(2,0),0),texelFetch(palette,uv+ivec2(3,0),0));
   }
  `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
   mat4 bindPose=boneMatrix(joint);
   vec3 objectNormal=mat3(bindPose)*normal;
  `).replace('#include <begin_vertex>','vec3 transformed=(bindPose*vec4(position,1.)).xyz;');
 };
 const body=new T.Mesh(new T.BufferGeometry(),mat),propMat=new T.MeshLambertMaterial();
 const block=new T.InstancedMesh(new T.BoxGeometry(),propMat,320);
 const round=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,9),propMat,256);
 const shade=new T.InstancedMesh(new T.CircleGeometry(1,12),new T.MeshBasicMaterial({transparent:true,opacity:.32,depthWrite:false,color:0x391d22}),N);
 const batches=[block,round,shade],obj=new T.Object3D(),c=new T.Color(),local=new T.Matrix4(),v=new T.Vector3(),euler=new T.Euler();
 for(const mesh of [body,...batches]){mesh.frustumCulled=false;root.add(mesh);if(mesh.isInstancedMesh){mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)}}
 const m=Array.from({length:J},()=>new T.Matrix4()),curr=new Float32Array(14),prev=curr.slice();
 function joint(i,parent,x,y,z,rx=0,ry=0,rz=0){
  local.makeRotationFromEuler(euler.set(rx,ry,rz,'YXZ'));
  local.setPosition(v.set(x,y,z).applyMatrix4(local).negate().add(obj.position.set(x,y,z)));
  m[i].multiplyMatrices(m[parent],local);
 }
 function pose(i,q,p,t,y){
  motion(q,p,t,q.stride,curr);
  curr[2]+=q.glance||0;
  if(q.prev&&q.blend<1){
   motion(q.prev,p,t,q.stride,prev);
   for(let j=0;j<curr.length;j++)curr[j]=prev[j]+(curr[j]-prev[j])*q.blend;
  }
  const [lean,head,look,drop,a,b,l,r,open,leg,k1,k2,sit,roll]=curr;
  m[0].makeRotationY(q.yaw).scale(v.setScalar(p.height));
  m[0].setPosition(q.x,y+(drop+.005*sin(3*t+i))*p.height,q.z);
  joint(1,0,0,.423,0,lean,.102*leg,roll);
  joint(2,1,0,.689,0,head,look,.028*sin(t*2+i));
  for(const s of [-1,1]){
   const j=s<0?3:5,k=s<0?7:9,knee=s<0?k1:k2,x=s*p.span;
   joint(j,1,x,.582,0,s<0?a:b,0,s*open);
   joint(j+1,j,x,.463,0,s<0?l:r);
   joint(k,0,.066*s,.365,0,-1.47*sit+s*leg-.43*knee,0,s*.044);
   joint(k+1,k,.066*s,.186,0,knee+1.47*sit);
  }
  for(let j=0;j<J;j++)m[j].toArray(data,(i*J+j)*16);
 }
 function part(mesh,x,y,z,w,h,d,color,rx=0,rz=0,parent){
  obj.position.set(x,y,z);obj.rotation.set(rx,0,rz);obj.scale.set(w,h,d);obj.updateMatrix();
  const i=mesh.count++;
  mesh.setMatrixAt(i,parent?local.multiplyMatrices(parent,obj.matrix):obj.matrix);
  if(mesh!==shade)mesh.setColorAt(i,c.set(color));
 }
 const box=(...v)=>part(block,...v),tube=(...v)=>part(round,...v);
 function fixtures(frame,s){
  const level=(x,z)=>floor(x,z)+s.snow*.204;
  for(const key of ['wood','craft','repair','field','herb','bake','sew']){
   const [x,z]=jobs[key].target,y=level(x,z);
   if(key==='wood'){
    tube(x,y+.153,z,.205,.306,.205,wood);
    tube(x,y+.313,z,.195,.017,.195,cut);
    tube(x,y+.39,z,.08,.15,.08,0xb97138);
   }else if(key==='field'){
    box(x,y+.03,z,.46,.075,.76,0x684528);
    for(let i=0;i<4;i++)tube(x,y+.09,z-.27+.18*i,.075,.102,.069,s.winter>.5?0xede8e4:0x6a992b);
   }else if(key==='herb'){
    box(x,y+.06,z,.55,.12,.58,0x684528);
    for(let i=0;i<5;i++){tube(x+.16*sin(i*2.4),y+.21,z+.18*cos(i*2.4),.072,.26,.067,0x53804b);tube(x+.16*sin(i*2.4),y+.35,z+.18*cos(i*2.4),.048,.08,.048,0xc6b7dc)}
   }else if(key==='bake'){
    box(x,y+.28,z,.67,.56,.68,0x8d7060);
    tube(x,y+.61,z,.35,.23,.35,0xa48b7d);
    box(x+.341,y+.29,z,.018,.23,.30,0x39251d);
    box(x+.36,y+.20,z,.17,.055,.34,0xa65a31);
   }else if(key==='sew'){
    for(const sign of [-1,1])box(x,y+.20,z+sign*.25,.34,.40,.075,wood);
    box(x,y+.42,z,.48,.08,.65,0xb47c49);
    box(x,y+.49,z,.33,.06,.37,0x546995);
    tube(x,y+.55,z+.23,.045,.095,.045,0xd4a15b);
   }else{
    for(const sign of [-1,1])box(x,y+.177,z+sign*.237,.275,.354,.065,wood);
    box(x,y+.356,z,.389,.072,.67,0xad6d39);
    box(x,y+.416,z,.154,.064,.58,cut);
   }
  }
  const stacks={};
  for(const d of frame.delivered){
   const layer=stacks[d.key]||0;stacks[d.key]=layer+1;
   const [x,z]=jobs[d.key].drop;
   if(d.key==='wood'||d.key==='haul'){
    tube(x-.32,level(x,z)+.085+.139*layer,z,.073,.53,.073,cut,PI/2);
   }
   if(d.key==='craft'||d.key==='repair')box(x+.23,level(x,z)+.06+.12*layer,z,.26,.12,.58,cut);
   if(d.key==='herb')tube(x+.16,level(x,z)+.12+.05*min(layer,3),z,.105,.17,.105,0x59844b);
   if(d.key==='bake')tube(x+.16,level(x,z)+.095+.05*min(layer,3),z,.11,.11,.085,0xc18a41,PI/2);
   if(d.key==='sew')box(x+.16,level(x,z)+.05+.07*min(layer,3),z,.23,.07,.29,0x637ca9);
   if(d.key==='field')box(x+.26,level(x,z)+.085,z,.33,.17,.3,0xb17637);
  }
 }
 const toGrip=new T.Matrix4(),strike=new T.Vector3(),grip=new T.Matrix4(),item=new T.Matrix4(),h1=new T.Vector3(),h2=new T.Vector3();
 function props(q,p,t,snow){
  const x=p.span;
  h1.set(-x,.316,0).applyMatrix4(m[4]);h2.set(x,.316,0).applyMatrix4(m[6]);
  grip.copy(m[0]).setPosition(h2);
  if(q.tool){
   const axe=q.tool==='axe',plane=q.tool==='plane',hoe=q.tool==='hoe';
   const f=(1-cos(t*(4.4+noise(p.n,4))+p.n*3.1))*.5;
   if(q.tool==='shears'){
    box(-.027,-.02,.08,.022,.035,.16,metal,0,.25,grip);
    box(.027,-.02,.08,.022,.035,.16,metal,0,-.25,grip);
    tube(0,0,-.013,.044,.035,.044,0x8b5130,PI/2,0,grip);
   }else if(q.tool==='paddle'){
    tube(0,0,.17,.017,.36,.017,wood,PI/2,0,grip);
    box(0,0,.35,.14,.026,.18,cut,0,0,grip);
   }else if(q.tool==='needle'){
    tube(0,.01,.06,.008,.13,.008,0xd3d9d4,PI/2,0,grip);
    box(-.06,.02,.08,.13,.035,.15,0x546995,0,0,grip);
   }else if(plane){
    box(0,-.045,.085,.092,.073,.269,wood,0,0,grip);box(0,-.082,.16,.098,.032,.066,metal,0,0,grip);
   }else{
    const angle=q.stage==='tool'?.34:axe?.2+1.64*f:hoe?2.16+.42*f:1.04+1.05*f;
    const len=axe?.372:hoe?.433:.225;
    if(axe&&q.stage==='chop'){
     // Aim the blade at the top face, including terrain and the actor's height.
     const [tx,tz]=jobs.wood.target;
     strike.set(tx,floor(tx,tz)+snow*.204+.539,tz).applyMatrix4(toGrip.copy(grip).invert());
     const mix=f*f*(3-2*f);
     const swing=.12+(Math.atan2(Math.hypot(strike.x,strike.z),strike.y)-.12)*f;
     item.makeRotationFromEuler(euler.set(swing,mix*Math.atan2(strike.x,strike.z),0,'YXZ'));
     item.scale(v.set(1,1+mix*(strike.length()/(len*.91)-1),1));
    }else item.makeRotationX(angle);
    item.premultiply(grip);
    tube(0,len*.31,0,.019,len*1.38,.019,wood,0,0,item);
    box(0,len*.91,0,.063,.083,hoe?.137:.16,metal,0,0,item);
    if(axe)box(0,len*.91,.091,.044,.138,.047,0xd4e1da,0,0,item);
   }
  }
  if(q.stage==='eat'){
   tube(0,.034,.025,.052,.09,.056,0xe68c37,PI/2,0,grip);
   tube(0,.082,.025,.028,.012,.021,linen,0,0,grip);
  }
  if(!q.item)return;
  grip.setPosition(h1.lerp(h2,.5));
  if(q.item==='potion'){
   tube(0,.026,0,.087,.151,.078,0x33d5bb,0,0,grip);
   tube(0,.129,0,.048,.077,.046,0xe3aa54,0,0,grip);
  }else if(q.item==='logs'){
   for(let j=0;j<3;j++){
    const y=.035+(j===2?.097:0),z=j===2?0:j?.06:-.06;
    tube(0,y,z,.061,.55,.061,wood,0,PI/2,grip);
    for(const s of [-1,1])tube(.278*s,y,z,.051,.009,.051,cut,0,PI/2,grip);
   }
  }else if(q.item==='cloth'){
   for(let j=0;j<3;j++)box(0,.02+j*.045,0,.30,.045,.28,[0x637ca9,0xc2aa7c,0x8c4f54][j],0,0,grip);
  }else if(q.item==='herbs'||q.item==='bread'){
   tube(0,.02,0,.135,.13,.119,wood,0,0,grip);
   for(let j=0;j<4;j++)tube(.065*sin(j*2.4),.10,.065*cos(j*2.4),.055,q.item==='herbs'?.18:.10,.045,q.item==='herbs'?0x668b43:0xd19a48,q.item==='bread'?PI/2:.2,0,grip);
  }else if(q.item==='boards'||q.item==='stone'){
   for(const dy of [.014,.076])box(0,dy,0,.542,.056,.152,q.item==='stone'?metal:cut,0,0,grip);
  }else{
   tube(0,.015,0,.135,.141,.119,wood,0,0,grip);
   tube(0,.081,0,.145,.024,.125,cut,0,0,grip);
   if(q.item==='bucket')tube(0,.096,0,.129,.013,.112,0x64bfcd,0,0,grip);
   else for(let j=0;j<5;j++)tube(.067*sin(j*2.4),.117,.067*cos(j*2.4),.054,.085,.043,j%2?0xe54427:0xffae33,0,.34,grip);
  }
 }
 const linen=0xffe6bf;
 let plan,profiles,cache,identity,stamp='',lastDay,weather,history=new Map(),geom=[],lastFrame;
 function bind(roster,data,world){
  const day=world.day;
  const interruption=plan&&day===lastDay&&weather!==world.weather&&plan.cast.length===roster.length?
   {...plan.sample(world.dayFraction,{winter:0}),time:world.dayFraction*DAY}:null;
  if(day===lastDay+1){
   const ids=new Set(roster.map(p=>p.id));
   history=new Map([...plan.bonds].filter(([key])=>key.split('/').every(id=>ids.has(id))));
  }else if(lastDay!==day)history=new Map();
  plan=planVillage(roster,data,world,history,interruption);lastDay=day;weather=world.weather;
  profiles=plan.cast.map(profile);
  identity=profiles.map(p=>[p.n,p.area,+p.young,+p.old,p.height].join(":")).join(",");cache=lastFrame=null;
 }
 function sample(f,s){
  if(cache?.f!==f||cache.s!==s)cache={f,s,frame:plan.sample(f,s)};
  return cache.frame;
 }
 function inspect(id,time,s){
  const i=plan.cast.findIndex(a=>a.p.id===id);
  if(i>=0)return {person:plan.cast[i].p,pose:sample(time,s).poses[i]};
 }
 function update(s,f,dist,paused,result,world,remote=false){
  const lod=dist<18?'near':dist<32?'mid':dist<40?'far':'distant';
  const low=lod!=='near',season=s.weights.indexOf(Math.max(...s.weights)),frame=sample(f,s);
  const stats={lod,active:0,walk:0,work:0,idle:0,play:0,indoor:0,life:frame.active.map(({where,phase,members,owner,item,occasion})=>({where,phase,members,owner,item,occasion})),stack:frame.delivered.some(d=>d.key==='wood')};
  if(metrics)stats.people=[];
  const key=season+'|'+identity;
  if(stamp!==key){
   stamp=key;for(const g of geom)g?.dispose();geom=[];lastFrame=null;
  }
  body.visible=dist<40&&profiles.length>0&&(!remote||frame.poses.some(q=>!q.inside&&q.x< -9));
  if(body.visible)body.geometry=geom[+low]??=geometry(profiles,season,low);
  const tick=low&&!remote?Math.floor(f*DAY*(dist<32?12:7)):f;
  const refresh=lastFrame?.remote!==remote||lastFrame?.tick!==tick||lastFrame.lod!==lod||lastFrame.snow!==s.snow;
  if(!remote)set.update(frame,plan.cast,s,world,dist,refresh);
  if(refresh){
   lastFrame={remote,tick,lod,snow:s.snow};for(const b of batches)b.count=0;
   if(!remote&&dist<32)fixtures(frame,s);
  }
  for(let i=0;i<profiles.length;i++){
   const p=profiles[i],a=plan.cast[i],q=frame.poses[i];
   if(!q.inside&&q.activity==='walk'&&(!result.steps||q.x< -9))result.steps=[38+q.x,-62+q.z];
   if(['chop','plane','repair','chisel'].includes(q.stage))result.job=[38+q.x,-62+q.z];
   if(q.stage==='trade')result.exchange={u:q.u,name:a.p.name};
   if(metrics)stats.people.push({id:a.p.id,stage:q.stage,x:q.x,z:q.z,activity:q.activity,slot:q.slot,peer:q.peer,item:q.item,tool:q.tool,relation:q.relation});
   if(q.inside){
    if(refresh)for(let j=i*J;j<(i+1)*J;j++)m[0].makeScale(.00001,.00001,.00001).setPosition(0,-100,0).toArray(data,j*16);
    stats.indoor++;result.indoors++;continue;
   }
   if(q.activity==='walk'){result.walking++;stats.walk++}
   else if(q.activity==='work'){result.working++;stats.work++}
   else if(q.activity==='play'){result.playing++;stats.play++}
   else {result.social++;stats.idle++}
   if(a.area==='field'&&q.slot==='field')stats.farm={id:a.p.id,phase:q.stage};
   if(!body.visible)continue;
   stats.active++;
   if(!refresh)continue;
   const y=floor(q.x,q.z)+s.snow*.204;
   pose(i,q,p,f*DAY,y);
   if(dist<32)props(q,p,f*DAY,s.snow);
   part(shade,q.x,y+.023,q.z,.225*p.height,.163*p.height,1,0,-PI/2);
  }
  if(refresh){
   atlas.needsUpdate=true;
   for(const b of batches){b.visible=b.count>0;b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}
  }
  result.residents+=stats.active;return stats;
 }
 return {bind,inspect,update};
}

