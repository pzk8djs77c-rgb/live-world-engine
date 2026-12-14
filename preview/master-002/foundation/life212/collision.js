// Bounded local orbit collision approximation; no simulation or input writes.
export function insideBox(q,b){
 return q.every((v,i)=>v>=b.min[i]&&v<=b.max[i]);
}

export function segmentBox(a,z,b){
 let lo=0,hi=1;
 for(let i=0;i<3;i++){
   const d=z[i]-a[i];
   if(Math.abs(d)<1e-8){if(a[i]<b.min[i]||a[i]>b.max[i])return null;continue}
   const x=(b.min[i]-a[i])/d,y=(b.max[i]-a[i])/d;
   lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));
   if(lo>hi)return null;
 }
 return [lo,hi];
}

export function solveCamera(eye,aim,boxes,floor){
 if(!boxes.length)return {eye:eye.slice(),adjusted:false,blocked:0,tests:0};
 const dx=eye[0]-aim[0],dz=eye[2]-aim[2],dy=eye[1]-aim[1];
 const candidates=[[0,0],[0,1.1],[.28,0],[-.28,0],[.5,.7],[-.5,.7],[0,2.7],[.78,1.2],[-.78,1.2],[1.18,1.8],[-1.18,1.8],[0,4.4],[1.65,2.5],[-1.65,2.5],[Math.PI,2.7]];
 let best=null,tests=0;
 for(const [angle,lift] of candidates){
   const c=Math.cos(angle),s=Math.sin(angle),x=aim[0]+dx*c+dz*s,z=aim[2]+dz*c-dx*s;
   const q=[x,aim[1]+dy+lift,z];
   // Raise against uneven ground. A capped sample count keeps this cheap.
   q[1]=Math.max(q[1],floor(x,z)+1.4);
   for(let i=2;i<=8;i++){
     const t=i/8,u=aim[0]+(x-aim[0])*t,v=aim[2]+(z-aim[2])*t;
     q[1]=Math.max(q[1],aim[1]+(floor(u,v)+.27-aim[1])/t);
   }
   let eyeHits=0,lineHits=0;
   for(const box of boxes){
     if(insideBox(q,box))eyeHits++;
     // A camera aimed at a house or an indoor resident must not orbit
     // indefinitely trying to see through the target's own building.
     if(insideBox(aim,box))continue;
     const hit=segmentBox(aim,q,box);
     if(hit&&hit[1]>.075&&hit[0]<.999)lineHits++;
   }
   tests++;
   const cost=eyeHits*1000+lineHits*100+Math.abs(angle)*2+Math.abs(q[1]-eye[1])*.35;
   const result={eye:q,adjusted:Math.hypot(q[0]-eye[0],q[1]-eye[1],q[2]-eye[2])>.015,blocked:lineHits,eyeHits,tests,cost};
   if(!best||cost<best.cost)best=result;
   if(!eyeHits&&!lineHits)return result;
 }
 // If every candidate intersects something, prefer a physically outside
 // eye. Report remaining occlusion rather than claiming success.
 if(best.eyeHits){
   for(const box of boxes){
     const q=best.eye;
     if(q[0]>=box.min[0]&&q[0]<=box.max[0]&&q[2]>=box.min[2]&&q[2]<=box.max[2])q[1]=Math.max(q[1],box.max[1]+.3);
   }
   best.adjusted=true;
   best.eyeHits=boxes.filter(b=>insideBox(best.eye,b)).length;
   best.blocked=boxes.filter(b=>!insideBox(aim,b)&&segmentBox(aim,best.eye,b)?.[1]>.075).length;
 }
 best.tests=tests;
 return best;
}
