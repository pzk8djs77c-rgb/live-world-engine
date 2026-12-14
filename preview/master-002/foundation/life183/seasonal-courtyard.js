import * as T from '../vendor/three.module.min.js';
import {brush} from '../valley170/brush.js';

export function seasonVisibility(weight,distance){
  if(!Number.isFinite(weight)||!Number.isFinite(distance))return 0;
  const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
  return smooth((weight-.18)/.65)*(1-smooth((distance-25)/10));
}
export function seasonalProps(b,floor,region,season){
 const {sin,cos,PI}=Math,turn=PI*2,p=b.put;
 const wood=0x663428,oak=0xa5542a,cream=0xffe6ac,green=0x4d873c;
 const flowers=[0xf192b5,0xffcf62,0xf4eee2,0xa88bd1];
 const warm=[0xe99d26,0xe66b24,0xb63b25,0xf2c85c];
 const sites=[[-3.2,8.35],[3.25,8.4]];
 const [x,z]=sites[0],y=floor(x,z),[u,v]=sites[1],h=floor(u,v);
 const bed=(x,z,w,d)=>{
   const y=floor(x,z);
   p('box',0x654331,x,y+.095,z,w,.19,d);
   for(const a of [-1,1]){
     p('box',oak,x+a*w/2,y+.14,z,.07,.19,d+.09);
     p('box',oak,x,y+.14,z+a*d/2,w,.19,.07);
   }
   return y+.2;
 };
 const plant=(x,y,z,tall,color)=>{
   p('twig',green,x,y+tall*.5,z,.025,tall,.025);
   for(const a of [-1,1])p('bud',green,x+a*.065,y+tall*.39,z,.075,.026,.043,0,[0,0,a*.6]);
   for(let j=0;j<5;j++){
     const a=j*turn/5;
     p('bud',color,x+.085*cos(a),y+tall,z+.085*sin(a),.067,.04,.067);
   }
   p('bud',0xe8a72e,x,y+tall+.025,z,.054,.028,.054);
 };
 const crate=(x,z,w,d)=>{
   const y=floor(x,z);
   p('box',wood,x,y+.035,z,w,.07,d);
   for(const a of [-1,1]){
     for(let j=0;j<3;j++){
       p('box',oak,x+a*w/2,y+.095+j*.075,z,.055,.064,d);
       p('box',oak,x,y+.095+j*.075,z+a*d/2,w,.064,.055);
     }
   }
   return y+.22;
 };
 const cloth=(x,y,z,w,d)=>{
   p('box',cream,x,y,z,w,.018,d);
   for(let j=0;j<5;j++)p('box',0xb64c38,x-w*.4+j*w*.2,y+.013,z,.023,.009,d);
 };
 if(season==='spring'){
   for(let k=0;k<2;k++){
     const zz=z+k*.72,yy=bed(x,zz,1.3,.52);
     for(let j=0;j<6;j++)plant(x-.51+j*.205,yy,zz,.17+.08*((j+k)%3),flowers[(j+k+region)%4]);
   }
   // Earthen pots and a watering can on a small seedling bench.
   p('box',oak,u,h+.43,v,1.08,.085,.48);
   for(const a of [-1,1])p('box',wood,u+a*.42,h+.2,v,.09,.4,.36);
   for(let j=0;j<4;j++){
     const xx=u-.39+j*.24;
     p('flared',0xb56a40,xx,h+.55,v,.095,.16,.095);
     p('drum',0x554331,xx,h+.63,v,.084,.025,.084);
     plant(xx,h+.64,v,.14,flowers[(region+j)%4]);
   }
   p('drum',0x769fa1,u+.45,h+.14,v+.48,.13,.27,.13);
   b.beam([u+.45,h+.21,v+.48],[u+.78,h+.37,v+.48],.065,0x769fa1);
   // Each pair of wings moves together in the shader, around its own center.
   for(let j=0;j<6;j++){
     const xx=x-.48+(j%3)*.48,zz=z+.22+Math.floor(j/3)*.63,yy=floor(xx,zz)+.65+j%2*.25;
     b.tri([xx,yy,zz],[xx-.13,yy+.075,zz-.025],[xx-.075,yy,zz+.12],flowers[j%4],9,1.3);
     b.tri([xx,yy,zz],[xx+.13,yy+.075,zz-.025],[xx+.075,yy,zz+.12],flowers[j%4],9,1.3);
   }
 }else if(season==='summer'){
   // Outdoor refreshment table and honey stand, off the social route.
   p('box',wood,x,y+.58,z,1.15,.095,.63);
   for(const a of [-1,1])for(const c of [-1,1])p('box',oak,x+a*.43,y+.28,z+c*.23,.08,.56,.08);
   cloth(x,y+.64,z,.99,.53);
   for(let j=0;j<3;j++){
     const xx=x-.33+j*.33;
     p('flared',0xd39b47,xx,y+.77,z,.085,.20,.085);
     p('drum',cream,xx,y+.88,z,.09,.036,.09);
   }
   p('drum',0x8e5732,x+.22,y+.715,z+.19,.14,.08,.14);
   for(let j=0;j<4;j++)p('bud',0xf3b933,x+.22+.075*cos(j*turn/4),y+.79,z+.19+.07*sin(j*turn/4),.065,.053,.065);
   for(let j=0;j<2;j++){
     const zz=v+j*.65,yy=floor(u,zz);
     p('box',wood,u,yy+.10,zz,.45,.20,.39);
     for(let k=0;k<4;k++)p('box',0xe2af49,u,yy+.25+k*.10,zz,.40-k*.018,.095,.34-k*.012);
     p('box',0x885735,u,yy+.67,zz,.46,.085,.41);
     p('box',0x4a2d22,u,yy+.28,zz-.177,.13,.05,.024);
   }
   for(let j=0;j<5;j++){
     const xx=u-.65+j*.28,zz=v+.94,yy=floor(xx,zz);
     plant(xx,yy,zz,.65+.09*(j%3),0xffcf43);
   }
   for(let j=0;j<7;j++){
     const xx=u-.6+(j%4)*.37,zz=v+.15+Math.floor(j/4)*.60,yy=floor(xx,zz)+.7+.1*(j%3);
     p('bud',0xffdc57,xx,yy,zz,.039,.037,.039,9);
   }
 }else if(season==='autumn'){
   for(let j=0;j<3;j++){
     const xx=x+(j%2)*.62-.3,zz=z+Math.floor(j/2)*.6,yy=floor(xx,zz),rr=.18+.035*j;
     for(let k=0;k<7;k++){
       const a=k*turn/7;
       p('bud',warm[j%4],xx+rr*.45*cos(a),yy+rr*.74,zz+rr*.45*sin(a),rr*.72,rr*.84,rr*.72);
     }
     p('twig',green,xx,yy+rr*1.65,zz,.028,.10,.028,0,[.15,0,.2]);
   }
   for(let k=0;k<2;k++){
     const zz=v+k*.65,yy=crate(u,zz,.61,.49);
     for(let j=0;j<9;j++)p('bud',j%3===0?0xc7bc48:0xd75432,u-.19+(j%3)*.19,yy+.05,zz-.14+Math.floor(j/3)*.14,.088,.083,.086);
   }
   // Tied bundles and leaves on the ground; animated falling leaves above.
   for(let j=0;j<3;j++){
     const xx=x-.7,zz=z+.3+j*.26,yy=floor(xx,zz);
     p('log',0xc18b3b,xx,yy+.25,zz,.12,.49,.12,0,[.16,0,.22]);
     p('drum',wood,xx,yy+.26,zz,.12,.055,.12,0,[.16,0,.22]);
   }
   for(let j=0;j<28;j++){
     const a=j*2.39996,rr=.45+(j%5)*.24,xx=x+rr*cos(a),zz=z+.5+rr*sin(a),yy=floor(xx,zz)+.035;
     b.tri([xx-.07,yy,zz],[xx+.08,yy+.015,zz+.02],[xx,yy+.025,zz+.13],warm[j%4],0,1.2);
   }
   for(let j=0;j<12;j++){
     const a=j*2.39996,rr=.45+(j%4)*.15,xx=x+rr*cos(a),zz=z+.4+rr*sin(a),yy=floor(xx,zz)+.8+(j%5)*.25;
     b.tri([xx-.06,yy,zz],[xx+.07,yy+.03,zz+.02],[xx,yy+.02,zz+.11],warm[j%4],9,1.2);
   }
 }else throw Error('Unsupported season');
}

