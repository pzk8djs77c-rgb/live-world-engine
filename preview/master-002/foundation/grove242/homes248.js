import {flock} from '../valley170/fauna.js';
import * as T from '../vendor/three.module.min.js';
import {lots} from '../world-art-001a-villages.js';
import {garden} from '../life212/garden.js';
import {localHouse,localFence} from './settlements248.js';
import {courtyard,landmark} from '../valley170/highstreet.js';
const {sin,cos,PI}=Math;
const plans=[
 [['House_1',1.31,1.05,1.08],['Blacksmith',.87,1.04,.93],['House_2',1.25,1.02,.91],['Inn',.72,.92,.72]],
 [['House_2',1.21,.86,.81],['House_1',1.21,1,.96],['Inn',.71,.81,.72],['Blacksmith',.74,.84,.86]],
 [['Inn',.74,1.02,.75],['House_2',1.22,1.09,.84],['House_1',1.25,1.18,.99],['Blacksmith',.76,.93,.8]]
];
export function hamlet(root,models,floor,region,paint,paving){
 const gardenBed=garden(root,paint,floor,region),street=courtyard(root,paint,floor,region);
 const {tower,rotor}=landmark(root,paint,floor,region);
 const winter={value:0},glow={value:0};
 const mat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
 mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{winter,glow,board:{value:paint.userData.board}});
   shader.vertexShader='varying vec3 localPos; attribute vec4 detail; varying vec2 finish; uniform float winter;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     localPos=position;finish=vec2(float(detail.x==1.),float(detail.x==2.));
     transformed.y+=finish.x*winter*(.105+.022*sin(5.*position.z+position.x*4.));
   `);
   shader.fragmentShader='varying vec3 localPos; uniform sampler2D board; varying vec2 finish; uniform float winter,glow;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
     float up=dot(normal,viewMatrix[1].xyz);
     vec2 st=vec2(localPos.x+.87*localPos.z,localPos.y);
     float dab=texture2D(board,st*vec2(.53,1.12)).g;
     diffuseColor.rgb*=.72+.65*dab;
     float pack=smoothstep(.15,.55,up)*winter;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.94,1.),pack*mix(.68,1.,finish.x));
     totalEmissiveRadiance+=vec3(1.,.33,.047)*finish.y*(.43+glow*1.35);
   `);
 };
 const homes=[],yard=new T.Group();root.add(yard);
 function add(parent,name,x,z,w,h,d,yaw=0,dy=0){
   const g=models[name],center=g.boundingBox.getCenter(new T.Vector3()),o=new T.Mesh(g,mat);
   o.scale.set(w,h,d);o.rotation.y=yaw;
   o.position.set(x-w*center.x*cos(yaw)-d*center.z*sin(yaw),floor(x,z)-g.boundingBox.min.y*h+dy,z+w*center.x*sin(yaw)-d*center.z*cos(yaw));
   parent.add(o);return o;
 }
 for(let i=0;i<4;i++){
   const [key,w,h,d]=plans[region-1][i], [x,z]=lots[i];
   const home=add(root,key,x,z,w,h,d,i===0?.049:i===1?-.056:0);
   if(region!==1){home.geometry=localHouse(home.geometry,region,i);homes.push(home);continue}
   const g=home.geometry.clone(),a=g.attributes.color,role=g.attributes.detail,pos=g.attributes.position;
   const wall=new T.Color(0xb9bec1),tint=new T.Color(),base=new T.Color([[0xb7341a,0x346080,0x087569,0x903741],
     [0xce4a20,0xa82b22,0xde6421,0xc43224],[0x2a4e79,0x255e73,0x475179,0x343888]][region-1][i]);
   for(let j=0;j<a.count;j++){
     tint.fromBufferAttribute(a,j);
     const y=pos.getY(j);
     if(role.getX(j)===1){
       const wave=.55+.35*Math.sin(24*y+Math.cos(pos.getX(j)*7+pos.getZ(j)*7));
       tint.lerp(base,.84).multiplyScalar(.69+.44*wave);
     }else if(region===3&&tint.r>.48&&tint.g>.28&&role.getX(j)!==2){
       tint.lerp(wall,.79);
     }
     tint.multiplyScalar(.57+.43*Math.min(1,y*.86));
     a.setXYZ(j,tint.r,tint.g,tint.b);
   }
   home.geometry=g;homes.push(home);
 }
 const well=add(yard,'Well',2.4,2.45,1.65,1.55,1.65,.3,-.38);
 add(yard,'MarketStand_1',-1.42,5.07,1.48,1.4,1.48,PI/2);
 add(yard,'Prop_Wagon',-5.2,-2.18,.54,.56,.58,.54);
 add(yard,'Bench_1',2.29,-4.0,1.35,1.27,1.48,-.1);
 if(region===2)add(yard,'MarketStand_1',1.11,5.51,1.49,1.31,1.46,PI/2-.16);
 const dummy=new T.Object3D();
 function copies(name,placements){
   const geometry=region!==1&&name==='Prop_WoodenFence_Single'?localFence(models[name],region):models[name];
   const m=new T.InstancedMesh(geometry,mat,placements.length);yard.add(m);
   placements.forEach(([x,z,scale,ang=0,lift=0],i)=>{
     dummy.position.set(x,floor(x,z)+lift,z);dummy.scale.setScalar(scale);dummy.rotation.y=ang;
     dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
   });
 }
 copies('Prop_Crate',[[3.64,-2.5,.51,.1],[3.57,-1.92,.41,-.12],[3.64,-2.5,.39,.25,.54],[-1.95,4.34,.4,.15],[2.95,5.59,.36,.25],[-3.73,-1.42,.51,-.1]]);
 const rails=[];
 for(const a of [-1,1])for(const x of [1.32,2.68,4.04]){
   rails.push([x*a,-5.43,.68]);rails.push([-4.15,a*x,.68,PI/2]);
 }
 copies('Prop_WoodenFence_Single',rails);
 for(const m of [...homes,...yard.children,tower,gardenBed.canopy,street]){
   m.castShadow=true;
   m.receiveShadow=m.material===mat;
 }
 const animateFlock=flock(root,floor,region),smoke=atmosphere(root,homes,plans[region-1]);
 let last=-1;
 function update(count,s,distance,time){
   if(last!==count){
     last=count;paving.stamp(region-1,count,gardenBed.shadows);
     homes.forEach((m,i)=>m.visible=i<count);if(count>=4)well.position.set(3.35,floor(3.35,4.07)-.02,4.07);
     else well.position.set(2.4,floor(2.4,2.45)-.02,2.45);
   }
   street.visible=yard.visible=distance<35;
   gardenBed.meadow.visible=distance<29;
   gardenBed.canopy.visible=distance<54;
   if(rotor)rotor.rotation.z=.4-time*.37;
   winter.value=s.snow;glow.value=s.glow;
   animateFlock(time,s,distance);
   smoke(count,s,distance,time);
 }
 // Capture the same local GLB transforms used by the renderer once.
 const bound=mesh=>{
   mesh.updateMatrix();if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
   const b=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix).expandByScalar(.24);
   return {min:b.min.toArray(),max:b.max.toArray()};
 };
 const houseBounds=homes.map(bound),towerBounds=bound(tower);
 function obstacles(count){return count>0?[...houseBounds.slice(0,count),towerBounds,...gardenBed.trunks]:[];}
 return {update,obstacles};
}

// Group adjacent glass triangles into window lights. A single billboard batch
// handles their soft falloff and the three small chimney plumes.
function atmosphere(group,homes,plan){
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
   const chimney=["House_1","Blacksmith","House_2"].indexOf(plan[index][0]);
   const location=m.geometry.userData.chimney;
   if(location||chimney>=0)puffs.push(new T.Vector3(...(location||chimneys[chimney])).applyMatrix4(m.matrix));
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
   brush.uniforms.warmth.value=Math.min(.95,.025+.10*s.autumn+.16*s.winter+.72*(s.dailyNight??0));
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
