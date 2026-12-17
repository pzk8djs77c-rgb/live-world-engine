"""Generate isolated 220 entry points from the versioned 212 sources."""
from pathlib import Path
base=Path(__file__).resolve().parents[2]/'preview/master-002'
foundation=base/'foundation'
def changes(source,target,pairs):
    text=source.read_text()
    for before,after in pairs:
        assert text.count(before)==1, before
        text=text.replace(before,after)
    target.write_text(text)
changes(base/'hearth-180.html',base/'hearth-220.html',[
 ('v0.18.0</title>', 'v0.22.0</title>'),('v0.18.0 · 180','v0.22.0 · 220'),
 ('сборка 180','сборка 220'), ('hearth-180.html?view=hearth&amp;v=180','hearth-220.html?view=hearth&amp;v=220'),
 ('hearth-entry-180.js','hearth-entry-220.js'),
 ('DAY_MS=30000','DAY_MS=60000'),('makeTerrain();load();update();draw(0);', '''makeTerrain();load();if(valleyMode&&new URLSearchParams(location.search).get("start")==="morning"){acc=DAY_MS*.104;visualTime=acc}update();draw(0);''')
])
changes(foundation/'hearth-entry-180.js',foundation/'hearth-entry-220.js',[
 ('v0.21.2-dev · 212','v0.22.0 · 220'),('Жизнь деревни · v0.21.2-dev','Северный лес · v0.22.0'),('hearth-render-212','hearth-render-220')])
changes(foundation/'hearth-render-212.js',foundation/'hearth-render-220.js',[
 ('root.append(controls);observer(root,controls);', '''root.append(controls);observer(root,controls);
  if(live&&residentSelect){
    const select=document.createElement('select');
    select.setAttribute('aria-label','Жители Северного леса');
    select.style.cssText='max-width:min(32vw,155px);height:44px;font:600 13px system-ui;color:#fff4dc;background:#102b2bd9;border:1px solid #fff4d452;border-radius:22px;padding:0 10px';
    const nav=root.querySelector('nav');
    nav.insertBefore(select,nav.querySelector('.lens'));
    select.onchange=()=>{
      residentSelect.value=select.value==='free'?'':select.value;
      residentSelect.onchange();
      select.value='';
    };
    root.northPicker=select;
  }'''),
 ('life212/districts','life220/districts'),
 ('createPilot(scene,surface,materials)','createPilot(scene,surface,materials,params.has("metrics"))'),
 ('+observed.place+\' · \'+observed.activity;', '''+observed.place+' · '+observed.activity+(observed.mood?' · '+observed.mood:'');'''),
 ("const fov=observed?(portrait?31:26)", "const fov=observed?(observed.region===1?(portrait?20:19):(portrait?31:26))"),
 ("angle:.38,pitch:.68,r:7.3","angle:.38,pitch:observed.region===1?.36:.68,r:7.3"),
 ("residentSelect.value=residentKey;", """if(root.northPicker){
        const list=residentRoster.filter(p=>p.region===1);
        root.northPicker.replaceChildren(new Option('Жители',''),new Option('Вернуться к виду','free'),
          ...list.map(p=>new Option(p.name+' · '+p.job,p.key)));
      }
      if(!residentKey&&first&&params.has('follow')){
        const key='1:'+params.get('follow');
        if(residentRoster.some(p=>p.key===key)){residentKey=key;snapView=true}
      }
      residentSelect.value=residentKey;"""),
 ("' · общаются '+n.social","' · отдыхают или общаются '+n.social"),
])
changes(foundation/'life212/districts.js',foundation/'life220/districts.js',[
 ("import {hamlet} from './homes.js';","import {hamlet} from '../life212/homes.js';\nimport {players} from './players.js';"),
 ('createPilot(scene,ground,materials)','createPilot(scene,ground,materials,metrics)'),
 ('const cast=actors(', 'const cast=site.region===1?players(root,floor,set,metrics):actors('),
 ('a.day!==world.day){a.data=data;', 'a.day!==world.day||a.weather!==world.weather){a.weather=world.weather;a.data=data;'),
 ('if(q)return observationPoint(q.person,q.pose,a.site,a.floor,s.snow);',"""if(q){
       const point=observationPoint(q.person,q.pose,a.site,a.floor,s.snow);
       if(point&&q.pose.needs){
         const {hunger,fatigue,company}=q.pose.needs;
         point.activity=q.pose.caption;
         point.mood=hunger>.78?'хочет есть':fatigue>.71?'усталость':company>.75?'ищет компанию':'';
       }
       return point;
     }""")
])
