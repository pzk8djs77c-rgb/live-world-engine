import * as T from '../vendor/three.module.min.js';

export function celestialState(night,mist,hour){
 const clamp=v=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
 const n=clamp(night),m=clamp(mist),h=Number.isFinite(hour)?((hour%24)+24)%24:0;
 const smooth=x=>(x=clamp(x),x*x*(3-2*x));
 const stars=smooth((n-.30)/.65)*(1-.68*m);
 const moon=smooth((n-.22)/.68)*(1-.48*m);
 const azimuth=Math.PI+Math.sin(h*Math.PI/12)*.15,elevation=.303+.025*Math.cos(h*Math.PI/12);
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
     celestialLocal=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
   `);
   shader.fragmentShader='varying vec3 celestialLocal; uniform float celestialStars,celestialMoon; uniform vec3 celestialDirection;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     if(celestialStars>.001||celestialMoon>.001){
       vec3 ray=normalize(celestialLocal);
       float high=smoothstep(.04,.19,ray.y);
       vec2 grid=vec2(atan(ray.x,ray.z)*54.,ray.y*54.);
       vec2 cell=floor(grid);
       float seed=fract(sin(dot(cell,vec2(127.1,311.7)))*43758.5453);
       vec2 center=vec2(.22+.56*seed,.22+.56*fract(seed*17.37));
       float r=length(fract(grid)-center);
       float tw=fract(seed*151.7);
       float star=(1.-smoothstep(.008,.045+.104*tw,r))*step(.69,seed)*high*(.39+.61*tw);
       float md=length(ray-celestialDirection);
       float disc=1.-smoothstep(.048,.051,md);
       float halo=pow(max(0.,1.-md/.235),3.);
       vec2 uvMoon=(ray.xy-celestialDirection.xy)*20.;
       float grain=.985-.14*dot(uvMoon,uvMoon);
       grain-=.116*(1.-smoothstep(.17,.24,length(uvMoon-vec2(-.34,.26))));
       grain-=.084*(1.-smoothstep(.11,.18,length(uvMoon-vec2(-.14,.49))));
       grain-=.101*(1.-smoothstep(.12,.19,length(uvMoon-vec2(.43,-.29))));
       grain-=.057*(1.-smoothstep(.06,.09,length(uvMoon-vec2(.22,-.47))));
       diffuseColor.rgb+=vec3(.69,.80,1.)*star*celestialStars*(1.-disc);
       diffuseColor.rgb+=vec3(.68,.77,.96)*halo*celestialMoon*.43;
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


export function banks(scene){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'rgba(188,216,255,.62)');g.addColorStop(1,'rgba(123,158,213,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const material=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,opacity:.27});
 const sprites=Array.from({length:6},(_,i)=>{
  const m=new T.Sprite(material);m.layers.set(1);m.scale.set(8+i%3,1.3+.2*(i%3),1);scene.add(m);return m
 });
 return (x,y,z,t,on)=>{
  for(let i=0;i<sprites.length;i++){
   const m=sprites[i];m.visible=on;
   if(on)m.position.set(x+4*Math.sin(i*2.39+t*.11),y+.34+.24*Math.cos(i+t*.24),z-3+i)
  }
 }
}