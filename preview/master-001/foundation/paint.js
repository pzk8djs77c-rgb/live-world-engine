import * as T from './vendor/three.module.min.js';

export function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// A single, art-directed summer exposure. Other seasons supply the same material
// roles, light colors and bank parameters without changing settlement geometry.
export const summer = Object.freeze({
  grass: ['#94bb62','#528f5a','#b4c85a'], canopy: ['#bbd2a4','#e4dfac','#c5dba5','#a0d4bd','#e4dea2'],
  crop: '#dbb453', sand: '#cfb384', shallow: '#69d3b6', channel: '#168ba6',
  skyLight: '#fff2d6', bounce: '#b7bd9a', sun: '#ffebca', haze: '#b4d2c8',
  flower: ['#fff0c8','#f2a13f','#e98485','#aaa7d3']
});

async function loadPaint(name,repeat=1) {
  const tex=await new T.TextureLoader().loadAsync(new URL(name+'.webp',import.meta.url).href);
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.repeat.setScalar(repeat);tex.anisotropy=4;return tex;
}

export async function paintBox() {
  const [leaves,tiles,stone,grass]=await Promise.all([loadPaint('foliage',2),loadPaint('shingle',1.45),loadPaint('masonry'),loadPaint('meadow')]);
  const matte=(settings={})=>new T.MeshLambertMaterial(settings);
  const canopy=matte({map:leaves,vertexColors:true});
  canopy.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 dab=texture2D(map,vMapUv).rgb;
      diffuseColor.rgb*=mix(vec3(.20,.36,.15),dab,.47);
    `);
  };
  const coolRoof=matte({map:tiles,side:T.DoubleSide});
  coolRoof.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 dab=texture2D(map,vMapUv).rgb;
      diffuseColor.rgb*=mix(vec3(.06,.13,.14),vec3(.32,.44,.42),dot(dab,vec3(.60,.30,.10)));
    `);
  };
  const terrain=matte({vertexColors:true,map:grass});
  // Retain distinct paths, contact shade and sand underneath the brushwork.
  terrain.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 stroke=texture2D(map,vMapUv).rgb;
      float brush=dot(stroke,vec3(.30,.58,.12));
      diffuseColor.rgb*=mix(vec3(.84),vec3(1.36),brush);
    `);
  };
  return {
    solid:matte(),wall:matte(),stone:matte({map:stone}),
    roof:matte({map:tiles,side:T.DoubleSide}),leaf:canopy,coolRoof,
    terrain,spray:matte({side:T.DoubleSide,vertexColors:true}),pane:matte({emissive:0x9a5322,emissiveIntensity:.23}),
    flag:matte({side:T.DoubleSide}),petal:matte({side:T.DoubleSide})
  };
}
