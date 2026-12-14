import * as T from './vendor/three.module.min.js';
// Reference CPU implementation for deterministic geometry tests.
export function canopyCut(p,eye,aim){
 const d=aim.map((v,i)=>v-eye[i]),q=p.map((v,i)=>v-eye[i]);
 const len=Math.hypot(...d),dist=Math.hypot(...q);
 const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 if(len<.01||len>38)return 0;
 const along=q.reduce((v,n,i)=>v+n*d[i],0)/len;
 const perp=Math.sqrt(Math.max(0,dist*dist-along*along));
 const near=1-smooth(1.05,2.85,dist);
 const width=1.35+.10*Math.max(0,len-along);
 const corridor=(1-smooth(width,width+1.2,perp))*smooth(-.2,.25,along)*(1-smooth(Math.max(.3,len-2.4),Math.max(.5,len-.7),along));
 return Math.max(near,corridor)*(1-smooth(28,38,len));
}
// Restrict the effect to visual vegetation. Keep depth writes and avoid an
// additional transparent pass. Screen-door fade is disabled in mirror cameras.
export function smartCanopy(scene,materials){
 const eye={value:new T.Vector3()},aim={value:new T.Vector3()},enabled={value:0};
 const patched=new Map();
 function patch(mat,kind){
   if(!mat||patched.has(mat))return;
   const before=mat.onBeforeCompile,key=mat.customProgramCacheKey();
   const eligibility=kind==='brush'?'(coat.x==1. || coat.x==3. || coat.x==8. ? 1. : 0.)':'1.';
   mat.onBeforeCompile=function(shader,renderer){
     before.call(this,shader,renderer);
     Object.assign(shader.uniforms,{lweCameraEye:eye,lweCameraAim:aim,lweCameraClear:enabled});
     shader.vertexShader='varying vec3 lweCanopyPoint; varying float lweCanopyMask;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       vec4 lwePos=vec4(transformed,1.);
       #ifdef USE_INSTANCING
         lwePos=instanceMatrix*lwePos;
       #endif
       lweCanopyPoint=(modelMatrix*lwePos).xyz;
       lweCanopyMask=${eligibility};
       #include <project_vertex>
     `);
     shader.fragmentShader='varying vec3 lweCanopyPoint; varying float lweCanopyMask; uniform vec3 lweCameraEye,lweCameraAim; uniform float lweCameraClear;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
       #include <clipping_planes_fragment>
       if(lweCameraClear>.5 && lweCanopyMask>.5 && distance(cameraPosition,lweCameraEye)<.15){
         vec3 d=lweCameraAim-lweCameraEye;
         vec3 q=lweCanopyPoint-lweCameraEye;
         float len=max(.01,length(d)),dist=length(q);
         float along=dot(q,d)/len;
         float perp=sqrt(max(0.,dist*dist-along*along));
         float nearCut=1.-smoothstep(1.05,2.85,dist);
         float width=1.35+.10*max(0.,len-along);
         float corridor=(1.-smoothstep(width,width+1.2,perp))*smoothstep(-.2,.25,along)*(1.-smoothstep(max(.3,len-2.4),max(.5,len-.7),along));
         float cut=max(nearCut,corridor)*(1.-smoothstep(28.,38.,len));
         // Stable dither, not translucent overlapping vegetation.
         float threshold=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
         if(cut>threshold)discard;
       }
     `);
   };
   mat.customProgramCacheKey=()=>key+'|lwe-camera182-'+kind;
   mat.needsUpdate=true;patched.set(mat,kind);
 }
 // Outer woodland uses its own foliage shaders, including instanced LODs.
 // The local painted batches have explicit coat roles for crowns and firs.
 scene.traverse(o=>{
   if(!o.isMesh||Array.isArray(o.material))return;
   if(o.geometry?.hasAttribute('foliage'))patch(o.material,'woodland');
   else if(o.geometry?.hasAttribute('coat')&&(o.material?.userData?.cameraCutaway||(o.material?.userData?.board&&typeof o.material.userData.set==='function')))patch(o.material,'brush');
 });
 // Original core-village crown and needle layers share these materials.
 patch(materials.leaf,'legacy');patch(materials.spray,'legacy');
 return (camera,target)=>{
   eye.value.copy(camera.position);aim.value.copy(target);
   const distance=eye.value.distanceTo(aim.value);
   enabled.value=distance>.01&&distance<38?1:0;
   return {enabled:!!enabled.value,materials:patched.size,distance};
 };
}
