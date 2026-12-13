"""Reproduce the isolated preview from build 155 without editing the simulation."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]/'preview/master-002'
def emit(src,dst,edits):
    text=(root/src).read_text()
    for a,b in edits:
        if text.count(a)!=1: raise ValueError(a)
        text=text.replace(a,b)
    if '--check' in sys.argv:
        assert (root/dst).read_text()==text
    else: (root/dst).write_text(text)
emit('world-art-001a.html','north-160.html',[
 ('Северный лес · v0.15.5','Лесная слобода · v0.16.0'),('v0.15.5 · 155','v0.16.0 · 160'),
 ('сборка 155','сборка 160'),('world-art-001a.html?metrics=1&amp;v=155','north-160.html?view=forest-village&amp;v=160'),('world-life-005.html?v=154','world-life-003.html?v=152'),('Открыть v154','Открыть v152'),
 ('world-art-001a-entry.js','north-entry.js')])
root=root/'foundation'
emit('world-art-001a-entry.js','north-entry.js',[('world-art-001a-valley.js','north-valley.js')])
emit('world-art-001a-valley.js','north-valley.js',[
 ("import {createVillages,sites} from './world-art-001a-villages.js';","import {sites} from './world-art-001a-villages.js';\nimport {createPilot,reservePlot} from './north/pilot.js';"),
 ('const outerWorld=createOuterWorld(scene,materials,summer,inner);','const buildOuter=()=>createOuterWorld(scene,materials,summer,inner);const outerWorld=live?reservePlot(materials,buildOuter):buildOuter();'),
 ('const villages=live?createVillages(scene,surface):null;', 'const loading=live?createPilot(scene,surface):null;'),
 ('const camera=new T.PerspectiveCamera','const villages=await loading;\n  villages?.ground(materials.terrain);\n  const camera=new T.PerspectiveCamera'),
 ('const root=document.querySelector',"""const extras=[{name:'Лесная площадь',key:'square',aim:[38,4.61,-63.15],angle:.125,pitch:.31,r:10.15},
    {name:'У мастерской',key:'craft',aim:[42.55,4.06,-62],angle:1.12,pitch:.275,r:7.25}];
  if(live)cameraViews.splice(cameraViews.length-1,0,...extras);
  const root=document.querySelector"""),
 ('choose(Math.max(0,cameraViews','for(const site of extras)destination[site.key]=site.name;\n  choose(Math.max(0,cameraViews'),
 ('for(const site of sites){const o=', 'for(const site of [...sites,...extras]){const o='),
 ('villages(s.regional,season,camera,s.dayFraction)','villages(s.regional,season,camera,s.dayFraction,s.paused)'),
 ('neighborHouses:neighbors.houses','north:neighbors.north,dayFraction:s.dayFraction,neighborHouses:neighbors.houses')
])
