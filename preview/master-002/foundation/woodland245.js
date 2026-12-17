import * as T from './vendor/three.module.min.js';
import {seeded} from './paint.js';

const {sin,cos,hypot,floor,max,min,abs}=Math;
const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
const colorCode=h=>{const c=new T.Color(h);return 'vec3('+c.toArray().map(x=>x.toFixed(5)).join(',')+')'};

// Shared tree silhouettes in unit height. Each model combines the trunk and
// overlapping crown lobes in one indexed mesh, with a much lighter distant form.
function silhouette(pine,near){
  const pos=[],ns=[],kind=[],idx=[];
  function rings(x,z,rows,sides,layer,seed){
    const base=pos.length/3;
    rows.forEach(([h,r,ny],i)=>{
      for(let j=0;j<sides;j++){
        const a=j*6.283185/sides+seed;
        const skirt=pine&&near&&layer===1&&i===1;
        const f=1+.09*sin(3*a+seed*3+i)+(skirt&&j%2?.13:0);
        pos.push(x+r*f*cos(a),h+r*.09*sin(a*4+seed)-(skirt&&j%2?r*.17:0),z+r*f*sin(a));
        const l=Math.sqrt(1-ny*ny);
        ns.push(l*cos(a),ny,l*sin(a));kind.push(layer);
        if(i){
          const p=base+(i-1)*sides+j,q=base+(i-1)*sides+(j+1)%sides;
          idx.push(p,p+sides,q,q,p+sides,q+sides);
        }
      }
    });
  }
  rings(0,0,[[-.13,.035,0],[.76,.013,0]],near?5:3,0,0);
  if(pine){
    for(let i=0;i<(near?3:2);i++){
      const y=.18+i*(near?.195:.28),r=.269-i*.046;
      rings(0,0,[[y+.048,.002,-.84],[y,r,-.12],[y+(near?.45:.54),.002,.96]],near?12:5,1,i*1.35);
    }
  }else{
    const blob=(x,y,z,s,r,n,a)=>rings(x,z,near?
      [[y-r,.001,-1],[y-r*.64,s*.78,-.56],[y-r*.06,s,-.05],[y+r*.57,s*.88,.58],[y+r,.002,1]]:
      [[y-r,.001,-1],[y-r*.4,s*.92,-.38],[y+r*.4,s,.48],[y+r,.002,1]],n,1,a);
    blob(0,.708,0,near?.355:.383,.32,near?8:5,.3);
    if(near)for(let k=0;k<4;k++){
      const a=k*1.571+.4;
      blob(.215*cos(a),.62+.084*sin(2.5*a),.223*sin(a),.232,.244,6,a);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(ns,3));
  geo.setAttribute('foliage',new T.Float32BufferAttribute(kind,1));geo.setIndex(idx);
  return geo;
}
function leaves(pine,weights,brush){
  const m=new T.MeshLambertMaterial({side:T.DoubleSide});
  m.customProgramCacheKey=()=>pine?'ridge-pine':'orchard';
  m.onBeforeCompile=shader=>{
    shader.uniforms.seasonMix=weights;shader.uniforms.dabs={value:brush};
    const c=colorCode;
    shader.vertexShader='uniform vec4 seasonMix; attribute float foliage; varying vec3 treePaint; varying vec3 barkPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float variant=instanceColor.r;
      float snow=seasonMix.w;
      vec3 spring=mix(${c('#85c94a')},${c('#59b564')},variant);
      if(variant>.58)spring=mix(${c('#ff90b4')},${c('#fff4ec')},smoothstep(.79,.88,variant));
      vec3 summer=mix(${c('#33835a')},${c('#a9c939')},variant);
      vec3 autumn=mix(${c('#b72922')},${c('#fa7214')},smoothstep(.04,.61,variant));
      autumn=mix(autumn,${c('#ffcc32')},smoothstep(.61,.96,variant));
      vec3 frost=mix(${c('#7391ad')},${c('#ffffff')},smoothstep(-.4,.28,normal.y));
      ${pine?`
        spring=mix(${c('#297b64')},${c('#75a64c')},variant);
        summer=mix(${c('#145b54')},${c('#51854f')},variant);
        autumn=mix(${c('#325b54')},${c('#92943e')},variant);
        frost=mix(${c('#314966')},${c('#effaff')},smoothstep(-.2,.26,normal.y+position.y*.39-.08));
      `:`
        if(foliage>.5){
          transformed.xz*=1.0-.33*snow;
          transformed.y=mix(transformed.y,.69+(position.y-.69)*.71,snow);
        }
      `}
      vec3 leaf=spring*seasonMix.x+summer*seasonMix.y+autumn*seasonMix.z+frost*snow;
      treePaint=mix(${c('#704f3c')},leaf*(.56+.57*position.y+.16*normal.y),foliage);
      barkPos=position*5.0+variant;
    `);
    shader.fragmentShader='uniform sampler2D dabs; varying vec3 treePaint; varying vec3 barkPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      float dab=texture2D(dabs,barkPos.xy*.52+barkPos.z*vec2(.31,.28)).g;
      diffuseColor.rgb=treePaint*(.72+.96*dab);
    `);
  };
  return m;
}

