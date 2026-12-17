import {den} from '../geography243.js';
export function ravine(A,t){
 const {base,orb,post,box}=A;
 base(...den);
 for(let i=0;i<11;i++){
  const a=i*.314;
  orb(1.99*Math.cos(a),2.34*Math.sin(a),0,.91,.94+.15*Math.sin(i*12),1.72,i%2?0x595061:0x746670,.11,i*.16)
 }
 orb(0,.64,.65,1.53,1.86,.68,0x211c30);
 for(const j of [-1,1]){
  base(den[0]+j*2.85,den[1]+2);
  post(0,1.22,0,.245,3.54,.24,0x4d3025,0,0,-.17*j);
  post(j*.66,1.81,0,.097,1.37,.092,0x543735,0,0,-.84*j);
  for(let i=0;i<3;i++)box(j*.14,.83+.17*i,.193,.39,.042,.05,0xe89c5e,0,0,.23)
 }
 for(let i=0;i<8;i++){
  base(den[0]+Math.sin(i*.65)*.54+.097*(i%2),den[1]+1.58+i*.44);
  orb(0,.059,0,.106,.022,.133,0x49332b);
  for(let j=-1;j<=1;j++)orb(.092*j,.068,.144,.035,.025,.052,0x49332b)
 }
}