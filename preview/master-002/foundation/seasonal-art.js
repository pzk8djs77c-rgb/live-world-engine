import * as T from './vendor/three.module.min.js';
import {names} from './seasons.js';

const palette=(...values)=>values.map(v=>new T.Color(v));
const colors={
  zenith:palette('#ffefeb','#fff6da','#ffc389','#8772b6'),
  sky:palette('#fff0ed','#fff7dc','#ffd3ab','#a8beff'),
  bounce:palette('#bad6be','#cfcc9d','#c18875','#7975c9'),
  sunlight:palette('#fff1db','#ffe7bd','#ffb467','#b3ccff'),
  fog:palette('#d1dfed','#afcfd1','#e6b694','#879acd'),
  channel:palette('#469ea6','#078ead','#518886','#285782'),
  shoal:palette('#89d8ce','#62dac8','#a6b289','#7089bb')
};
const scratch=new T.Color();
export function blendColor(target,palette,weights){
  target.setRGB(0,0,0);
  for(let i=0;i<4;i++)target.add(scratch.copy(palette[i]).multiplyScalar(weights[i]));
}
function weighted(weights,a,b,c,d){return weights[0]*a+weights[1]*b+weights[2]*c+weights[3]*d}

export function seasonalArt({renderer,scene,sky,sun,hemi,materials,water,root}){
  const u={seasonWeights:{value:new T.Vector4()},cover:{value:0}};
  const choice=root.querySelector('.season');
  const label=choice.options[0];
  let shadowKey=-1,lastShadow=-Infinity;
  const terrain=materials.terrain;
  terrain.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,u);
    shader.vertexShader='uniform float cover; attribute vec2 drift; varying vec2 snowBed;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      snowBed=drift;
      transformed.y+=cover*drift.x;
    `);
    shader.fragmentShader='uniform vec4 seasonWeights; uniform float cover; varying vec2 snowBed;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 brush=texture2D(map,vMapUv).rgb;
      float dab=dot(brush,vec3(.30,.58,.12));
      diffuseColor.rgb*=mix(vec3(.81),vec3(1.40),dab);
    `).replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 base=diffuseColor.rgb;
      float grass=smoothstep(-.05,.10,base.g-base.r);
      float wet=(1.-grass)*seasonWeights.z*smoothstep(.14,.55,dab);
      base=mix(base,base*.57+vec3(.024,.037,.06),wet);
      vec3 springGrass=base*vec3(.92,1.15,1.05)+vec3(.025,.025,.02);
      vec3 fall=base*mix(vec3(.75,.53,.47),vec3(1.57,.72,.44),grass);
      vec3 winter=vec3(.78,.86,.98)*(.73+.24*dab+.12*snowBed.y);
      float driftMask=smoothstep(.03,.85,cover*1.28+snowBed.x*.72+.10*(dab-.7)-.14);
      diffuseColor.rgb=mix(base,springGrass,seasonWeights.x);
      diffuseColor.rgb=mix(diffuseColor.rgb,fall,seasonWeights.z);
      diffuseColor.rgb=mix(diffuseColor.rgb,winter,driftMask*(.73+.27*snowBed.y));
    `);
  };
  const leaf=materials.leaf;
  leaf.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 dab=texture2D(map,vMapUv).rgb;
      float brush=dot(dab,vec3(.30,.56,.14));
      diffuseColor.rgb*=.64+1.13*brush;
    `);
  };
  const skyMat=sky.material;
  skyMat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,u);
    shader.fragmentShader='uniform vec4 seasonWeights;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 base=diffuseColor.rgb;
      float value=dot(base,vec3(.2,.65,.15));
      float twilight=smoothstep(.37,.69,vMapUv.y);
      vec3 dusk=mix(vec3(.43,.32,.55),vec3(.033,.065,.19),twilight);
      dusk+=vec3(.14,.12,.17)*smoothstep(.28,.83,value);
      vec3 sunrise=mix(vec3(.45,.34,.34),vec3(1.,.80,.49),smoothstep(.10,.78,value));
      diffuseColor.rgb=mix(base,sunrise,seasonWeights.z*.76);
      diffuseColor.rgb=mix(diffuseColor.rgb,dusk,seasonWeights.w*.9);
    `);
  };
  return s=>{
    const w=s.weights;
    u.seasonWeights.value.fromArray(w);u.cover.value=s.snow;
    blendColor(skyMat.color,colors.zenith,w);
    blendColor(scene.fog.color,colors.fog,w);
    scene.background.copy(scene.fog.color);
    scene.fog.density=weighted(w,.014,.012,.014,.015)+s.mist*.007;
    blendColor(sun.color,colors.sunlight,w);blendColor(hemi.color,colors.sky,w);
    blendColor(hemi.groundColor,colors.bounce,w);
    sun.intensity=weighted(w,1.87,2.38,1.95,1.35);
    hemi.intensity=weighted(w,1.55,1.38,1.26,.98);
    renderer.toneMappingExposure=weighted(w,1.10,1.06,1.14,1.02);
    materials.pane.emissive.set('#ff7015');
    materials.pane.emissiveIntensity=s.glow*1.72;
    materials.pane.color.setRGB(1.,1.-.6*s.winter,1.-.87*s.winter);
    const river=water.material.uniforms;
    blendColor(river.deep.value,colors.channel,w);blendColor(river.shoal.value,colors.shoal,w);
    river.ice.value=s.ice;
    const key=Math.round(weighted(w,0,11,22,33));
    const now=performance.now();
    const refresh=renderer.getPixelRatio()<=1?410:205;
    if(shadowKey!==key && (s.progress===1||now-lastShadow>=refresh)){
      lastShadow=now;
      shadowKey=key;
      sun.position.set(weighted(w,-12,-15,-24,-17),weighted(w,18,26,13,16),weighted(w,20,16,12,10));
      renderer.shadowMap.needsUpdate=true;
    }
    const display='Авто · '+names[s.index];
    if(s.mode==='auto'&&label.text!==display)label.text=display;
    if(s.mode!=='auto'&&label.text!=='По календарю')label.text='По календарю';
    if(root.dataset.season!==choice.value)root.dataset.season=choice.value;
    const done=String(s.progress===1);
    if(root.dataset.settled!==done)root.dataset.settled=done;
  };
}
