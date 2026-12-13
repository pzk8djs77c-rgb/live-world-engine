import * as T from '../vendor/three.module.min.js';
import {lots} from '../world-art-001a-villages.js';
import {Batch} from '../geometry.js';
import {seeded} from '../paint.js';
const {sin,cos,PI}=Math;
const cottages=[['House_1',1.31,1.05,1.08],['Blacksmith',.87,1.04,.93],['House_2',1.25,1.02,.91],['Inn',.72,.92,.72]];
// Roads and contact shadows attach to the same terrain triangles as the snow.
// The stamp is rebuilt only if the number of occupied lots changes.
function courtyard(){
 const image=document.createElement('canvas');image.width=image.height=512;
 const tex=new T.CanvasTexture(image);tex.flipY=false;
 const c=image.getContext('2d');
 function draw(count){
   c.setTransform(32,0,0,32,256,256);c.fillStyle='#000';c.fillRect(-8,-8,16,16);
   c.lineCap='round';c.lineJoin='round';
   const paths=[[[-7,0],[0,.02],[7,0]],[[.35,-6.2],[0,0],[0,5.7]]];
   for(const [x,z] of lots.slice(0,count))paths.push([[0,z+1.38],[x,z+1.38],[x,z+.9]]);
   for(const points of paths){
     c.beginPath();for(const p of points)c.lineTo(...p);
     for(const [w,a] of [[1.63,.19],[1.39,.27],[1.18,.40],[.93,.7]]){
       c.strokeStyle='rgba(255,0,0,'+a+')';c.lineWidth=w;c.stroke();
     }
   }
   c.globalCompositeOperation='lighter';
   for(const [x,z] of lots.slice(0,count)){
     c.save();c.translate(x,z);
     for(let i=1;i<=9;i++){
       c.fillStyle='rgba(0,255,0,.079)';
       c.beginPath();c.rect(-1.26-i*.037,-1.23-i*.04,2.55+i*.075,2.6+i*.08);c.fill();
       c.fillStyle='rgba(0,255,0,.049)';
       c.beginPath();c.moveTo(-1.28,-1.1);c.lineTo(.07+i*.04,-2.81);c.lineTo(1.59+i*.05,-2.4);c.lineTo(2.42+i*.05,-1.69);c.lineTo(1.26,1);c.lineTo(-1.26,1);c.fill();
     }
     c.restore();
   }
   c.globalCompositeOperation='source-over';tex.needsUpdate=true;
 }
 function ground(mat){
   const compile=mat.onBeforeCompile;
   mat.onBeforeCompile=function(shader,r){
    compile.call(this,shader,r);
    shader.uniforms.street={value:tex};
    shader.vertexShader='varying vec2 blockUV;\n'+shader.vertexShader.replace('void main() {','void main() { blockUV=(position.xz-vec2(38.,-62.))/16.+.5;');
    shader.fragmentShader='uniform sampler2D street;varying vec2 blockUV;\n'+shader.fragmentShader.replace('#include <alphamap_fragment>',`
      if(all(lessThan(abs(blockUV-.5),vec2(.5)))){
        vec2 road=texture2D(street,blockUV).rg;
        vec3 clay=vec3(.62,.346,.154)*(.68+.55*dab);
        diffuseColor.rgb=mix(diffuseColor.rgb,clay,road.r*(.82-.65*cover));
        diffuseColor.rgb*=1.-road.g*vec3(.66,.62,.48);
      }
      #include <alphamap_fragment>`);
   };
 }
 return {ground,draw};
}
export function hamlet(root,models,floor){
 const winter={value:0},glow={value:0};
 const mat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
 mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{winter,glow});
   shader.vertexShader='attribute vec4 detail; varying vec2 finish; uniform float winter;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     finish=vec2(float(detail.x==1.),float(detail.x==2.));
     transformed.y+=finish.x*winter*(.105+.022*sin(5.*position.z+position.x*4.));
   `);
   shader.fragmentShader='varying vec2 finish; uniform float winter,glow;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
     float up=dot(normal,viewMatrix[1].xyz);
     float pack=smoothstep(.15,.55,up)*winter;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.94,1.),pack*mix(.68,1.,finish.x));
     totalEmissiveRadiance+=vec3(1.,.33,.047)*finish.y*(.43+glow*1.35);
   `);
 };
 const court=courtyard(),homes=[],yard=new T.Group();root.add(yard);
 function add(parent,name,x,z,w,h,d,yaw=0,dy=0){
   const g=models[name],center=g.boundingBox.getCenter(new T.Vector3()),o=new T.Mesh(g,mat);
   o.scale.set(w,h,d);o.rotation.y=yaw;
   o.position.set(x-w*center.x*cos(yaw)-d*center.z*sin(yaw),floor(x,z)-g.boundingBox.min.y*h+dy,z+w*center.x*sin(yaw)-d*center.z*cos(yaw));
   parent.add(o);return o;
 }
 for(let i=0;i<4;i++){
   const [key,w,h,d]=cottages[i], [x,z]=lots[i];
   homes.push(add(root,key,x,z,w,h,d));
 }
 const well=add(yard,'Well',2.4,2.45,1.65,1.55,1.65,.3,-.38);
 add(yard,'MarketStand_1',-1.42,5.07,1.48,1.4,1.48,PI/2);
 add(yard,'Prop_Wagon',-5.2,-2.18,.54,.56,.58,.54);
 add(yard,'Bench_1',2.29,-4.0,1.35,1.27,1.48,-.1);
 const dummy=new T.Object3D();
 function copies(name,placements){
   const m=new T.InstancedMesh(models[name],mat,placements.length);yard.add(m);
   placements.forEach(([x,z,scale,ang=0,lift=0],i)=>{
     dummy.position.set(x,floor(x,z)+lift,z);dummy.scale.setScalar(scale);dummy.rotation.y=ang;
     dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
   });
 }
 copies('Prop_Crate',[[3.64,-2.5,.51,.1],[3.57,-1.92,.41,-.12],[3.64,-2.5,.39,.25,.54],[-1.95,4.34,.4,.15],[1.24,4.87,.36,.25],[-3.73,-1.42,.51,-.1]]);
 const rails=[];
 for(const a of [-1,1])for(const x of [1.32,2.68,4.04]){
   rails.push([x*a,-5.43,.68]);rails.push([-4.15,a*x,.68,PI/2]);
 }
 copies('Prop_WoodenFence_Single',rails);
 const solid=new T.MeshLambertMaterial(),leaves=solid.clone(),batch=new Batch(yard,{solid,leaves}),rnd=seeded(916);
 // Flowering shrubs, edging stones, logs, sawhorses and vegetable beds.
 for(const [x,z] of [[-3.57,2.92],[-3.6,-2.42],[3.65,-3.18],[1.09,-3.94],[-3.32,3.45],[-2.25,-3.89],[3.68,3.68],[2.98,3.33]]){
   for(let i=0;i<11;i++){
     const u=x+rnd()*.68-.34,v=z+rnd()*.72-.36,s=.18+.22*rnd();
     batch.put('distantCrown','leaves',i%2?'#689842':'#a2b439',u,floor(u,v)+s*.37,v,s,s,s);
     batch.put('bud','leaves',i%3?'#fff5b0':'#ff7a56',u,floor(u,v)+s*1.28,v,.066,.081,.066);
   }
 }
 for(let i=0;i<110;i++){
   const t=rnd()*11-5.5,d=(rnd()-.5)*.98,x=i%2?t:d,z=i%2?d:t;
   batch.put('rock','solid',i%2?'#dfb682':'#c8a47a',x,floor(x,z)+.007,z,.09+rnd()*.10,.027,.06+rnd()*.065,[0,rnd(),0]);
 }
 for(const side of [-1,1]){
   const x=side*1.5,z=-4.53;
   batch.put('box','solid','#865635',x,3.4,z,1.48,.21,.76);
   for(let i=0;i<6;i++)batch.put('distantCrown','leaves','#a0bf3e',x-.61+i*.24,3.56,z,.14,.21,.24);
 }
 for(let i=0;i<7;i++)batch.put('log','solid',i%2?'#aa6436':'#754426',-5.54-(i%3)*.22,3.42+.2*Math.floor(i/3),1.9,.106,1.46,.106,[PI/2,0,0]);
 batch.flush({cast:false,receive:false});
 const snowColor=new T.Color(1.24,1.6,2.4),smoke=atmosphere(root,homes);
 let last=-1;
 function update(count,s,distance,time){
   if(last!==count){
     last=count;court.draw(count);
     homes.forEach((m,i)=>m.visible=i<count);well.visible=count<4;
   }
   yard.visible=distance<35;
   winter.value=s.snow;glow.value=s.glow;
   leaves.color.setRGB(1+s.autumn*.95,1-.6*s.autumn,1-.24*s.autumn).lerp(snowColor,s.snow);
   smoke(count,s,distance,time);
 }
 return {ground:court.ground,update};
}

