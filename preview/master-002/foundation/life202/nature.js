import * as T from '../vendor/three.module.min.js';
import {brush} from '../valley170/brush.js';

export function petPose(kind,time,fraction,region){
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
 const hour=((6+fraction*24)%24+24)%24;
 // The actual calendar, never the manual lighting preview, controls activity.
 const awake=smooth((hour-6)/1.5)*(1-smooth((hour-19)/1.5));
 const cat=kind==='cat',phase=time*(cat?.58:.42)+region*1.73+(cat?2.1:0);
 const duty=.5+.5*Math.sin(phase*.37);
 const pace=awake*smooth((duty-.24)/.42);
 const cx=cat?-4.85:0.25,cz=cat?6.95:10.45;
 const rx=cat?.62:1.04,rz=cat?.66:.69;
 const x=cx+rx*pace*Math.sin(phase),z=cz+rz*pace*Math.cos(phase);
 const yaw=Math.atan2(rx*Math.cos(phase),-rz*Math.sin(phase));
 return {x,z,yaw,pace,rest:1-pace,activity:pace<.08?'rest':'roam'};
}
export function petParts(b,kind,region){
 const p=b.put,cat=kind==='cat',fur=cat?[0xd38c46,0xa7a0a2,0xe5bc81][region-1]:[0xa66a3c,0x80634e,0xcfa474][region-1],dark=cat?0x75513b:0x654332,cream=0xf0dfbb;
 const body=cat?.26:.32,head=cat?.116:.14;
 p('bud',fur,0,body,0,cat?.115:.151,cat?.105:.135,cat?.235:.286);
 p('bud',cream,0,body-.035,.13,.095,.086,.124);
 p('bud',fur,0,body+.084,.24,head,head,head);
 p('bud',cream,0,body+.038,.32,.087,.067,.088);
 p('bud',0x34282c,0,body+.054,.385,.042,.032,.029);
 for(const sign of [-1,1]){
   p('bud',0x33262b,sign*.074,body+.117,.324,.019,.021,.022);
   if(cat){
     p('spire',fur,sign*.077,body+.225,.235,.048,.125,.043,0,[0,0,-sign*.20]);
     p('bud',0xc57c77,sign*.080,body+.222,.27,.028,.052,.016);
   }else p('bud',dark,sign*.127,body+.104,.222,.056,.117,.072,0,[0,0,sign*.30]);
   for(const front of [-1,1]){
     const z=front*.145,x=sign*(cat?.082:.112),leg=front===sign?1:2;
     p('twig',fur,x,body*.38,z,.038,body*.76,.039,leg);
     p('bud',cream,x,.038,z+.022,.049,.038,.071,leg);
   }
 }
 // Tail pieces share a coherent wag about their common root.
 for(let i=0;i<5;i++){
   const h=body+.032+i*(cat?.047:.025),z=-.24-i*(cat?.054:.059);
   p('bud',i===4?dark:fur,0,h,z,.043-i*.004,.048-i*.004,.075,3,[.35,0,0]);
 }
 if(!cat)p('drum',0xb84335,0,body+.02,.174,.123,.039,.123,0,[Math.PI/2,0,0]);
}

// Decorative animal actors, bounded near the settlement, not canonical agents.
export function villagePets(root,floor,region){
 const pets=['cat','dog'].map(kind=>{
   const clock={value:0},pace={value:0};
   const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
   mat.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,{petClock:clock,petPace:pace});
     shader.vertexShader='attribute vec2 coat; uniform float petClock,petPace;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float part=coat.x;
       float beat=sin(petClock*7.8);
       if(part==1.||part==2.){
         float step=beat*(part==1.?1.:-1.);
         transformed.z+=step*.062*petPace;
         transformed.y+=max(0.,step)*.036*petPace;
       }
       if(part==3.)transformed.x+=sin(petClock*3.1)*max(0.,-.20-position.z)*.55;
       transformed.y+=.012*abs(beat)*petPace;
     `);
   };
   mat.customProgramCacheKey=()=> 'lwe-pet-202';
   const batch=brush(root,mat);petParts(batch,kind,region);
   const mesh=batch.finish();mesh.visible=false;
   mesh.castShadow=false;mesh.receiveShadow=false;mesh.frustumCulled=false;
   return {kind,mesh,clock,pace};
 });
 return (s,distance,time,fraction)=>{
   const active=[];
   for(const p of pets){
     p.mesh.visible=distance<26;
     if(!p.mesh.visible)continue;
     const q=petPose(p.kind,time,fraction,region);
     p.mesh.position.set(q.x,floor(q.x,q.z)+s.snow*.204,q.z);
     p.mesh.rotation.y=q.yaw;p.clock.value=time;p.pace.value=q.pace;
     active.push({kind:p.kind,activity:q.activity});
   }
   return active;
 };
}

// One uniform update for existing woodland materials. No extra geometry.
export function forestBreeze(scene){
 const clock={value:0},strength={value:.5},patched=new Set();
 scene.traverse(o=>{
   if(!o.isMesh||!o.geometry?.hasAttribute('foliage')||!o.material||patched.has(o.material))return;
   const mat=o.material,before=mat.onBeforeCompile,key=mat.customProgramCacheKey();
   patched.add(mat);
   mat.onBeforeCompile=function(shader,renderer){
     before.call(this,shader,renderer);
     Object.assign(shader.uniforms,{breezeClock:clock,breezeStrength:strength});
     shader.vertexShader='uniform float breezeClock,breezeStrength;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       if(foliage>.5){
         float seed=instanceMatrix[3].x*.19+instanceMatrix[3].z*.13;
         float bend=smoothstep(.22,1.,position.y)*breezeStrength;
         transformed.x+=bend*.019*sin(breezeClock*1.4+seed);
         transformed.z+=bend*.012*cos(breezeClock*1.09+seed);
       }
       #include <project_vertex>
     `);
   };
   mat.customProgramCacheKey=()=>key+'|breeze202';mat.needsUpdate=true;
 });
 return (s,time)=>{clock.value=time;strength.value=.42+.35*s.autumn+.16*s.winter;};
}
