// Deterministic presentation-only work cycle; no economic or save mutations.
export function woodCycle(work, u) {
  const x=work[0],z=work[1];
  const target=[x-1.0,z+.46], bend=[x,z+.46];
  const t=Math.max(0,Math.min(1,(u-.19)/.26));
  const result=(stage,p,yaw,stride=0)=>({x:p[0],z:p[1],yaw,stride,activity:'work',motion:stage==='carry'||stage==='return'?'walk':'still',stage,carrying:stage==='carry'||stage==='place',delivered:t>=.64,drop:target});
  function move(a,b,c,f,stage) {
    const l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),d=(l1+l2)*Math.max(0,Math.min(1,f));
    const [p,q,k]=d<l1?[a,b,d/Math.max(.001,l1)]:[b,c,(d-l1)/Math.max(.001,l2)];
    return result(stage,[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],Math.atan2(q[0]-p[0],q[1]-p[1]),d);
  }
  if(t<.30)return result('chop',work,-Math.PI/2);
  if(t<.36)return result('pick',work,-Math.PI/2);
  if(t<.58)return move(work,bend,target,(t-.36)/.22,'carry');
  if(t<.64)return result('place',target,-Math.PI/2);
  if(t<.94)return move(target,bend,work,(t-.64)/.30,'return');
  return result('settle',work,-Math.PI/2);
}