export function woodland(scene,materials,{shore,trail,border,clearings,height,adjust=(x,z,y)=>y,extraHeight=height,extraClear=()=>true}){
  const rnd=seeded(610008),cells=new Map(),shadeMap=new Map(),mix={value:new T.Vector4()};
  const cellKey=(x,z)=>floor(x/6)*500+floor(z/6);
  const object=new T.Object3D();
  const temp=new T.Color();
  // Deterministic clusters with open meadows and protected construction sites.
  const occupied=new Set();
  for(let n=0;n<920;n++){
    const cx=n<40?-36+cos(n*2.39)*19:rnd()*292-143,cz=n<40?-73+sin(n*2.39)*14:rnd()*255-137;
    const grove=rnd(),size=3+floor(rnd()*13);
    for(let i=0;i<size;i++){
      const a=rnd()*6.28,r=Math.sqrt(rnd())*10;
      const x=n===0&&i===0?-38:cx+cos(a)*r,z=n===0&&i===0?-76:cz+sin(a)*r,d=border(x,z),y=height(x,z);
      const key=floor(x/2.5)*500+floor(z/2.5);
      if((n>0&&hypot(x+38,z+76)<3.6)||d<2.6||occupied.has(key)||y>15.5||shore(x,z)<1.9||trail(x,z)<2.05)continue;
      if(clearings.some(([u,v,r])=>hypot(x-u,z-v)<r+1.5))continue;
      if((z> -72&&z< -51&&abs(x+35)<5.2)||(z>16&&z<37&&abs(x-64)<5)||hypot(x-67,z-14)<9||hypot(x+36,z+59)<5||hypot(x-19,z-49)<7)continue;
      if(n>39&&sin(x*.123+z*.15)+cos(z*.195-x*.063)<-1.10&&rnd()<.94)continue;
      if(abs(y-height(x+1.3,z))>1.45||abs(y-height(x,z+1.3))>1.45)continue;
      occupied.add(key);
      const fir=n>0&&(y>7.5||grove<(z< -58?.45:.23)||rnd()<.13);
      const h=n===0&&i===0?6.28:(fir?4.7:3.3)+rnd()*(fir?3.9:2.55),w=h*(.8+.36*rnd());
      const yaw=rnd()*6.28;
      object.position.set(x,y-.07,z);object.rotation.y=yaw;object.scale.set(w,h,w);object.updateMatrix();
      const variant=n===0?.73:(.65*grove+.6*rnd())%1;
      const adjusted=adjust(x,z,y);
      if(adjusted===null)continue;
      object.position.y=adjusted-.07;object.updateMatrix();
      const code=floor(x/18)*100+floor(z/18);
      if(!cells.has(code))cells.set(code,{list:[],bounds:new T.Box3()});
      const tile=cells.get(code);
      tile.list.push({matrix:object.matrix.clone(),v:variant,fir,x,z,close:false});
      tile.bounds.expandByPoint(object.position);
      const id=cellKey(x,z);
      if(!shadeMap.has(id))shadeMap.set(id,[]);
      shadeMap.get(id).push([x+.43,z-.53,1/(w*w*.19)]);
    }
  }
  // Independent seeded forest belts, retaining the original tree RNG.
  const extra=seeded(243012);let added=0;
  for(const [cx,cz,rx,rz] of [[81,-100,24,17],[114,-57,22,22],[-111,-35,20,30],[-75,85,30,16]]){
   for(let i=0;i<180&&added<220;i++){
    const a=extra()*6.283185,r=Math.sqrt(extra()),x=cx+rx*r*cos(a),z=cz+rz*r*sin(a),h=extraHeight(x,z);
    const key=floor(x/2.5)*500+floor(z/2.5);
    if(occupied.has(key)||border(x,z)<2.6||h>15.5||shore(x,z)<2.0||trail(x,z)<2.1||!extraClear(x,z)||clearings.some(([u,v,r])=>hypot(x-u,z-v)<r+1.5))continue;
    if(abs(h-extraHeight(x+1.3,z))>1.25||abs(h-extraHeight(x,z+1.3))>1.25)continue;
    occupied.add(key);added++;
    const H=4.5+extra()*3.2,W=H*(.78+.22*extra());
    object.position.set(x,h-.07,z);object.rotation.y=extra()*6.283185;object.scale.set(W,H,W);object.updateMatrix();
    const code=floor(x/18)*100+floor(z/18);
    if(!cells.has(code))cells.set(code,{list:[],bounds:new T.Box3()});
    const tile=cells.get(code);tile.list.push({matrix:object.matrix.clone(),v:extra(),fir:true,x,z,close:false});tile.bounds.expandByPoint(object.position);
    const id=cellKey(x,z);if(!shadeMap.has(id))shadeMap.set(id,[]);
    shadeMap.get(id).push([x+.43,z-.53,1/(W*W*.19)]);
   }
  }
  function shade(x,z){
    let contact=1;
    const id=cellKey(x,z);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const stamps=shadeMap.get(id+500*i+j);
      if(stamps)for(const [a,b,k] of stamps){
        const dist=((x-a)**2+(z-b)**2)*k;
        if(dist<2.1)contact*=.42+.58*smooth(dist*.49);
      }
    }
    return max(.23,contact);
  }
  const canopy=leaves(false,mix,materials.leaf.map),needles=leaves(true,mix,materials.leaf.map);
  const pools=[0,1,2,3].map(i=>{
    const mesh=new T.InstancedMesh(silhouette(i>1,i%2===1),i>1?needles:canopy,occupied.size);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.setColorAt(0,temp);
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;mesh.layers.set(1);mesh.layers.enable(2);scene.add(mesh);return mesh;
  });
  const frustum=new T.Frustum(),vp=new T.Matrix4(),last=new T.Matrix4();
  const chunks=[...cells.values()];
  for(const t of chunks){t.bounds.expandByScalar(3.2);t.bounds.max.y+=7}
  let stamp=-Infinity,stats={};
  function update(s,camera,now){
    mix.value.fromArray(s.weights);
    if(now-stamp<90)return stats;
    stamp=now;camera.updateMatrixWorld();
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    if(last.equals(vp))return stats;
    last.copy(vp);frustum.setFromProjectionMatrix(vp);
    for(const mesh of pools)mesh.count=0;
    for(const tile of chunks){
      if(!frustum.intersectsBox(tile.bounds)||tile.bounds.distanceToPoint(camera.position)>135)continue;
      for(const tree of tile.list){
        const d=hypot(camera.position.x-tree.x,camera.position.z-tree.z,camera.position.y*.86);
        if(d>133)continue;
        tree.close=d<(tree.close?55:48);
        const mesh=pools[Number(tree.fir)*2+Number(tree.close)],index=mesh.count++;
        mesh.setMatrixAt(index,tree.matrix);mesh.setColorAt(index,temp.setRGB(tree.v,1,1));
      }
    }
    for(const m of pools){
      m.visible=!!m.count;
      if(!m.count)continue;
      for(const attr of [m.instanceMatrix,m.instanceColor]){
        attr.clearUpdateRanges();attr.addUpdateRange(0,m.count*attr.itemSize);attr.needsUpdate=true;
      }
    }
    const near=pools[1].count+pools[3].count,far=pools[0].count+pools[2].count;
    stats={near,far,trees:near+far,extraTrees:added};return stats;
  }
  return {shade,update,anchors:chunks.flatMap(t=>t.list.map(tree=>({x:tree.x,z:tree.z,y:tree.matrix.elements[13]+.07})))};
}
