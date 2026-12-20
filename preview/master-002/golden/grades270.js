// Grading is built once on the very same lattice used for terrain, foliage,
// foot contact and wagon wheels. Avoid cutting through wet banks or decks.
export function gradePaths(X,Z,paths,raw,cell){
 const indices=new Map(),W=X.length;
 const {abs,min,max,hypot}=Math;
 for(const line of paths)for(let k=1;k<line.length;k++){
  const [x,z]=line[k],[a,b]=line[k-1],du=x-a,dv=z-b,L=du*du+dv*dv;
  if(L<1e-10)continue;
  const i=cell(X,x),j=cell(Z,z),r=X[i+1]-X[i]>.9?4:7,t=Z[j+1]-Z[j]>.9?4:7;
  for(let m=i-r;m<=i+r;m++)for(let n=j-t;n<=j+t;n++){
   const u=X[m]-a,v=Z[n]-b,q=min(1,max(0,(du*u+dv*v)/L));
   const d=(u-q*du)**2+(v-q*dv)**2;
   if(d>20.25)continue;
   const key=n*W+m,prior=indices.get(key);
   if(prior){prior.d=min(prior.d,d);continue}
   const height=raw(X[m],Z[n]);
   indices.set(key,{m,n,d,height,y:height})
  }
 }
 const pairs=[];
 for(const [key,p] of indices){
  if(p.y<.27)continue;
  for(let off of [1,W,W-1,W+1]){
   const q=indices.get(key+off);if(!q||q.y<.27)continue;
   const delta=hypot(X[p.m]-X[q.m],Z[p.n]-Z[q.n])*.153;
   pairs.push([p,q,delta])
  }
 }
 const active=pairs;
 for(let step=0;step<176;step++){
  for(const [p,q,delta] of active){
  const diff=q.y-p.y;
  if(abs(diff)<=delta)continue;
  const h=(diff-Math.sign(diff)*delta)*.485;p.y+=h;q.y-=h
 }
 }
 const result=new Map();
 for(const [key,p] of indices){
  const d=min(1,max(0,(Math.sqrt(p.d)-1.88)/2.32));
  const x=X[p.m],z=Z[p.n];
  // Fade edits at the edge of the approved northern clearing.
  const blend=min(1,hypot(max(0,-6-x,x-31),max(0,-5-z,z-50))/3);
  const y=p.height+(p.y-p.height)*(1-d*d*(3-2*d))*blend*blend*(3-2*blend);
  if(abs(y-p.height)>.0005)result.set(key,y)
 }
 return result
}
