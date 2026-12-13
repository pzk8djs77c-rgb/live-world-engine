import * as T from './vendor/three.module.min.js';
import {summer} from './paint.js';
import {blendColor} from './seasonal-art.js';

const palette=colors=>colors.map(v=>new T.Color(v));
const bloom=['#ff96b4','#fff4e8','#aad567','#ffb3c6','#edf8de'];
const foliage=['#58943b','#94be3d','#81ae41','#439657','#9fbd39'];
const blaze=['#c83b22','#ffaf20','#ec6520','#b8312a','#fb8b1c'];
const branches=['#766174','#8c8897','#857680','#6e6777','#858397'];
const treeColors=summer.canopy.map((_,i)=>palette([bloom[i],foliage[i],blaze[i],branches[i]]));
const treeIndices=new Map(summer.canopy.map((v,i)=>[new T.Color(v).getHex(),i]));
const grain=palette(['#96c056','#ffca49','#c68b38','#a7abc4']);
const needle=palette(['#5e986b','#417f57','#5a7758','#a6c4df']);
const basis=[0,1,2,4,5,6,8,9,10];
const snowRoles=new Set(['drift','bough','evergreenSnow','blanket']);
const growthRoles=new Set(['leaf','blossom','sprig','annual','grain','fir','litter']);

