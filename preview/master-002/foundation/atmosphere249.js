import * as T from './vendor/three.module.min.js';
export function atmosphereState(storm,season,light){
 const clamp=v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:0));
 const q=clamp(storm),snow=clamp(season.snow),night=clamp(light.night),mist=clamp(season.mist);
 return {storm:q,rain:q*(1-snow),blizzard:q*snow,sun:1-.63*q,ambient:1-.23*q,fog:1+.64*q+.19*mist,wind:.25+.75*q,birdGain:(1-.91*q)*(1-.59*snow),insectGain:clamp(season.summer)*night*(1-q),rainGain:q*(1-.84*snow)};
}
export function weatherAtmosphere(scene,sun,hemi,sky){
 let storm=null;
 const cloud=new T.Color(0x7d8b99),fog=new T.Color(0x80939e),nightFog=new T.Color(0x2d3e50),tint=new T.Color(),white=new T.Color(0xffffff);
 return (s,season,light,dt)=>{
  const desired=Number(s.weather==='Буря');
  if(storm===null)storm=desired;else storm+=(desired-storm)*(1-Math.exp(-Math.max(0,dt)*1.25));
  const q=atmosphereState(storm,season,light);
  sun.intensity*=q.sun;hemi.intensity*=q.ambient;
  sun.color.lerp(cloud,q.storm*.68);
  tint.copy(fog).lerp(nightFog,light.night);
  scene.fog.color.lerp(tint,q.storm*.52);scene.fog.density*=q.fog;
  scene.background.copy(scene.fog.color);
  sky.material.color.multiply(tint.copy(white).lerp(cloud,q.storm*.63));
  return q;
 };
}
