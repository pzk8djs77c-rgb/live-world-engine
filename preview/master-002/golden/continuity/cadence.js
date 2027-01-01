// Only skeletal evaluation can wait. World transforms and planning always run.
export function cadence(seed){
 let pending=0,phase=seed%1
 return (dt,distance2,force)=>{
  pending+=dt
  const rate=distance2>70*70?12:distance2>36*36?24:0
  if(rate&&!force){
   phase+=dt*rate
   if(phase<1)return null
   phase%=1
  }else phase=seed%1
  const step=pending
  pending=0
  return step
 }
}
