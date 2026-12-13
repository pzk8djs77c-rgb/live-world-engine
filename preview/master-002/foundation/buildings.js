import {roofSnow} from './cover.js';
import * as T from './vendor/three.module.min.js';
import {Batch,localFrame} from './geometry.js';
import {ground,river,halfWidth} from './land.js';
import {seeded} from './paint.js';
import {extraHomes} from './live-layout.js';

const dark='#614438', beam='#8c5c40', trim='#b67c50', ochre='#e1bb79', slate='#467b7d';
const quadUV=[[0,0],[1,0],[1,1],[0,1]];
export const homes=[
  // x, z, width, eave height, depth, yaw, roof tint, shutter color
  [.4,1.3,4.1,3.55,3.15,-.14,'#fff2dc','#488783'],
  [-4.6,2.4,2.7,2.4,2.55,.42,'#e8c3ad','#749055'],
  [-4.4,-2.0,2.8,2.95,2.5,-.35,'#ffd9ad','#4d827d'],
  [-9.1,-.4,3.2,2.45,3.4,.15,'#edc3a9','#7c9a83'],
  [-8,-6.8,3.0,2.7,2.7,.64,'#ffd7bc','#6f9290'],
  [-1.6,-7.2,2.3,2.65,2.4,-.23,'#f8cbac','#799288'],
  [-7.9,-15.0,2.6,2.65,2.3,.3,'#e9c2ba','#588b7b'],
  [-12.1,-8.7,2.7,2.0,2.7,-.34,'#f0cbb2','#678983']
];

function kit(batch,frame) {
  return {
    box:(x,y,z,w,h,d,c,mat='solid',rot)=>batch.put('box',mat,c,x,y,z,w,h,d,rot,frame),
    rod:(a,b,w,d,c=beam,round=false)=>batch.beam(a,b,w,d,c,frame,round),
    disk:(x,y,z,rx,depth,rz,c,rot)=>batch.put('log','solid',c,x,y,z,rx,depth,rz,rot,frame),
    face:(pts,mat,c,uv=quadUV)=>batch.face(pts,uv,mat,c,frame),
    glow:(x,y,z,size)=>batch.mat.lightAt(batch.parent,frame,x,y,z,size),
    snow:(x,y,z,sx,sy,sz)=>batch.put('crown','drift','#f4f8ff',x,y,z,sx,sy,sz,null,frame),
    blob:(x,y,z,sx,sy,sz,c)=>batch.put('rock','solid',c,x,y,z,sx,sy,sz,null,frame)
  };
}
function roof(k,w,d,eave,rise,tint,material='roof') {
  const x=w/2+.24, z=d/2+.25;
  // A concave sweep and lifted verge give the roof a silhouette at phone scale.
  for(const sign of [-1,1]) {
    const cut=[0,.18,.64,1];
    const y=u=>eave+rise*(1-u)**1.24;
    roofSnow(k,x,z,y,sign,cut);
    for(let i=0;i<cut.length-1;i++){
      const a=cut[i],b=cut[i+1];
      k.face([[sign*x*a,y(a),-z],[sign*x*a,y(a),z],[sign*x*b,y(b),z],[sign*x*b,y(b),-z]],
        material,tint,[[0,1-a],[d/3.5,1-a],[d/3.5,1-b],[0,1-b]]);
      for(const end of [-z,z])k.rod([sign*x*a,y(a)-.035,end],[sign*x*b,y(b)-.035,end],.105,.12,dark);
    }
    k.box(sign*x,eave-.07,0,.115,.15,2*z+.12,beam);
  }
  k.rod([0,eave+rise+.035,-z-.06],[0,eave+rise+.035,z+.06],.105,.105,'#9b5039',true);
}

