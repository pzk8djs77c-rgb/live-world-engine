"""Generate v170's entry and renderer. Leave 161 and its module graph intact."""
from pathlib import Path
import sys
src=Path(__file__).resolve().parents[1]/'preview/master-002'
def emit(old,new,edits):
 text=(src/old).read_text()
 for key,val in edits:
  assert text.count(key)==1,key
  text=text.replace(key,val)
 if '--check' in sys.argv:assert (src/new).read_text()==text,new
 else:(src/new).write_text(text)
emit('north-161.html','valley-170.html',[
 ('Лесная слобода · v0.16.1','Три долины · v0.17.0'),('v0.16.1 · 161','v0.17.0 · 170'),('сборка 161','сборка 170'),
 ('north-entry-161.js','valley-entry-170.js'),('north-161.html?view=forest-village&amp;metrics=1&amp;v=161','valley-170.html?view=forest-village&amp;v=170'),
 ('world-life-003.html?v=152','north-161.html?view=forest-village&amp;v=161'),('Открыть v152','Открыть v161'),
 ('</head>','<link rel="stylesheet" href="foundation/valley170/observer.css"></head>')])
src=src/'foundation'
emit('north-entry-161.js','valley-entry-170.js',[
 ('north-valley-161.js','valley-render-170.js'),('Поселение</summary>','Мир</summary>')])
emit('north-valley-161.js','valley-render-170.js',[
 ("./north/pilot-161.js","./valley170/districts.js"),
 ("import {sites}","import {observer} from './valley170/observer.js';\nimport {sites}"),
 ("root.append(controls);","root.append(controls);observer(root,controls);"),
 ("const extras=[","""const extras=[
    {name:'Часовая слобода',key:'clock',aim:[38,5.51,-63.08],angle:.27,pitch:.475,r:19.2},
    {name:'Мельничный луг',key:'mill',aim:[-26,3.8,53],angle:.34,pitch:.39,r:17},
    {name:'Крепостной двор',key:'keep',aim:[81,4.87,-11],angle:.27,pitch:.43,r:17},"""),
 ("destination[params.get('view')]","destination[params.get('view')||'clock']"),
 ('createPilot(scene,surface)','createPilot(scene,surface,materials)'),
 ('s.dayFraction,s.paused)','s.dayFraction,s.paused,t)'),
 ('paintSeason(season);','''paintSeason(season);
    // Warm highlights above a cool, softer skylight.
    sun.intensity*=1.13;hemi.intensity*=.91;
    hemi.groundColor.r*=.86;hemi.groundColor.b*=1.29;
    scene.fog.color.r*=.93;scene.fog.color.b*=1.09;''')])
