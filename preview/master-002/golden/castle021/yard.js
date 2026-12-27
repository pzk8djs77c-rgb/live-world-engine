import {Mason,T,pi,tau,root,wall,cream,trim,roof,red,edge,black,gold,iron,light,oak,wood,rng} from './stone.js'
import {windowArch,crest,gable} from './citadel.js'
const {cos,sin}=Math
function timber(q,w,d,closed=false){
 const h=closed?4.1:3.34
 q.box(0,0,-d/2,w,h,.28,cream)
 for(const s of [-1,1]){
  if(closed)q.box(0,0,s*d/2,w,h,.21,cream)
  q.box(s*w/2,0,0,.26,h,d,closed?cream:wall)
  for(const z of [-d/2,d/2])q.box(s*w/2,0,z,.24,h,.27,oak,4)
  q.box(s*w/2,0,0,.33,.79,d,trim)
  for(let j=0;j<4;j++)q.box(s*w/2,0,-d/2+d*j/3,.34,h,.18,oak,4)
  for(const y of [.76,2.52,h-.09])q.box(s*w/2,y,0,.38,.16,d+.29,oak,4)
  for(const z of [-1,1]){
   q.bar([s*w/2,h-1,z*d/2],[s*(w*.5-.93),h,z*d/2],.109,wood)
   q.box(0,h-.15,z*d/2,w,.28,.32,oak,4)
  }
 }
 q.post(0,h,d/2+.065,.12,1.81,oak,4)
 gable(q,0,h,0,w+.57,1.96,d+.25,closed?0x426674:0x9e4638)
 if(closed){
  for(const y of [.31,2.62])q.box(0,y,d/2,w,.17,.35,oak,4)
  for(const x of [-2.31,2.31])windowArch(q,x,.98,d/2+.16,.91,1.48)
  for(const x of [-1.23,1.23])q.box(x,0,d/2+.14,.215,h,.27,oak,4)
  for(let j=-2;j<=2;j++)windowArch(q,j*1.1,2.93,d/2+.15,.5,.75)
  windowArch(q,0,.114,d/2+.12,1.72,2.35,true)
 }
}
function horse(b,x,z,c){
 b.frame(x,z,pi/2,q=>{
  q.oval([0,1.15,0],[.439,.526,1.048],c)
  for(const s of [-1,1])for(const a of [-1,1]){
   const f=.24*s,y=a*.641
   q.oval([f,1.04,y],[.222,.473,.334],c,0,[],8)
   q.bone([f,1,y],[f,.54,y-.11],.177,.091,c)
   q.bone([f,.55,y-.11],[f,.118,y+s*.067],.086,.072,cream)
   q.post(f,0,y+s*.06,.119,.162,edge,0,.097,7)
  }
  q.bone([0,1.2,.631],[0,2.03,1],.438,.209,c)
  q.bone([0,1.484,.414],[0,2.19,.942],.134,.115,black)
  q.oval([0,2,1.1],[.223,.281,.369],c,13,[.44,0,0],10)
  q.bone([0,2,1.145],[0,1.741,1.56],.215,.153,c,13)
  q.oval([0,1.73,1.55],[.185,.146,.151],trim,13,[],9)
  for(const s of [-1,1]){
   q.post(.125*s,2.15,1.003,.094,.343,c,13,.012,6)
   q.oval([.185*s,2.046,1.233],[.055,.052,.05],black,13,[],7)
   q.bar([.19*s,2.12,1.081],[.177*s,1.804,1.52],.032,black,13)
  }
  q.tube([[0,1.49,-.796],[0,1.25,-1.12],[0,.54,-1.23],[.16,.33,-1.21]],[.084,.157,.111,.025],black,13,9,6)
  q.oval([0,1.49,-.129],[.496,.197,.445],red,6,[],10)
  q.ring([0,1.17,-.108],.481,.047,oak,4,[],[1,1.178,1],14)
 })
}
function wheel(q,x,y,z){
 q.ring([x,y,z],.556,.082,oak,4,[0,pi/2,0],[1,1,1],16)
 q.ring([x,y,z],.611,.04,iron,3,[0,pi/2,0],[1,1,1],16)
 for(let i=0;i<8;i++)q.bar([x,y,z],[x,y+.56*cos(i*pi/4),z+.56*sin(i*pi/4)],.04,wood)
 q.bar([x-.132,y,z],[x+.132,y,z],.108,iron,3)
}
export function courtyard(group,m){
 const b=new Mason(),r=rng(391)
 b.frame(-10.65,-4.58,pi/2,q=>timber(q,6.42,4.48))
 for(const z of [-5.91,-3.23]){
  horse(b,-9.41,z,z< -5?0x984729:0xddad78)
  b.box(-7.59,0,z,.594,.566,1.93,oak,4)
  b.box(-7.59,.54,z,.51,.096,1.807,0xe3aa49,6)
 }
 b.frame(-10.49,5.57,pi/2,q=>timber(q,6.65,4.39,true))
 b.frame(10.98,-8.84,-pi/2,q=>timber(q,5.14,4.48,true))
 b.frame(11.04,-3.09,-pi/2,q=>{
  timber(q,5.47,4.14)
  q.box(0,0,-.979,3.8,.72,2.21,trim)
  q.box(0,.71,-1.051,2.62,1.93,.19,black,0)
  for(const s of [-1,1])q.box(1.63*s,.72,-.83,.72,1.85,1.89,wall)
  q.box(0,2.432,-.87,4,.45,2.02,trim)
  q.post(0,2.814,-.8,1.833,2.91,wall,1,.764,4)
  q.box(0,5.42,-.8,1.23,1.42,1.24,trim)
  q.box(0,6.677,-.8,1.55,.314,1.55,wall)
  for(let j=-5;j<=5;j++){
   q.oval([j*.199,.81,-.35+r()*.24],[.214,.148,.157],j%2?0xa63716:0xff5124,5,[],7)
   q.bar([j*.185,.93,-.62],[j*.18,.85,-.16],.099,j%2?0x822d14:0x301c25,4)
   q.post(j*.235,.71,.023,.04,.33,iron,3)
  }
  for(let i=0;i<3;i++)q.grid(6,5,(u,v)=>[2.26*(u-.5),.911+1.462*v,-.18-i*.294+.077*sin(4*u)],0xffa243,16)
  q.box(0,1.021,.02,2.54,.07,.07,iron,3)
  for(let i=0;i<4;i++)q.box(2.17,.094+i*.17,.71,.49,.147,1.37,oak,4)
 })
 b.post(8.456,0,-3.49,.429,.679,oak,4,.343)
 b.box(8.456,.662,-3.49,.561,.331,.612,iron,3)
 b.box(8.456,.954,-3.49,.591,.236,.945,0x939ba8,3)
 b.bone([8.456,1.084,-3.09],[8.456,1.164,-2.62],.16,.017,iron,3)
 // The hammer turns about its handle.
 const arm=new Mason()
 arm.bar([0,0,0],[0,.17,.77],.057,wood)
 arm.box(0,.02,.766,.244,.326,.412,iron,3)
 const hammer=arm.bake(group,m,'Smith hammer');hammer.position.set(8.45,1.22,-4.26)
 // Well, canopy, winding drum and bucket.
 for(let i=0;i<12;i++)b.frame(-4,1,i*pi/6,q=>q.box(0,0,.91,.49,1.004,.323,i%3?wall:trim))
 b.post(-4,.628,1,.799,.064,0x275066)
 for(const s of [-1,1])b.post(-4+s*.904,.923,1,.11,1.946,oak,4)
 gable(b,-4,2.735,1,2.503,.921,1.79)
 b.bar([-5.232,1.93,1],[-2.755,1.93,1],.13,wood)
 b.bar([-4,1.93,1],[-4,.911,1],.034,cream)
 b.post(-3.59,1.014,1.794,.162,.377,wood,4,.229)
 // Training butts and sword pell.
 for(const x of [6.97,9.45]){
  b.post(x,0,2.082,.107,1.83,oak,4)
  for(const s of [-1,1])b.bar([x+s*.466,.02,1.41],[x,1.34,2],.079)
  for(let j=0;j<5;j++)b.bone([x,1.41,2.1+j*.029],[x,1.41,2.21+j*.029],[.811,.687,.505,.313,.143][j],[.811,.687,.505,.313,.143][j],[wood,cream,red,cream,red][j],6,20)
 }
 b.post(11.74,0,6.62,.145,1.94,wood,4)
 b.bar([11.74,1.35,5.933],[11.74,1.35,7.263],.103)
 b.post(11.74,.776,6.62,.24,.708,0xbf8737,6,.37)
 b.oval([11.74,1.765,6.62],[.239,.24,.211],iron,3)
 for(let j=0;j<2;j++)b.frame(12.81,1.174+2.32*j,-pi/2,q=>{
  q.box(0,.21,0,2.22,.19,.53,oak,4);q.box(0,1.478,0,2.28,.181,.17,oak,4)
  for(const s of [-1,1])q.post(s,0,0,.086,1.801,wood,4)
  for(let i=-2;i<=2;i++){q.post(.352*i,.309,.134,.041,1.87,wood,4);q.post(.352*i,2.17,.134,.115,.39,iron,3,.002,4)}
 })
 b.frame(-5.09,9.23,pi*.13,q=>{
  for(const s of [-1,1]){
   wheel(q,s*.877,.643,0)
   q.box(s*.682,.755,0,.112,.693,1.98,wood,4)
   q.box(s*.483,.514,1.71,.12,.128,2.38,oak,4)
  }
  q.box(0,.587,0,1.51,.196,2.12,oak,4)
  q.box(0,.719,-.974,1.46,.734,.12,wood,4)
  for(const x of [-.26,.24])q.oval([x,.953,0],[.35,.32,.678],cream,6,[],7)
 })
 // The west stair lands on the inner lip of the walk.
 for(let i=0;i<24;i++)b.box(-14.352,0,1.122-i*.339,1.693,(i+1)*4.78/24,.347,wall)
 b.box(-14.73,0,-7.46,2.47,4.78,1.175,trim)
 b.bar([-13.601,.98,1.26],[-13.601,5.75,-7.29],.075,oak)
 for(let j=0;j<7;j++)b.post(-13.601,j*.784,1.178-j*1.336,.079,1.083,wood,4)
 for(const x of [-6.6,-4.32])b.box(x,0,5.11,.48,.478,2.34,wood,4)
 b.box(-5.425,0,5.11,1.225,.834,2.99,oak,4)
 for(let i=0;i<5;i++){
  b.post(-5.42,.84,4.012+i*.545,.192,.041,cream,6)
  b.oval([-5.42,.91,4.012+i*.545],[.138,.102,.107],i%2?red:wood,6,[],7)
 }
 for(let j=0;j<2;j++){
  const x=j?-5.62:5.24,z=j? -1.67:10.45
  b.box(x,0,z,3.8,.363,1.81,trim)
  for(let i=0;i<32;i++){
   const X=x+3.26*(r()-.5),Z=z+1.32*(r()-.5),y=.37+r()*.32
   b.oval([X,y,Z],[.418,.346,.347],i%2?0x5d923d:0x327145,9,[],6)
   b.oval([X,y+.31,Z],[.114,.105,.139],i%2?0xffbe37:red,15,[],6)
  }
 }
 for(const s of [-1,1]){
  const x=s*5.08,z=-1.786
  b.post(x,.29,z,.167,2.16,oak,4,.098)
  for(let i=0;i<9;i++)b.oval([x+.724*cos(2*i),2.37+r(),z+.577*sin(2*i)],[.877,.732,.826],i%2?0x789e42:0x367739,9,[],8)
 }
 for(const [x,z] of [[-10.32,-.59],[8.65,.066],[8.62,.991],[-7.32,9.855]]){
  b.box(x,0,z,.862,.851,.84,wood,4)
  for(const s of [-1,1])b.bar([x-s*.382,.037,z+.438],[x+s*.383,.817,z+.438],.068,oak)
 }
 for(const x of [-14.78,14.78])for(const z of [-8.52,-.126,8.52]){
  b.post(x,4.87,z,.071,1.443,iron,3)
  b.post(x,6.21,z,.185,.433,light,5,.203,6)
  b.post(x,6.625,z,.29,.238,edge,3,.023,6)
 }
 b.bake(group,m,'Stables · armoury · barracks · foundry · well · practice green')
 const keg=new Mason()
 keg.post(0,0,0,.298,.513,oak,4,.396);keg.post(0,.513,0,.396,.529,wood,4,.287)
 for(const y of [.133,.514,.9])keg.post(0,y,0,y===.514?.407:.345,.062,iron,3)
 const sites=[[7.153,-6.96],[7.25,-7.8],[7.133,-8.6],[-5.96,.3],[-6.58,.043],[-11,-.32],[-6.47,9.13],[10.61,9.51],[11.52,9.61],[10.7,10.38]]
 const barrels=new T.InstancedMesh(keg.geometry(),m,sites.length)
 sites.forEach(([x,z],i)=>barrels.setMatrixAt(i,new T.Matrix4().makeTranslation(x,0,z)))
 group.add(barrels)
 return hammer
}
