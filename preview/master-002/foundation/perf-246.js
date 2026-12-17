// CPU frame cadence, not a GPU timer or display refresh probe.
export const profiles=[
 {name:'Flow / Eco',cap:1.5,reflection:3200,particles:.18,shadow:1250},
 {name:'Flow',cap:1.5,reflection:2200,particles:.35,shadow:850},
 {name:'Sharp',cap:1.75,reflection:1400,particles:.58,shadow:600},
 {name:'Ultra',cap:2,reflection:850,particles:.85,shadow:350}
];
export function makeFrameGate(hz=60){
 const interval=1000/hz;
 let next=null,raw=null,rawGap=null;
 function reset(){next=raw=rawGap=null}
 function accept(now){
  if(!Number.isFinite(now))return false;
  rawGap=raw===null?null:now-raw;raw=now;
  if(next===null||rawGap>250||rawGap<=0){next=now+interval;return true}
  if(now<next-1.6)return false;
  next+=interval;
  if(next<now-1.6)next=now+interval;
  return true;
 }
 return {reset,accept,get rawGap(){return rawGap}};
}
export function makeGovernor(start=1,locked=false,goal=60){
 let level=start,samples=[],rawSamples=[],since=null,last=null,bad=0,good=0,warm=0;
 function reset(){samples=[];rawSamples=[];since=last=null;bad=good=warm=0}
 function observe(now,rawGap){
  if(last===null){last=since=now;return null}
  const gap=now-last;last=now;
  if(gap<=0||gap>2000){reset();last=since=now;return null}
  samples.push(gap);if(Number.isFinite(rawGap)&&rawGap>0)rawSamples.push(rawGap);
  if(now-since<1000)return null;
  const n=samples.length,mean=samples.reduce((a,b)=>a+b,0)/n,ordered=samples.slice().sort((a,b)=>a-b);
  const p90=ordered[Math.ceil(n*.90)-1],p99=ordered[Math.ceil(n*.99)-1],budget=1000/goal;
  const rawMean=rawSamples.length?rawSamples.reduce((a,b)=>a+b,0)/rawSamples.length:null;
  samples=[];rawSamples=[];since=now;warm++;
  const previous=level;
  if(warm>2&&!locked){
   if(mean>budget*1.25||p90>budget*1.7){bad++;good=0}
   else if(mean<=budget*1.06&&p90<=budget*1.23&&p99<=budget*1.65){good++;bad=0}
   else{bad=good=0}
   if(bad>=3&&level>0){level--;bad=good=0}
   else if(good>=18&&level<3){level++;bad=good=0}
  }
  return {fps:1000/mean,p90,p99,mean,rawRafHz:rawMean?1000/rawMean:null,level,changed:previous!==level,samples:n,goal};
 }
 return {observe,reset,get level(){return level}};
}
