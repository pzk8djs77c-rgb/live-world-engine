// Each village gets a local 32-unit painter's mask. Red is road, green
// occlusion + projected shadows, blue is cobbles. No per-frame shadow pass.
import * as T from '../vendor/three.module.min.js';
import {seeded} from '../paint.js';
import {lots} from '../world-art-001a-villages.js';
export function paving(sites){
 const size=640,image=document.createElement('canvas');
 image.width=size*sites.length;image.height=size;
 const c=image.getContext('2d'),texture=new T.CanvasTexture(image);
 texture.flipY=false;
 function stamp(i,count,trees){
  const rnd=seeded(245+i);
  c.save();c.setTransform(20,0,0,20,size*(i+.5),size*.5);
  c.beginPath();c.rect(-16,-16,32,32);c.clip();c.fillStyle='#000';c.fillRect(-16,-16,32,32);
  c.lineCap=c.lineJoin='round';
  function path(points,w){
   c.beginPath();c.moveTo(...points[0]);
   for(let j=1;j<points.length;j+=2)c.quadraticCurveTo(...points[j],...points[j+1]);
   for(const [width,alpha] of [[1.8,.14],[1.44,.28],[1.24,.44],[1,.72]]){
    c.lineWidth=width*w;c.strokeStyle='rgba(255,0,0,'+alpha+')';c.stroke();
   }
  }
  path([[-11,2],[-7,-1.03],[-4.5,-.15],[-1,.3],[.03,.04],[4,-.54],[6,.15],[8,.65],[10,i===0?5:3]],1.24);
  path([[.11,-9],[-.63,-6.21],[-.15,-3],[.47,-.37],[.02,1.75],[-.38,4.52],[.66,6.11],[1.7,8],[i===1?-6:4,10.3]],1.29);
  for(const [x,z] of lots.slice(0,count))path([[0,z+1.43],[x*.65,z+1.74],[x,z+.9]],.69);
  path([[-3.4,4.66],[-1,4.3],[2.5,2.4]],.85);
  path([[-5.8,-1.2],[-5.69,-5.71],[-2.8,-6.2],[-.3,-7],[4.8,-5.85]],.88);
  c.globalCompositeOperation='lighter';
  function ellipse(x,z,w,d,g,b=0){
   c.fillStyle='rgb(0,'+g+','+b+')';c.beginPath();c.ellipse(x,z,w,d,0,0,Math.PI*2);c.fill();
  }
  for(let i=0;i<1000;i++){
   const a=(rnd()-.5)*12,b=(rnd()-.5)*1.1,x=i%2?a:b,z=i%2?b:a;
   ellipse(x,z,.038+rnd()*.086,.03+rnd()*.062,0,25+rnd()*72);
  }
  for(let j=0;j<4;j++){
    const r=.26+j*.216,n=8+j*6;
    for(let k=0;k<n;k++){
     const a=k*Math.PI*2/n+.18*j;
     ellipse(Math.sin(a)*r,Math.cos(a)*r,.093,.092,0,120+rnd()*80);
    }
  }
  // Diffused ground shadows, largest on the leeward side of each roof.
  for(const [x,z] of lots.slice(0,count)){
   for(let l=0;l<9;l++){
    const r=l*.042;c.fillStyle='rgb(0,17,0)';
    c.beginPath();c.moveTo(x-1.32-r,z+1.19+r);c.lineTo(x-1.35-r,z-1.02);
    c.lineTo(x+.34,z-2.85-r);c.lineTo(x+2.89+r,z-2.33-r);c.lineTo(x+2.61+r,z+.14);c.lineTo(x+1.28,z+1.27+r);c.fill();
    c.fillStyle='rgb(0,14,0)';c.fillRect(x-1.12-r,z-1.09-r,2.24+r*2,2.28+r*2);
   }
  }
  for(const [x,z,r] of [...trees,[0,-6.7,2.13],[-1.42,5,.88],[2.42,2.45,.77],[-5.83,-2,.99]]){
    for(let j=0;j<10;j++){
     ellipse(x,z,r*(.31+j*.074),r*(.25+j*.065),11);
     ellipse(x+.66*r,z-.55*r,r*(.6+j*.056),r*(.58+j*.05),13);
    }
  }
  c.restore();texture.needsUpdate=true;
 }
 function ground(mat){
   const compile=mat.onBeforeCompile;
   mat.onBeforeCompile=function(shader,r){
    compile.call(this,shader,r);
    shader.uniforms.street={value:texture};
    shader.vertexShader='varying vec2 blockXZ;\n'+shader.vertexShader.replace('void main() {','void main() { blockXZ=position.xz;');
    const locals=sites.map(({x,z},i)=>`
     if(all(lessThan(abs(blockXZ-vec2(${x}.,${z}.)),vec2(16.)))){ uvBlock=(blockXZ-vec2(${x}.,${z}.))/32.+.5; village=${i}.; }`).join('');
    shader.fragmentShader='uniform sampler2D street;varying vec2 blockXZ;\n'+shader.fragmentShader.replace('#include <alphamap_fragment>',`
      vec2 uvBlock=vec2(0.); float village=-1.;
      ${locals}
      if(village>=0.){
        vec3 road=texture2D(street,vec2((uvBlock.x+village)/3.,uvBlock.y)).rgb;
        float falloff=1.-smoothstep(.355,.50,max(abs(uvBlock.x-.5),abs(uvBlock.y-.5)));
        float edges=clamp(road.r+(dab-.43)*.74,0.,1.);
        vec3 clay=mix(vec3(.48,.249,.096),vec3(.83,.63,.40),road.b)*(.68+.73*dab);
        float grassMix=(1.-smoothstep(.04,.31,length(uvBlock-.5)))*.94;
        vec3 sod=mix(vec3(.155,.312,.046),vec3(.48,.57,.105),dab);
        sod=mix(sod,sod*vec3(1.58,.74,.5),seasonWeights.z);
        vec3 land=mix(diffuseColor.rgb,sod,grassMix*(1.-cover));
        land=mix(land,clay,edges*(.91-.63*cover));
        land*=1.-road.g*vec3(.78,.71,.46);
        diffuseColor.rgb=mix(diffuseColor.rgb,land,falloff);
      }
      #include <alphamap_fragment>`);
   };
 }
 return {stamp,ground};
}
