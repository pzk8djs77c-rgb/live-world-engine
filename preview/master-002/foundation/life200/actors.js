import * as T from '../vendor/three.module.min.js';
import {planDay} from '../life191/life.js';

const {PI,sin,cos,max,min}=Math;
const MAX=16,JOINTS=15;
const coats=[0xc7402e,0x378b8a,0xf0af45,0x4768a1,0x834870,0x568447,0xc7662e,0xe5c197].map(c=>new T.Color(c));

// One float texture holds all poses. Four texels per bone, one row per person.
// Positions and pivots are in model space after the offline bind-pose bake.
function skeleton(geometry){
 const joints=geometry.userData.joints.map(([name,x,y,z])=>new T.Vector3(x,y,z));
 const data=new Float32Array(16*JOINTS*MAX);
 const texture=new T.DataTexture(data,4*JOINTS,MAX,T.RGBAFormat,T.FloatType);
 const matrices=joints.map(()=>new T.Matrix4()),euler=new T.Euler(),local=new T.Matrix4(),v=new T.Vector3();
 function joint(i,parent,rx,ry,rz){
   const o=joints[i];
   local.makeRotationFromEuler(euler.set(rx,ry,rz,'YXZ'));
   local.setPosition(v.copy(o).applyMatrix4(local).negate().add(o));
   matrices[i].multiplyMatrices(matrices[parent],local);
 }
 function animate(row,phase,walk,job,n,working,play,social,stage){
   const beat=sin(phase),lift=working?.5+.5*cos(phase):0;
   const effort=job==='wood'?.77:job==='market'?.18:.48;
   const seat=stage==='sit'||stage==='chat';
   const talk=stage==='speak'||stage==='chat';
   const handling=stage==='offer'||stage==='take'||stage==='carry'||stage==='pick'||stage==='place';
   const farmWork=['farm-plant','farm-tend','farm-tidy','farm-pick'].includes(stage);
   const bend=stage==='pick'||stage==='place'||stage==='farm-pick'? .55:farmWork?.30:0;
   const jump=play?(stage==='snowplay'?.065:stage==='leafplay'?.12:stage==='springplay'?.09:.17)*max(0,beat):0;
   matrices[0].makeTranslation(walk*.033*beat,jump-(seat?.36:0)+.046*walk*Math.abs(beat)+.009*beat-.11*lift*effort-.08*bend,0);
   joint(1,0, .054+.08*walk+effort*lift+bend,.15*walk*beat+.055*sin(phase*.5),.03*beat);
   joint(2,1,-.05+.048*beat,social?.46*sin(phase*.67+n):.13*sin(phase*.42+n),.034*sin(phase+n));
   for(let j=0;j<2;j++){
     const sign=j?-1:1,k=3+6*j,cycle=sign*beat;
     const knee=walk*max(0,sign*cos(phase))*.79+.07+lift*.19;
     joint(k+3,0,seat?-1.42:-.56*cycle*walk-.48*knee,0,sign*.052);
     joint(k+4,k+3,seat?1.44:knee,0,0);
     joint(k+5,k+4,.4*cycle*walk-.5*knee,0,0);
     let swing=.47*walk*cycle-.12;
     if(working)swing=job==='market'?-.53+.21*cycle:j?-1.59+.96*lift:-.43-.12*beat;
     if(handling)swing=-1.05+.12*beat;
     if(farmWork)swing=stage==='farm-pick'?-1.2+.22*beat:j?-1.16+.42*beat:-.62+.16*beat;
     if((talk||social&&!stage)&&j)swing=-.82-.47*sin(phase);
     if(seat&&!talk)swing=-.62+.1*cycle;
     if(stage==='wave'&&j)swing=-2.41+.34*sin(phase*2);
     if(stage==='offer'||stage==='take')swing=-1.38+.09*beat;
     if(play)swing=stage==='snowplay'?-1.35+.40*cycle:stage==='leafplay'?-1.06+.75*cycle:stage==='springplay'?-1.12+.32*beat:-.43+.75*cycle;
     joint(k,1,swing,0,-sign*(1.34+.055*beat-(play?.37:0)));
     joint(k+1,k,-.16-(working?.48:0)-(talk?.49:0)-(handling?.45:0),0,0);
     matrices[k+2].copy(matrices[k+1]);
   }
   for(let j=0;j<JOINTS;j++)matrices[j].toArray(data,(row*JOINTS+j)*16);
   return v.copy(joints[11]).applyMatrix4(matrices[11]);
 }
 return {texture,animate};
}
export function actors(root,geometry,floor,low,set){
 const rig=skeleton(geometry);
 const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
 material.onBeforeCompile=shader=>{
   shader.uniforms.bones={value:rig.texture};
   shader.vertexShader=`
     attribute vec4 detail;
     uniform highp sampler2D bones;
     mat4 pose(float i){
       ivec2 a=ivec2(4*int(i),gl_InstanceID);
       return mat4(texelFetch(bones,a,0),texelFetch(bones,a+ivec2(1,0),0),
         texelFetch(bones,a+ivec2(2,0),0),texelFetch(bones,a+ivec2(3,0),0));
     }
   `+shader.vertexShader.replace('#include <begin_vertex>',`
     vec4 p=vec4(position,1.);
     if(detail.x==2.){
       p.xyz=vec3(0.,1.54,.04)+(position-vec3(0.,1.54,.04))*vec3(1.34,1.16,1.26);
       if(detail.w==3.){
         p.xz*=.57+.68*instanceColor.r;
         p.y=1.69+(p.y-1.69)*(.71+.67*instanceColor.b);
       }
     }
     vec3 transformed=mix(pose(detail.x)*p,pose(detail.y)*p,detail.z/255.).xyz;
   `).replace('#include <color_vertex>',`
     vColor=color;
     if(detail.w==1.)vColor.rgb=position.y<1.02?mix(vec3(.065,.046,.048),instanceColor,.22):instanceColor;
     if(detail.w==2.)vColor.rgb=mix(color.rgb,instanceColor,.43);
     if(detail.w==3.)vColor.rgb=mix(vec3(.79,.42,.095),instanceColor,.16+.83*step(.14,instanceColor.b));
     if(detail.w==1.&&position.y>.99&&position.y<1.17)vColor.rgb=mix(instanceColor,vec3(.87,.64,.34),.6*step(.16,instanceColor.g));
   `);
 };
 const people=new T.InstancedMesh(geometry,material,MAX);
 const prop=new T.MeshLambertMaterial(),boxes=new T.InstancedMesh(new T.BoxGeometry(),prop,MAX*18);
 const shade=new T.InstancedMesh(new T.CircleGeometry(1,10),new T.MeshBasicMaterial({transparent:true,opacity:.32,depthWrite:false,color:0x391d22}),MAX);
 for(const m of [people,boxes,shade]){
   m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(m);m.count=0;
 }
 const o=new T.Object3D(),tool=new T.Object3D(),color=new T.Color(),local=new T.Matrix4();
 function part(x,y,z,w,h,d,c,rot=0,parent){
   tool.position.set(x,y,z);tool.rotation.set(rot,0,0);tool.scale.set(w,h,d);tool.updateMatrix();
   const k=boxes.count++;boxes.setMatrixAt(k,parent?local.multiplyMatrices(parent,tool.matrix):tool.matrix);
   boxes.setColorAt(k,color.set(c));
 }
 let cast=[],last=-1,plan,cached=null;
 function bind(roster,data,world){plan=planDay(roster,data,world.day);cast=plan.cast;last=-1;cached=null}
 function sample(time,s){
   if(!cached||cached.time!==time||cached.s!==s)cached={time,s,frame:plan.sample(time,s)};
   return cached.frame;
 }
 function inspect(id,time,s){
   const slot=cast.findIndex(a=>String(a.p.id)===String(id));
   if(slot<0)return null;
   return {person:cast[slot].p,pose:sample(time,s).poses[slot]};
 }
 function update(s,time,dist,paused,result,world){
   const lod=dist<18?'near':dist<32?'mid':dist<40?'far':'distant';
   people.geometry=lod==='near'?geometry:low;
   const tick=lod==='near'?time:Math.floor(time*30*(lod==='mid'?15:8));
   const seasonKey=s.weights.map(v=>Math.round(v*100)).join(',');
   const refresh=last!==tick||s.snow!==update.snow||seasonKey!==update.seasonKey||lod!==update.lod||paused!==update.paused;
   update.paused=paused;
   if(refresh){boxes.count=0;last=tick;update.snow=s.snow;update.seasonKey=seasonKey;update.lod=lod}
   let count=0;
   const stats={lod,active:0,walk:0,work:0,idle:0,play:0,indoor:0};
   const frame=sample(time,s),{poses,active}=frame;
   stats.life=active.map(({where,phase,members,owner,item,occasion})=>({where,phase,members,owner,item,occasion}));
   stats.stack=!!frame.stacked;
   stats.farm=frame.farming?{id:frame.farming.id,phase:frame.farming.phase,item:frame.farming.item,delivered:frame.farming.delivered}:null;
   set.update(frame,cast,s,world,dist,refresh);
   if(refresh&&dist<32&&frame.drop){
     const [x,z]=frame.drop,y=floor(x,z)+s.snow*.204;
     for(const side of [-1,1])part(x+side*.18,y+.12,z,.074,.24,.31,0x513129);
     for(const i of [-1,1])part(x,y+.153,z+i*.084,.52,.15,.159,0x8c4a28);
     if(frame.stacked)part(x,y+.302,z,.5,.15,.16,0xd78f43);
   }
   if(refresh&&dist<32&&frame.farming){
     const f=frame.farming,[x,z]=f.crate,y=floor(x,z)+s.snow*.204;
     part(x,y+.045,z,.42,.09,.34,0x986039);
     for(const side of [-1,1]){
       part(x+side*.19,y+.14,z,.045,.18,.34,0xa96d3c);
       part(x,y+.14,z+side*.15,.42,.18,.045,0xa96d3c);
     }
     if(f.delivered)for(let j=0;j<4;j++)part(x-.12+(j%2)*.24,y+.19,z-.07+Math.floor(j/2)*.14,.13,.12,.12,f.item==='supplies'?0x9d8b72:f.item==='harvest'?0xe08c2b:0x7d9e45);
   }
   for(let slot=0;slot<cast.length;slot++){
     const a=cast[slot];
     const {p,n,area,facing,work}=a;
     if(refresh&&dist<32&&p.age>=18&&area!=='market'){
       const x=work[0]+.33*sin(facing),z=work[1]+.33*cos(facing),y=floor(x,z)+.18*s.snow;
       if(area==='wood'){
         part(x,y+.13,z,.34,.28,.36,0x754028);
         part(x,y+.282,z,.32,.035,.35,0xdb9a53);
       }else if(area==='craft'){
         for(const side of [-.16,.16])part(x,y+.145,z+side,.31,.29,.085,0x794729);
         part(x,y+.32,z,.44,.078,.49,0xc98b4e);
         part(x,y+.389,z,.19,.064,.37,n%2?0xa46234:0x83432c);
       }
     }
     const q=poses[slot];
     if(q.inside){stats.indoor++;result.indoors++;continue}
     if(q.activity==='walk'){result.walking++;stats.walk++}
     else if(q.activity==='work'){result.working++;stats.work++}
     else if(q.activity==='play'){result.playing++;stats.play++}
     else {result.social++;stats.idle++}
     if(!refresh||dist>=40)continue;
     const size=(p.age<18?.283:.433)*(1+.067*cos(n*17));
     const walking=q.activity==='walk'||q.motion==='walk',working=q.activity==='work'&&(!q.stage||q.stage==='chop'),playing=q.activity==='play';
     const phase=walking?q.stride*2*PI/(size*2.08)+n:time*30*(working?4.8+.43*sin(n):playing?7:2.55)+n*1.71;
     const rest=working&&!q.stage&&sin(phase*.16+n)>.87;
     const hand=rig.animate(count,phase,walking?1:0,area,n,working&&!rest,playing,q.activity==='social'||rest,q.stage);
     const y=floor(q.x,q.z)+s.snow*.204;
     o.position.set(q.x,y,q.z);o.rotation.set(0,q.yaw+(working?.095*sin(n):0),0);o.scale.set(size*(1.12+.09*sin(n)),size,size*1.08);o.updateMatrix();
     people.setMatrixAt(count,o.matrix);people.setColorAt(count,coats[(n*5+Math.floor(n/7))%coats.length]);
     if(q.farmCarry&&lod!=='far'){
       const lift=q.stage==='place'?.55:.90;
       part(0,lift,.49,.79,.27,.54,0xad7442,0,o.matrix);
       part(0,lift+.17,.49,.66,.13,.43,q.farmItem==='supplies'?0x9d8b72:q.farmItem==='harvest'?0xe08c2b:0x7d9e45,0,o.matrix);
     }
     if(q.carrying&&lod!=='far'){
       part(0, .92-(q.stage==='place'?.12:0),.49,1.08,.27,.25,0xd78f43,0,o.matrix);
     }
     if(q.stage==='farm-tend'||q.stage==='farm-tidy'||q.stage==='farm-plant'){
       if(lod!=='far'){
         const rot=1.28+.44*cos(phase);
         part(hand.x,hand.y+.22*cos(rot),hand.z+.22*sin(rot),.055,.66,.055,0x986039,rot,o.matrix);
         part(hand.x,hand.y+.52*cos(rot),hand.z+.52*sin(rot),.23,.12,.16,0x777673,rot,o.matrix);
       }
     }
     if(working&&lod!=='far'&&!rest){
       if(area==='market'){
         if(p.job==='рыбак')part(hand.x,hand.y,hand.z,.14,.12,.51,0x468f9e,.4,o.matrix);
         else part(hand.x,hand.y,hand.z,.38,.26,.25,0xf8b94f,0,o.matrix);
       }
       else {
         const rot=1.38+cos(phase)*.72;
         part(hand.x,hand.y+.26*cos(rot),hand.z+.26*sin(rot),.068,.92,.07,0x9a582b,rot,o.matrix);
         part(hand.x,hand.y+.65*cos(rot),hand.z+.65*sin(rot),.29,.21,.17,p.job==='каменщик'?0x393543:area==='crop'?0x777673:0x674331,rot,o.matrix);
       }
     }
     o.rotation.set(-PI/2,0,0);o.position.y+=.027;o.scale.set(.205,.154,1);o.updateMatrix();shade.setMatrixAt(count++,o.matrix);
   }
   if(refresh){
     shade.count=people.count=count;rig.texture.needsUpdate=true;
     for(const m of [people,boxes,shade]){
       m.visible=m.count>0;
       m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
     }
   }
   stats.active=people.count;result.residents+=people.count;return stats;
 }
 return {bind,update,inspect};
}
