// Original ring meshes. Coordinates are in metres, Y up, face towards +Z.
// Shared joint order: root, torso, head, L arm/forearm, R arm/forearm,
// L thigh/shin, R thigh/shin. Rigid pieces overlap at round cuffs and boots.
import * as T from '../vendor/three.module.min.js';
import {noise} from './village.js';
const {sin,cos,PI}=Math;
const dye=[0x147478,0xc94b32,0x446798,0x704679,0x37704d,0xc77625,0x883b4b,0x325579,0x408683,0xa5432e,0x614373,0x267052,0xb47d2d,0x314d6b,0x9a3e52,0x29645b];
const trim=[0xffcc66,0xa3decb,0xf6d8a2,0xf69156,0xefaf4b,0x8dd4cd];
const hair=[0x52291f,0x341e20,0x9b4726,0xe3a348,0x763a24,0x33262b,0xaf5930];
const skin=[0xffbd89,0xe49462,0xf7b178,0xc27a55,0xf4ac80,0xa76042];
const linen=0xffe6bf,brass=0xffbd4d,boot=0x492c2a,ink=0x291e28;
// Fixed founding silhouettes, keyed by regional ID, independent of list order.
// cap, length, beard, build, height. New arrivals use the same style vocabulary.
const designs=[
 [1,0,2,1.14,1.05],[3,1,0,.92,1],[0,0,1,1.09,1.04],[4,2,0,1,.95],
 [2,0,3,1.17,.97],[3,1,0,1.04,.99],[5,0,2,1.08,1.03],[6,2,0,.96,1.02],
 [7,0,0,1,1.02],[4,1,0,1.11,.96],[1,0,1,1.19,.99],[0,2,0,.92,1.04],
 [2,0,0,.97,1.08],[5,1,0,1.05,.98],[6,0,1,1.08,1.06],[3,2,0,1,.96]
];
export function profile({p,n,area}){
 const young=p.age<18,old=p.age>=49;
 let [hat,cut,beard,width,height]=designs[n%16];
 if(n>=16){hat=Math.floor(noise(n,45)*8);width+=noise(n,36)*.12-.06}
 if(young){beard=0;width=.88;height=.58+Math.max(0,p.age)*.018}
 return {n,area,hat,cut,beard,width,height,young,old,head:young?1.13:1,
  coat:dye[n%16],accent:trim[(n*5+Math.floor(n/16))%6],hair:old?(n%2?0xb7a49a:0x958479):hair[(n+3)%7],skin:skin[[1,0,3,4,0,2,5,4,1,2,4,1,3,0,2,4][n%16]],
  apron:['craft','market','field','bake','sew'].includes(area),pack:area==='wood'||area==='herb',span:.136*width,
  cheeks:.153+noise(n,42)*.027,chin:.66+noise(n,9)*.26,eyes:.057+noise(n,22)*.016};
}
export function geometry(profiles,season,low=false){
 const positions=[],colors=[],bones=[],indices=[],color=new T.Color();
 const winter=season===3,autumn=season===2,summer=season===1;
 let row,bone;
 // Each ring is [height, x radius, z radius, optional x/z shift].
 function form(x,y,z,c,rings,N=8,tilt=0,roll=0){
  const count=low?Math.max(4,N-3):N,base=positions.length/3,ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll);
  color.set(c);
  for(let j=0;j<rings.length;j++){
   const [h,w,d,dx=0,dz=0]=rings[j];
   for(let l=0;l<count;l++){
    const a=2*PI*l/count,u=dx+w*sin(a),v=dz+d*cos(a),hy=h*ct-v*st,hz=h*st+v*ct;
    positions.push(x+u*cr-hy*sr,y+hy*cr+u*sr,z+hz);
    const k=.74+.26*j/(rings.length-1)+.045*cos(a);
    colors.push(color.r*k,color.g*k,color.b*k);bones.push(row*11+bone);
    if(j){
     const m=base+j*count+l,n=base+j*count+(l+1)%count;
     indices.push(m-count,n-count,m,m,n-count,n);
    }
   }
  }
  for(const end of [0,1]){
   const off=base+end*(rings.length-1)*count;
   for(let j=1;j<count-1;j++)indices.push(off,off+j+1-end,off+j+end);
  }
 }
 function ball(x,y,z,w,h,d,c,roll=0,N=6){
  const rings=low?[[-h,.2*w,.2*d],[0,w,d],[h,.2*w,.2*d]]:[[-h,w*.26,d*.26],[-h*.46,.9*w,.9*d],[.19*h,w,d],[.72*h,.68*w,.68*d],[h,.18*w,.18*d]];
  form(x,y,z,c,rings,N,0,roll);
 }
 function band(x,y,z,w,h,d,c,tilt=0,N=8,roll=0){form(x,y,z,c,[[-h/2,w,d],[h/2,w,d]],N,tilt,roll)}
 for(row=0;row<profiles.length;row++){
  const p=profiles[row],{n,cut,beard,skin,hair,accent,coat,span}=p;
  const w=p.width*(winter?1.085:1),tall=cut===2||p.area==='market',width=.139*w,sash=p.area==='market'?0x65303b:boot;
  const arms=summer?(n%3===0?accent:linen):coat;
  bone=0;
  ball(0,.364,0,.123*w,.084,.085,0x423547);
  for(const side of [-1,1]){
   const x=.066*side;
   bone=side<0?7:9;
   form(x,0,0,n%3?0x394252:0x65443a,[[.169,.05,.058],[.316,.064,.071],[.392,.057,.062]],7);
   bone++;
   form(x,0,0,boot,[[.029,.056,.069,0,.022],[.093,.052,.054],[.192,.057,.059]],7);
   band(x,.172,0,.062,.032,.066,n%2?0x89502d:sash);
   ball(x,.051,.035,.064,.052,.102,boot);
   if(!low)band(x,.018,.032,.066,.029,.108,0x301f25);
  }
  bone=1;
  form(0,0,0,coat,[[tall?.236:.312,width*(tall?1.31:1.08),tall?.133:.113],[.428,width*.9,.088],[.505,width,.108],[.61,width*1.04,.1],[.652,width*.63,.075]],10);
  band(0,tall?.257:.325,0,width*(tall?1.30:1.09),.024,tall?.133:.114,accent,0,10);
  if(p.apron){
   const leather=p.area==='craft'?0x854326:p.area==='field'?0xd89948:p.area==='sew'?0x546995:p.area==='bake'?0xe6d4ad:linen;
   form(0,0,.104,leather,[[.292,width*.85,.019,0,.024],[.441,width*.73,.018,0,-.004],[.581,width*.53,.018]],6);
   for(const s of [-1,1])band(s*.068,.604,.086,.016,.111,.016,leather,-.39,5,-s*.34);
   if(!low)band(0,.349,.141,width*.56,.045,.009,p.area==='market'?coat:0x603322);
  }else if(!low){
   band(0,.552,.101,.017,.19,.012,accent);
   for(const h of [.501,.548,.59])ball(.019,h,.116,.011,.011,.009,brass,0,5);
  }
  if(p.pack){
   form(0,.495,-.116,0x91532e,[[-.128,.095,.043],[-.092,.119,.068],[.081,.119,.068],[.113,.092,.044]],7);
   band(0,.55,-.179,.093,.055,.013,0xba7a38);
   for(const s of [-1,1])band(s*.089,.551,.076,.017,.176,.016,sash,-.02,6,-s*.18);
  }
  band(0,.438,0,width*.995,.048,.118,sash,0,10);
  band(0,.438,.119,.034,.036,.012,brass,0,6);
  ball(-width,.408,.063,.045,.056,.044,n%3?0xab5e32:accent);
  if(!low&&p.area==='craft'){
   band(width,.478,.059,.012,.124,.013,brass,.26,6,-.21);
   band(width+.014,.536,.076,.046,.026,.02,0x4c4950);
  }
  band(0,.667,0,.065,.12,.063,skin);
  // Seasonal layers: short sleeves, shoulder mantle, shawl and fur collar.
  if(!summer)form(0,0,-.019,autumn?0xad4824:winter?coat:accent,[[winter?.44:.56,.187*w,.133,0,-.052],[.615,.207*w,.14],[.674,.107,.099]],9);
  band(0,.654,0,winter?.171:.115,winter?.087:.044,winter?.139:.113,winter?linen:accent);
  ball(.058,.631,.11,.042,.034,.024,winter?accent:brass);
  if(!low)band(.089,.574,.131,.028,.118,.016,accent,.07,6,.35);
  for(const s of [-1,1]){
   const x=s*span;
   bone=s<0?3:5;
   form(x,0,0,arms,[[.451,.045,.051],[.526,.065,.068],[.59,.062,.067],[.621,.035,.047]],7);
   band(x,.481,0,.057,.033,.06,accent);
   bone++;
   form(x,0,0,summer?skin:arms,[[.339,.034,.039],[.441,.045,.048],[.474,.044,.048]],7);
   band(x,.366,0,.045,.033,.046,winter?linen:boot);
   ball(x,.314,.005,.046,.061,.05,winter?sash:skin);
   if(!low)ball(x-s*.033,.331,.033,.021,.029,.026,winter?sash:skin);
  }
  bone=2;
  const a=p.cheeks*p.head,b=.145*p.head,Y=.836;
  form(0,Y,0,skin,[[-.145,a*.44,.068,0,.02],[-.116,a*p.chin,.11,0,.015],[-.063,a,.143,0,.007],[.013,a,b],[.108,a*.91,b*.91],[.159,a*.56,b*.59]],low?8:12);
  for(const s of [-1,1]){
   ball(a*s,Y-.046,-.002,.035,.05,.033,skin);
   if(!low){
    const x=p.eyes*s;
    ball(x,Y-.018,.137,.025,.033,.015,ink,0,7);
    ball(x-.006,Y-.007,.151,.008,.01,.004,0xfffcdd,0,5);
    band(x,Y+.027,.138,.032,.012,.009,hair,0,6,-s*(n%2?.18:-.1));
    ball(x*1.46,Y-.06,.127,.032,.015,.007,0xe67b61,0,6);
   }
  }
  if(!low){
   ball(0,Y-.052,.153,.022+.011*noise(n,4),p.old?.033:.024,.024,skin);
   for(const s of [-1,1])band(.013*s,Y-.092,.147,.016,.008,.005,0x8c403a,0,5,s*.24);
  }
  form(0,Y,-.038,hair,[[-.124,a*.83,.086,0,-.033],[.04,a*1.045,.153],[.115,a*.99,.154],[.171,a*.63,.123],[.181,a*.31,.076]],10);
  for(const s of [-1,1])ball(a*.87*s,Y+.025,.064,.037,cut?.089:.06,.055,hair,s*.21);
  if(!low)for(let k=-2;k<=2;k++)ball(k*.057,Y+.081+.015*sin(k+n),.105-.012*k*k,.054,.042,.044,hair,.36*k+.41,6);
  if(cut===1)ball(.051,.908,-.155,.096,.105,.093,hair);
  if(cut===2){
   for(const s of [-1,1])for(let i=0;i<5;i++)ball(s*(a+.009*sin(i*3)),.78-i*.046,.031*i,.038-i*.002,.05,.044,i===4?accent:hair,.2*s);
  }
  if(beard){
   form(0,.747,.048,hair,[[-.041*beard,.039,.043,0,.037],[-.012,a*.88,.106],[.049,a*1.01,.077]],9);
   for(const s of [-1,1])ball(s*.042,.752,.149,.055,.022,.023,hair,-s*.22);
  }
  const cap=coat,hat=winter&&p.hat===7?2:p.hat;
  if(hat===7){
   band(0,.94,0,.307,.031,.289,0xf4c165,0,12);
   form(0,0,0,0xe89c3d,[[.94,.183,.16],[1.028,.138,.121],[1.057,.1,.085]],10);
   band(0,.967,0,.18,.036,.16,coat);
  }else if(hat===1||hat===4||hat===6){
   form(0,0,0,hat===4?accent:cap,[[.91,.192,.189],[.976,.208,.204],[1.052,.161,.168,.026],[1.081,.068,.078,.084]],9);
   band(0,.921,-.012,.202,.045,.198,winter?linen:hat===4?cap:accent);
   if(hat===6)ball(.117,1.05,0,.052,.05,.057,accent);
   if(hat===1)ball(-.164,1.005,.047,.025,.109,.037,0xe88d34,.39);
  }else if(hat===2||hat===5){
   ball(0,.968,-.027,.225,.096,.212,cap,hat===2?.22:-.19,9);
   band(0,.919,-.02,.199,.043,.194,winter?linen:boot);
   if(hat===5)band(0,.921,.146,.15,.03,.099,cap,.07);
   else ball(.137,.936,.12,.026,.029,.018,brass);
  }else if(hat===3){
   ball(0,.916,-.076,.218,.173,.166,linen,0,10);
   band(0,.936,-.019,.213,.066,.196,accent,.19);
  }else if(winter)band(0,.918,-.022,.206,.069,.197,linen);
 }
 const g=new T.BufferGeometry();
 g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('joint',new T.Uint8BufferAttribute(bones,1));
 g.computeVertexNormals();return g;
}
