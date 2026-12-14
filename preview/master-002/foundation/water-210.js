import * as T from './vendor/three.module.min.js';
import {Reflector} from './vendor/Reflector.js';
import {river,halfWidth} from './land.js';

// Independent day/night response for the existing river shader.
export function waterLight(night,twilight){
 const clamp=v=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
 const n=clamp(night),t=clamp(twilight);
 return {night:n,twilight:t,reflection:1-.74*n,glint:1-.81*n,ice:1-.60*n};
}

export function makeWater(scene,look,basins){
  const positions=[],indices=[],uv=[];
  for(let i=0;i<=150;i++){
    const z=-49+i*.5,mid=river(z),r=halfWidth(z)+.85;
    for(const u of [-1,0,1]){positions.push(mid+u*r,-z,0);uv.push((u+1)*.5,i/150)}
    if(i<150){const j=i*3;indices.push(j,j+3,j+1,j+1,j+3,j+4,j+1,j+4,j+2,j+2,j+4,j+5)}
  }
  const shift=positions.length/3;
  for(const v of basins.positions)positions.push(v);
  for(const v of basins.uv)uv.push(v);
  for(const v of basins.indices)indices.push(v+shift);
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);
  const shader={
    name:'Seasonal river', uniforms:{mirror:{value:0},haze:{value:new T.Color()},density:{value:.012},ice:{value:0},dailyNight:{value:0},dailyTwilight:{value:0},reflectStrength:{value:1},glintStrength:{value:1},iceStrength:{value:1},color:{value:null},textureMatrix:{value:null},tDiffuse:{value:null},time:{value:0},deep:{value:new T.Color(look.channel)},shoal:{value:new T.Color(look.shallow)}},
    vertexShader:`
      uniform mat4 textureMatrix; varying vec4 reflected; varying vec2 world; varying float edge;
      void main(){reflected=textureMatrix*vec4(position,1.);world=vec2(position.x,-position.y);edge=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      uniform float mirror,density; uniform vec3 haze;
      uniform float dailyNight,dailyTwilight,reflectStrength,glintStrength,iceStrength; uniform float ice; uniform sampler2D tDiffuse; uniform float time; uniform vec3 deep,shoal;
      varying vec4 reflected;varying vec2 world;varying float edge;
      float hash(vec2 p){return fract(sin(dot(p,vec2(71.37,19.11)))*1193.72);}
      void main(){
        float wave=sin(world.y*3.0+world.x*1.4-time*.97+sin(world.x*3.0));
        float bank=abs(edge*2.-1.);
        vec2 st=reflected.xy/max(.001,reflected.w)+vec2(wave*.003,sin(world.y*5.2+time*.87)*.0027);
        vec3 sky=mix(vec3(.047,.45,.52),haze,.18+.07*wave);
        sky=mix(sky,mix(haze,vec3(.013,.026,.055),.68),dailyNight);
        sky=mix(sky,vec3(.24,.145,.105),dailyTwilight*.24*(1.-dailyNight*.45));
        vec3 reflectedScene=texture2D(tDiffuse,clamp(st,.002,.998)).rgb;
        vec3 refl=mix(sky,reflectedScene,mirror*reflectStrength);
        vec3 base=mix(deep,shoal,smoothstep(.15,.83,bank)*.75+.07*wave);
        float underBridge=(1.-smoothstep(.4,1.43,abs(world.y-6.25)))*.32;
        underBridge+=.45*(1.-smoothstep(1.,1.98,abs(world.x-19.)))*(1.-smoothstep(4.5,6.1,abs(world.y-49.)));
        underBridge+=.41*(1.-smoothstep(.85,1.65,abs(world.x+36.)))*(1.-smoothstep(3.,4.9,abs(world.y+64.)));
        vec3 color=mix(base,refl,.31+.11*(1.-bank))*(1.-underBridge);
        vec2 strips=vec2(world.x*1.8+sin(world.y*1.4)*.43,world.y*8.-time*.72);
        float strobe=hash(floor(strips));
        float stroke=smoothstep(.55,.95,strobe)*smoothstep(.15,.4,fract(strips.x))*(1.-smoothstep(.6,.98,fract(strips.x)))*(1.-smoothstep(.06,.30,abs(fract(strips.y)-.5)));
        float shore=1.-smoothstep(.012,.046,abs(bank-(.84+wave*.031)));
        vec3 glint=mix(vec3(.69,.90,.76),vec3(.085,.14,.24),dailyNight);
        glint=mix(glint,vec3(.50,.29,.15),dailyTwilight*.29);
        color=mix(color,glint,(stroke*.23+shore*.41)*glintStrength);
        // Ice advances from the sheltered banks. Keep a ribbon of open current.
        float lake=1.-smoothstep(13.,20.,length((world-vec2(-35.,-74.))*vec2(.9,1.)));
        float shelf=bank+.36*lake*ice+.046*sin(world.y*1.9+sin(world.x*3.1))+.021*sin(world.y*5.7+world.x*4.);
        float freeze=smoothstep(1.17,1.22,shelf+ice*.94);
        float rim=smoothstep(1.13,1.17,shelf+ice*.94)*(1.-freeze);
        vec2 p=world*vec2(2.4,1.6);
        float seam=abs(sin(p.x+sin(p.y*.82)*.54)+.46*cos(1.9*p.y));
        vec3 crystal=mix(vec3(.095,.185,.355),vec3(.405,.565,.85),bank*.75+.10*sin(p.y*.68));
        crystal+=.065*(1.-smoothstep(.002,.021,seam));
        color=mix(color,crystal*iceStrength*(1.-underBridge*.65),freeze)+rim*.19*iceStrength;
        float fog=density*gl_FragCoord.z/gl_FragCoord.w;
        gl_FragColor=vec4(mix(color,haze,1.-exp(-fog*fog)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  };
  const mesh=new Reflector(geometry,{shader,textureWidth:384,textureHeight:384,clipBias:.001,multisample:0});
  mesh.rotation.x=-Math.PI/2;mesh.position.y=.025;
  const reflect=mesh.onBeforeRender.bind(mesh);let last=-Infinity;
  mesh.userData.reflectionInterval=220;
  const previousCamera=new T.Vector3(Infinity,Infinity,Infinity);
  let previousAspect=0,lastLayer=-1,lightBucket=0,lastLight=-1;
  const u=mesh.material.uniforms;
  mesh.userData.lighting=f=>{
    const q=waterLight(f.night,f.twilight);
    u.dailyNight.value=q.night;u.dailyTwilight.value=q.twilight;
    u.reflectStrength.value=q.reflection;u.glintStrength.value=q.glint;u.iceStrength.value=q.ice;
    lightBucket=Math.round(q.night*5)*8+Math.round(q.twilight*5);
  };
  mesh.userData.focus=(target,camera,fog)=>{
    mesh.userData.reflected=false;mesh.userData.draws=0;
    u.haze.value.copy(fog.color);u.density.value=fog.density;
    // Above the valley use the painted sky. The single planar pass is
    // reserved for grazing views of water close enough to read a reflection.
    mesh.camera.layers.set(target.x< -15&&target.z< -51?2:0);
    if(mesh.camera.layers.isEnabled(0))mesh.camera.layers.enable(3);
    const d=Math.min(Math.abs(target.x-river(target.z)), Math.max(0,Math.hypot(target.x+35,target.z+74)-16));
    const a=Math.abs(camera.position.y-target.y)/camera.position.distanceTo(target);
    u.mirror.value=(1-T.MathUtils.smoothstep(a,.39,.64))*(1-T.MathUtils.smoothstep(d,9,23));
  };
  mesh.onBeforeRender=(renderer,scene,camera)=>{
    if(u.mirror.value*u.reflectStrength.value<.01)return;
    const t=performance.now();
    const moved=previousCamera.distanceToSquared(camera.position)>.025 || previousAspect!==camera.aspect;
    const interval=mesh.userData.reflectionInterval;
    if(mesh.camera.layers.mask!==lastLayer||t-last>interval && (moved||lightBucket!==lastLight||t-last>Math.max(1200,interval))){
      lastLayer=mesh.camera.layers.mask;lastLight=lightBucket;
      last=t;previousCamera.copy(camera.position);previousAspect=camera.aspect;
      const draws=renderer.info.render.calls;reflect(renderer,scene,camera);
      mesh.userData.reflected=true;mesh.userData.draws=renderer.info.render.calls-draws;
    }
  };
  scene.add(mesh);return mesh;
}
