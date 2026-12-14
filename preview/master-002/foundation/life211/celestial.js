import * as T from '../vendor/three.module.min.js';

export function celestialState(night,mist,hour){
 const clamp=v=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
 const n=clamp(night),m=clamp(mist),h=Number.isFinite(hour)?((hour%24)+24)%24:0;
 const smooth=x=>(x=clamp(x),x*x*(3-2*x));
 const stars=smooth((n-.30)/.65)*(1-.68*m);
 const moon=smooth((n-.22)/.68)*(1-.48*m);
 const azimuth=1.1+h*Math.PI/12,elevation=.38+.07*Math.cos(h*Math.PI/12);
 return {stars,moon,glow:smooth((n-.08)/.74),direction:[Math.sin(azimuth)*Math.cos(elevation),Math.sin(elevation),Math.cos(azimuth)*Math.cos(elevation)]};
}

export function glowState(night,distance,time){
 const clamp=v=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
 const smooth=x=>(x=clamp(x),x*x*(3-2*x));
 const d=Number.isFinite(distance)?Math.max(0,distance):1000,t=Number.isFinite(time)?time:0;
 const opacity=smooth((clamp(night)-.12)/.76)*(1-smooth((d-20)/12));
 return {opacity,fire:opacity*(.87+.08*Math.sin(t*7)+.05*Math.sin(t*13)),visible:opacity>.002};
}

// Procedural stars and moon on the existing painted cylinder, no sky mesh,
// extra texture or render pass. This is a stylized sky, not astronomy.
export function celestialSky(sky){
 const mat=sky.material,prior=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 const stars={value:0},moon={value:0},direction={value:new T.Vector3()};
 mat.onBeforeCompile=function(shader,renderer){
   prior.call(this,shader,renderer);
   Object.assign(shader.uniforms,{celestialStars:stars,celestialMoon:moon,celestialDirection:direction});
   shader.vertexShader='varying vec3 celestialLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     celestialLocal=position+vec3(0.,21.,0.);
   `);
   shader.fragmentShader='varying vec3 celestialLocal; uniform float celestialStars,celestialMoon; uniform vec3 celestialDirection;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     if(celestialStars>.001||celestialMoon>.001){
       vec3 ray=normalize(celestialLocal);
       float high=smoothstep(.13,.30,ray.y);
       vec2 grid=vec2(atan(ray.x,ray.z)*38.,ray.y*84.);
       vec2 cell=floor(grid);
       float seed=fract(sin(dot(cell,vec2(127.1,311.7)))*43758.5453);
       vec2 center=vec2(.22+.56*seed,.22+.56*fract(seed*17.37));
       float r=length(fract(grid)-center);
       float star=(1.-smoothstep(.028,.12,r))*step(.80,seed)*high;
       float md=length(ray-celestialDirection);
       float disc=1.-smoothstep(.020,.025,md);
       float halo=pow(max(0.,1.-md/.115),3.);
       float grain=.93+.07*sin(ray.x*391.+sin(ray.z*214.)*2.);
       diffuseColor.rgb+=vec3(.69,.80,1.)*star*celestialStars*(1.-disc);
       diffuseColor.rgb+=vec3(.68,.77,.96)*halo*celestialMoon*.17;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.90,.77)*grain,disc*celestialMoon);
     }
   `);
 };
 mat.customProgramCacheKey=()=>key+'|celestial211';mat.needsUpdate=true;
 return (lighting,season)=>{
   const q=celestialState(lighting.night,season.mist,lighting.hour);
   stars.value=q.stars;moon.value=q.moon;direction.value.fromArray(q.direction);
   return q;
 };
}

// One additive billboard batch per nearby district. These are halos, not
// physical lights: no shadow maps, no additional lighting loops.
export function hearthGlow(root,floor){
 const locations=[[.34,7.53,.39,1.58,1],[-2.36,5.96,1.48,.76,0],[-1.94,5.96,1.48,.76,0],[1.94,5.96,1.48,.76,0],[2.36,5.96,1.48,.76,0]];
 const geometry=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(1,1);
 geometry.index=quad.index;geometry.setAttribute('position',quad.attributes.position);geometry.setAttribute('uv',quad.attributes.uv);
 const centers=[],spec=[];
 for(const [x,z,y,size,kind] of locations){centers.push(x,floor(x,z)+y,z);spec.push(size,kind)}
 geometry.setAttribute('haloCenter',new T.InstancedBufferAttribute(new Float32Array(centers),3));
 geometry.setAttribute('haloSpec',new T.InstancedBufferAttribute(new Float32Array(spec),2));
 geometry.instanceCount=locations.length;
 const opacity={value:0},fire={value:0},snow={value:0};
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,toneMapped:false,
 uniforms:{haloOpacity:opacity,fireOpacity:fire,snow},
 vertexShader:`
   attribute vec3 haloCenter;attribute vec2 haloSpec;
   uniform float snow;varying vec2 coord;varying float kind;
   void main(){
     vec3 p=haloCenter+vec3(0.,snow*.14*haloSpec.y,0.);
     vec4 eye=modelViewMatrix*vec4(p,1.);
     eye.xy+=position.xy*haloSpec.x;
     gl_Position=projectionMatrix*eye;
     coord=uv*2.-1.;kind=haloSpec.y;
   }`,
 fragmentShader:`
   varying vec2 coord;varying float kind;
   uniform float haloOpacity,fireOpacity;
   void main(){
     float r=length(coord),soft=pow(max(0.,1.-r),2.7);
     float a=soft*mix(haloOpacity*.34,fireOpacity*.55,kind);
     gl_FragColor=vec4(mix(vec3(1.,.51,.13),vec3(1.,.29,.055),kind),a);
     #include <colorspace_fragment>
   }`
 });
 const mesh=new T.Mesh(geometry,material);mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=5;root.add(mesh);
 return (s,distance,time)=>{
   const q=glowState(s.dailyNight??0,distance,time);
   opacity.value=q.opacity;fire.value=q.fire;snow.value=s.snow;mesh.visible=q.visible;
   return q.visible;
 };
}
