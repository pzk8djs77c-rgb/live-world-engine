"""Generate an isolated scene shell and bridge on top of branch build 171."""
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
emit('valley-170.html','hearth-180.html',[
 ('Три долины · v0.17.0','Площадь у огня · v0.18.0'),('v0.17.0 · 170','v0.18.0 · 180'),('сборка 170','сборка 180'),
 ('valley-entry-170.js','hearth-entry-180.js'),('valley-170.html?view=forest-village&amp;v=170','hearth-180.html?view=hearth&amp;v=180')])
src=src/'foundation'
emit('valley-entry-170.js','hearth-entry-180.js',[
 ('valley-render-170.js','hearth-render-180.js'),('v0.17.1-dev · 171','v0.18.0 · 180'),('v0.17.1-dev','v0.18.0')])
emit('valley-render-170.js','hearth-render-180.js',[
 ("./valley170/districts.js","./life180/districts.js"),
 ("const extras=[","""const extras=[
    {name:'Площадь у огня',key:'hearth',aim:[37.65,4.14,-55.61],angle:-.175,pitch:.345,r:7.03},
    {name:'Дровяной двор',key:'logs',aim:[33,3.8,-62],angle:-.396,pitch:.71,r:7.1},"""),
 ("destination[params.get('view')||'clock']","destination[params.get('view')||'hearth']"),
 ('for(const site of [...sites,...extras])','for(const site of [...extras,...sites])'),
 ('  batch.flush();','''  // The original ridge of pines extends into the new south camera lane.
  if(live)for(const bucket of batch.buckets.values())if(bucket.shape==='fir'){
    bucket.instances=bucket.instances.filter(([m])=>!sites.some(site=>{
      const x=m.elements[12]-site.x,z=m.elements[14]-site.z;
      return z>4&&z<18&&Math.abs(x)<6;
    }));
  }
  batch.flush();'''),
 ('const pose=navigation.pose(config,portrait);','''const close=config.key==='hearth'||config.key==='logs';
    const fov=close?(portrait?40:29):(portrait?49:camera.aspect<1.4?42:36);
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    const pose=navigation.pose(config,portrait&&!close);'''),
 ('s.dayFraction,s.paused,t)','s.dayFraction,s.paused,t,s)')])
emit('valley170/districts.js','life180/districts.js',[

 ('Math.hypot(x,z)<10 || z>4','Math.hypot(x,z)<10 || z>5&&z<19&&Math.abs(x)<6 || x< -5&&x> -13&&z> -2&&z<10 || z>4'),
 ("'./cottages.js'","'./homes.js'"),
 ("'./brush.js'","'../valley170/brush.js'"),
 ("'./paving.js'","'../valley170/paving.js'"),
 ("import {actors}", "import {court} from './court.js';\nimport {actors}"),
 ('   const cast=actors(root,rig.Farmer,floor,rig.FarmerLOD);','''   const set=court(root,paint,floor,site.region);
   const cast=actors(root,rig.Farmer,floor,rig.FarmerLOD,set);'''),
 ('return {site,root,houses,cast,bounds}', 'return {site,root,houses,cast,bounds,set}'),
 ('fraction,paused,t){','fraction,paused,t,world){'),
 ('a.cast.bind(a.plan.visible)','a.cast.bind(a.plan.visible,data,world)'),
 ('a.dist:99,paused,result);','a.dist:99,paused,result,world);')])

emit('valley170/cottages.js','life180/homes.js',[
 ("'./fauna.js'","'../valley170/fauna.js'"),
 ("'./highstreet.js'","'../valley170/highstreet.js'")])
emit('valley170/garden.js','life180/garden.js',[
 ("'./brush.js'","'../valley170/brush.js'"),
 ('[-5.7,3.45,3.12]','[-7.95,4.7,3.12]'),
 ('[-7.42,.95,3.1]','[-8.75,-1.62,3.1]'),
 ('tree(x,z,2.8+rnd()', 'tree(x< -4&&z>0&&z<10?x-4:x,z,2.8+rnd()'),
 ('r=7.8+rnd()*4.6','r=(cos(a)>.85?11:7.8)+rnd()*4.6')])
