import {T,V,Clay,pi,tau,root,mix,clamp,smooth,rng,color} from '../lair021/atelier.js'
export {T,V,Clay,pi,tau,root,mix,clamp,smooth,rng,color}
export const cream=0xefd1a1,wall=0xc4afa1,trim=0x907568,black=0x352435,oak=0x804533,wood=0xb36a40,roof=0x365782,edge=0x233349,red=0xbc263e,gold=0xffbd53,iron=0x5c6276,light=0xffac43
export const datum=23.5
export const xyz=(x,y,z)=>V(-465+z,datum+y,130-x)
export const local=v=>V(130-v.z,v.y-datum,v.x+465)
export class Mason extends Clay{
 box(x,y,z,w,h,d,c=wall,k=1,a=0){return this.block([x,y+h/2,z],[w,h,d],c,k,[0,a,0])}
 post(x,y,z,r,h,c=wall,k=1,s=r,n=12){return this.bone([x,y,z],[x,y+h,z],r,s,c,k,n)}
 bar(a,b,t,c=oak,k=4){return this.bone(a,b,t,t,c,k,6)}
 frame(x,z,a,fn){
  const first=this.p.length;fn(this)
  const c=Math.cos(a),s=Math.sin(a)
  for(let i=first;i<this.p.length;i+=3){
   const u=this.p[i],v=this.p[i+2],p=this.n[i],q=this.n[i+2]
   this.p[i]=x+c*u+s*v;this.p[i+2]=z-s*u+c*v
   this.n[i]=c*p+s*q;this.n[i+2]=-s*p+c*q
  }
 }
}
// A periodic, packed surface atlas contains relief, grain, roughness and stain.
export function finish(){
 const r=rng(43),n=128,data=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u=tau*i/n,v=tau*j/n
  data.set([r()*255,124+57*Math.sin(u*2+Math.cos(v*4))+41*Math.cos(v*4+u*5)+29*r(),130+110*Math.sin(13*u+2*Math.cos(v)+Math.sin(5*v)),r()*128+90],(i+n*j)*4)
 }
 const atlas=new T.DataTexture(data,n,n);atlas.wrapS=atlas.wrapT=T.RepeatWrapping;atlas.minFilter=T.LinearMipmapLinearFilter;atlas.magFilter=T.LinearFilter;atlas.generateMipmaps=true;atlas.needsUpdate=true
 // Diffuse contact shadows on the paving, shared by every material.
 const ao=new Uint8Array(256*256).fill(255)
 function soft(x,z,w,d,a){
  for(let i=0;i<256;i++)for(let j=0;j<256;j++){
   const h=((i/8-16-x)/w)**2+((j/8-16-z)/d)**2
   if(h<2)ao[i+j*256]*=1-a*Math.exp(-h*1.72)
  }
 }
 for(const p of [[-4,1,1.79,1.69],[-5.47,5.12,2.4,2.77],[-4.8,9,2.24,2.13],[8.49,-3.49,1.15,.85],[11.74,6.62,.82,.83],[8.6,.59,1.36,1.95],[-7,.33,1.66,1.74],[11,9.43,1.7,1.6],[5.3,10.48,3.8,1.91],[7,2.1,1.34,.82],[9.45,2.1,1.34,.82],[0,-3.73,3.75,2.65]])soft(...p,.58)
 for(const x of [-1,1]){
  soft(x*5.72,-1.7,2.96,2.24,.57);soft(x*11,0,5.43,13.2,.51)
  soft(0,x*13,23,2.35,.59);soft(x*3.661,12,3,3.6,.74)
 }
 const shadeMap=new T.DataTexture(ao,256,256,T.RedFormat)
 shadeMap.magFilter=shadeMap.minFilter=T.LinearFilter;shadeMap.needsUpdate=true
 const U={shadeMap:{value:shadeMap},t:{value:0},night:{value:0},season:{value:new T.Vector4(0,1,0,0)},atlas:{value:atlas}}
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:`
 attribute vec3 tint;attribute float kind;uniform float t;
 varying vec3 P,C,N;varying float K;varying vec2 coord;
 void main(){
  vec3 n=normal;vec4 p=vec4(position,1.);C=tint;
  #ifdef USE_INSTANCING
   p=instanceMatrix*p;
   mat3 m=mat3(instanceMatrix);
   n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
  #endif
  vec4 w=modelMatrix*p;
  K=kind;coord=uv;
  if(kind>9.5&&kind<10.5){
   float f=sin(t*3.1+w.y*1.1-w.z*2.9);
   w.x+=.34*f*uv.x;w.y+=.14*sin(w.z*3.1+t*4.)*uv.x;C*=.9+.105*f;
  }
  if(kind==5.&&w.z<121.&&w.x< -467.&&w.y<26.)w.y+=.14*sin(w.z*14.+t*9.)*uv.y;
  if(kind==13.){float a=sin(1.37*t+floor(w.x)*3.1);if(w.z<140.)w.y+=.038*a;else w.x+=.145*a*max(0.,24.88-w.y);}
  N=normalize((vec4(normalMatrix*n,0.)*viewMatrix).xyz);
  P=vec3(130.-w.z,w.y-23.5,w.x+465.);
  gl_Position=projectionMatrix*viewMatrix*w;
 }`,fragmentShader:`
 varying vec3 P,C,N;varying float K;varying vec2 coord;
 uniform float t,night;uniform vec4 season;uniform sampler2D atlas,shadeMap;
 float rnd(vec2 p){return fract(sin(dot(mod(p,91.),vec2(23.231,17.81)))*451.73);}
 float halo(vec3 p,float s){return exp(-dot(p,p)*s);}
 void main(){
  vec3 eye=vec3(130.-cameraPosition.z,cameraPosition.y-23.5,cameraPosition.x+465.);
  vec3 v=normalize(eye-P),n=normalize(vec3(-N.z,N.y,N.x));if(dot(n,v)<0.)n=-n;
  vec3 a=abs(n);float d=length(eye-P);float k=floor(K+.5);
  vec2 uv=a.y>.72?P.xz:(a.x>a.z?P.zy:P.xy);
  vec4 detail=texture2D(atlas,uv*.217);vec3 c=C;
  float noise=detail.y-.5,gloss=.04;
  if(k==1.||k==11.){
   vec2 st=(uv+.023*noise)*vec2(1.07,2.18)*(k==11.?1.6:1.);
   st.x+=mod(floor(st.y),2.)*.5;
   vec2 ij=floor(st),q=fract(st);
   float b=rnd(ij),h=min(min(q.x,1.-q.x)*1.6,min(q.y,1.-q.y));
   float joint=1.-smoothstep(.014,.064,h);
   float fade=1.-smoothstep(27.,77.,d);
   c*=.888+.19*b+.082*noise+.047*detail.x+.096*(1.-q.y)*fade;
   c*=1.-.33*joint*fade;
   c=mix(c,c*vec3(.59,.83,.57),smoothstep(.43,.88,b*.52+noise+.32)*max(0.,1.-abs(P.y)*.65));
   n.y+=(.54-q.y)*.118*fade;
  }
  if(k==2.){
   vec2 st=vec2(uv.x*2.41,(a.y>.83?uv.y:P.y)*2.87);
   st.x+=mod(floor(st.y),2.)*.5;vec2 q=fract(st);
   float slate=q.y-.33*pow(2.*q.x-1.,2.);
   c*=.83+.23*rnd(floor(st))+.16*q.y-.19*(1.-smoothstep(.0,.11,abs(slate)));
   gloss=.11;
  }
  if(k==4.)c*=(.79+detail.b*.23+detail.r*.12)*(.76+.24*smoothstep(.0,.052,fract(uv.x*3.49)));
  if(k==7.){c*=.75+.41*detail.g+detail.r*.1;n=normalize(n+.17*(detail.rgb-.5));}
  if(k==14.){c*=.92+.176*noise;c=mix(c,vec3(.968,.91,.859),smoothstep(8.,18.,P.y+noise*5.)*(.46+.47*season.w));}
  if(k==9.)c=mix(c,c*vec3(1.81,.87,.41)+vec3(.18,.05,.01),season.z)*mix(1.,1.16,season.x);
  if(k==12.){c*=.61+.28*abs(cos(uv.x*106.)*sin(uv.y*123.));gloss=.23;}
  if(k==15.)c=mix(c,vec3(.97,.56,.63),season.x);
  float snow=smoothstep(.22,.74,n.y+noise*.32)*season.w;
  if(k==1.||k==2.||k==7.||k==9.||k==11.||k==15.)c=mix(c,vec3(.9,.95,1.),snow*.96);
  vec3 L=normalize(vec3(-.57,.82,.59));
  float sun=max(0.,dot(n,L));
  float rim=pow(1.-abs(dot(n,v)),3.);
  vec3 diffuse=vec3(.52,.555,.651)+vec3(.61,.535,.41)*sun+vec3(.19,.12,.08)*max(0.,n.y);
  vec3 moon=vec3(.31,.377,.57)+vec3(.234,.281,.41)*max(0.,dot(n,normalize(vec3(.48,.83,-.44))));
  vec3 R=reflect(-v,n);
  if(k==3.||k==12.){
   c*=.8+.39*R.y+.47*smoothstep(.1,.32,R.y)-.39*smoothstep(.46,.51,R.y)+.11*abs(cos(R.x*8.));
   gloss=k==3.?.86:.33;
  }
  float ambient=.84+.16*smoothstep(0.,2.8,abs(P.y));
  float fires=halo(vec3(abs(P.x)-2.31,P.y-2.2,P.z-15.73),.16)+halo(P-vec3(9.,1.68,-3.),.115)+halo(P-vec3(-7.,1.7,-5.),.17);
  if(P.y<.14&&P.y>-.6){
   float shade=0.;
   for(int i=0;i<2;++i){
    float s=i==0?-1.:1.;
    shade+=halo((P-vec3(14.*s,0.,13.))*vec3(.23,1.,.18),1.);
   }
   shade+=halo((P-vec3(.5,0.,-7.))*vec3(.15,1.,.24),1.)+halo((P-vec3(-4.,0.,1.))*.54,1.);
   shade+=halo((P-vec3(11.,0.,-3.))*vec3(.27,1.,.165),1.)+halo((P-vec3(-11.,0.,0.))*vec3(.266,1.,.101),1.);
   if(k==11.)ambient*=.25+.75*texture2D(shadeMap,.5+P.xz/32.).r;
   ambient*=clamp(1.-shade*.33,.55,1.);
  }
  vec3 col=c*(mix(diffuse,moon,night)*ambient+vec3(1.,.47,.11)*fires*(night+.27));
  col+=vec3(1.,.94,.76)*gloss*pow(max(0.,dot(R,L)),32.)*(1.-night*.74)+vec3(.14,.155,.19)*rim;
  if(k==16.){
   float y=coord.y;
   float x=coord.x+.041*sin(13.*y-5.*t+P.x*6.)*y;
   float centre=sin(clamp(x,.0,1.)*3.14159);
   float flow=texture2D(atlas,vec2(x*.759+P.x,y*.44-t*.826)).g;
   float heat=.12+centre*(.144+.427*flow+.169*sin(23.*x+sin(t*3.4)+y*6.)+.18*sin(39.*x-2.*t))-y;
   if(heat<.0)discard;
   col=mix(vec3(1.,.207,.032),vec3(1.,.938,.442),smoothstep(.012,.43,heat));
  }
  if(k==8.)col=mix(vec3(.16,.237,.305)+C*.14,vec3(1.,.678,.229)*(1.+.066*sin(P.y*.83+t)),.25+.75*night);
  if(k==5.)col=C*(1.12+.05*sin(11.*t+P.z));
  float depth=.46*smoothstep(69.,145.,d);
  if(k==14.)depth=.37+.51*smoothstep(82.,162.,d);
  gl_FragColor=vec4(mix(col,mix(vec3(.75,.775,.855),vec3(.142,.19,.33),night),depth),1.);
 }`})
 mat.userData.shared=true
 return {U,mat,dispose(){mat.dispose();atlas.dispose();shadeMap.dispose()}}
}