function windowBox(k,x,y,z,w,h,shutter,flowers=true) {
  k.glow(x,y,z+.23,w*2.9);
  k.box(x,y,z,w+.14,h+.14,.12,dark);
  k.box(x,y,z+.077,w-.09,h-.10,.055,'#e7b66c','pane');
  k.box(x,y,z+.12,.052,h,.05,beam);k.box(x,y+.05,z+.12,w,.054,.05,beam);
  for(const side of [-1,1]){
    k.box(x+side*(w*.69),y,z+.035,w*.28,h*.94,.08,shutter);
    for(let j=0;j<4;j++)k.box(x+side*(w*.69),y+h*(j/4-.42),z+.082,w*.27,.035,.035,j===0?'#9ca184':'#638479');
  }
  k.box(x,y-h*.55,z+.12,w+.27,.12,.25,trim);
  k.snow(x,y-h*.41,z+.2,w*.68,.17,.22);
  if(flowers){
    k.box(x,y-h*.62,z+.18,w*.93,.17,.22,'#946145');
    for(let n=0;n<6;n++){
      const px=x+(n-2.5)*w/6.5;
      k.blob(px,y-h*.48,z+.23,.105,.095,.105,'#5d883e');
      k.blob(px,y-h*.41+.035*Math.sin(n*5),z+.25,.065,.067,.067,n%3?'#d97575':'#f3c469');
    }
  }
}

function cottage(batch,data,i) {
  const [x,z,w,h,d,ang,tint,shutter]=data;
  const frame=localFrame(x,ground(x,z)-.06,z,ang),k=kit(batch,frame);
  const a=w/2,b=d/2,rise=w*(i===0?.68:.71),front=b+.045;
  k.box(0,.35,0,w+.12,.94,d+.13,'#fff6df','stone');
  k.box(0,(h+.55)/2,0,w,h-.55,d,i===2?'#b7d0bc':i===1?'#e7ccaa':i%3===0?'#ffe9c9':'#fff4d7','wall');
  for(const zz of [b,-b]) {
    for(const sign of [-1,1]) {
      const curve=[[0,h+rise-.045],[a*.40,h+rise*.55],[a*.72,h+rise*.25],[a,h+.04]];
      for(let n=0;n<3;n++){
        const [u,uy]=curve[n],[v,vy]=curve[n+1];
        k.face([[sign*u,h-.02,zz],[sign*v,h-.02,zz],[sign*v,vy,zz],[sign*u,uy,zz]],'wall','#f3d9b2');
      }
    }
    for(const xx of [-a,0,a])k.box(xx,h*.55,zz,.14,h*.9,.14,beam);
    k.box(0,h,zz,w+.14,.17,.16,dark);
    k.box(0,h*.53,zz,w+.08,.14,.16,beam);
    k.rod([-a,h+.04,zz],[0,h+rise-.12,zz],.12,.14,beam);
    k.rod([0,h+rise-.12,zz],[a,h+.04,zz],.12,.14,beam);
    k.box(0,h+rise*.44,zz,.13,rise*.89,.14,beam);
    for(const sign of [-1,1]){
      k.rod([sign*a*.92,h+.09,zz],[sign*a*.39,h+rise*.5,zz],.105,.13,beam);
      k.rod([sign*a*.94,h*.57,zz],[sign*a*.63,h*.93,zz],.09,.13,trim);
    }
  }
  for(const sign of [-1,1]){
    const xx=sign*(a+.01);
    k.box(xx,h*.53,0,.16,.15,d+.12,beam);k.box(xx,h,0,.17,.18,d+.15,dark);
    for(const zz of [-b,0,b])k.box(xx,h*.55,zz,.15,h*.92,.14,beam);
    for(const zz of [-b*.52,b*.55]){
      k.box(xx,h*.74,zz,.15,h*.28,d*.23,dark);
      k.glow(xx+sign*.18,h*.74,zz,d*.57);
      k.box(xx+sign*.09,h*.74,zz,.06,h*.21,d*.18,'#cfb575','pane');
      k.box(xx+sign*.13,h*.74,zz,.06,h*.24,.06,beam);
    }
  }
  roof(k,w,d,h+.06,rise,tint,i===2||i===5?'coolRoof':'roof');
  windowBox(k,-w*.245,h*.76,front,w*.19,h*.31,shutter);
  windowBox(k,w*.25,h*.76,front,w*.19,h*.31,shutter);
  const doorX=w*.13;
  k.box(doorX,.75,front,.73,1.50,.15,dark);k.box(doorX,.70,front+.10,.56,1.32,.11,shutter);
  for(let n=-1;n<=1;n++)k.box(doorX+n*.15,.7,front+.165,.019,1.28,.01,beam);
  k.blob(doorX+.19,.7,front+.19,.045,.045,.045,ochre);
  k.box(doorX,.09,front+.27,.86,.18,.56,'#ac9c83');k.box(doorX,.035,front+.56,1,.10,.38,'#b9a98c');
  for(const sign of [-1,1]){
    k.rod([sign*a*.78,h+.09,front+.025],[sign*a*.39,h+rise*.45,front+.025],.105,.10,beam);
    k.box(sign*a*.62,h*.30,front+.008,.12,h*.47,.11,beam);
  }
  const ry=h+rise*.44;
  k.disk(0,ry,front+.02,w*.119,.12,w*.119,dark,[Math.PI/2,0,0]);
  batch.put('log','pane','#ecb971',0,ry,front+.10,w*.084,.05,w*.084,[Math.PI/2,0,0],frame);
  k.glow(0,ry,front+.19,w*.45);
  k.box(0,ry,front+.135,.05,w*.15,.03,beam);
  k.box(0,ry,front+.135,w*.15,.05,.03,beam);
  const cy=h+rise*.65;
  k.box(-a*.57,cy,-b*.52,.48,rise*.93,.49,'#faf0da','stone');
  k.box(-a*.57,cy+rise*.465,-b*.52,.59,.17,.60,'#a06c54');
  k.snow(-a*.57,cy+rise*.465+.1,-b*.52,.42,.14,.41);
  if(i===0){
    // Market awning carved into alternating curved panels.
    for(let n=0;n<8;n++){
      const xl=-a-.2+n*.32,xr=xl+.32;
      k.snow(xl+.16,1.84,front+.7,.33,.15,.54);
      const c=n%2?'#e6d5aa':'#658f81';
      k.face([[xl,2.00,front],[xr,2.00,front],[xr,1.78,front+.47],[xl,1.78,front+.47]],'flag',c);
      k.face([[xl,1.78,front+.47],[xr,1.78,front+.47],[xr,1.73,front+1.05],[xl,1.73,front+1.05]],'flag',c);
      k.face([[xl,1.74,front+1.05],[xr,1.74,front+1.05],[xr-.035,1.53,front+1.06],[xl+.035,1.53,front+1.06]],'flag',c);
    }
    for(const xx of [-a-.18,-a+2.32])k.rod([xx,0,front+1.03],[xx,1.77,front+1.03],.07,.07,beam);
    k.box(-a+.95,.46,front+.64,1.7,.83,.49,beam);
    for(let n=0;n<12;n++)k.blob(-a+.21+(n%6)*.25,.95,front+.57+Math.floor(n/6)*.17,.145,.12,.14,n%3?'#de9a44':'#b95342');
  }
  return frame;
}

