// Presentation-only crop work: no economic or save mutations.
export function selectFarmer(cast){
 const eligible=cast.filter(a=>a.p.age>=18&&a.p.job==='фермер'&&a.area==='crop'&&a.work.every(Number.isFinite)&&Math.abs(a.work[0])<=.75&&Math.abs(a.work[1]+3.96)<.01);
 eligible.sort((a,b)=>Math.abs(a.work[0])-Math.abs(b.work[0])||String(a.p.id).localeCompare(String(b.p.id)));
 return eligible[0]??null;
}

export function farmPlan(a){
 const clamp=t=>Math.max(0,Math.min(1,t));
 const {hypot,atan2,PI}=Math;
 const work=a.work.slice(),side=work[0]<-.08?-1:1;
 const bed=[side*.68,-4.43],drop=[side*.57,-5.27],crate=[side*.78,-5.55],corner=[side*.48,-4.96];
 const start=.19,end=.45,offset=((a.n%7)-3)*.005;
 const kind=s=>s.winter>.5?'supplies':s.spring>.5?'seedlings':s.autumn>.5?'harvest':'vegetables';
 const facing=(a,b)=>atan2(b[0]-a[0],b[1]-a[1]);
 function move(points,f,stage,extra){
   let lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
   const d=lengths[lengths.length-1]*clamp(f);let i=1;
   while(i<points.length-1&&lengths[i]<d)i++;
   const a=points[i-1],b=points[i],v=clamp((d-lengths[i-1])/Math.max(.0001,lengths[i]-lengths[i-1]));
   return {x:a[0]+(b[0]-a[0])*v,z:a[1]+(b[1]-a[1])*v,yaw:facing(a,b),stride:d,stage,activity:'work',motion:'walk',...extra};
 }
 const at=(q,yaw,stage,extra)=>({x:q[0],z:q[1],yaw,stage,activity:'work',...extra});
 function sample(time,s){
   const u=time+offset,t=clamp((u-start)/(end-start)),item=kind(s);
   let pose=null;
   const carry={farmCarry:true,farmItem:item};
   if(u>=start&&u<end){
     if(t<.12)pose=move([work,[work[0],-4.18],bed],t/.12,'farm-approach');
     else if(t<.41)pose=at(bed,side*PI/2,item==='supplies'?'farm-tidy':item==='seedlings'?'farm-plant':'farm-tend');
     else if(t<.52)pose=at(bed,side*PI/2,'farm-pick',{farmItem:item});
     else if(t<.69)pose=move([bed,corner,drop],(t-.52)/.17,'carry',carry);
     else if(t<.75)pose=at(drop,facing(drop,crate),'place',carry);
     else if(t<.96)pose=move([drop,corner,bed,[work[0],-4.18],work],(t-.75)/.21,'farm-return');
     else pose=at(work,PI,'farm-finish');
   }
   return {pose,phase:pose?.stage??(u>=end?'done':'before'),crate,item,delivered:u>=start+(end-start)*.75,id:a.p.id};
 }
 return {sample,slot:a};
}
