import {laneClearance,sidings} from '../paths021/lanes.js'
// world019/seasons.js
// LIVE WORLD ENGINE — MASTER-019B.2
// Complete 4-Season Visual Realization (Spring blossoms, Summer fireflies,
// Autumn falling leaves, Winter snowflakes + Positioned Festive Garlands with setMatrixAt/setColorAt).

import * as T from '../../foundation/vendor/three.module.min.js';
import { CARAVAN_ROUTES_019 } from './biomes.js';
import { expansionHeight019 } from './math.js';

const { sin, cos, PI } = Math;
const lcg = seed => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);

export function createSeasonController019(scene, U, { legacyHeightFn = null } = {}) {
  const air=scene.userData.atmosphere021c
  const seasonal=!!air?.seasonsEnabled
  const rand = lcg(19044);
  const group = new T.Group();
  group.name = 'world019-seasons';
  scene.add(group);

  const disposables = { geos: [], mats: [] };
  const dummy = new T.Object3D();
  const col = new T.Color();

  // 1. WINTER: Positioned Festive Garlands draped along all 7 Caravan Waystations (56 bulbs)
  const bulbGeo = new T.SphereGeometry(0.16, 6, 6);
  const bulbMat = new T.MeshBasicMaterial({ color: 0xffffff });
  disposables.geos.push(bulbGeo);
  disposables.mats.push(bulbMat);

  const garlandPositions = [];
  const festiveColors = [0xffd166, 0xff6b57, 0x70e8c8, 0xffb733];
  for (const route of CARAVAN_ROUTES_019) {
    const ws = route.waystation;
    if (!ws) continue;
    const wy = expansionHeight019(ws.x, ws.z, legacyHeightFn);
    for (let k = 0; k < 8; k++) {
      const f = k / 7 - 0.5;
      const [[x,z],[a,b]]=route.points
      const [X,Z]=sidings.find(q=>q.id==='turn_'+ws.id).points[0]
      const yaw=seasonal&&U?.roads021c?Math.atan2(X-ws.x,Z-ws.z):Math.atan2(a-x,b-z);
      const gx=ws.x+f*3.4*cos(yaw)+1.25*sin(yaw);
      const gz=ws.z-f*3.4*sin(yaw)+1.25*cos(yaw);
      const gy = wy + (seasonal&&U?.roads021c?2.42:2.55) - (1 - (f * 2) ** 2) * 0.35;
      garlandPositions.push({ x: gx, y: gy, z: gz, color: festiveColors[k % festiveColors.length] });
    }
  }
  const festive = new T.InstancedMesh(bulbGeo, bulbMat, garlandPositions.length);
  festive.name = 'world019-winter-garlands';
  garlandPositions.forEach((p, i) => {
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    festive.setMatrixAt(i, dummy.matrix);
    col.setHex(p.color);
    festive.setColorAt(i, col);
  });
  festive.instanceMatrix.needsUpdate = true;
  if (festive.instanceColor) festive.instanceColor.needsUpdate = true;
  festive.visible = false;
  group.add(festive);

  // 2. SPRING: Blooming Blossom Clusters (84 instances around waystations)
  const blossomGeo = new T.DodecahedronGeometry(0.24, 0);
  const blossomMat = new T.MeshLambertMaterial({ color: 0xffffff });
  disposables.geos.push(blossomGeo);
  disposables.mats.push(blossomMat);

  const blossomPalette = [0xffb7c5, 0xffe484, 0xd895b3, 0xfff5d6];
  const blossomCount = 84;
  const blossoms = new T.InstancedMesh(blossomGeo, blossomMat, blossomCount);
  blossoms.name = 'world019-spring-blossoms';
  let bIdx = 0;
  for (const route of CARAVAN_ROUTES_019) {
    const ws = route.waystation;
    if (!ws) continue;
    for (let k = 0; k < 12 && bIdx < blossomCount; k++) {
      const a = rand() * PI * 2, r = 4.6 + rand() * 5.0;
      const bx = ws.x + cos(a) * r, bz = ws.z + sin(a) * r;
      if(seasonal&&laneClearance(bx,bz)<.5)continue
      const by = expansionHeight019(bx, bz, legacyHeightFn) + 0.16;
      dummy.position.set(bx, by, bz);
      dummy.scale.setScalar(0.7 + rand() * 0.7);
      dummy.updateMatrix();
      blossoms.setMatrixAt(bIdx, dummy.matrix);
      col.setHex(blossomPalette[bIdx % blossomPalette.length]);
      blossoms.setColorAt(bIdx, col);
      bIdx++;
    }
  }
  blossoms.count=bIdx;blossoms.instanceMatrix.needsUpdate = true;
  if (blossoms.instanceColor) blossoms.instanceColor.needsUpdate = true;
  blossoms.visible = false;
  group.add(blossoms);

  // 3. Camera-Local Seasonal Particle Cloud (Spring petals / Summer fireflies / Autumn leaves / Winter snow)
  const particleCount = 120;
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (rand() - 0.5) * 44;
    pPos[i * 3 + 1] = rand() * 14;
    pPos[i * 3 + 2] = (rand() - 0.5) * 44;
  }
  const pGeo = new T.BufferGeometry();
  pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3));
  const pMat = new T.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0.8, depthWrite: false });
  const clock={value:0},climate={value:new T.Vector4(0,1,0,0)}
  if(seasonal){
    pMat.customProgramCacheKey=()=> 'windborne021c'
    pMat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{clock,climate,breeze:air.breeze})
      s.vertexShader='uniform float clock; uniform vec4 climate,breeze; varying float cycle;\n'+s.vertexShader
       .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float seed=fract(position.z*.38);
        float rate=.071+.037*seed;
        float fall=fract(position.y/14.-clock*rate);
        transformed.y=mix(14.*fall-3.,.97+sin(clock*.79+seed*79.)*.57,climate.y);
        transformed.xz+=breeze.xy*4.*(1.-fall)+vec2(sin(clock*.82+seed*82.),cos(clock*.59+position.x))*(1.+climate.z);
        cycle=clock*(1.9+seed)+position.x;
       `).replace('gl_PointSize = size;', 'gl_PointSize = size * (.30+.41*seed);')
      s.fragmentShader='uniform vec4 climate; varying float cycle;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 st=gl_PointCoord-.5;
        float theta=cos(cycle);
        st.x*=1.+(climate.z+climate.x)*abs(theta)*1.1;
        st.x+=climate.z*theta*st.y;
        diffuseColor.a*=1.-smoothstep(.15,.5,length(st));
        diffuseColor.rgb*=1.+climate.z*vec3(.11,.35,-.11)*theta;
        #include <opaque_fragment>
      `)
    }
  }
  disposables.geos.push(pGeo);
  disposables.mats.push(pMat);
  const particles = new T.Points(pGeo, pMat);
  particles.name = 'world019-season-particles';
  particles.frustumCulled = false;
  group.add(particles);

  function update(season, night = 0, eye = null,time=0,focus=null) {
    const spring = season?.spring ?? 0;
    const autumn = season?.autumn ?? 0;
    const snow = season?.snow ?? 0;

    const mode = snow > 0.35 ? 'winter' : autumn > 0.35 ? 'autumn' : spring > 0.35 ? 'spring' : 'summer';
    festive.visible = mode === 'winter';
    blossoms.visible = mode === 'spring';

    particles.visible=!!eye && (eye.position.x < -284.05 || eye.position.x>258.7 || eye.position.z < -159.25 || eye.position.z>460.2);
    if(seasonal){
      clock.value=time
      climate.value.set(spring,Math.max(0,1-spring-autumn-snow),autumn,snow)
      const close=!!eye&&!!focus&&eye.position.distanceTo(focus)<55
      particles.visible=close&&(mode==='summer'?night>.32:mode!=='winter'||particles.visible)
      if(close)particles.position.copy(focus)
    }else if (eye) {
      particles.position.set(eye.position.x, Math.max(0, eye.position.y - 6), eye.position.z);
    }
    if (mode === 'winter') {
      pMat.color.setHex(0xe8f4ff);
      pMat.opacity = 0.85;
    } else if (mode === 'autumn') {
      pMat.color.setHex(0xd98a36);
      pMat.opacity = 0.78;
    } else if (mode === 'summer') {
      pMat.color.setHex(0xffe066);
      pMat.opacity = 0.25 + night * 0.65;
    } else {
      pMat.color.setHex(0xffc9d9);
      pMat.opacity = 0.65;
    }

    if(seasonal&&mode==='summer')pMat.opacity*=Math.min(1,Math.max(0,(night-.32)/.43))
    return {
      mode,
      garlandCount: garlandPositions.length,
      blossomCount: bIdx,
      festiveVisible: festive.visible,
      blossomsVisible: blossoms.visible,
      particlesVisible: particles.visible
    };
  }

  function dispose() {
    group.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
    scene.remove(group);
    disposables.geos.forEach(g => g.dispose());
    disposables.mats.forEach(m => m.dispose());
  }

  return { update, dispose, garlandPositions };
}
