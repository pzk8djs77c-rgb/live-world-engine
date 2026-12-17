// Keep the requested horizontal orbit; only raise the rendered eye.
function horizontalHit(a,e,b){
 let lo=0,hi=1;
 for(const i of [0,2]){
  const d=e[i]-a[i];
  if(Math.abs(d)<1e-8){if(a[i]<b.min[i]||a[i]>b.max[i])return null;continue}
  const u=(b.min[i]-a[i])/d,v=(b.max[i]-a[i])/d;
  lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
  if(lo>hi)return null;
 }
 return [lo,hi];
}
function inBox(p,b){return p.every((v,i)=>v>=b.min[i]&&v<=b.max[i])}
export function heightEnvelope(eye,aim,boxes,floor,maxLift=6){
 const q=eye.slice(),base=eye[1],margin=.28;
 let physical=Math.max(base,floor(q[0],q[2])+1.4),wanted=physical,tests=0;
 for(const box of boxes){
  tests++;
  if(q[0]>=box.min[0]&&q[0]<=box.max[0]&&q[2]>=box.min[2]&&q[2]<=box.max[2])physical=Math.max(physical,box.max[1]+margin);
  if(inBox(aim,box))continue;
  const hit=horizontalHit(aim,q,box);
  if(!hit||hit[1]<.075)continue;
  const t=Math.max(hit[0],.075),u=hit[1],h0=aim[1]+(base-aim[1])*t,h1=aim[1]+(base-aim[1])*u;
  if(Math.max(h0,h1)<box.min[1]-.05||Math.min(h0,h1)>box.max[1]+margin)continue;
  wanted=Math.max(wanted,aim[1]+(box.max[1]+margin-aim[1])/t);
 }
 q[1]=Math.max(physical,Math.min(wanted,base+maxLift));
 let blocked=0;
 for(const box of boxes){
  if(inBox(aim,box))continue;
  const h=horizontalHit(aim,q,box);if(!h||h[1]<.075)continue;
  const t=Math.max(.075,h[0]),u=h[1],a=aim[1]+(q[1]-aim[1])*t,c=aim[1]+(q[1]-aim[1])*u;
  if(Math.min(a,c)<=box.max[1]&&Math.max(a,c)>=box.min[1])blocked++;
 }
 return {eye:q,adjusted:q[1]-base>.015,blocked,eyeHits:boxes.filter(b=>inBox(q,b)).length,tests,requiredLift:q[1]-base,limited:wanted>base+maxLift&&wanted>physical};
}
