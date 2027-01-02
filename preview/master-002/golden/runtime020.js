import {sortie,duration} from './continuity/range.js'
// The colony calendar is authoritative. No RAF, intervals or storage writes here.
import {createIntelligence} from './society019/index.js'
import {createAdapter as bridge,personKey} from './intelligence259.adapter.js'
import {createCreatureManager,createAdapter,moonPhase} from './creatures019/index.js'
import {skyState} from './night256.js'
import {seasons} from '../foundation/seasons.js'
import {BIOMES_019 as sites,CARAVAN_ROUTES_019 as roads,WORLD019_BOUNDS,ground,mountWorld019} from './world019/index.js'

export const flags020=params=>Object.fromEntries(['world019','society019','creatures019','creatureart019'].map(k=>[k,params.get(k)==='1']))
const timeOf=s=>(s.day+s.dayFraction)*60
const nightAt=t=>skyState(t%60/60).night>.5
const [cx,cz]=sites.dragon_peaks.center
const {minX,minZ,maxX,maxZ}=WORLD019_BOUNDS.expanded
const point=([x,z])=>({x,z,y:ground(x,z)})
export function habitatHeight(x,z){
 // Surface of the conical treasure heap in the hollow cave.
 return ground(x,z)+Math.max(0,Math.min(1.85,(3.4-Math.hypot(x-cx,z-cz+9.5))*.67))
}
export function populate(manager,garrison){
 const [x,z]=sites.dragon_peaks.center
 const d=manager.registerCreature('dragon','mountain',{
   region:'dragon_peaks',home:{x,z:z-9.5,y:habitatHeight(x,z-9.5)},caveEntrance:point([x,z+8])})
 d.direction=Math.PI/2
 // The clear centre lines of the last road segments are reserved before scatter.
 function group(region,kind,n,length,extra={}){
   const path=roads.find(r=>r.target===region).points
   const [a,b]=path.at(-1),[u,v]=path.at(-2),dist=Math.hypot(u-a,v-b)
   const at=t=>point([a+t*(u-a)/dist,b+t*(v-b)/dist])
   const corridor=[at(.5),at(Math.min(length,dist-1))]
   for(let i=0;i<n;i++){
     const home=at(1+i*(length-2)/n)
     manager.registerCreature(kind,kind+i,{region,home,corridor,patrolRoute:i%2?[...corridor].reverse():corridor,
      grave:home,tower:corridor[0],graveyard:corridor[1],...extra})

   }
 }
 if(garrison)garrison.register(manager)
 else group('castle_highlands','knight',4,24)
 for(let i=0;i<3;i++){
   const home=point([445+i*3,674-i*1.6]),tower=point([449,677])
   manager.registerCreature('mage','mage'+i,{home,tower,region:'mage_spire',corridor:[home,tower]}).inside=false
 }
 group('werewolf_hollow','werewolf',2,16)
 const door=point([460,65]),gate=point([460,81])
 manager.registerCreature('vampire','vampire0',{home:door,region:'vampire_manor',corridor:[door,gate],graveyard:gate})
 // Radial paths start in front of actual gravestones 1–5, clear of the crypt.
 for(let i=1;i<=5;i++){
   const a=i*Math.PI/7
   const radial=r=>point([420+9.5*Math.cos(a)*r,-275+8.2*Math.sin(a)*r])
   const grave=radial(.87)
   manager.registerCreature('undead','undead'+i,{grave,region:'old_graveyard',corridor:[grave,radial(.24)],traits:{restlessness:.85}})
 }
 const [a,b]=sites.magic_forest.innerTrails[0].points.slice(-2).map(point)
 let n=0
 for(const [kind,count] of [['forest_spirit',5],['fairy_animal',2],['hidden_creature',1],['firefly',12]]){
  for(let i=0;i<count;i++){
   const t=(n++*7%20+.5)/20
   const home=point([b.x+(a.x-b.x)*t,b.z+(a.z-b.z)*t])
   manager.registerCreature(kind,kind+i,{home,region:'magic_forest',corridor:[a,b]})
  }
 }
}