// Each plot registers once, even when it first appears mid-winter. Keep a rest
// transform per affected instance so changes are reversible and never accumulate.
export function bindCover(materials){
  const layers=[];
  const snow=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});
  const plain=new T.MeshLambertMaterial({side:T.DoubleSide});
  const amount={value:0};
  Object.assign(materials,{
    drift:snow,bough:snow,evergreenSnow:snow,blanket:snow,
    annual:plain,grain:plain,blossom:plain,sprig:plain,litter:plain,fir:materials.spray
  });
  const matrix=new T.Matrix4(),color=new T.Color();
  let stamp='',dirty=true;
  materials.registerSeason=(mesh,role)=>{
    if(!snowRoles.has(role)&&!growthRoles.has(role))return;
    if(role==='blanket'){
      // UV.y is signed relief from the supporting surface. The exposed lip and
      // top surface share the same vertices so the roof pack grows as a solid.
      mesh.material.onBeforeCompile=shader=>{
        shader.uniforms.accumulation=amount;
        shader.vertexShader='uniform float accumulation; varying vec3 roofPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          'vec3 transformed=position; roofPoint=position; transformed.y+=uv.y*accumulation-.003;');
        // A stable object-space snow line spreads across the tiles before
        // the mantle reaches full thickness. No transparent sorting pass.
        shader.fragmentShader='uniform float accumulation; varying vec3 roofPoint;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
          #include <clipping_planes_fragment>
          vec2 p=roofPoint.xz*4.3;
          float patchHeight=.5+.24*sin(p.x+.85*sin(p.y))+.18*cos(p.y*1.6)+.075*sin(4.0*p.x+3.0*p.y);
          if(accumulation<.02+patchHeight*.54)discard;
        `);
      };
      mesh.castShadow=false;
      layers.push({mesh,role});dirty=true;return;
    }
    const rest=mesh.instanceMatrix.array.slice();
    const kinds=new Uint8Array(mesh.count);
    if(role==='leaf'||role==='sprig'){
      for(let i=0;i<mesh.count;i++){
        mesh.getColorAt(i,color);kinds[i]=treeIndices.get(color.getHex())??0;
      }
    }
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    // Compute a conservative bound from the unscaled canopy once. Wind,
    // stubble and snow stay inside this padded envelope across every cycle.
    mesh.computeBoundingSphere();
    mesh.boundingSphere.radius+=.35;
    if(['annual','litter','blossom','sprig'].includes(role))mesh.layers.set(1);
    mesh.castShadow=role==='leaf'||role==='fir'||role==='bough';
    layers.push({mesh,role,rest,kinds});
    dirty=true;
  };
  const tones=treeColors.map(()=>new T.Color());
  const wheat=new T.Color(),fir=new T.Color();
  return s=>{
    amount.value=s.snow;
    const key=s.weights.map(v=>Math.round(v*100)).join(',');
    if(!dirty&&key===stamp)return;
    stamp=key;dirty=false;
    treeColors.forEach((cols,i)=>blendColor(tones[i],cols,s.weights));
    blendColor(wheat,grain,s.weights);blendColor(fir,needle,s.weights);
    for(const {mesh,role,rest,kinds} of layers){
      let size=1;
      switch(role){
        case 'drift': case 'bough': case 'evergreenSnow': case 'blanket':size=s.snow;break;
        case 'blossom':size=s.spring;break;
        case 'annual':size=1-.76*s.autumn-s.winter;break;
        case 'grain':size=.61*s.spring+s.summer+.63*s.autumn;break;
        case 'litter':size=s.autumn;break;
        case 'sprig':case 'leaf':size=1-s.bare;break;
      }
      mesh.visible=size>.018;
      if(!mesh.visible||role==='blanket')continue;
      for(let i=0;i<mesh.count;i++){
        const j=i*16;
        matrix.fromArray(rest,j);
        const m=matrix.elements;
        let scale=size;
        if(role==='leaf'){
          // Stagger leaf drop within the canopy, leaving some low winter clusters.
          const seed=Math.abs(Math.sin(rest[j+12]*27+rest[j+14]*13));
          scale=(1-.10*s.autumn)*(1-Math.min(1,s.bare*(.94+.49*seed)));
          if(scale<.025)scale=.001;
          mesh.setColorAt(i,tones[kinds[i]]);
        }else if(role==='sprig')mesh.setColorAt(i,tones[kinds[i]]);
        else if(role==='grain')mesh.setColorAt(i,wheat);
        else if(role==='fir')mesh.setColorAt(i,fir);
        if(role==='drift'||role==='evergreenSnow'){
          m[1]*=size;m[5]*=size;m[9]*=size;
          const width=Math.min(1,size*2.6);
          m[0]*=width;m[2]*=width;m[8]*=width;m[10]*=width;
        }else{
          for(const k of basis)m[k]*=scale;
          if(role==='annual'||role==='grain')m[13]-=.19*(1-size);
        }
        mesh.setMatrixAt(i,matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
      if(['leaf','sprig','grain','fir'].includes(role))mesh.instanceColor.needsUpdate=true;

    }
  };
}

// A closed mantle follows each curved shingle panel, including dormers.
export function roofSnow(k,x,z,y,sign,cut){
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let n=0;n<cut.length-1;n++){
    const a=cut[n],b=cut[n+1],A=sign*x*a,B=sign*x*b;
    const ha=.19+.042*(1-a),hb=.19+.042*(1-b);
    const panel=[[A,y(a),-z],[A,y(a),z],[B,y(b),z],[B,y(b),-z]];
    k.face(panel,'blanket','#f5f8ff',[[0,ha],[1,ha],[1,hb],[0,hb]]);
    for(const edge of [-z,z]){
      const p=[A,y(a),edge],q=[B,y(b),edge];
      k.face([p,q,[q[0],q[1]+.002,q[2]],[p[0],p[1]+.002,p[2]]],'blanket','#bccfef',[[0,0],[1,0],[1,hb],[0,ha]]);
    }
  }
  const end=sign*x;
  const p=[end,y(1),-z],q=[end,y(1),z];
  k.face([p,q,[q[0],q[1]+.002,q[2]],[p[0],p[1]+.002,p[2]]],'blanket','#c4d6ef',uv.map(([u,v])=>[u,v*.19]));
  for(let i=0;i<=Math.ceil(z*4);i++){
    const f=i/Math.ceil(z*4);
    k.snow(end,y(1)+.026,z*(f*2-1),.19,.18+.07*Math.sin(12*f+sign),.37);
  }
  for(const edge of [-z,z])for(let i=0;i<=19;i++){
    const f=i/19;
    k.snow(end*f,y(f)+.047,edge,.192,.208+.036*Math.sin(24*f+sign),.127);
  }
}