// Local decorative layers. No simulation writes or additional light sources.
export function seasonalCourtyard(root,floor,region){
 const layers=['spring','summer','autumn'].map(season=>{
   const group=new T.Group();root.add(group);group.visible=false;
   const strength={value:0},clock={value:0},style={value:season==='autumn'?1:0};
   const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
   mat.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,{seasonStrength:strength,seasonClock:clock,seasonStyle:style});
     shader.vertexShader='attribute vec2 coat; uniform float seasonClock,seasonStyle; varying float seasonAccent;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       seasonAccent=step(8.5,coat.x);
       if(seasonAccent>.5){
         float phase=seasonClock*.85+floor(position.x*1.6)+floor(position.z*1.8);
         transformed.x+=.12*sin(phase);
         transformed.z+=.13*cos(phase*.83);
         transformed.y+=mix(.12,.27,seasonStyle)*sin(phase*1.33);
       }
     `);
     shader.fragmentShader='uniform float seasonStrength; varying float seasonAccent;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
       #include <clipping_planes_fragment>
       if(seasonStrength<.999){
         float d=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
         if(seasonStrength<d)discard;
       }
     `).replace('#include <color_fragment>',`
       #include <color_fragment>
       diffuseColor.rgb*=1.+seasonAccent*.24;
     `);
   };
   mat.customProgramCacheKey=()=> 'lwe-season-courtyard-183';
   const builder=brush(group,mat);seasonalProps(builder,floor,region,season);
   const mesh=builder.finish();mesh.castShadow=false;mesh.receiveShadow=false;
   return {season,group,strength,clock};
 });
 return (s,distance,time)=>{
   const active=[];
   for(const l of layers){
     l.strength.value=seasonVisibility(s[l.season],distance);
     l.group.visible=l.strength.value>.001;
     l.clock.value=time;
     if(l.group.visible)active.push(l.season);
   }
   return active;
 };
}
