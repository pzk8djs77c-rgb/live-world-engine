import * as T from './vendor/three.module.min.js';

export function dayLight(fraction,mode='auto'){
 const fixed={dawn:6.25,day:12,evening:18.25,night:0};
 const hour=Object.prototype.hasOwnProperty.call(fixed,mode)?fixed[mode]:((6+(Number.isFinite(fraction)?fraction:0)*24)%24+24)%24;
 const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
 const elevation=Math.sin((hour-6)*Math.PI/12);
 const daylight=smooth(-.23,.38,elevation);
 const twilight=(1-smooth(.10,.52,Math.abs(elevation)))*smooth(-.36,-.10,elevation);
 const night=1-daylight;
 const phase=hour<5||hour>=20?'night':hour<8?'dawn':hour<17?'day':'evening';
 return {hour,phase,daylight,twilight,night,sun:.10+.90*daylight,ambient:.44+.56*daylight,window:.06+.94*night};
}

// Layer the daily palette over the existing seasonal palette, reconstructed
// each frame. No additional light sources or render passes.
export function cinematicLight(scene,sky,sun,hemi,renderer,materials,water){
 const daylight={value:1},twilight={value:0};
 const warm=new T.Color('#ff9a55'),blue=new T.Color('#718dbb'),nightFog=new T.Color('#24354c'),duskFog=new T.Color('#d39a86');
 const skyNight=new T.Color('#6585be'),skyDusk=new T.Color('#ffc18b');
 const waterTint=new T.Color(),paintTint=new T.Color(),nightWater=new T.Color(.20,.29,.46);
 const patched=new Set();
 scene.traverse(o=>{
   const m=o.material;
   if(!o.isMesh||!o.geometry?.hasAttribute('coat')||!m?.isMeshBasicMaterial||patched.has(m))return;
   patched.add(m);
   const before=m.onBeforeCompile,key=m.customProgramCacheKey();
   m.onBeforeCompile=function(shader,renderer){
     before.call(this,shader,renderer);
     Object.assign(shader.uniforms,{dailyLight:daylight,dailyTwilight:twilight});
     shader.vertexShader='varying float dailyGlow;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       dailyGlow=1.-step(.4,abs(coat.x-4.));
       #include <project_vertex>
     `);
     shader.fragmentShader='uniform float dailyLight,dailyTwilight; varying float dailyGlow;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 ambient=mix(vec3(.39,.46,.64),vec3(1.),dailyLight);
       ambient=mix(ambient,ambient*vec3(1.13,.91,.77),dailyTwilight*.65);
       diffuseColor.rgb*=mix(ambient,vec3(1.+.45*(1.-dailyLight)),dailyGlow);
     `);
   };
   m.customProgramCacheKey=()=>key+'|daily201';m.needsUpdate=true;
 });
 return f=>{
   daylight.value=f.daylight;twilight.value=f.twilight;
   sun.intensity*=f.sun;hemi.intensity*=f.ambient;
   sun.color.lerp(warm,f.twilight*.72).lerp(blue,f.night*.68);
   hemi.color.lerp(blue,f.night*.62);
   hemi.groundColor.lerp(blue,f.night*.48);
   scene.fog.color.lerp(nightFog,f.night*.91).lerp(duskFog,f.twilight*.38);
   scene.background.copy(scene.fog.color);
   sky.material.color.multiply(paintTint.setRGB(1,1,1).lerp(skyNight,f.night*.87).lerp(skyDusk,f.twilight*.48));
   renderer.toneMappingExposure*=.92+.08*f.daylight;
   materials.pane.emissiveIntensity=Math.min(3.2,.10+materials.pane.emissiveIntensity*.35+2.25*f.window);
   const river=water.material.uniforms;
   waterTint.setRGB(1,1,1).lerp(nightWater,f.night*.88);
   river.deep.value.multiply(waterTint);river.shoal.value.multiply(waterTint);
   water.userData.lighting(f);
 };
}

// The local shadow camera keeps its village centre. Rotate the existing
// directional light about that centre in coarse steps, to bound refreshes.
export function solarShadow(sun,renderer){
 let key=null;
 return (f,interval)=>{
   const bucket=Math.floor(f.hour*2),phase=(bucket/2-6)*Math.PI/12;
   const a=phase+Math.PI*.27;
   const height=7+19*Math.max(0,Math.sin(phase));
   const target=sun.target.position;
   const changed=key!==bucket;
   sun.position.set(target.x+23*Math.cos(a),target.y+height,target.z+23*Math.sin(a));
   if(changed){key=bucket;renderer.shadowMap.needsUpdate=true}
 };
}
