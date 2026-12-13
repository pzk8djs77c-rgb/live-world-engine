// PERF-001: bounded frame-time governor; no device or simulation writes.
export const profiles = [
  {
    "name": "Clear / Eco",
    "cap": 1.5,
    "reflection": 2200,
    "particles": 0.28,
    "shadow": 850
  },
  {
    "name": "Clear",
    "cap": 1.5,
    "reflection": 1600,
    "particles": 0.45,
    "shadow": 650
  },
  {
    "name": "Sharp",
    "cap": 1.75,
    "reflection": 1100,
    "particles": 0.68,
    "shadow": 410
  },
  {
    "name": "Ultra",
    "cap": 2,
    "reflection": 650,
    "particles": 1,
    "shadow": 250
  }
];
export function makeGovernor(start=2,locked=false){
 let level=start, samples=[], startTime=null, bad=0,good=0,last=null,warm=0;
 function reset(){samples=[];startTime=null;bad=good=0;last=null;warm=0}
 function observe(now){
  if(last===null){last=now;startTime=now;return null}
  const gap=now-last;last=now;
  if(gap<=0||gap>2000){reset();last=now;startTime=now;return null}
  samples.push(gap);
  if(now-startTime<1000)return null;
  const n=samples.length,elapsed=samples.reduce((a,b)=>a+b,0),ordered=samples.slice().sort((a,b)=>a-b);
  const mean=elapsed/n,p90=ordered[Math.ceil(n*.9)-1];
  samples=[];startTime=now;warm++;
  const previous=level;
  if(warm>2&&!locked){
   if(mean>38||p90>48){bad++;good=0}
   else if(mean<=35.5&&p90<=39){good++;bad=0}
   else{good=bad=0}
   if(bad>=2&&level>0){level--;bad=good=0}
   else if(good>=12&&level<3){level++;bad=good=0}
  }
  return {fps:1000/mean,p90,mean,level,changed:previous!==level,samples:n};
 }
 return {observe,reset,get level(){return level}};
}
