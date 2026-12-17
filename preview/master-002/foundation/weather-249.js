import * as T from './vendor/three.module.min.js';
import {seeded} from './paint.js';

// One bounded pool of view-facing quads. Wind and spin use simulation time,
// so pause stops the weather while the manual inspector still blends colors.
export function weather(scene,capacity=1050){
  const random=seeded(16793);
  const plane=new T.PlaneGeometry(1,1);
  const geometry=new T.InstancedBufferGeometry();
  geometry.index=plane.index;
  geometry.setAttribute('position',plane.attributes.position);
  geometry.setAttribute('uv',plane.attributes.uv);
  const seeds=new Float32Array(capacity*4);
  for(let i=0;i<seeds.length;i++)seeds[i]=random();
  geometry.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4));
  const uniforms={
    windTime:{value:0},weights:{value:new T.Vector4()},origin:{value:new T.Vector3()},storm:{value:0},dark:{value:0}
  };
  const shader=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 seed;
      uniform float windTime;
      uniform vec4 weights;
      uniform vec3 origin;
      uniform float storm,dark;
      varying float wet;
      varying vec2 local;
      varying float alpha;
      varying vec3 pigment;
      void main(){
        float winter=weights.w;
        float fall=weights.z;
        float phase=seed.x*48.0+seed.w*12.0;
        wet=storm*(1.-winter);
        float t=windTime*(.52+seed.w*.56)*(1.+storm*1.6+wet*2.7);
        float altitude=fract(seed.y-t*.071);
        float flutter=phase+t*2.6;
        vec3 center=origin+vec3((seed.x-.5)*34.,altitude*14.-1.,(seed.z-.46)*31.);
        center.x+=1.02*sin(flutter*.49)+sin(altitude*6.28+phase)*1.3+storm*(altitude-.5)*5.5;
        center.z+=.77*cos(flutter*.7);
        vec4 eye=modelViewMatrix*vec4(center,1.);
        float distanceFade=smoothstep(3.,11.,-eye.z)*(1.-smoothstep(37.,53.,-eye.z));
        float fade=smoothstep(.03,.13,altitude)*(1.-smoothstep(.88,1.,altitude));
        float density=mix(dot(weights,vec4(.48,.095,.44,.94)),.98,storm);
        alpha=fade*distanceFade*smoothstep(seed.w-.15,seed.w+.01,density);
        float spin=flutter*.83;
        vec2 point=position.xy;
        point.x*=mix(.45+.55*abs(cos(flutter)),1.,winter);
        point=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*point;
        float diameter=dot(weights,vec4(.155,.085,.20,.094))*(.66+seed.y*.66);
        point=mix(point,vec2(position.x*.15-position.y*.42,position.y*3.1),wet);
        eye.xy+=point*mix(diameter,.28,wet);
        gl_Position=projectionMatrix*eye;
        vec3 petal=mix(vec3(1.,.28,.47),vec3(1.,.86,.85),seed.z);
        vec3 autumn=mix(vec3(.79,.064,.012),vec3(1.,.56,.04),seed.x);
        pigment=weights.x*petal+weights.y*vec3(1.,.92,.38)+fall*autumn+winter*vec3(.93,.98,1.);
        pigment=mix(pigment,vec3(.69,.83,.94),wet)*(1.-dark*.43);
        local=uv*2.-1.;
      }`,
    fragmentShader:`
      varying vec2 local;
      varying vec3 pigment;
      varying float alpha,wet;
      uniform vec4 weights;
      void main(){
        float d=length(local);
        float leaf=abs(local.x)*1.20+abs(local.y)*.91+.135*cos(11.*local.y);
        float petal=length(local*vec2(1.38,.95))+.12*local.y;
        d=mix(d,petal,weights.x);
        float shape=mix(d,leaf,weights.z);
        float opacity=1.-smoothstep(.48+weights.z*.25,1.,shape);
        opacity=mix(opacity,(1.-smoothstep(.15,.95,abs(local.x)))*(1.-smoothstep(.62,1.,abs(local.y)))*.68,wet);
        gl_FragColor=vec4(pigment,alpha*opacity*.94);
        #include <colorspace_fragment>
      }`
  });
  const flakes=new T.Mesh(geometry,shader);
  flakes.frustumCulled=false;flakes.renderOrder=4;scene.add(flakes);
  // Only the main camera sees nearby snow. Avoid an extra transparent pass in the river.
  flakes.layers.set(1);
  return (season,time,target,compact,conditions={storm:0},light={night:0})=>{
    uniforms.storm.value=conditions.storm;uniforms.dark.value=light.night;
    geometry.instanceCount=Math.floor(capacity*(typeof compact==='number'?Math.max(0,Math.min(1,compact)):compact?.68:1));
    uniforms.windTime.value=time;
    uniforms.weights.value.fromArray(season.weights);
    uniforms.origin.value.set(target.x+2,0,target.z+5);
  };
}

// A single additive batch for local pools of light. Dynamic plots contribute
// only while visible. For each window offset the glow out from its facade.
export function lanternLight(scene,materials){
  const locations=[];
  const texCanvas=document.createElement('canvas');texCanvas.width=texCanvas.height=64;
  const g=texCanvas.getContext('2d'),gradient=g.createRadialGradient(32,32,0,32,32,32);
  for(const [t,a] of [[0,1],[.13,.77],[.36,.32],[.7,.065],[1,0]])gradient.addColorStop(t,'rgba(255,255,255,'+a+')');
  g.fillStyle=gradient;g.fillRect(0,0,64,64);
  const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(texCanvas),color:'#ff9037',
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  const halos=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,160);
  halos.frustumCulled=false;halos.count=0;halos.layers.set(1);scene.add(halos);
  materials.lightAt=(parent,frame,x,y,z,size)=>{
    if(locations.length>=halos.instanceMatrix.count)return;
    const point=new T.Vector3(x,y,z);
    if(frame)point.applyMatrix4(frame);
    locations.push({parent,point,size});
  };
  const pivot=new T.Object3D();
  return (season,camera)=>{
    mat.opacity=Math.min(.75,.08*season.winter+.04*season.autumn+.62*(season.dailyNight??0));
    halos.visible=mat.opacity>.005;
    if(!halos.visible)return;
    pivot.quaternion.copy(camera.quaternion);
    halos.count=0;
    for(const light of locations){
      if(!light.parent.visible)continue;
      pivot.position.copy(light.point);pivot.scale.setScalar(light.size);
      pivot.updateMatrix();halos.setMatrixAt(halos.count++,pivot.matrix);
    }
    halos.instanceMatrix.needsUpdate=true;
  };
}