function bindResidents(ai,s,w,refresh){
 const people=[...w.northResidents,...w.actors.filter(a=>a.region!=null && a.region!==1 && a.homeLot!=null)]
 const keys=new Set()
 for(const a of people){
   const key=personKey(a)
   keys.add(key)
   if(!ai.hasNpc(key))ai.registerNpc(key,{region:a.region})
   const activity=a.stage==='sleep'||a.inside&&nightAt(timeOf(s))?'sleep':a.stage==='eat'?'eat':a.activity??'idle'
   ai.syncFromPlanner(key,{activity,region:a.region,needs:a.needs})
 }
 if(refresh){
   ai.pruneNpcs(keys)
   const family=ai.getFamilySystem()
   for(const data of [{...s,region:0},...s.regional]){
     const names=new Map()
     for(const p of data.people??[]){
       const id=personKey({id:p.id,region:data.region})
       if(keys.has(id))names.set(p.name,names.has(p.name)?null:id)
     }
     for(const p of data.people??[]){
       const id=names.get(p.name)
       if(!id)continue
       for(const name of p.parents??[])if(names.get(name))family.addChild(names.get(name),id)
       if(p.partner && names.get(p.partner)) family.setSpouse(id,names.get(p.partner))
     }
   }
 }
 for(const a of people)if(a.activity==='social'&&a.peer!=null&&!a.inside){
   const other=personKey({region:a.region,id:a.peer})
   ai.observe(personKey(a),{type:'NPC_INTERACTION',other})
 }
}

export function simulation020(flags,s,garrison=null){
 let cursor=Math.floor(timeOf(s)*4+1e-8)/4, day=null, snapshots=[]
 const calendar={now:()=>cursor}
 const ai=flags.society019?createIntelligence({calendar,plannerOwnsActivity:true}):null
 const opts={sortie:flags.patrol?{at:sortie,duration,force:flags.patrol==='force'}:null,knightRoutine:garrison?.advance,enabled:true,calendar,surfaceHeightProvider:habitatHeight,isNightAt:nightAt}
 const manager=flags.creatures019?createCreatureManager(opts):null
 const adapter=manager&&createAdapter(manager)
 const npc=ai&&bridge(ai)
 if(manager){populate(manager,garrison);snapshots=adapter.getVisualSnapshot()}
 function frame(s,w,season,playerPosition=null,profile=null){
   let stamp=profile?performance.now():0
   const end=Math.floor(timeOf(s)*4+1e-8)/4
   if(end<cursor)throw Error('020 calendar reversed')
   const ctx={season:seasons[season.index],weather:s.weather==='Буря'?'storm':'clear',playerPosition}
   if(ai&&(end>cursor||day!==s.day))bindResidents(ai,s,w,day!==s.day)
   day=s.day
   if(profile)profile.society=performance.now()-stamp
   const before=cursor
   for(let n=0;n<16&&cursor<end;n++){
     cursor+=.25
     ctx.night=nightAt(cursor)
     if(profile)stamp=performance.now()
     ai?.stepFromCalendar(ctx)
     if(profile)profile.society+=performance.now()-stamp
     manager?.stepFromCalendar(ctx)
   }
   if(adapter&&cursor!==before)snapshots=adapter.getVisualSnapshot()
   npc?.setNight(nightAt(cursor))
   return snapshots
 }
 function save(){
   return JSON.stringify({schema:20,cursor,day,ai:ai?.serialize(),creatures:manager?.serialize()})
 }
 function restore(json,state){
   const v=JSON.parse(json)
   if(v.schema!==20||v.cursor!==Math.floor(timeOf(state)*4+1e-8)/4||!!ai!==!!v.ai||!!manager!==!!v.creatures)throw Error('020 mismatched calendar or modules')
   // Validate both snapshots before changing either live simulation.
   for(const [payload,factory] of [[v.ai,()=>createIntelligence()],[v.creatures,()=>createCreatureManager({...opts,calendar:null})]])if(payload){
     const test=factory()
     test.deserialize(payload)
     if(test.getGameTime()!==v.cursor)throw Error('020 invalid clock')
   }
   // Both live modules read calendar.now() during deserialize. After independent
   // validation align their shared clock even on a fresh page at a different day.
   cursor=v.cursor
   if(ai)ai.deserialize(v.ai)
   if(manager){manager.deserialize(v.creatures);snapshots=adapter.getVisualSnapshot()}
   day=v.day
 }
 return {ai,npc,manager,frame,save,restore,now:()=>cursor,dispose:()=>adapter?.dispose()}
}