// Group adjacent glass triangles into window lights. A single billboard batch
// handles their soft falloff and the three small chimney plumes.
function atmosphere(group,homes){
 const chimneys=[[-.12,3.37,-.86],[-.08,3,-.74],[-.96,2.98,-.49]];
 const glows=[],puffs=[];
 homes.forEach((m,index)=>{
   m.updateMatrix();
   const {position,detail}=m.geometry.attributes,points=[];
   for(let i=0;i<position.count;i++)if(detail.getX(i)===2){
     const point=new T.Vector3().fromBufferAttribute(position,i).applyMatrix4(m.matrix);
     let window=points.find(p=>p.center.distanceTo(point)<.44);
     if(window)window.center.lerp(point,1/++window.n);
     else points.push({center:point,n:1});
   }
   for(const p of points)glows.push({index,center:p.center});
   if(index<3)puffs.push(new T.Vector3(...chimneys[index]).applyMatrix4(m.matrix));
 });
 const plane=new T.PlaneGeometry(1,1);
 const brush=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{warmth:{value:0}},
   vertexShader:`
    varying vec2 coord;varying float kind;
    void main(){
      vec4 center=modelViewMatrix*instanceMatrix[3];
      kind=instanceMatrix[1].y;
      center.xy+=position.xy*instanceMatrix[0].x;
      center.z+=kind<0.?.17:0.;
      coord=uv-.5;
      gl_Position=projectionMatrix*center;
    }`,
   fragmentShader:`
    varying vec2 coord;varying float kind;uniform float warmth;
    void main(){
      float r=length(coord)*2.;
      float halo=pow(max(0.,1.-r),2.);
      gl_FragColor=kind<0.?vec4(1.,.52,.092,halo*warmth):vec4(.91,.935,.96,halo*kind);
    }`
 });
 const stamps=new T.InstancedMesh(plane,brush,glows.length+15),matrix=new T.Matrix4();
 stamps.frustumCulled=false;stamps.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(stamps);
 function stamp(x,y,z,size,a){
   matrix.makeScale(size,a,1).setPosition(x,y,z);
   stamps.setMatrixAt(stamps.count++,matrix);
 }
 return (count,s,dist,t)=>{
   stamps.visible=dist<31;
   if(!stamps.visible)return;
   stamps.count=0;
   brush.uniforms.warmth.value=.07+.46*s.autumn+.73*s.winter;
   for(const {index,center:p} of glows)if(index<count)stamp(p.x,p.y,p.z,1.34,-1);
   for(let i=0;i<Math.min(puffs.length,count);i++){
     const a=puffs[i];
     for(let j=0;j<5;j++){
       const u=(t/3+j/5+i*.37)%1;
       stamp(a.x+u*u*1.03+.086*sin(t*2+j),a.y+.08+u*1.76,a.z-.34*u,.35+u*.88,(.28+.46*s.winter)*(1-u));
     }
   }
   stamps.instanceMatrix.needsUpdate=true;
 };
}
