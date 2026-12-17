import * as T from './vendor/three.module.min.js';
import {seeded} from './paint.js';
import {inLot,inFarm,yard} from './live-layout.js';

const clamp=(t)=>Math.max(0,Math.min(1,t));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export const river=z=>3.6+2.35*Math.sin(z*.125+.18)+.6*Math.sin(z*.30-1.0);
export const halfWidth=z=>2.12+.32*Math.sin(.18*z+.55);
export function ground(x,z){
  const edge=Math.abs(x-river(z))-halfWidth(z);
  const shore=smooth((edge+.51)/1.60);
  const ridge=1.80*Math.exp(-((x+5)**2/72+(z+8)**2/34));
  const pasture=.75+.31*Math.sin(.25*x+.14*z)+.27*Math.cos(.26*z-.06*x);
  const hills=smooth((-z-12)/32)*(2.0+1.9*Math.sin(x*.15+z*.10));
  return -.89+(ridge+pasture+hills+.89)*shore;
}
const lanes=[
  [[-12,5],[-8.3,4],[-5.5,4.8],[-1.3,4.7],[1.5,5.3],[3.3,6.1]],
  [[-7.5,4.3],[-6.3,1.8],[-6.4,-1.2],[-6.4,-3.3],[-4.7,-5.7],[-2.8,-6.0]],
  [[-1.25,4.7],[-2.0,2],[-2.25,-.6],[-2.1,-3.1],[-3.0,-5.9]],
  [[8.9,6.60],[11,7.0],[13,9.0],[16,12.5],[21,13.2]]
];
function pathDistance(x,z,live=false) {
  let nearest=100;
  for(const path of live?lanes.concat([[[-12,5],[-14,4],[-14,-3],[-13.8,-11],[-14.5,-18],[-12,-23],[-7,-23],[-3,-19]]]):lanes)for(let i=1;i<path.length;i++){
    const [ax,az]=path[i-1],[bx,bz]=path[i],dx=bx-ax,dz=bz-az;
    const t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz));
    nearest=Math.min(nearest,Math.hypot(x-ax-t*dx,z-az-t*dz));
  }
  return nearest;
}