// A cooper's barrels, an inn sign and a dormer give the mill a recognizable profile.
function millYard(batch){
  const [x,z,w,h,d,yaw]=homes[0],frame=localFrame(x,ground(x,z)-.06,z,yaw),k=kit(batch,frame);
  function barrel(x,z,scale) {
    const rings=[[0,.22],[.09,.255],[.34,.285],[.57,.26],[.65,.225]];
    for(let n=0;n<12;n++){
      const a=n*Math.PI/6,b=(n+1)*Math.PI/6;
      for(let j=0;j<4;j++){
        const [ha,ra]=rings[j],[hb,rb]=rings[j+1];
        const pt=(a,r,h)=>[x+Math.cos(a)*r*scale,h*scale,z+Math.sin(a)*r*scale];
        k.face([pt(a,ra,ha),pt(b,ra,ha),pt(b,rb,hb),pt(a,rb,hb)],'flag',['#a76d44','#bd8953','#aa774b'][n%3]);
      }
    }
    for(const [yy,r] of [[.12,.265],[.52,.278]])k.disk(x,yy*scale,z,r*scale,.049*scale,r*scale,'#697470');
    k.disk(x,.65*scale,z,.228*scale,.03,.228*scale,'#ca9663');
  }
  barrel(1.47,2.1,1.12);barrel(1.89,2.50,.90);
  k.rod([1.66,2.81,1.65],[1.66,2.81,2.49],.105,.105,dark);
  k.rod([1.66,2.45,1.65],[1.66,2.8,2.1],.078,.078,trim);
  k.rod([1.66,2.78,2.38],[1.66,2.39,2.38],.035,.035,'#59564d');
  k.disk(1.66,2.12,2.38,.33,.13,.33,beam,[Math.PI/2,0,0]);
  k.disk(1.66,2.12,2.46,.275,.035,.275,'#668b7e',[Math.PI/2,0,0]);
  for(let n=0;n<8;n++){
    const a=n*Math.PI/4;
    k.rod([1.66,2.12,2.49],[1.66+Math.cos(a)*.21,2.12+Math.sin(a)*.21,2.49],.029,.025,'#eec986');
  }
  // Cross gable sits on the river-facing roof slope.
  const dorm=frame.clone().multiply(localFrame(1.10,h+1.04,-.48,Math.PI/2));
  const dk=kit(batch,dorm);dk.box(0,.35,0,1.04,.74,1.06,'#fae2b9','wall');
  dk.face([[-.52,.70,.535],[.52,.70,.535],[0,1.31,.535]],'wall','#ebd2a7',[[0,0],[1,0],[.5,1]]);
  roof(dk,1.16,1.11,.75,.70,'#e3bea6');
  windowBox(dk,0,.40,.55,.44,.47,'#69958e',false);
  // Climbing roses wrap one outer beam. The branching direction is consistent in 3D.
  const rnd=seeded(71);
  for(let j=0;j<35;j++){
    const yy=.39+j*.073,xx=-w*.49+.11*Math.sin(yy*4)+.04*rnd(),zz=d*.5+.14;
    k.blob(xx,yy,zz,.13+rnd()*.12,.16,.12,'#719448');
    if(j%3===0)k.blob(xx+.08,yy+.03,zz+.088,.072,.077,.064,j%2?'#e7877c':'#ca666b');
  }
}

