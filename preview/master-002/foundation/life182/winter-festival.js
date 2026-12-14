import * as T from '../vendor/three.module.min.js';
import {brush,wood,oak,gold,iron,cream} from '../valley170/brush.js';

export function festivalStrength(winter,distance){
  const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
  return smooth((winter-.35)/.48)*(1-smooth((distance-27)/9));
}

const {sin,cos,PI}=Math,turn=2*PI;
// Seasonal visual storytelling only. No inventory, NPC or save mutations.
// One static indexed batch per district; no point lights, textures or particles.
export function winterFestival(root,floor,region){
 const group=new T.Group();root.add(group);group.visible=false;
 const opacity={value:0},clock={value:0};
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 mat.userData.cameraCutaway=true;
 mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{festivalOpacity:opacity,festivalClock:clock});
   shader.vertexShader='attribute vec2 coat; varying float festivalLamp; varying vec3 festivalPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     festivalLamp=coat.x==4.?1.:0.;
     festivalPos=position;
   `);
   shader.fragmentShader='uniform float festivalOpacity,festivalClock; varying float festivalLamp; varying vec3 festivalPos;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
     #include <clipping_planes_fragment>
     if(festivalOpacity<.999){
       float threshold=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
       if(festivalOpacity<threshold)discard;
     }
   `).replace('#include <color_fragment>',`
     #include <color_fragment>
     diffuseColor.rgb*=1.+festivalLamp*(.65+.19*sin(festivalClock*2.7+festivalPos.x*4.+festivalPos.y*3.));
   `);
 };
 mat.customProgramCacheKey=()=> 'lwe-winter-festival-182';
 const b=brush(group,mat),p=b.put;
 const palette=[0xe13d34,0xffc553,0x55bdaf,0xffead1];
 const white=0xe0f3ff,green=[0x235f44,0x2e7752,0x39885e,0x4c976a];
 // Set the tree and snowman to either side of the existing social route.
 // The central bench, fire, market and path remain unobstructed by our props.
 const x=2.85,z=8.45,y=floor(x,z);
 p('log',wood,x,y+.31,z,.14,.62,.14);
 for(let i=0;i<5;i++){
   const r=1.04-i*.154,h=.98-i*.045,base=.40+i*.42;
   p('spire',green[i%4],x,y+base+h/2,z,r,h,r,3,[0,i*.47,0]);
   // Snow caps above each tier leave the green lower edges visible.
   p('spire',white,x,y+base+h*.70,z,r*.49,h*.52,r*.49,3,[0,i*.47,0]);
   const ring=r*.72,level=y+base+h*.25;
   for(let j=0;j<7;j++){
     const a=j*turn/7+i*.43,rr=ring+.05;
     p('bud',palette[(j+i+region)%4],x+rr*cos(a),level+.055*sin(j*2.4),z+rr*sin(a),.105,.113,.105,4);
   }
   for(let j=0;j<12;j++){
     const at=k=>{const a=k*turn/12+i*.26;return [x+(ring+.025)*cos(a),level-.07+.055*sin(a*3),z+(ring+.025)*sin(a)]};
     b.beam(at(j),at(j+1),.027,0xe9a94c);
   }
 }
 const top=y+3.03;
 for(let axis=0;axis<2;axis++)for(let j=0;j<10;j++){
   const at=k=>{const a=k*PI/5,r=k%2?.115:.26,u=sin(a)*r;return [x+(axis?0:u),top+cos(a)*r,z+(axis?u:0)]};
   b.tri([x,top,z],at(j),at(j+1),0xffd66c,4,1.35);
 }
 // Gift parcels at the base, painted ribbons and small bows.
 for(let i=0;i<5;i++){
   const a=i*1.12+.4,u=x+.78*cos(a),v=z+.78*sin(a),h=floor(u,v),w=.26+(i%3)*.06;
   p('box',palette[i%4],u,h+w*.46,v,w,w*.92,w);
   p('box',cream,u,h+w*.47,v,.05,w*.96,w+.01);
   p('box',cream,u,h+w*.95,v,w+.01,.025,.055);
   for(const sign of [-1,1])p('bud',gold,u+sign*.055,h+w*1.01,v,.069,.04,.055,0,[0,0,sign*.55]);
 }
 // Snowman beside the square, with scarf, hat, carrot and coal.
 const sx=-2.85,sz=7.65,sy=floor(sx,sz);
 for(const [dy,r] of [[.35,.35],[.85,.27],[1.24,.19]])p('block',white,sx,sy+dy,sz,r,r,r);
 p('drum',0xb72d38,sx,sy+1.02,sz,.218,.088,.218);
 p('box',0xbc3340,sx+.13,sy+.83,sz+.19,.10,.39,.046,0,[0,0,.24]);
 p('drum',iron,sx,sy+1.41,sz,.23,.055,.23);
 p('drum',iron,sx,sy+1.54,sz,.137,.24,.137);
 p('drum',0xa13a31,sx,sy+1.48,sz,.14,.047,.14);
 p('spire',0xf48832,sx,sy+1.23,sz+.21,.047,.21,.047,0,[PI/2,0,0]);
 for(const sign of [-1,1]){
   p('bud',iron,sx+sign*.073,sy+1.29,sz+.171,.032,.034,.027);
   b.beam([sx+sign*.20,sy+.85,sz],[sx+sign*.49,sy+1.07,sz+.035],.045,wood);
 }
 for(let j=0;j<3;j++)p('bud',iron,sx,sy+.71+.12*j,sz+.245,.035,.038,.03);
 // Holiday bulbs follow the existing sagging cord, high above the actors.
 const h=floor(.34,6.59);
 for(let j=0;j<23;j++){
   const t=(j+.5)/23,u=4.3*t-2.15,v=5.96+.07*sin(PI*t),a=h+1.89-.45*sin(t*PI);
   p('box',iron,u,a-.053,v,.035,.104,.035);
   p('bud',palette[(j+region)%4],u,a-.13,v,.065,.09,.065,4);
 }
 // Evergreen wreaths on the two existing lamp posts, with ribbons.
 for(const side of [-1,1]){
   const u=side*2.15,v=5.96,f=floor(u,v);
   for(let j=0;j<12;j++){
     const a=j*turn/12;
     p('block',green[j%4],u+.19*cos(a),f+1.03+.19*sin(a),v+.08,.087,.085,.075);
     if(j%3===0)p('bud',0xe44737,u+.19*cos(a),f+1.03+.19*sin(a),v+.145,.04,.04,.04);
   }
   for(const sign of [-1,1])p('bud',0xc83237,u+sign*.08,f+.82,v+.15,.10,.055,.04,0,[0,0,sign*.45]);
 }
 const mesh=b.finish();
 mesh.castShadow=false;mesh.receiveShadow=false;
 return (s,distance,time)=>{
   opacity.value=festivalStrength(s.winter,distance);
   group.visible=opacity.value>.001;clock.value=time;
   return group.visible;
 };
}
