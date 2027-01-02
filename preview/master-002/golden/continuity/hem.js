// Both terrain meshes share the perimeter. Work in metres on either side,
// preserving paths, water and contact shade. No extra samplers or passes.
import {extent} from '../terrain255.js'
const enabled=new URLSearchParams(globalThis.location?.search).get('seam021c')!=='0'
export function heathMargin(outer){
 if(!enabled)return ''
 const [x,z,u,v]=extent.map(n=>n.toFixed(5))
 const c=outer?'climate':'season'
 return `
 {
  vec2 boundary=max(vec2(${x},${z})-p,p-vec2(${u},${v}));
  float metres=abs(max(boundary.x,boundary.y));
  if(metres<29.){
   float patchiness=sin(p.x*.22+p.y*.23)+.76*sin(p.y*.51-p.x*.17);
   float cover=1.-smoothstep(.15,20.+patchiness*4.,metres);
   float fleck=${outer?'scatter-.43':'grain'};
   vec3 mossEdge=mix(vec3(.064,.163,.074),vec3(.39,.536,.129),.52+.22*patchiness);
   mossEdge*=mix(vec3(1.),vec3(1.46,.79,.51),${c}.z);
   mossEdge=mix(mossEdge,vec3(.69,.793,.94)*(.97+.044*patchiness),${c}.w);
   diffuseColor.rgb=mix(diffuseColor.rgb,mossEdge*(1.+.51*fleck)*${outer?'shade':'(1.-field.z*.62)'},
      cover${outer?'':'*(1.-path)*smoothstep(.2,1.4,W.y)'});
  }
 }
 `
}