function mooring(batch){
  const z=2.1,x=river(z)+.1,frame=localFrame(x,.09,z,-.52),k=kit(batch,frame);
  // Open clinker-built skiff. Raised, pointed ends with visible benches.
  const rows=[[-1.3,.035,.40],[-.91,.37,.27],[-.4,.46,.24],[.44,.45,.24],[.96,.29,.30],[1.2,.03,.41]];
  for(let i=0;i<rows.length-1;i++){
    const [z0,w0,h0]=rows[i],[z1,w1,h1]=rows[i+1];
    k.face([[-w0*.73,.035,z0],[w0*.73,.035,z0],[w1*.73,.035,z1],[-w1*.73,.035,z1]],'flag','#856049');
    for(const sign of [-1,1]){
      k.face([[sign*w0*.72,.025,z0],[sign*w1*.72,.025,z1],[sign*w1,h1,z1],[sign*w0,h0,z0]],'flag',i%3?'#a8784f':'#a97e56');
      k.rod([sign*w0,h0,z0],[sign*w1,h1,z1],.055,.052,'#d0a272');
    }
  }
  for(const z of [-.54,.41])k.box(0,.205,z,.78,.075,.22,'#cd9c69');
  k.rod([-.31,.29,-.63],[.39,.31,.73],.045,.05,beam);
  k.blob(.42,.30,.80,.095,.03,.29,'#cca06e');
  const zz=1.94,xx=river(zz)-halfWidth(zz)-.01;
  for(let n=0;n<7;n++)batch.put('box','solid',n%2?trim:beam,xx+n*.18,.55,zz,.164,.1,1,null);
  for(const n of [0,1])batch.put('log','solid',dark,xx+1.03,.22,zz+(n-.5)*.81,.071,.98,.071);
}
function clockTower(batch){
  const x=-7.20,z=-10.3,y=ground(x,z),frame=localFrame(x,y,z,.18),k=kit(batch,frame);
  const w=2.15,h=6.9;
  k.box(0,h/2,0,w,h,w,'#fff7e2','stone');
  for(const yy of [.36,4.5,6.45,6.9])k.box(0,yy,0,w+.23,.18,w+.23,yy>6?dark:'#c6b29a');
  for(const side of [-1,1])for(const zz of [-1,1]){
    k.box(side*1.01,2.2,zz*1.01,.36,4.45,.36,'#e3cfab','stone');
    k.box(side*1.01,5.69,zz*1.01,.18,2.24,.18,trim);
  }
  for(let face=0;face<4;face++){
    const f=frame.clone().multiply(new T.Matrix4().makeRotationY(face*Math.PI/2)), c=kit(batch,f);
    c.box(0,5.66,1.09,1.16,1.56,.11,dark);
    c.disk(0,5.95,1.18,.49,.09,.49,'#d2a65f',[Math.PI/2,0,0]);
    batch.put('log','pane','#fae2ad',0,5.95,1.24,.38,.04,.38,[Math.PI/2,0,0],f);
    c.glow(0,5.95,1.36,2.2);
    c.rod([0,5.95,1.27],[.02,6.22,1.27],.047,.04,dark);
    c.rod([0,5.95,1.27],[-.19,5.87,1.27],.053,.04,dark);
    for(let n=0;n<4;n++)c.box((n-1.5)*.24,5.15,1.17,.13,.36,.07,beam);
    c.box(0,3.22,1.09,.32,.88,.1,dark);
  }
  // Square patinated spire changes slope at the wide flared cornice.
  const rings=[[6.96,1.53],[7.38,.98],[8.65,.43],[9.48,.13],[9.77,.02]];
  for(let j=0;j<rings.length-1;j++){
    const [y0,r0]=rings[j],[y1,r1]=rings[j+1];
    const square=r=>[[-r,-r],[r,-r],[r,r],[-r,r]];
    const a=square(r0),b=square(r1);
    for(let n=0;n<4;n++){
      const m=(n+1)%4;
      k.face([[a[n][0],y0,a[n][1]],[a[m][0],y0,a[m][1]],[b[m][0],y1,b[m][1]],[b[n][0],y1,b[n][1]]],'flag',[slate,'#528d89','#387273','#729592'][n]);
      k.rod([a[n][0],y0,a[n][1]],[b[n][0],y1,b[n][1]],.045,.045,'#9eac8a');
    }
  }
  for(let n=0;n<4;n++){
    const angle=n*Math.PI/2;
    const cap=kit(batch,frame.clone().multiply(new T.Matrix4().makeRotationY(angle)));
    for(let i=0;i<10;i++)cap.snow(-1.36+i*.30,7.035,1.44,.32,.19,.28);
    cap.face([[-1.53,6.96,1.53],[1.53,6.96,1.53],[.98,7.38,.98],[-.98,7.38,.98]],'blanket','#f3f6ff',[[0,.19],[1,.19],[1,.13],[0,.13]]);
    cap.face([[-.98,7.38,.98],[.98,7.38,.98],[.43,8.65,.43],[-.43,8.65,.43]],'blanket','#e3edff',[[0,.13],[1,.13],[1,.08],[0,.08]]);
  }
  k.rod([0,9.52,0],[0,10.43,0],.075,.075,'#aa8048',true);
  k.blob(0,9.79,0,.16,.2,.16,'#e8b363');
  k.face([[0,10.37,0],[.69,10.20,-.16],[.27,10.07,-.10],[0,10.01,0]],'flag','#c65d4a');
}

