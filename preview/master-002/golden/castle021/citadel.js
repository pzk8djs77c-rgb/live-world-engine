import {Mason,T,V,pi,tau,wall,cream,trim,roof,red,edge,black,gold,iron,light,oak,wood,root} from './stone.js'
const {cos,sin,abs}=Math
export function flag(b,x,y,z,w=2,h=1.1){
 b.post(x,y,z,.057,h*2.15,oak,4);b.oval([x,y+h*2.15,z],[.14,.167,.14],gold,3,[],8)
 for(const j of [0,1,2]){
  const [v,d]=[[0,.087],[.084,.815],[.898,.102]][j]
  b.grid(14,3,(u,k)=>[x+u*(w-.54*Math.pow(1-Math.abs(2*k-1),2)*u),y+h*(2-v-k*d-.12*sin(pi*u)),z+.127*sin(u*7)],j===1?red:gold,10)
 }
}
export function crest(b,x,y,z,w=1){
 b.grid(6,5,(u,v)=>[x+w*(u-.5)*(1-.96*v**4),y+w*(.61-1.28*v),z+.083*sin(u*pi)],red,6)
 for(const s of [-1,1]){
  b.bar([x+s*.49*w,y+.63*w,z],[x+s*.44*w,y-.16*w,z],.033*w,gold,3)
  b.bar([x+s*.44*w,y-.16*w,z],[x,y-.68*w,z],.033*w,gold,3)
  for(let i=0;i<3;i++)b.bar([x,y-.12*w+i*.083*w,z+.1],[x+s*w*(.221+i*.064),y+(.03+i*.147)*w,z+.053],.039*w,gold,3)
 }
 b.post(x,y-.31*w,z+.095,.066*w,.63*w,gold,3,.046*w,6)
 b.box(x,y+.577*w,z,w,.071*w,.107*w,gold,3)
}
export function windowArch(b,x,y,z,w=.75,h=1.66,door=false){
 const r=w*.5,cap=y+h-r
 b.box(x,y,z,w,h-r,.086,door?oak:0xffae51,door?4:8)
 b.grid(9,1,(u,v)=>[x+cos(pi*u)*r,cap+v*sin(pi*u)*r,z+.044],door?oak:0xffbd63,door?4:8)
 for(const s of [-1,1])b.box(x+s*(r+.062),y,z,.138,h-r,.183,trim,1)
 for(let i=0;i<7;i++){
  const t=(i+.5)*pi/7
  b.block([x+(r+.072)*cos(t),cap+(r+.072)*sin(t),z],[(r+.083)*.472,.167,.195],i===3?cream:wall,1,[0,0,t-pi/2])
 }
 b.box(x,y-.124,z,w+.39,.149,.27,cream)
 if(!door){
  b.box(x,y,z+.065,.062,h,.053,edge,4);b.box(x,y+h*.54,z+.068,w,.067,.053,edge,4)
 }else for(let j=0;j<2;j++)b.box(x,y+h*(.22+.46*j),z+.057,w,.086,.093,black,3)
}
function spire(b,x,y,z,r,h,c=roof,top=true){
 const profile=[[0,1.08],[.055,1.1],[.18,.816],[.611,.307],[.913,.093],[1,.057]]
 for(let i=0;i<profile.length-1;i++){
  const [a,R]=profile[i],[v,S]=profile[i+1]
  b.post(x,y+a*h,z,r*R,h*(v-a),i===0?edge:c,2,r*S,16)
 }
 for(const [a,R] of [[.06,1.108],[.188,.828],[.61,.327]])b.post(x,y+a*h,z,r*R,.118,a>.6?gold:edge,a>.6?3:2,r*R,16)
 b.post(x,y+h-.23,z,.133,.411,gold,3,.074)
 if(top)flag(b,x,y+h,z,r*.82,Math.max(.92,r*.31))
 else b.post(x,y+h,z,.11,.63,gold,3,.012)
}
function turret(b,x,z,r,y,extra=0,c=roof){
 const k=16,base=-2.6
 b.post(x,base,z,r*1.12,-base+1.93,trim,1,r,k)
 b.post(x,1.91,z,r,y-1.91,wall,1,r,k)
 for(const h of [2.07,y-4.24,y-.871])b.post(x,h,z,r*1.046,.212,cream,1,r*1.046,k)
 b.post(x,y-.62,z,r,.61,trim,1,r*1.145,k)
 b.post(x,y,z,r*1.14,.67,cream,1,r*1.14,k)
 for(let i=0;i<12;i++){
  const a=i*tau/12
  b.frame(x,z,a,q=>{
   q.box(0,y-.74,r*1.059,.234,.81,.38,wall)
   if(i%2===0)windowArch(q,0,y-3.68,r*.988,.69,1.872)
   if(i%3===0)q.box(0,3.83,r*.996,.166,1.1,.044,black,0)
   if(extra===1&&i%2===0)q.box(0,y+.61,r*.998,.91,.94,.55,wall)
  })
 }
 if(extra!==1)spire(b,x,y+.647,z,r*1.26,r*2.61+extra,c,r>2.12)
}
export function gable(b,x,y,z,w,h,d,c=roof){
 const a=Math.atan2(h,w/2),len=Math.hypot(w/2,h)
 b.grid(2,1,(u,v)=>[x+w*(u-.5),y+h*(1-Math.abs(2*u-1))*v,z+d/2],cream)
 b.grid(2,1,(u,v)=>[x+w*(u-.5),y+h*(1-Math.abs(2*u-1))*v,z-d/2],cream)
 for(const s of [-1,1]){
  b.block([x+s*w*.25,y+.5*h,z],[len+.49,.28,d+.72],c,2,[0,0,-s*a])
  b.box(x+s*w*.5,y-.23,z,.226,.261,d+.83,edge,4)
  for(const q of [-1,1])b.bar([x,y+h,z+q*(d/2+.39)],[x+s*(w/2+.164),y-.145,z+q*(d/2+.39)],.101,oak)
 }
 b.box(x,y+h-.046,z,.247,.25,d+1,edge,4)
}
function keep(b){
 b.box(0,-.52,-8,11.24,15.66,7.53,wall)
 for(const y of [.13,4.52,9.21,14.61])b.box(0,y,-8,11.76,.428,7.96,cream)
 for(const s of [-1,1]){
  b.box(s*5.58,.22,-7.97,.431,14.76,7.67,trim)
  for(let i=0;i<4;i++)b.box(s*5.51,1.39+i*3.13,-4.21,.69,1.89,.438,cream)
 }
 for(let i=-2;i<=2;i++){
  for(const y of [5.66,10.36])windowArch(b,i*2.021,y,-4.202,1.039,2.671)
  if(i)windowArch(b,i*2.08,1.77,-4.187,.741,1.821)
 }
 for(const s of [-1,1])b.frame(5.831*s,-8,s*pi/2,q=>{for(let j=-1;j<2;j++)for(const y of [5.66,10.36])windowArch(q,2.28*j,y,0,.81,2.56)})
 windowArch(b,0,.882,-4.175,2.551,3.5,true)
 for(const s of [-1,1]){
  b.ring([s*.31,2.28,-4.027],.146,.041,gold,3)
  for(const y of [1.71,3.281])for(let i=0;i<4;i++)b.oval([s*(.23+i*.296),y,-4.033],[.04,.04,.055],gold,3,[],6)
  b.post(s*1.7,2.24,-3.93,.137,.58,light,5,.205,6)
  b.post(s*1.7,2.81,-3.93,.249,.236,iron,3,.023,6)
 }
 b.box(0,.914,-4.085,.054,3.38,.05,black,4)
 for(let j=0;j<6;j++)b.box(0,j*.15,-2.69-.279*j,3.72,.16,.3,trim)
 b.box(0,5.02,-3.779,6.53,.39,1.65,trim)
 for(let i=-6;i<=6;i++)b.post(i*.491,5.4,-3.02,.083,1.11,cream)
 b.box(0,6.41,-3.02,6.33,.147,.207,cream)
 crest(b,0,9.24,-3.84,2.066)
 for(let j=-5;j<=5;j++)b.box(j,13.814,-3.983,.351,.79,.53,trim)
 gable(b,0,15.13,-8,11.46,6.124,7.84)
 windowArch(b,0,15.961,-4.022,1.135,2.21)
 for(const s of [-1,1]){
  turret(b,5.88*s,-4.941,1.64,14.84+s*.77,.331)
  turret(b,s*5.26,-10.835,2.52,18.64+s*1.842,1.412,0x354971)
 }
 turret(b,-.78,-10.92,2.27,22.72,2.46,0x355979)
 // Golden vane on the high hall, fletching around the spindle.
 b.bar([-1.071,22.17,-7.58],[1.021,22.17,-7.58],.061,gold,3)
 b.bone([1.019,22.17,-7.58],[1.481,22.17,-7.58],.24,.006,gold,3,4)
 for(const s of [-1,1])b.bar([-.854,22.17,-7.58],[-1.254,22.17+s*.227,-7.58],.069,gold,3)
 flag(b,0,21.38,-7.58,3.211,1.57)
}
function curtain(b,x,z,len,a){
 b.frame(x,z,a,q=>{
  q.box(0,-.48,0,len,5.05,1.49)
  q.box(0,3.95,0,len,.314,1.98,trim)
  q.box(0,4.42,0,len,.36,2.054,cream)
  q.box(0,4.75,.828,len,.745,.403)
  const n=Math.ceil(len/1.65)
  for(let i=0;i<n;i++){
   const k=-len/2+(i+.5)*len/n
   q.box(k,5.399,.831,.84,.823,.447)
   q.box(k,6.188,.831,.905,.124,.513,cream)
   q.box(k,3.513,.803,.28,.458,.41,trim)
   if(i%2===0)q.box(k,1.96,.752,.154,1.116,.061,edge,0)
  }
 })
}
export function fortress(parent,m){
 const base=new Mason()
 base.box(0,-.59,0,34,.59,28,wall,11)
 base.bake(parent,m,'Courtyard · cobbles')
 const b=new Mason()
 keep(b);b.bake(parent,m,'Donjon and high gallery')
 for(const s of [-1,1]){
  const c=new Mason()
  curtain(c,s*16.42,0,26.8,s*pi/2)
  turret(c,s*16,-12.97,2.42,11.61-s*1.93,1.18)
  turret(c,s*16,13.008,2.49,9.41+s*1.46,s===1?1:.32)
  curtain(c,s*10.08,13.45,12.24,0)
  c.bake(parent,m,s===1?'East rampart':'West rampart')
 }
 const a=new Mason()
 curtain(a,0,-13.21,32,pi)
 a.bake(parent,m,'North rampart')
 const gate=new Mason()
 for(const s of [-1,1]){
  turret(gate,s*3.656,13.747,1.872,9.776,.53,0x37536e)
  gate.box(s*2.431,0,13.773,1.146,7.31,2.76)
  gate.box(s*1.852,0,13.576,.185,4.3,1.99,iron,3)
 }
 // True arch, extruded in depth. Neither a solid facade nor painted doors.
 for(let i=0;i<20;i++){
  const a=i*pi/20,b=(i+1)*pi/20
  for(const z of [12.26,15.185])gate.grid(1,1,(u,v)=>{
   const q=a+u*(b-a);return [1.907*cos(q),(3.029+1.907*sin(q))*(1-v)+v*7.61,z]
  },wall,1)
  gate.grid(1,1,(u,v)=>[1.907*cos(a+u*(b-a)),3.029+1.907*sin(a+u*(b-a)),12.26+2.925*v],trim,1)
  const t=(a+b)*.5
  gate.block([2.058*cos(t),3.029+2.058*sin(t),15.261],[.335,.324,.336],i%2?cream:wall,1,[0,0,t-pi/2])
 }
 gate.box(0,7.429,13.739,5.277,.372,3.429,cream)
 for(let i=-2;i<=2;i++)gate.box(i,7.762,15.223,.603,.81,.442)
 crest(gate,0,6.22,15.423,1.66)
 for(const s of [-1,1]){
  gate.box(s*2.143,.085,14.13,.418,3,2.67,trim)
  for(let j=0;j<7;j++)gate.box(s*1.768,.017,12.46+j*.261,.16,3.043,.255,j%2?oak:wood,4)
  for(const y of [.49,1.423,2.64])gate.box(s*1.684,y,13.246,.112,.154,2.077,iron,3)
  gate.post(s*2.52,2.02,15.877,.166,.41,gold,3)
  gate.post(s*2.52,2.43,15.877,.179,.592,light,5,.004)
  gate.bar([s*2.5,1.45,15.163],[s*2.52,2.15,15.877],.093,iron,3)
 }
 gate.bake(parent,m,'Twin gatehouse · sun crest')
 const port=new Mason()
 for(let i=-5;i<=5;i++){
  port.box(i*.307,0,0,.103,3.75,.109,iron,3)
  port.post(i*.307,-.366,0,.006,.395,iron,3,.12,4)
 }
 for(let j=0;j<5;j++)port.box(0,.15+j*.77,0,3.44,.138,.146,iron,3)
 const grate=port.bake(parent,m,'Portcullis');grate.position.set(0,3.68,14.68)
 return grate
}
