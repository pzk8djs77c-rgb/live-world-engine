import * as T from '../vendor/three.module.min.js';
export function houseDesign(region,variant){
 if(region!==2&&region!==3)throw Error("region");
 const positions=[],colors=[],details=[],stone=region===3;
 const walls=stone?[0x96928b,0xaba39a,0x898c8e,0xb0a79b]:[0xe0c49a,0xe9d5a9,0xcdbb94,0xead8b8];
 const roofs=stone?[0x4f6573,0x535c72,0x666d77,0x454e61]:[0xb96c47,0xa6573b,0xc58254,0x975544];
 const wall=walls[variant],roof=roofs[variant],wood=stone?0x655b56:0x79553b,trim=stone?0xbfb5a4:0xb38a5c,base=stone?0x777976:0x917d69;
 const rgb=h=>[16,8,0].map(n=>{const c=((h>>n)&255)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});
 function tri(a,b,c,h,role=0,t=1){positions.push(...a,...b,...c);const v=rgb(h).map(x=>x*t);colors.push(...v,...v,...v);for(let i=0;i<3;i++)details.push(role,0,0,0)}
 function quad(a,b,c,d,h,role=0,t=1){tri(a,b,c,h,role,t);tri(a,c,d,h,role,t)}
 function box(x,y,z,w,h,d,c,role=0){
  const X=x-w/2,U=x+w/2,Z=z-d/2,V=z+d/2,H=y+h;
  const a=[X,y,Z],b=[U,y,Z],e=[U,y,V],f=[X,y,V],A=[X,H,Z],B=[U,H,Z],E=[U,H,V],F=[X,H,V];
  quad(a,b,B,A,c,role,.89);quad(b,e,E,B,c,role,.93);quad(e,f,F,E,c,role,1);quad(f,a,A,F,c,role,.94);quad(A,B,E,F,c,role,1.08);quad(f,e,b,a,c,role,.75)
 }
 const w=[.405,.39,.42,.40][variant],d=[.397,.405,.38,.41][variant],e=stone?[.65,.72,.58,.67][variant]:[.53,.61,.49,.56][variant],peak=stone?.89:.87;
 const foot=.055,front=d,back=-d;
 box(0,0,0,2*w+.035,foot,2*d+.035,base);
 // The door faces the existing southward approach. Side panels leave a
 // real recess; the wooden door is inset rather than painted on the wall.
 const doorW=stone?.18:.20,doorH=.29;
 box(-(w+doorW/2)/2,foot,0,w-doorW/2,e-foot,2*d,wall);
 box((w+doorW/2)/2,foot,0,w-doorW/2,e-foot,2*d,wall);
 box(0,doorH,0,doorW,e-doorH,2*d,wall);
 box(0,foot,-.04,doorW,.235,2*d-.08,wood);
 box(0,.035,front+.022,doorW+.06,.035,.075,base);
 for(const side of [-1,1]){
  box(side*(doorW/2+.011),foot,front+.011,.024,doorH-foot+.017,.035,trim);
  box(side*.445,.01,0,.025,.02,.025,base); // small boundary marker, omitted by fit if needed
 }
 box(0,doorH,front+.016,doorW+.046,.027,.039,trim);
 for(let i=0;i<4;i++)box(-doorW*.35+i*doorW*.23,foot+.012,front-.075,.009,.21,.014,trim);
 // Distinct silhouettes: valley houses have low overhanging tiled roofs;
 // stone cottages have steep gables, exposed masonry and stepped end walls.
 const W=w+.055,D=d+.05;
 for(const side of [-1,1]){
  const outer=side*W;
  quad([outer,e, -D],[outer,e,D],[0,peak,D],[0,peak,-D],roof,1);
  quad([outer,e-.026,-D],[outer,e-.026,D],[outer,e,D],[outer,e,-D],wood);
  const rows=stone?6:9;
  for(let k=1;k<rows;k++){
   const f=k/rows,x=outer*f,y=peak+(e-peak)*f+.009;
   quad([x-.005,y,-D],[x+.005,y,-D],[x+.005,y,D],[x-.005,y,D],stone?0x7d858d:0x89503c,1,.85);
  }
  for(let j=0;j<5;j++){
   const z=-D+(j+.5)*2*D/5;
   if(!stone){const f=(j%2)*.07;quad([outer*(.12+f),peak+(e-peak)*(.12+f)+.008,z],[outer*.9,peak+(e-peak)*.9+.008,z],[outer*.9,peak+(e-peak)*.9+.008,z+.006],[outer*(.12+f),peak+(e-peak)*(.12+f)+.008,z+.006],0x986047,1)}
  }
 }
 for(const z of [-D,D])tri([-W,e,z],[W,e,z],[0,peak,z],wall,0,.93);
 box(0,peak-.007,0,.034,.027,2*D+.015,roof,1);
 // One true chimney for each original house; metadata locates the smoke.
 const chimney=[variant%2?.22:-.23,1,-.20];
 box(chimney[0],.73,chimney[2],.085,.25,.096,stone?base:0x9a6b55);
 box(chimney[0],.976,chimney[2],.111,.024,.12,trim);
 function window(x,y,z,side=0){
  const X=.125,Y=stone?.135:.145;
  if(side===0){
   box(x,y-.01,z,X+.045,Y+.04,.025,trim);box(x,y,z+.016,X,Y,.017,0x7a512e,2);
   box(x,y,z+.027,.014,Y,.014,wood);box(x,y+Y*.47,z+.027,X,.012,.014,wood);
   if(!stone){for(const k of [-1,1])box(x+k*(X*.5+.035),y-.005,z+.018,.06,Y+.015,.021,variant%2?0x6f815e:0x597c75);box(x,y-.037,z+.033,X+.065,.039,.065,0x916345)}
   else box(x,y-.023,z+.032,X+.05,.032,.06,base);
  }else{
   box(x,y-.012,z,.03,Y+.04,X+.04,trim);box(x+side*.021,y,z,.017,Y,X,0x795332,2);box(x+side*.032,y,z,.013,Y,.014,wood);
  }
 }
 for(const side of [-1,1]){window(side*.235,.18,front+.018);window(side*(w+.014),.21,-.12,side)}
 if(e>.59)window(0,.39,front+.022);
 if(!stone){
  for(const z of [-d-.005,d+.005])for(const x of [-w+.016,0,w-.016])if(x||z<0)box(x,foot,z,.035,e-foot,.022,wood);
  for(const z of [-d-.014,d+.014])box(0,e-.048,z,2*w+.018,.044,.024,wood);
  for(const side of [-1,1]){box(side*(w+.008),e-.08,0,.025,.045,2*d,wood);for(const z of [-d+.01,d-.01])box(side*(w+.008),foot,z,.025,e-foot,.038,wood)}
  // Different porch sizes and exposed rafters keep the valley silhouettes distinct.
  for(const x of [-.22,0,.22])if(x!==0||variant===2)box(x,e-.054,front+.04,.04,.055,.085,wood);
 }else{
  for(let row=0;row<Math.floor((e-foot)/.077);row++){
   const y=foot+row*.077;
   for(const side of [-1,1]){
    box(side*(doorW/2+w)/2,y,front+.004,w-doorW/2,.006,.014,base);
    box(side*(w+.004),y,0,.014,.006,2*d,base);
    for(let j=0;j<3;j++){const z=-d+.08+j*.24+(row%2)*.055;if(z<d-.025)box(side*(w+.006),y+.008,z,.015,.065,.006,base)}
   }
  }
  for(const side of [-1,1]){
   box(side*(w-.027),foot,front+.022,.075,e-foot,.058,base);
   for(let j=0;j<4;j++){const x=side*(W-.052-j*.058),y=e+.036+j*.046;box(x,y,front+.012,.071,.047,.075,trim)}
  }
 }
 return {positions,colors,details,chimney,triangles:positions.length/9};
}
export function fenceDesign(region){
 const pos=[],rgb=[],detail=[],stone=region===3;
 function tri(a,b,c,t){pos.push(...a,...b,...c);const base=stone?[.30,.29,.26]:[.27,.15,.075];for(let i=0;i<3;i++){rgb.push(...base.map(v=>v*t));detail.push(0,0,0,0)}}
 function box(x,y,z,w,h,d){const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],d0=[x-w/2,y,z+d/2],u=[a[0],y+h,a[2]],v=[b[0],y+h,b[2]],q=[c[0],y+h,c[2]],t=[d0[0],y+h,d0[2]];for(const [A,B,C,D,k] of [[a,b,v,u,.86],[b,c,q,v,.94],[c,d0,t,q,1],[d0,a,u,t,.9],[u,v,q,t,1.1],[d0,c,b,a,.74]]){tri(A,B,C,k);tri(A,C,D,k)}}
 if(stone){for(let row=0;row<3;row++)for(let j=0;j<4;j++){const x=-.60+j*.40;box(x,row*.16,0,.385,.15,.27)}for(const x of [-.6,-.2,.2,.6])box(x,.48,0,.39,.075,.34)}
 else{for(const x of [-.69,.69])box(x,0,0,.105,.76,.105);for(const y of [.23,.52])box(0,y,0,1.38,.085,.075);for(const x of [-.46,0,.46])box(x,.09,0,.06,.61,.055)}
 return {positions:pos,colors:rgb,details:detail,triangles:pos.length/9}
}
function geo(d,bounds){
 const p=d.positions.slice(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<p.length;i++){const j=i%3;min[j]=Math.min(min[j],p[i]);max[j]=Math.max(max[j],p[i])}
 const lo=bounds.min.toArray(),hi=bounds.max.toArray();
 const fit=(x,j)=>lo[j]+(x-min[j])/(max[j]-min[j])*(hi[j]-lo[j]);
 for(let i=0;i<p.length;i++)p[i]=fit(p[i],i%3);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(d.colors,3));g.setAttribute('detail',new T.Float32BufferAttribute(d.details,4));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 if(d.chimney)g.userData.chimney=d.chimney.map(fit);
 return g;
}
export function localHouse(original,region,i){return geo(houseDesign(region,i),original.boundingBox)}
export function localFence(original,region){return geo(fenceDesign(region),original.boundingBox)}