function bridge(batch,z){
  const x=river(z),span=halfWidth(z)+1.55,thick=1.38;
  const k=kit(batch,localFrame(x,0,z,-.11));
  function ring(t,r){return [Math.cos(t)*r,.01+1.43*Math.sin(t)*(r/(span-.78))]}
  const cuts=19;
  for(let n=0;n<cuts;n++){
    const t0=n*Math.PI/cuts,t1=(n+1)*Math.PI/cuts;
    const a=ring(t0,span-.78),b=ring(t1,span-.78),c=ring(t1,span),d=ring(t0,span);
    const top=x=>1.14+1.00*Math.cos(x/span*Math.PI*.5);
    for(const side of [-1,1]){
      const zz=side*thick*.5, pt=([x,y])=>[x,y,zz];
      const archPoint=([xx,yy])=>[xx,yy,zz+side*.021];
      k.face([archPoint(a),archPoint(b),archPoint(c),archPoint(d)],'flag',['#c6b99b','#b2a78c','#dacbad','#bdb19a'][n%4]);
      k.face([pt(d),pt(c),[c[0],top(c[0]),zz],[d[0],top(d[0]),zz]],'stone','#fff2d6');
      k.rod([d[0],top(d[0])+.19,zz],[c[0],top(c[0])+.19,zz],.27,.23,'#aa9f83');
      k.snow((d[0]+c[0])/2,(top(d[0])+top(c[0]))/2+.42,zz,Math.abs(d[0]-c[0])*.78+.10,.14,.21);
      k.rod([d[0],top(d[0])+.37,zz],[c[0],top(c[0])+.37,zz],.105,.30,'#ddcba4');
    }
    k.face([[a[0],a[1],-.69],[b[0],b[1],-.69],[b[0],b[1],.69],[a[0],a[1],.69]],'flag','#918573');
    k.face([[d[0],top(d[0]),-.70],[c[0],top(c[0]),-.70],[c[0],top(c[0]),.70],[d[0],top(d[0]),.70]],'stone','#ead8b8');
  }
  for(const side of [-1,1]){
    const inner=span*side,outer=(span+1.43)*side;
    const endY=ground(x+outer*Math.cos(-.11),z-outer*Math.sin(-.11))+.075;
    k.face([[inner,1.14,-.69],[outer,endY,-.69],[outer,endY,.69],[inner,1.14,.69]],'stone','#e6ceaa');
    for(const zz of [-.69,.69])k.face([[inner,.15,zz],[outer,endY-.1,zz],[outer,endY,zz],[inner,1.14,zz]],'stone','#e5d1b3');
  }
  for(const s of [-1,1])for(const zz of [-.70,.70]){
    k.box(s*span, .79,zz,.46,1.76,.46,'#fff1d2','stone');
    if(zz<0){
      const x=s*span;
      k.box(x,2.07,zz,.10,.84,.10,dark);
      k.box(x,2.39,zz,.33,.09,.33,beam);
      k.box(x,2.61,zz,.22,.39,.22,'#eca951','pane');
      for(const side of [-.125,.125])k.box(x+side,2.62,zz+.12,.03,.43,.04,dark);
      k.box(x,2.84,zz,.39,.11,.39,dark);k.snow(x,2.89,zz,.28,.118,.28);
      k.glow(x,2.61,zz+.18,2.1);
    }
    k.snow(s*span,1.79,zz,.42,.16,.41);
    k.box(s*span,1.72,zz,.56,.14,.56,'#c5b495');
  }
}

