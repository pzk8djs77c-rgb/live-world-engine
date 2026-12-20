import * as T from '../foundation/vendor/three.module.min.js';
import {workshop} from './joinery270.js';
// Accessories follow the KayKit joints. A regional actor can be re-used by
// the camera without carrying the previous region's clothing into the next.
const cloth=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
const sets=new Map();
export function outfit(model,seed){
 const chest=model.getObjectByName('chest'),head=model.getObjectByName('head');
 if(!chest||!head)return ()=>{};
 const variation=Math.floor(seed*11)%3;
 let last=-1,cap,coat;
 return region=>{
  if(region===last)return;
  last=region;
  if(cap)cap.removeFromParent();if(coat)coat.removeFromParent();
  if(region<0||region>3)return;
  const key=region*3+variation;
  if(!sets.has(key)){
   const parent=new T.Group(),b=workshop(cloth),{R,B,rod}=b;
   const c=[[0x246574,0x923835,0x706040],[0x9a3232,0x2d5876,0x326e5a],[0x27486b,0x843453,0x9d382b],[0x1d8599,0xc96a32,0x73326e]][region][variation];
   const band=region===1?0xffead1:0xefad4b;
   R(0,-.52,0,.543,.675,.47,c,0,0,14,.832);
   R(0,-.327,0,.52,region===2?.178:.082,.466,band,0,0,14,.98);
   if(region===0){
    B(0,-.473,.446,.559,.442,.064,0xb56d3a);
    for(const s of [-1,1])rod([s*.221,-.08,.416],[s*.191,.191,.327],.084,0xd18c52)
   }else if(region===1){
    R(0,.026,0,.561,.182,.49,band,0,0,12,.869);
    B(.072,-.113,.432,.141,.231,.062,band)
   }else{
    for(const s of [-1,1])rod([s*.313,.148,.326],[-s*.076,-.26,.482],.098,region===2?0xffdcb3:band)
   }
   const tunic=b.flush(parent);
   if(region===1){
    R(0,.851,-.022,.616,.331,.638,c,0,0,12,.572);
    R(0,.809,-.022,.642,.158,.67,0xd8b38f,0,0,14,.97)
   }else if(region===2){
    R(0,.91,-.028,.867,.382,.867,0xd8a25a,0,0,16,.077);
    R(0,.893,-.028,.886,.042,.886,0x855239,0,0,16,.972)
   }else if(region===3){
    for(let i=0;i<4;i++)R(0,.677+.123*i,-.028,.656-i*.033,.161,.673-i*.031,i===1?c:0xffe6be,0,0,14,i===3?.481:1)
   }else{
    R(0,.926,-.02,.627,.171,.633,c,0,0,12,.68,.11);
    R(0,.897,-.02,.634,.061,.639,band,0,0,12)
   }
   sets.set(key,[tunic,b.flush(parent)])
  }
  const [a,b]=sets.get(key);coat=a.clone();cap=b.clone();chest.add(coat);head.add(cap)
 }
}