export async function mount020(params,scene,root,read,picker,presets){
 const flags=flags020(params)
 const enhanced=params.get('lair021')==='1'&&flags.world019&&flags.creatures019&&flags.creatureart019
 const castle021=params.get('castle021')==='1'&&flags.world019&&flags.creatures019&&flags.creatureart019
 const roaming=(castle021||enhanced)&&params.get('paths021')!=='0'
 const continuity=roaming&&params.get('continuity021c')!=='0'
 const throttle=continuity&&params.get('actors021c')!=='0'
 const nature021c=continuity&&params.get('nature021c')!=='0'
 const portrait=continuity&&params.get('cards021c')!=='0'?await import('./paths021/portraits.js'):null
 if(continuity&&enhanced&&params.get('reactions021c')!=='0'&&params.get('patrol021c')!=='0')flags.patrol=params.get('patrol021c')==='1'?'force':true
 const sim=simulation020(flags,read(),castle021?await import('./castle021/roster.js'):null)
 const outer=flags.world019?mountWorld019(scene,{lair021:enhanced,castle021,roaming,nature021c,roads021c:continuity&&params.get('roads021c')!=='0'}):null
 const camera=outer?{floor:ground,raise:(x,z)=>{
   if(picker.value==='hoard')return 1.08
   if(picker.value==='mage_spire')return 8
   if(picker.value==='castle_highlands')return 3.4
   return 0
 },limits:[minX,minZ,maxX,maxZ]}:{}
 if(outer){
   const add=(id,name,pose)=>{presets[id]=pose;picker.add(new Option(name,id))}
   for(const b of Object.values(sites))if(!b.protectedReference){
     add(b.id,b.id==='mage_spire'?'Башня магов · нагорье':b.name,[...b.center,b.id==='castle_highlands'?54:b.id==='mage_spire'?43:35,b.id==='castle_highlands'?1.31:.32,b.id==='magic_forest'?.94:.55])
   }
   if(roaming)presets.vampire_manor=[460,57,38,.22,.46]
   add('hoard',enhanced?'Вход в логово':'Сокровища дракона',enhanced?[cx,cz+8,31,.1,.24]:[cx,cz-8.8,10.6,.18,.17])
   add('watch','Рыцарский дозор',[-427,129,19,1.3,.5])
   add('forest-path','Тропа духов',[-441,-343,14,1.12,.51])
   add('manor-gate','Ворота особняка',[460,68,17,.15,.46])
   add('wolf-trail','Следы оборотней',[43,-348,18,.1,.59])
   add('crossing','Стоянка караванов',[-378,128,19,.4,.6])
 }
 // A renderer never creates its own creatures. In the absence of the ring the
 // off-map simulation remains available for diagnostics without ghost models.
 let navigation
 if(roaming){
  const {travel,barrier}=await import('./paths021/navigation.js')
  camera.maxRange=continuity&&params.get('camera021c')!=='0'?184:144
  camera.prefetch=target=>scene.userData.previewTarget=target
  camera.barrierAt=(x,z)=>barrier(x,z,enhanced,castle021)
  navigation=travel(root,picker,presets,enhanced,castle021)
 }
 const art=outer&&flags.creatureart019&&sim.manager?
   (await import('./creatureart019/index.js')).createCreatureArt019(scene):null
 const life=continuity&&params.get('life021c')!=='0'?await (await import('./continuity/wayside.js')).countryside(scene):null
 const winter=continuity&&params.get('winter021c')!=='0'?(await import('./continuity/winter.js')).festival(scene):null
 const spatial=continuity&&art&&params.get('sound021c')!=='0'?(await import('./continuity/spatial.js')).soundscape(art.audio):null
 const sound=root.querySelector('.mix button')
 const lair=enhanced?(await import('./lair021/visit.js')).visit(scene,root,picker,sound,sim.manager):null
 const fortress=castle021?(await import('./castle021/castle.js')).castle(scene,root,picker,presets):null
 function unlock(){if(sound?.getAttribute('aria-pressed')==='true')art?.audio.unlock()}
 if(art)root.addEventListener('click',unlock)
 let stats={},lastTime=null,player=null,observed=[]
 function update(s,w,season,night,eye,focus,dt,profile){
  if(throttle)scene.userData.cameraEye=eye.position
   let stamp=profile?performance.now():0
   const seconds=timeOf(s)
   if(player&&seconds>=player.until)player=null
   const poses=sim.frame(s,w,season,lair?.position()??player?.position,profile)
   if(profile)profile.animals=Math.max(0,performance.now()-stamp-profile.society)
   const terrain=outer?.update(eye,season,seconds,night,focus,s.weather==='Буря')
   if(profile){
    profile.terrain+=terrain?.terrainMs??0
    profile.groves+=terrain?.groveMs??0
    stamp=performance.now()
   }
   if(art)art.audio.creatureVolume=scene.userData.quality021c?.creatures??1
   if(art)art.audio.muted=s.paused||sound?.getAttribute('aria-pressed')!=='true'
   const visual=art?.update((lair||fortress)?poses.filter(p=>(!lair||p.kind!=='dragon')&&(!fortress||p.kind!=='knight')):poses,eye,seconds===lastTime?0:dt,seconds)
   if(profile){profile.animation+=performance.now()-stamp;stamp=performance.now()}
   const cavern=lair?.update(poses.find(p=>p.kind==='dragon'),s,dt,night,eye,art.audio)

   if(profile){profile.dragon=performance.now()-stamp;stamp=performance.now()}
   const ways=life?.update(s,w,season,night,eye,focus,poses,cavern?.actor)
   if(profile)profile.animals+=performance.now()-stamp
   const watch=ways?.responses
   const fort=fortress?.update(s,watch?.size?poses.map(p=>watch.has(p.id)?{...p,notice:watch.get(p.id)}:p):poses,night,season,eye,dt,art.audio)
   if(continuity){
    observed=portrait?portrait.roster(poses,w.actors,sim.manager,cavern?.actor):poses.filter(p=>!p.inside&&(p.kind==='knight'||p.kind==='dragon'||p.kind==='mage')).map(p=>{
     const flight=p.kind==='dragon'&&cavern?.actor
     return {id:p.id,kind:p.kind,name:p.kind==='dragon'?'Дракон':p.kind==='knight'?'Рыцарь':'Маг',
      x:flight?485+flight.x:p.position.x,z:flight?-405+flight.z:p.position.z,
      y:flight?19.5+flight.y:p.position.y,state:p.state,hidden:p.kind==='dragon'&&!['taking_off','flying','landing'].includes(p.state)}
    })
    if(ways)observed.push(...ways.markers)
    if(watch?.size)for(const p of observed)if(watch.has(p.id))p.activity=watch.get(p.id).caption
   }
   winter?.update(s,season,night,eye,focus,observed)
   spatial?.update(s,season,night,eye,focus,observed)
   lastTime=seconds
   stats={reactions:watch?[...watch.keys()]:[],time:sim.now(),phase:moonPhase(sim.now()),residents:sim.ai?.listNpcs().length,
     activeCreatures:poses.reduce((n,p)=>n+Number(!p.inside&&p.visible!==false),0),creatures:poses.length,events:sim.manager?.getActiveEvents(),terrain,visual,...(fortress?{fort}:{}),...(lair?{lair:cavern}:{} )}
 }
 function tap(ray){
   if(!art)return
   for(const h of ray.intersectObjects(art.rootGroup.children,true)){
     let o=h.object
     while(o&&o.visible&&o.parent!==art.rootGroup)o=o.parent
     if(!o?.visible||o.userData.creatureId==null)continue
     const id=o.userData.creatureId
     player={position:{x:o.position.x,z:o.position.z},until:timeOf(read())+5}
     const greeted=sim.manager.interact(id)
     return {id,greeted,count:sim.manager.getCreature(id).memory.player.encounters}
   }
 }
 scene.userData.creatureTap=tap
 const api={
   save:()=>JSON.stringify({simulation:sim.save(),player}),
   restore:value=>{
     const sidecar=JSON.parse(value)
     sim.restore(sidecar.simulation,read())
     player=sidecar.player
   },
   // The HUD refreshes every 600 ms. Score arrivals from the rendered frame.
   travelSample:()=>({cave:stats.lair?.progress??null,dragon:stats.lair?.state??null,fortress:!!stats.fort?.ready}),
   inspect:()=>structuredClone(stats)
 }
 window.liveWorld020=api
 window.addEventListener('pagehide',e=>{
   if(e.persisted)return
   root.removeEventListener('click',unlock)
   delete window.liveWorld020
   delete scene.userData.creatureTap
   winter?.dispose();spatial?.dispose();life?.dispose();navigation?.dispose();fortress?.dispose();lair?.dispose();sim.dispose();art?.dispose();outer?.dispose()
 })
 return {camera,markers:()=>observed,travel:navigation?.frame,lair,fortress,moon:flags.creatures019,phase:()=>moonPhase(sim.now()),npc:sim.npc,update,outer:!!outer}
}