export const liveHomes=homes.concat(extraHomes);
export function settlement(scene,batch,materials,live=false){
  if(!live)homes.forEach((h,i)=>cottage(batch,h,i));clockTower(batch);millYard(batch);mooring(batch);bridge(batch,6.25);
  const [x,z,w,h,d,yaw]=homes[0];
  const wheelMount=new T.Group();wheelMount.position.set(x,ground(x,z)-.06,z);wheelMount.rotation.y=yaw;scene.add(wheelMount);
  const wheel=new T.Group();wheel.position.set(w/2+.48,1.14,.02);wheelMount.add(wheel);
  const wb=new Batch(wheel,materials),wk=kit(wb,localFrame(0,0,0)),r=1.59;
  wk.disk(0,0,0,.22,1.15,.22,trim,[0,0,Math.PI/2]);
  for(let i=0;i<16;i++){
    const a=i/16*2*Math.PI,b=(i+1)/16*2*Math.PI, y=Math.cos(a)*r,z=Math.sin(a)*r;
    for(const xx of [-.34,.34]){
      wk.rod([xx,y,z],[xx,Math.cos(b)*r,Math.sin(b)*r],.14,.14,i%3?beam:trim);
      if(i%2===0)wk.rod([xx,0,0],[xx,y,z],.085,.10,trim);
    }
    wk.box(0,y,z,.88,.115,.32,i%3?'#9b6645':'#b48054','solid',[a,0,0]);
  }
  wb.flush();
  const rnd=seeded(700);
  if(!live)for(let i=0;i<21;i++){
    const xx=-12+i*.72,zz=-6.1+.44*Math.sin(i*.27),yy=ground(xx,zz);
    batch.put('box','solid',beam,xx,yy+.40,zz,.10,.81,.14,[0,0,(rnd()-.5)*.1]);
    if(i>0)for(const lift of [.27,.56])batch.beam([xx-.72,ground(xx-.72,zz)+lift,zz],[xx,yy+lift,zz],.07,.10,trim);
  }
  return wheel;
}
export function housingLayer(scene,materials){const groups=[];return count=>{let n=Math.max(0,Math.min(liveHomes.length,Math.floor(count)));for(let i=0;i<n;i++){if(!groups[i]){let group=new T.Group(),batch=new Batch(group,materials);cottage(batch,liveHomes[i],i);batch.flush();scene.add(group);groups[i]=group}groups[i].visible=true}for(let i=n;i<groups.length;i++)groups[i].visible=false;return n}}
