// Presentation-only household visit. No canonical relationship, inventory or save mutations.
export function familyPair(cast,reserved,day,region){
 const groups=new Map();
 for(const a of cast){
   const {household,homeLot,age}=a.p;
   if(reserved.has(a)||household==null||household===''||!Number.isFinite(age)||!Number.isInteger(homeLot)||homeLot<0||homeLot>3)continue;
   if(!groups.has(household))groups.set(household,[]);
   groups.get(household).push(a);
 }
 const candidates=[];
 for(const members of groups.values()){
   const ordered=members.slice().sort((a,b)=>String(a.p.id).localeCompare(String(b.p.id)));
   const grown=ordered.filter(a=>a.p.age>=18),kids=ordered.filter(a=>a.p.age<18);
   for(const a of grown){
     const peers=[...kids,...grown.filter(c=>c!==a)].filter(c=>c.p.homeLot===a.p.homeLot&&c.p.id!==a.p.id);
     if(peers.length){candidates.push([a,peers[0]]);break}
   }
 }
 const withChild=candidates.filter(pair=>pair[1].p.age<18),pool=withChild.length?withChild:candidates;
 if(!pool.length)return null;
 const n=Math.floor(Number.isFinite(day)?day:1)+Math.floor(Number.isFinite(region)?region:0);
 return pool[((n%pool.length)+pool.length)%pool.length];
}

export function familyScene(pair){
 const {sin,cos,hypot,atan2,PI,min,max}=Math;
 const doors=[[-2.15,-.68],[2.5,-.69],[-2.15,.66],[2.15,.65]];
 const begin=.52,arrive=.615,leave=.683,end=.805;
 const clamp=x=>max(0,min(1,x));
 const smooth=x=>(x=clamp(x),x*x*(3-2*x));
 const spots=[[.98,7.28],[1.53,7.62]];
 const child=pair[1].p.age<18;
 const idle=(q,yaw,stage,activity='social')=>({x:q[0],z:q[1],yaw,stage,activity,inside:false});
 function path(points){
   const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
   const total=lengths[lengths.length-1];
   const at=d=>{
     let i=1;while(i<points.length-1&&lengths[i]<d)i++;
     const a=points[i-1],b=points[i],f=clamp((d-lengths[i-1])/max(.001,lengths[i]-lengths[i-1]));
     return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
   };
   return t=>{
     const stride=total*clamp(t),q=at(stride),a=at(stride-.09),b=at(stride+.09);
     return {...idle(q,atan2(b[0]-a[0],b[1]-a[1]),'walk','walk'),stride};
   };
 }
 const paths=pair.map((a,i)=>{
   const lane=i?.58:.15,door=doors[a.p.homeLot],sign=Math.sign(door[1]);
   const start=[.52,.535,.55,.565].map(t=>{const q=a.pose(t);return [q.x,q.z]});
   const approach=[[lane,.58],[lane,3.8],[lane,4.62],[.55,5.75],[1.22+i*.2,6.23],[1.28+i*.2,6.95],spots[i]];
   const wayOut=[spots[i],[1.28+i*.2,6.95],[1.22+i*.2,6.23],[.55,5.75],[lane,4.62],[lane,3.8],[lane,sign*.58],[door[0],sign*.58],door];
   return {go:path([...start,...approach]),back:path(wayOut),door};
 });
 return (t,s)=>{
   // The existing routine owns all time outside the reserved visit.
   if(t<begin||t>=end)return null;
   let poses,phase;
   const winter=s.winter>.55,autumn=s.autumn>.55,spring=s.spring>.55;
   const occasion=child?(winter?'winter-play':autumn?'autumn-play':spring?'spring-play':'summer-play'):'family-talk';
   if(t<arrive){
     phase='arrive';poses=paths.map(p=>p.go((t-begin)/(arrive-begin)));
   }else if(t<leave){
     phase='together';const u=clamp((t-arrive)/(leave-arrive));
     const face=(a,b)=>atan2(b[0]-a[0],b[1]-a[1]);
     let q=spots[1];
     if(child){
       // A little game with distinct seasonal body language. Starts and ends at the meeting spot.
       const amp=sin(PI*u)**2;
       const radius=winter?.12:autumn?.17:spring?.20:.23;
       q=[q[0]+radius*amp*sin(u*PI*4),q[1]+radius*amp*(1-cos(u*PI*4))*.5];
     }
     poses=[
       idle(spots[0],face(spots[0],q),child?(u<.22||u>.78?'wave':'listen'):(u<.5?'speak':'listen')),
       idle(q,face(q,spots[0]),child?(winter?'snowplay':autumn?'leafplay':spring?'springplay':'summerplay'):(u<.5?'listen':'speak'),child?'play':'social')
     ];
   }else{
     phase='homeward';
     poses=paths.map((p,i)=>{
       const finish=.786+i*.008;
       if(t>=finish)return {...pair[i].pose(.81),inside:true,activity:'home',stage:'home'};
       return p.back((t-leave)/(finish-leave));
     });
   }
   return {poses,phase,occasion,owner:null,item:null};
 };
}
