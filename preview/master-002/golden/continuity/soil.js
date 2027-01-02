import {heathMargin} from './hem.js'
// Both maps are local. Store normals in tangent coordinates (Y along -Z).
import * as T from '../../foundation/vendor/three.module.min.js'
export function groundPaint(material,climate,shade){
 const maps=[]
 const load=name=>{
  if(typeof document==='undefined')return null
  const tex=new T.TextureLoader().load(new URL(name,import.meta.url).href)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  maps.push(tex)
  return tex
 }
 const leaf={value:load('litter.webp')},slope={value:load('relief.webp')}
 material.customProgramCacheKey=()=> 'heath021c-3'+!!shade
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{climate,leaf,slope})
  s.vertexShader='varying vec3 heath; varying float aspect;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nheath=position;aspect=normal.y;')
  s.fragmentShader=`varying vec3 heath; varying float aspect;
  uniform vec4 climate;
  uniform sampler2D leaf,slope;
  `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=heath.xz;
   vec2 uv0=p/6.3;
   vec3 moss=texture2D(leaf,uv0).rgb;
   vec3 broad=texture2D(leaf,p.yx/47.).rgb;
   float scatter=dot(moss,vec3(.39,.5,.11));
   float moor=.49+.17*sin(p.x*.22+p.y*.23)+.14*sin(p.y*.51-p.x*.17)+
    (broad.g-.47)*.76+(scatter-.43)*.49;
   float relief=smoothstep(.935,.999,aspect);
   float crag=clamp(smoothstep(8.,20.,heath.y+moor*3.)+(1.-relief)*.68,0.,1.);
   float gloom=max(1.-smoothstep(25.,86.,length(p-vec2(460.,55.))),1.-smoothstep(9.,68.,length(p-vec2(420.,-275.))));
   vec3 fern=mix(vec3(.036,.131,.079),vec3(.345,.499,.104),smoothstep(.06,.97,moor));
   fern=mix(fern,vec3(.049,.122,.115)*(.73+.52*moor),.62*gloom);
   float sand=smoothstep(.46,.79,broad.r+.18*(.52-moor))*(.12+.55*smoothstep(.38,.60,scatter));
   vec3 earth=mix(fern,vec3(.42,.253,.107),sand);
   earth=mix(earth,vec3(.204,.191,.223)*(.62+moor*.67),crag);
   earth*=mix(vec3(1.),vec3(1.46,.79,.51),climate.z*(1.-crag));
   earth=mix(earth,vec3(.69,.793,.94)*(.83+.29*moor),climate.w*(.51+.46*relief));
   float shade=vColor.r;
   diffuseColor.rgb=earth*(.67+.78*scatter)*shade;
   ${heathMargin(true)}
  `).replace('#include <normal_fragment_begin>',`
    #include <normal_fragment_begin>
    vec2 tilt=texture2D(slope,uv0).rg*2.-1.;
    normal=normalize(normal+mat3(viewMatrix)*vec3(tilt.x,0.,-tilt.y)*.32*(1.-climate.w*.74));
  `)
  if(shade){
   s.uniforms.penumbra={value:shade.tex};s.uniforms.maskCentre={value:shade.centre}
   s.fragmentShader='uniform sampler2D penumbra; uniform vec2 maskCentre;\n'+s.fragmentShader.replace('float shade=vColor.r;',`
    vec2 offset=(p-maskCentre)/128.;
    float shade=vColor.r*(1.-.44*texture2D(penumbra,offset+.5).r*(1.-smoothstep(.38,.49,max(abs(offset.x),abs(offset.y)))));
   `)
  }
 }
 return ()=>maps.forEach(m=>m.dispose())
}