export function landscape(scene,batch,materials,look,homes,live=false){
  const rnd=seeded(1609),nx=128,nz=142,positions=[],colors=[],indices=[],uv=[],drifts=[];
  const base=new T.Color(),light=new T.Color(look.grass[0]), shade=new T.Color(look.grass[1]), sunny=new T.Color(look.grass[2]),sand=new T.Color(look.sand), path=new T.Color('#d2b88b');
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const k=j/nz, z=26-k*(53+22*k),u=(i/nx-.5)*2;
    const offset=Math.sign(u)*(Math.abs(u)*20+Math.abs(u)**3*36);
    const x=river(z)+offset, y=ground(x,z);
    positions.push(x,y,z);uv.push(x*.56,z*.56);
    const patches=.5+.24*Math.sin(x*.83+z*.46)+.17*Math.sin(z*.90-x*.44)+.09*Math.sin(x*2.83-z*.92);
    base.copy(shade).lerp(light,.25+patches*.59).lerp(sunny,patches*.48);
    const bank=Math.abs(offset)-halfWidth(z);
    base.lerp(sand,1-smooth((bank-.22)/.87));
    // Grounding is baked in linear light and follows the actual building lots.
    let contact=1;
    for(const [hx,hz,w,,d] of homes){
      const dist=Math.hypot(Math.max(0,Math.abs(hx-x)-w*.45),Math.max(0,Math.abs(hz-z)-d*.43));
      contact=Math.min(contact,.61+.39*smooth(dist/1.53));
    }
    const road=1-smooth((pathDistance(x,z,live)-.35)/.48);base.lerp(path,road);
    base.multiplyScalar(contact*(.97+rnd()*.055));
    const depth=(.12+.11*patches+.045*Math.cos(2.7*x+1.4*z))*(1-.83*road)*smooth((y+.05)/.60);
    drifts.push(depth,(1-road*.61)*contact);
    colors.push(base.r,base.g,base.b);
    if(i<nx&&j<nz){const v=j*(nx+1)+i;indices.push(v,v+1,v+nx+1,v+1,v+nx+2,v+nx+1)}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('drift',new T.Float32BufferAttribute(drifts,2));
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
  const terrain=new T.Mesh(geo,materials.terrain);terrain.receiveShadow=true;scene.add(terrain);

  for(let i=0;i<320;i++){
    const z=rnd()*46-26, x=river(z)+(rnd()<.5?-1:1)*(halfWidth(z)+rnd()*.85-.4);
    const scale=.09+rnd()**2*.52;
    batch.put('rock','solid',['#a69b83','#c1b494','#87988b','#999a8a'][i%4],x,ground(x,z)+.03,z,scale*1.35,scale*.86,scale,[rnd(),rnd()*6,rnd()*.4]);
  }
  for(const lane of lanes)for(let i=1;i<lane.length;i++){
    const [x0,z0]=lane[i-1],[x1,z1]=lane[i],len=Math.hypot(x1-x0,z1-z0);
    for(let n=0;n<len*3;n++){
      const t=rnd(),x=x0+(x1-x0)*t+(rnd()-.5)*.8,z=z0+(z1-z0)*t+(rnd()-.5)*.53;
      batch.put('rock','solid',n%2?'#c3ab84':'#deca9e',x,ground(x,z)+.028,z,.10+rnd()*.19,.043,.09+rnd()*.12,[0,rnd()*6,0]);
    }
  }

  const orchard=seeded(24518);
  function tree(x,z,s,poplar=false,variety=-1){
    if(z< -23&&x>11&&x<30&&(z< -39||x<17||Math.hypot(x-23,z+31)<5)){
      x=x<18?8+(x-11)*.4:30+(x-18)*.58
    }
    if(live&&(homes.some(h=>inLot(x,z,h,s*1.35))||inFarm(x,z,s*1.35)||Math.hypot(x-yard[0],z-yard[1])<3+s))return;
    const y=ground(x,z),canopy=look.canopy[variety<0?Math.floor(rnd()*look.canopy.length):variety];
    const bend=(rnd()-.5)*.57*s;
    batch.beam([x,y-.08,z],[x+bend,y+s*2.4,z+.08],Math.min(.164,s*.18),s*.15,'#86674b',null,true);
    for(let n=0;n<3;n++){
      const ang=n*2.09+rnd(),lx=x+Math.sin(ang)*s*.68,lz=z+Math.cos(ang)*s*.64;
      batch.beam([x+bend*.7,y+s*1.2,z],[lx,y+s*2.34,lz],s*.089,s*.085,'#8e7152',null,true);
    }
    if(z>-23){
      for(let j=0;j<7;j++){
        const a=j*2.39,b=y+s*(1.55+j*.126);
        const r=s*(poplar?.39:.85)*(1-.035*j);
        const tip=[x+bend+Math.sin(a)*r,b+.86*s,z+Math.cos(a)*r];
        batch.beam([x+bend*.8,b,z],tip,.067*s,.058*s,'#775447',null,true);
        for(const d of [-1,1]){
          const twig=[tip[0]+.37*s*Math.sin(a+d),tip[1]+(.37+orchard()*.37)*s,tip[2]+.32*s*Math.cos(a+d)];
          batch.beam(tip,twig,.032*s,.029*s,'#715849',null,true);
        }
        batch.put('crown','bough','#eff6ff',tip[0],tip[1]+.09*s,tip[2],.54*s,.26*s,.49*s,[0,a,0]);
      }
    }else{
      for(let j=0;j<3;j++){
        const a=x+j*2.09;
        batch.put('distantCrown','bough','#edf4ff',x+bend+Math.sin(a)*s*.48,
          y+s*(2.37+.31*j),z+Math.cos(a)*s*.46,s*.90,s*.65,s*.86);
      }
    }
    const far=z< -16;
    const shape=far?'distantCrown':'crown';
    const count=far?5:poplar?6:11;
    for(let n=0;n<count;n++){
      let a=n*2.40+rnd()*.25,rad=poplar?.35:Math.sqrt(n/count)*1.02;
      const xx=x+bend+Math.sin(a)*s*rad,zz=z+Math.cos(a)*s*rad;
      const yy=y+s*(poplar?2.45+n*.38:2.55+.79*(1-rad)+.34*rnd());
      const size=s*(.63+rnd()*.39);
      batch.put(shape,'leaf',canopy,xx,yy,zz,size*(poplar?.65:1),size*(poplar?1.12:.9),size*(poplar?.69:1),[rnd()*.2,a,0]);
      if(!far&&z>-11)for(let k=0;k<3;k++){
        const yaw=k*2.399+n*.63,vy=.14+rnd()*.79,vr=Math.sqrt(1-vy*vy);
        const length=s*(.11+rnd()*.18);
        batch.put('spray','sprig',canopy,
          xx+Math.sin(yaw)*size*vr*.94,yy+size*vy*.85,zz+Math.cos(yaw)*size*vr*.94,
          length*1.1,length,length,[.5+vy*.6,yaw,(rnd()-.5)*1.3]);
      }
      if(!far && !poplar && canopy!==look.canopy[2])for(let j=0;j<8;j++){
        const angle=j*2.39+n,dy=orchard()*1.66-.62,radial=Math.sqrt(Math.max(0,1-dy*dy));
        const flowerSize=s*(.058+orchard()*.078);
        batch.put('bud','blossom',j%3?'#fff5ee':'#f194af',xx+size*radial*Math.sin(angle),yy+dy*size*.86,zz+size*radial*Math.cos(angle),flowerSize,flowerSize*.72,flowerSize);
      }
      if(!far && !poplar && n%2===0)batch.put(shape,'leaf',canopy,xx+size*.43,yy+.25*size,zz+.25*size,size*.63,size*.65,size*.67,[0,a,0]);
    }
  }
  // Individually placed crowns frame the landmarks and keep the river sightline open.
  for(const [x,z,s,p] of [[-8,5.0,1.29],[-11,3.8,1.41],[-3.4,6.2,.65],[9.1,-1.9,1.25],[12,3,1.21],[10.9,10.7,.67],[-10,-4,1.32],[-.2,-4.8,.74,1],[-2.0,-11.2,.95,1],[-11,-10,1.25],[-7,-9.6,.65,1],[.5,-11,.9,1],[12,-9,1.25],[9,-14,1.2],[-14,8,1.65],[-8,10,1.05],[14.9,13.4,1.1],[14.9,15.2,.72]])tree(x,z,s,p);
  for(let i=0;i<188;i++){
    const z=-14-rnd()*38, x=(rnd()-.5)*75;
    if(Math.abs(x-river(z))<halfWidth(z)+1.2 || (z>-20&&x<-2&&x>-14))continue;
    tree(x,z,.64+rnd()*1.14,rnd()<.24);
  }

  // Orchard framing the view from the river, outside the live lots and field paths.
  for(const p of [[-.85,8.25,1.06,false,0],[9.33,4.33,1.06,false,1],[5.70,-5.7,1.22,false,3],
                  [-3.6,-4.6,.94,false,1],[6.62,-10.5,1.18,false,0],[7.6,-2.87,.94,false,2],
                  [2,13,.83,false,1],[10.23,9.38,1.05,false,0]])tree(...p);

  // Layered firs on the far ridge give the broadleaf orchard a contrasting silhouette.
  for(let n=0;n<180;n++){
    const z=-25-rnd()*29;let x=(rnd()-.5)*85;if(x>12&&x<29)x=x<20?x-10:x+11;
    if(Math.abs(x-river(z))<halfWidth(z)+.5)continue;
    const h=2.3+rnd()*3.5,y=ground(x,z);
    for(let k=0;k<3;k++){
      const r=h*(.235-k*.047),length=h*(.60-k*.086),cy=y+h*(.37+k*.19);
      batch.put('fir','fir','#59886e',x,cy,z,r,length,r*.90,[0,n*.51,0]);
      if(z>-35)batch.put('fir','evergreenSnow','#eff7ff',x,cy+length*.10,z,r*.95,length*.89,r*.86,[0,n*.51,0]);
    }
  }

  function tuft(x,z,s,colour) {
    const y=ground(x,z);
    for(let n=0;n<3;n++)batch.put('tuft','annual',colour,x+(n-1)*s*.26,y+s*.44,z+rnd()*.13,s*(.16+rnd()*.10),s*(.6+rnd()*.6),s*.13,[0,n,-.30+(n*.29)]);
  }
  for(let i=0;i<1370;i++){
    const x=rnd()*43-19,z=rnd()*35-17,y=ground(x,z);
    if(y<.32||pathDistance(x,z,live)<.71||(live&&(inFarm(x,z,.35)||Math.hypot(x-yard[0],z-yard[1])<2))||homes.some(([hx,hz,w,,d])=>Math.abs(x-hx)<w*.52&&Math.abs(z-hz)<d*.55))continue;
    tuft(x,z,.15+rnd()*.25,i%3?'#8aa750':'#bac264');
    if(i%5===0){
      const c=look.flower[i%look.flower.length],h=.18+rnd()*.18;
      for(let j=0;j<4;j++)batch.put('bud','annual',c,x+(rnd()-.5)*.44,y+h+rnd()*.09,z+(rnd()-.5)*.34,.056,.046,.057,[0,rnd()*3,0]);
    }
  }
  // A small barley terrace with seed heads and mown rows.
  if(!live)for(let row=0;row<15;row++)for(let i=0;i<32;i++){
    const x=-13.6+row*.25+(rnd()-.5)*.14,z=1.2+i*.14+(rnd()-.5)*.12,y=ground(x,z),h=.39+rnd()*.15;
    batch.put('tuft','grain',i%3?look.crop:'#ebc764',x,y+h*.45,z,.13,h,.15,[0,rnd(),-.17]);
    batch.put('rock','grain','#e5bd64',x+h*.11,y+h*.91,z,.059,.13,.06,[0,0,-.24]);
  }
  if(live){
    // Frame the real western plots without planting extra simulated crops.
    for(const p of [[-26.9,1,1.04,false,1],[-28,-5,1.46,false,0],[-18.3,-4,.79,true,3],[-21,9,1.14,false,3],[-27,-10,1.2,false,0]])tree(...p);
    for(let i=0;i<130;i++){
      const x=-26.5+orchard()*7,z=.2+orchard()*6.7;
      if(!inFarm(x,z,.15))tuft(x,z,.14+orchard()*.27,i%3?'#8aa750':'#bac264');
    }
  }
  // Grouped flower heads, instead of an even scatter, lead the eye along the banks.
  const beds=[[-2,5.51],[-5.65,4.0],[-.7,3.8],[2.7,7.8],[3.1,10.8],[7.9,8.2],[8.95,6.1],[9.2,9.3],[8.7,11.8],[-1.2,7.4],[-7,6.8]];
  if(live)beds.push([-25.43,3.98],[-24.97,5.51],[-22.3,1.03],[-21.45,5.69]);
  for(const [bx,bz] of beds)for(let n=0;n<31;n++){
    const a=rnd()*Math.PI*2,r=Math.sqrt(rnd()),x=bx+Math.cos(a)*r*.83,z=bz+Math.sin(a)*r*.5;
    const y=ground(x,z),h=.20+rnd()*.37;if(y<.28)continue;
    const c=look.flower[n%4];
    batch.put('bud','annual','#75914b',x,y+.10,z,.12,.17,.13,[0,a,.2]);
    batch.put('box','annual','#6a8c4c',x+.025,y+h*.49,z,.017,h,.017);
    for(let j=0;j<4;j++)batch.put('bud','annual',c,x+.04+.047*Math.sin(j*1.57),y+h,z+.047*Math.cos(j*1.57),.048,.033,.047);
    batch.put('bud','annual','#e5b755',x+.04,y+h+.021,z,.034,.031,.034);
  }
  for(let i=0;i<480;i++){
    const x=orchard()*22-10,z=orchard()*18-5,y=ground(x,z);
    if(y<.30||inFarm(x,z))continue;
    const radius=.07+orchard()*.11;
    batch.put('bud','litter',i%3?'#dd7f28':'#bb4430',x,y+.055,z,radius,.022,radius*.65,[0,i,0]);
  }
  for(let i=0;i<82;i++){
    const z=rnd()*37-17,x=river(z)+(i%2?1:-1)*(halfWidth(z)+.16+rnd()*.40);
    for(let n=0;n<4;n++){
      const xx=x+(rnd()-.5)*.22,zz=z+(rnd()-.5)*.22,yy=ground(xx,zz),h=.5+rnd()*.53;
      batch.beam([xx,yy,zz],[xx+.1,yy+h,zz],.018,.021,'#879754');
      if(n%2===0)batch.put('log','solid','#9b7146',xx+.095,yy+h-.04,zz,.038,.16,.038,[0,0,-.1]);
    }
  }
}
