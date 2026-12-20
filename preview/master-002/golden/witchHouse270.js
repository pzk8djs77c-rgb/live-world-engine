import {workshop,base,casement,dark} from './joinery270.js';
import {finishMaterial} from './craft256.js';
// The entire old storey below the projecting beams is removed at import.
export const raised=.99;
export function witchGround(scene,U,y){
 const b=workshop(finishMaterial(U)),{B,rod}=b,a=1.78,v=1.44,h=2.69;
 const panel=base(b,a,v,h,0x96776a,0x784434,{stone:0xc19d80,wood:0x643529});
 for(let s of [-1,1]){
  const x=s*1.29;
  for(let j=0;j<9;j++){
   const u=1.09+.18*(j%2);
   for(let k=0;k<2;k++)B(s*(k?(u+a)/2:(.91+u)/2),.225+j*.267,v-.012,(k?a-u:u-.91)-.018,.246,.063,[0x9a7969,0xa9836c,0x88695c,0xa48977][(j+k+(s+1))%4],0,0)
  }
  B(x,.17,v+.094,.144,2.52,.17,dark);
  rod([x,2.06,v+.15],[x,2.68,1.99],.13,dark);
  B(x,2.57,1.72,.19,.147,.74,0x713828);
  b.lantern(x,1.55,1.89,.145);
  rod([x,2.04,1.89],[x,2.58,1.89],.027,0x452a29);
  casement(b,s*a,1.01,0,s*Math.PI/2,0x45736a,.81,1.03,true)
 }
 casement(b,0,1,-v,Math.PI,0x45736a,.88,1.02,true);
 B(0,h-.068,0,3.98,.146,3.41,0x673126);
 const mesh=b.mount(scene,'WitchGround',0,0,0,y);mesh.userData.panel=panel
}
