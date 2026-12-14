// Same rendered roster and pose; read-only observer metadata.
export function residentKey(region,id){return String(region)+':'+String(id)}

export function describeResident(q){
 if(!q||q.inside)return 'дома';
 const stages={
  'farm-approach':'идёт к грядке','farm-plant':'сажает рассаду','farm-tend':'ухаживает за грядкой','farm-tidy':'убирает инструменты','farm-pick':'собирает припасы','farm-return':'возвращается к грядке','farm-finish':'закончил работу',
  chop:'рубит дрова',pick:'подбирает предмет',carry:'несёт груз',place:'разгружает груз',return:'возвращается',settle:'отдыхает',
  offer:'предлагает корзину',take:'принимает корзину',wave:'машет рукой',listen:'слушает',speak:'разговаривает',sit:'сидит',chat:'беседует сидя',snowplay:'играет зимой',leafplay:'играет осенью',springplay:'играет весной',summerplay:'играет летом'
 };
 if(q.stage&&Object.prototype.hasOwnProperty.call(stages,q.stage))return stages[q.stage];
 return ({walk:'идёт',work:'работает',play:'играет',social:'общается',home:'дома'})[q.activity]||'отдыхает';
}

export function observationPoint(person,pose,site,floor,snow){
 if(!person||!pose||!Number.isFinite(pose.x)||!Number.isFinite(pose.z)||!Number.isFinite(snow))return null;
 const x=site.x+pose.x,z=site.z+pose.z,y=floor(pose.x,pose.z)+snow*.204;
 if(![x,y,z].every(Number.isFinite))return null;
 return {key:residentKey(site.region,person.id),id:person.id,name:person.name||person.id,job:person.job||'',age:person.age,region:site.region,place:site.name,x,y,z,inside:!!pose.inside,activity:describeResident(pose),stage:pose.stage??null};
}
