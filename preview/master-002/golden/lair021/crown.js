import {Clay,T,V,pi,root,SKIN,METAL,JEWEL,LIT,IVORY,EYE,CLOTH} from './atelier.js'
export const green=0x137168,jade=0x259c84,shadow=0x09393a,sea=0x1e8a73,celadon=0x69be91
const bone=0xffdc95,ochre=0xc78643,amber=0xffa718,black=0x100f19
export function face(parent,mat){
 const head=root(parent,'Vesper · head'),c=new Clay()
 // The bridge and lower jaw are continuous swept sections with a
 // different width and depth at each station along the snout.
 function loft(a,col,k,mesh=c){
  mesh.grid(36,a.length-1,(u,v)=>{
   const [z,y,w,h]=a[Math.round(v*(a.length-1))],theta=u*pi*2
   return [Math.sin(theta)*w,y+Math.cos(theta)*h,z]
  },col,k)
 }
 c.oval([0,.058,-.125],[.853,.717,.772],green,SKIN,[],32)
 loft([[-.21,.059,.67,.53],[.22,.024,.72,.56],[.46,-.022,.663,.44],[.64,-.073,.575,.332],[.83,-.056,.536,.285],[1.04,-.03,.564,.292],[1.23,-.047,.488,.249],[1.328,-.114,.35,.184],[1.36,-.14,.153,.143],[1.37,-.13,.002,.003]],sea,SKIN)
 const jaw=new Clay()
 loft([[0,-.214,.671,.381],[.44,-.337,.644,.292],[.78,-.443,.517,.181],[1.12,-.425,.452,.151],[1.27,-.376,.337,.11],[1.32,-.34,.005,.006]],0xe4ac62,IVORY,jaw)
 const hinge=jaw.bake(head,mat,'Lower jaw')
 c.oval([0,-.312,.73],[.568,.066,.619],0x361b27,0,[],26)
 c.oval([0,.303,.12],[.36,.41,.534],green,SKIN,[],24)
 const eyes=[],fins=[]
 for(const s of [-1,1]){
  const ear=root(head,'Ear fan',s*.69,.006,-.34),fan=new Clay()
  fan.grid(16,6,(u,v)=>{
   const h=Math.sin(u*pi)*v
   return [s*(u*.79),u*.4+.32*h-.13*u,-.69*u+.126*h]
  },0xd58947,CLOTH)
  for(const a of [-.04,.253])fan.tube([[0,0,0],[s*.48,.187+a,-.27],[s*.83,.329,-.71]],[.109,.08,.008],jade,SKIN)
  fan.bake(ear,mat);fins.push(ear)
  c.oval([s*.552,-.116,.152],[.374,.384,.537],green,SKIN,[.1,0,s*.14],18)
  // Main horns with a warm gradient, growth ridges and forward ivory hooks.
  const path=[[s*.454,.461,-.373],[s*.639,.77,-.567],[s*.909,1.034,-.862],[s*1.092,1.187,-1.23],[s*1.093,1.465,-1.526]]
  c.tube(path,[.244,.205,.157,.088,.001],bone,IVORY,26,13)
  const curve=new T.CatmullRomCurve3(path.map(q=>V(...q)))
  for(let i=0;i<8;i++){
   const u=.04+i*.089,r=.251-.204*u
   c.bone(curve.getPointAt(u).toArray(),curve.getPointAt(u+.023).toArray(),r,r-.017,i<2?0xa35d29:ochre,IVORY,13)
  }
  c.tube([[s*.625,.133,-.46],[s*1.018,.203,-.797],[s*1.26,.446,-1.03]],[.18,.108,.002],ochre,IVORY,13,9)
  for(let i=0;i<3;i++){
   const y=.016-i*.165
   c.tube([[s*.676,y,.038],[s*(1.008-i*.06),y-.09,-.176],[s*(1.262-i*.083),y-.107,-.604]],[.144,.109,.002],i===0?celadon:sea,SKIN,10,8)
  }
  const eye=root(head,'Amber · slit pupil',s*.625,.104,.505)
  eye.rotation.y=s*.782;eye.rotation.z=s*.197
  const iris=new Clay(),lid=new Clay(),orb=root(eye,'Pupil')
  iris.oval([0,0,0],[.281,.228,.088],0x11232a,0,[],26)
  iris.oval([0,0,.032],[.247,.201,.094],0xff9d0b,EYE,[],24)
  iris.oval([0,-.042,.061],[.176,.141,.075],0xffde59,LIT,[],20)
  iris.oval([-s*.027,.006,.136],[.041,.182,.016],black,0,[0,0,-s*.13],18)
  iris.oval([-.088,.085,.149],[.032,.036,.012],0xfcffff,LIT)
  iris.bake(orb,mat)
  lid.oval([0,-.005,-.023],[.31,.221,.087],sea,SKIN,[],22)
  lid.tube([[-.295,0,.012],[-.172,-.075,.061],[0,-.097,.087],[.171,-.073,.064],[.298,.012,.01]],[.009,.029,.031,.023,.005],0x081d26,0,16,7)
  const closed=lid.bake(eye,mat);eyes.push({orb,closed})
  c.tube([[s*.33,.213,.691],[s*.523,.343,.575],[s*.803,.431,.273],[s*.96,.56,-.106]],[.082,.145,.151,.006],jade,SKIN,22,10)
  c.tube([[s*.317,.226,.73],[s*.557,.397,.597],[s*.833,.493,.246],[s*.96,.56,-.106]],[.014,.042,.034,.001],0xe9b560,IVORY,18,8)
  // Recessed nostril, alar rim, sculpted cheek fold and tapering fangs.
  const rot=[-.552,s*.424,-s*.2]
  c.oval([s*.294,.067,1.212],[.181,.14,.091],jade,SKIN,rot,19)
  c.oval([s*.306,.105,1.259],[.113,.081,.059],shadow,0,rot)
  c.oval([s*.313,.118,1.278],[.088,.053,.054],0x111827,0,rot)
  c.ring([s*.315,.132,1.296],.094,.019,0x71b28b,SKIN,rot,[1.22,.757,1])
  c.tube([[s*.056,-.302,1.338],[s*.443,-.303,1.182],[s*.555,-.299,.806],[s*.681,-.215,.562],[s*.764,-.172,.442]],[.006,.025,.026,.023,.006],0x27151e,0,21,6)
  for(const [x,z,r,h] of [[.453,1.123,.059,.175],[.539,.871,.078,.23],[.598,.679,.051,.14]]){
   c.tube([[s*x,-.237,z],[s*(x+.021),-.27-h*.47,z+.021],[s*x,-.26-h,z+.061]],[r,r*.68,.001],0xffefbf,IVORY,8,7)
  }
  for(let i=0;i<5;i++)c.oval([s*(.49+.078*i),-.161-.034*Math.sin(i),.565-.137*i],[.053,.066,.075],i%2?celadon:0xdd9945,IVORY,[],8)
 }
 for(let i=0;i<4;i++){
  const y=.36+.134*i,z=.657-.233*i
  c.oval([0,y,z],[.117+i*.027,.097,.192],i%2?0xa8c67b:0xedb958,IVORY,[-.62,0,0],10)
 }
 c.tube([[0,.683,-.266],[0,.913,-.48],[0,1.064,-.846]],[.136,.103,.004],ochre,IVORY)
 c.bake(head,mat,'Sculpted jaw · muzzle · antlers')
 return {head,blink(v,time,gape=0){
  hinge.rotation.x=gape
  for(const {orb,closed} of eyes){
   orb.visible=v>.036;orb.scale.y=Math.max(.026,v)
   closed.scale.y=1-v*.85;closed.position.y=.239*v;closed.visible=v<.96
  }
  fins.forEach((f,i)=>f.rotation.x=.066*Math.sin(1.69*time+i*.5)+.19*v)
 }}
}
