import {Mason,T,V,root,pi,tau,local,clamp,smooth,iron,black,oak,wood,gold,cream,red,edge,light} from './stone.js'
import {crest} from './citadel.js'
const {cos,sin,abs}=Math
const steel=0x9caec9,mail=0x42465b,silver=0xd4e2eb,brass=0xc58a44
function harness(parent,m,i){
 const officer=i===0,archer=i===3,cloth=[0xa21c38,0x2456a2,0x614290,0x16634f][i],rim=officer?gold:brass
 const actor=root(parent,'knight'+i),body=root(actor,'Spine',0,.82,0),b=new Mason()
 b.post(0,-.17,0,.307,.369,mail,12,.218)
 b.oval([0,.388,0],[.318,.392,.216],archer?oak:steel,archer?4:3)
 for(let j=0;j<3;j++)b.post(0,.14+j*.077,0,.275+j*.019,.071,iron,3,.261+.017*j)
 b.post(0,.648,0,.255,.087,steel,3,.205)
 b.post(0,.718,0,.196,.053,rim,3)
 b.post(0,.061,0,.286,.088,oak,4)
 b.box(0,.064,.272,.146,.094,.035,rim,3)
 b.box(0,.077,.297,.082,.068,.015,black,3)
 b.bar([-.248,.616,.151],[.194,.127,.225],.043,oak)
 b.bar([.235,.108,.073],[.31,-.207,-.658],.055,oak)
 b.bar([.309,-.193,-.623],[.316,-.213,-.694],.064,rim,3)
 for(const s of [-1,1]){
  b.oval([s*.182,.568,.14],[.067,.067,.041],rim,3,[],8)
  b.bar([s*.193,.59,.167],[0,.352,.22],.017,gold,3)
 }
 // Folded mantling, back embroidery and a piping hem.
 b.grid(14,9,(u,v)=>[(u-.5)*(.573+.318*v),.67-1.11*v+.043*cos(6*pi*u)*v,-.181-v*.209-.049*sin(u*pi*7)],cloth,6)
 for(let j=0;j<12;j++){
  const h=u=>[(u-.5)*.892,-.431+.04*cos(6*pi*u),-.387-.049*sin(u*pi*7)]
  b.bar(h(j/12),h((j+1)/12),.016,rim,3)
 }
 b.frame(0,-.365,pi,q=>crest(q,0,.134,0,.382))
 if(archer){
  b.bone([.226,.022,-.303],[.375,.694,-.31],.083,.113,oak,4)
  for(let j=0;j<4;j++)b.bar([.34+j*.047,.642,-.31],[.359+j*.057,.952+sin(j)*.04,-.31],.015,cream,6)
 }
 b.bake(body,m,'Gorget · belt · mail · mantle')
 const h=new Mason(),face=[0xe9aa78,0xb9784d,0xc9936d,0xefbd92][i]
 h.oval([0,.137,0],[.217,.271,.213],mail,12,[],10)
 h.oval([0,.136,.075],[.185,.198,.155],face,0,[],10)
 for(const s of [-1,1]){
  h.oval([s*.072,.165,.223],[.022,.031,.013],0x21172a,0,[],7)
  h.bar([s*.024,.201,.221],[s*.128,.216,.188],.014,black)
  h.oval([s*.177,.078,.115],[.041,.116,.103],iron,3,[],8)
 }
 h.oval([0,.11,.219],[.033,.043,.039],face,0,[],7)
 h.oval([0,.013,.173],[.123,.067,.071],officer?0x713b33:0x502f28,4,[],8)
 h.oval([0,.267,0],[.239,.184,.236],archer?cloth:steel,archer?6:3,[],12)
 h.post(0,.221,0,.249,.044,rim,3,.247)
 if(i===2||archer)h.post(0,.2,0,.308,.112,archer?cloth:iron,archer?6:3,.222)
 if(i===1){
  h.post(0,.011,0,.21,.283,steel,3,.249)
  h.box(0,.144,.217,.355,.058,.046,black,0)
  h.box(0,.015,.247,.037,.27,.027,gold,3)
  for(let s=-3;s<=3;s++)if(s)h.box(s*.047,.03,.214-s*s*.005,.016,.075,.025,black,0)
 }
 if(i===2)h.box(0,.075,.247,.042,.193,.026,steel,3)
 if(officer||archer){
  const u=officer?0:.176
  h.tube([[u,.399,0],[u,.581,-.085],[u+.023,.57,-.309],[u,.289,-.473]],[.053,.114,.092,.008],officer?red:gold,6,9,7)
  h.post(u,.355,0,.054,.142,rim,3)
 }
 const head=h.bake(body,m,'Helm');head.position.y=.763
 const arms=[],legs=[],gear=[]
 for(const s of [-1,1]){
  const l=new Mason()
  l.bone([0,0,0],[0,-.481,.054],.133,.101,mail,12)
  l.post(0,-.658,0,.089,.294,steel,3,.119,8)
  l.oval([0,-.408,.087],[.134,.135,.111],steel,3,[],8)
  l.post(0,-.696,0,.109,.066,rim,3)
  l.oval([0,-.715,.065],[.136,.107,.223],0x493040,4,[],9)
  l.oval([0,-.73,.186],[.133,.074,.111],iron,3,[],8)
  const boot=l.bake(actor,m,'Greave');boot.position.set(s*.157,.82,0);legs.push(boot)
  const a=new Mason()
  a.bone([0,0,0],[s*.081,-.279,.055],.116,.091,mail,12)
  a.oval([0,.011,0],[.192,.153,.212],archer?oak:steel,archer?4:3,[],10)
  a.post(0,-.097,0,.189,.051,rim,3,.193,10)
  a.bone([s*.081,-.267,.044],[s*.062,-.432,.309],.12,.081,iron,3)
  a.oval([s*.061,-.447,.311],[.107,.11,.107],oak,4,[],8)
  const weapon=new Mason()
  if(archer&&s===-1){
   weapon.tube([[-.064,-1.16,.19],[-.064,-.97,.429],[-.064,-.46,.332],[-.064,.044,.429],[-.064,.266,.19]],[.012,.029,.041,.029,.012],wood,4,15,6)
   weapon.bar([-.064,-1.16,.19],[-.064,.266,.19],.007,cream,6)
  }else if(!archer&&s===-1){
   weapon.oval([-.044,-.472,.398],[.355,.408,.069],iron,3,[],10)
   crest(weapon,-.048,-.464,.468,.677)
  }else if(!archer){
   if(i===1){
    weapon.bar([.058,-1.189,.325],[.058,.923,.325],.032,wood)
    weapon.post(.058,.859,.325,.098,.429,silver,3,.002,4)
    weapon.post(.058,.769,.325,.054,.113,gold,3)
   }else{
    weapon.bar([.067,-.535,.319],[.067,-.284,.319],.041,black)
    weapon.bar([-.127,-.313,.319],[.244,-.313,.319],.033,rim,3)
    weapon.bone([.067,-.294,.319],[.067,.524,.546],.076,.042,silver,3,4)
    weapon.bone([.067,.524,.546],[.067,.749,.611],.043,.001,silver,3,4)
   }
  }
  const arm=a.bake(body,m,'Pauldron · gauntlet');arm.position.set(.325*s,.564,0);arms.push(arm)
  if(weapon.p.length){
   const item=weapon.bake(arm,m,'Equipment')
   item.geometry.translate(-s*.061,.447,-.311);item.position.set(s*.061,-.447,.311)
   gear.push(item)
  }
 }
 const t=new Mason()
 t.post(0,0,0,.034,.516,oak,4);t.post(0,.482,0,.078,.203,iron,3,.102);t.post(0,.67,0,.112,.361,light,5,.001)
 const torch=t.bake(body,m,'Watch lantern');torch.position.set(-.549,.089,.239)
 let arrow
 if(archer){
  const a=new Mason()
  a.bar([0,0,0],[0,0,.775],.017,wood)
  a.bone([0,0,.714],[0,0,.883],.047,.001,steel,3,4)
  a.box(0,-.058,0,.025,.115,.154,red,6)
  arrow=a.bake(actor,m,'Flight')
 }
 const shade=new T.Mesh(new T.PlaneGeometry(1.41,.88),new T.ShaderMaterial({
  transparent:true,depthWrite:false,vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.093,.049,.12,.58*(1.-smoothstep(.0,.49,distance(p,vec2(.5)))));}'
 }))
 shade.rotation.x=-pi/2;shade.position.y=.028;actor.add(shade)
 let started=false,yaw=0
 function paint(p,t,dt,night){
  actor.visible=!!p&&!p.inside&&p.visible!==false
  if(!actor.visible)return
  const point=local(p.position),walk=Math.hypot(p.velocity?.x||0,p.velocity?.z||0)>.024
  const f=1-Math.exp(-dt*11),diff=(p.direction||0)-yaw
  if(!started||dt===0){actor.position.copy(point);yaw=p.direction||0;started=true}
  else {actor.position.lerp(point,f);yaw+=Math.atan2(sin(diff),cos(diff))*f}
  actor.rotation.y=yaw
  const phase=t*(6.36+i*.281)+2.074*i,step=walk?sin(phase):0,breathe=sin(t*1.72+i*3)
  const job=p.state,wave=job==='talking'||job==='feeding',eat=job==='eating'
  const draw=job==='shooting',chop=job==='training',strike=job==='smithing',u=(t/3.6)%1
  body.position.y=.82+.043*abs(step)+.012*breathe
  body.rotation.y=step*.14+(chop?.34*sin(phase*.47):0)
  body.rotation.x=strike?.17+.1*cos(t*4):eat?.146:0
  head.rotation.y=draw?.091:.214*sin(.84*t+i)
  head.rotation.x=(wave||eat)?.181*sin(phase*.51):.039*breathe
  arms[0].rotation.x=draw?-.947:step*.26
  arms[1].rotation.x=draw?-1.07-.52*smooth(u*1.29):chop?-.22+1.031*sin(phase*.47):strike?-.62+.71*cos(t*4):wave||eat?-.83+.33*sin(t*3+i):-.27*step
  for(const item of gear)item.visible=!strike&&!eat&&job!=='feeding'
  if(archer){gear[0].rotation.x=-arms[0].rotation.x;arms[0].rotation.z=.62*(draw?1:0)}
  arms[1].rotation.z=chop?.41*cos(phase*.47):draw?-.75:0
  if(p.notice){
   const {strength:f,yaw:heading,signal}=p.notice
   const turn=heading-pi/2-yaw
   actor.rotation.y+=f*Math.atan2(sin(turn),cos(turn))
   head.rotation.x-=.55*f
   arms[0].rotation.x-=f*(signal?2.36:.77)
   arms[1].rotation.x-=f*.48
  }
  legs.forEach((leg,j)=>{leg.rotation.x=(j?1:-1)*.477*step;leg.position.y=.82+.073*Math.max(0,cos(phase)*(j?1:-1))*(walk?1:0)})
  torch.visible=night>.43;torch.scale.y=1+.035*sin(t*12)
  if(arrow){arrow.visible=draw;arrow.position.set(0,1.415,.44+2.625*clamp((u-.74)*6.31))}
 }
 return {actor,paint}
}
export function retinue(group,m){
 const rigs=[0,1,2,3].map(i=>harness(group,m,i))
 return {rigs,paint(poses,t,dt,night){
  for(const rig of rigs)rig.paint(poses.find(p=>p.id===rig.actor.name),t,dt,night)
 }}
}
