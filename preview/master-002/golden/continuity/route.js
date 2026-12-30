// Reproducible, time-based traversal in world coordinates. No simulation writes.
export const course=[
 [-23.2,138.43,27,.59,.56],[-92,122,85,.82,.8],[-231,107,79,1.22,.74],
 [-340,110,37,1.5,.51],[-414,128,42,1.35,.51],[-465,130,62,1.33,.68],
 [-280,104,144,.98,1.02],[0,2,37,.28,.59],[128,-62,102,-.72,.8],
 [290,-207,60,-.82,.81],[398,-340,37,-.98,.49],[483,-388,39,-.06,.51],
 [420,-275,43,.48,.62],[370,-122,89,.06,.93],[460,62,34,.21,.53],
 [372,302,132,.83,.88],[455,680,52,.37,.57]]
export const duration=120000
export function fly(t,points=course){
 const p=Math.max(0,Math.min(1,t))*(points.length-1)
 const i=Math.min(Math.floor(p),points.length-2),u=p-i
 const a=points[i],b=points[i+1],v=u*u*(3-2*u)
 return a.map((n,j)=>n+(b[j]-n)*v)
}
export function percentile(a,f){return a[Math.max(0,Math.ceil(a.length*f)-1)]||0}
export function summarize(rows){
 const times=rows.map(r=>r.ms).sort((a,b)=>a-b),total=times.reduce((a,b)=>a+b,0)
 const avg=k=>rows.reduce((s,r)=>s+r[k],0)/Math.max(1,rows.length)
 return {frames:rows.length,duration:total,fps:total?1000*times.length/total:0,
  p50:percentile(times,.5),p95:percentile(times,.95),p99:percentile(times,.99),
  long50:times.filter(x=>x>50).length,calls:avg('calls'),triangles:avg('triangles')}
}
