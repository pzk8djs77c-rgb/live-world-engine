import {T,V,rng,root} from './atelier.js'
export function atmosphere(parent,kit){
 const g=root(parent,'Light from the fissure')
 const shaft=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;void main(){float a=pow(max(0.,sin(3.14159*v.x)),2.)*smoothstep(.0,.42,v.y)*(.19+.81*v.y);
 gl_FragColor=vec4(.54,.79,1.,.139*a);}`})
 if(kit.mat.userData.vault)shaft.forceSinglePass=true // flat, additive, double-sided
 for(const [x,z,r] of [[-2.9,-12,1.8],[-1.2,-11.6,.59],[2.25,-15,2.94],[.93,6,.83]]){
  const o=new T.Mesh(new T.PlaneGeometry(1,1),shaft)
  o.scale.set(r,z<0?14:7,1);o.rotation.z=.39;o.position.set(x,z<0?6.75:3.64,z);g.add(o)
 }
 const rand=rng(317),xyz=[],tint=[],spread=[]
 function insert(x,y,z,r,c){xyz.push(x,y,z);tint.push(...c);spread.push(r)}
 for(let j=0;j<485;j++){
  const z=rand()*31-17
  insert((rand()-.5)*(z<0?14:6),rand()*(z<0?9:5),z,.016+rand()*.026,j%3?[1,.71,.29]:[.61,.91,1])
 }
 for(const s of [-1,1])for(const [x,y,z] of [[4.68,3.8,15.46],[3.32,2.01,11.4],[2.9,1.95,5.1],[4.67,1.96,-.38],[8.16,1.96,-12.3]])insert(x*s,y,z,2.61,[1,.45,.096])
 const a=new T.BufferGeometry()
 for(const [name,v,n] of [['position',xyz,3],['tint',tint,3],['spread',spread,1]])a.setAttribute(name,new T.Float32BufferAttribute(v,n))
 const m=new T.ShaderMaterial({uniforms:kit.uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`attribute vec3 tint;attribute float spread;uniform float clock;varying vec4 c;
 void main(){vec3 p=position;float t=clock*.63+p.z*4.6;
 if(spread<1.)p+=.182*vec3(sin(t),sin(t*1.5+p.x),cos(t));
 vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
 gl_PointSize=clamp(535.*spread/max(1.,-v.z),1.,234.);
 c=vec4(tint,spread>1.?(.43+.059*sin(t*10.)):(.37+.31*sin(t+p.y*27.))*smoothstep(.4,2.,-v.z));}`,
 fragmentShader:`varying vec4 c;void main(){float f=max(0.,1.-length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(c.rgb,c.a*f*f);}`})
 const sprites=new T.Points(a,m);g.add(sprites)
 return g
}
