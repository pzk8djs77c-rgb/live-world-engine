import assert from 'node:assert/strict'
import {simulation020,flags020,habitatHeight} from '../../preview/master-002/golden/runtime020.js'
import {ground,BIOMES_019 as sites, CARAVAN_ROUTES_019 as roads,WORLD019_BOUNDS, circleIntersectsRect} from '../../preview/master-002/golden/world019/index.js'
import {spurs020} from '../../preview/master-002/golden/world019/biomes.js'
import {roads as original,trails,line} from '../../preview/master-002/golden/world255.js'
import {reserved} from '../../preview/master-002/golden/placement270.js'
import {personKey} from '../../preview/master-002/golden/intelligence259.adapter.js'
import {regionalPlan} from '../../preview/master-002/golden/regional-life255.js'
import {createIntelligence} from '../../preview/master-002/golden/society019/index.js'
import {createCreatureManager,CREATURE_FACTORIES} from '../../preview/master-002/golden/creatures019/index.js'

const flags=flags020(new URLSearchParams('world019=1&society019=1&creatures019=1&creatureart019=1'))
assert.ok(!Object.values(flags020(new URLSearchParams())).some(Boolean))
const outer=Object.values(sites).filter(s=>!s.protectedReference)
for(const a of outer)for(const b of outer)if(a!==b)assert.ok(Math.hypot(a.center[0]-b.center[0],a.center[1]-b.center[1])>a.radius+b.radius)
const old=[...original,...trails].flatMap(line)
let checks=0,maxGrade=0
for(const r of spurs020){
 if(r.legacy)assert.ok(old.some(([x,z])=>x===r.points[0][0]&&z===r.points[0][1]))
 for(let j=1;j<r.points.length;j++){
  const [a,b]=r.points[j-1],[x,z]=r.points[j],l=Math.hypot(x-a,z-b)
  let prev=ground(a,b)
  for(let n=0;n<=500;n++){
   const u=a+(x-a)*n/500,v=b+(z-b)*n/500,h=ground(u,v)
   assert.ok(h>.22 && !reserved(u,v,1.3))
   maxGrade=Math.max(maxGrade,Math.abs(h-prev)*500/l)
   prev=h;checks++
  }
 }
}
assert.ok(maxGrade<.55)
console.log({checks,maxGrade})
const people=Array.from({length:12},(_,id)=>({id,name:'p'+id,age:30,job:'плотник',home:id%6}))
people[1].parents=['p0']
const state={day:1,dayFraction:0,people,houses:6,farms:1,regional:[],weather:'Ясно'}
const env={index:1},world={actors:[],northResidents:[]}
const sim=simulation020(flags,state)
let restored,plan,meetings=0,samples=0
const ids=sim.manager.listCreatures()
const prev=new Map()
let returned=0,previousFlight=null
for(let tick=0;tick<7200;tick++){
 state.day=1+Math.floor(tick/240);state.dayFraction=tick%240/240
 if(tick%240===0)plan=regionalPlan(0,state,state.day,state.weather)
 world.actors=plan.sample(state.dayFraction)
 if(world.actors.some(a=>a.peer!=null && a.activity==='social'))meetings++
 const creatures=sim.frame(state,world,env)
 if(tick===0){
   const id=personKey(world.actors[0])
   assert.equal(sim.npc.onHelloClick(world.actors[0]).type,'FIRST_MEETING')
   const trust=sim.ai.getRelationship(id).trust
   sim.npc.onHelloClick(world.actors[0])
   assert.equal(sim.ai.getRelationship(id).trust,trust)
   assert.equal(sim.npc.onAnswerDoor(world,{region:0,i:99}).type,'EMPTY_HOUSE')
   assert.equal(sim.ai.getFamilySystem().isAncestorOf(id,personKey(world.actors[1])),true)
 }
 for(const c of creatures){
   if(c.kind==='dragon'){
     const d=sim.manager.getCreature(c.id)
     if(!d.inside||d.state==='exiting_cave')assert.ok(sim.manager.getActiveEvents().some(e=>e.type==='dragon_flight'))
     if(d.lastFlightAt!==previousFlight){
       assert.deepEqual(d.position,d.home)
       previousFlight=d.lastFlightAt
       returned++
     }
   }
   const {x,y,z}=c.position
   assert.equal(circleIntersectsRect(x,z,.3,WORLD019_BOUNDS.core),false)
   assert.ok(Number.isFinite(y)&&y>=ground(x,z)-.0001)
   const p=prev.get(c.id)
   if(p)assert.ok(Math.hypot(x-p.x,z-p.z)<=c.speed*.25+1e-6,c.id)
   prev.set(c.id,c.position);samples++
 }
 if(tick===3271){
   restored=simulation020(flags,state)
   restored.restore(sim.save(),state)
   assert.throws(()=>restored.restore(sim.save(),{...state,day:0}))
 }else if(restored)restored.frame(state,world,env)
}
assert.ok(meetings>0 && sim.ai.getSocialGraph()._edges.size>0)
assert.equal(sim.now(),sim.ai.getGameTime())
assert.equal(sim.now(),sim.manager.getGameTime())
assert.ok(sim.save()===restored.save(),'replay mismatch')
const log=sim.manager.getEventLog(500)
assert.ok(returned>=1&&returned<=3)
assert.equal(returned,log.filter(e=>e.type==='dragon_flight'&&e.action==='ended').length)
console.log({returned,samples,meetings,edges:sim.ai.getSocialGraph()._edges.size,stories:sim.ai.getStoryEngine().chronicle.length,
 starts:log.filter(e=>e.action==='started').length,ends:log.filter(e=>e.action==='ended').length,
 flights:log.filter(e=>e.type==='dragon_flight'&&e.action==='started').length,bytes:sim.save().length})
const kinds=Object.keys(CREATURE_FACTORIES)
for(const count of [50,100,250,500]){
 global.gc?.()
 const before=process.memoryUsage().heapUsed
 const ai=createIntelligence(),m=createCreatureManager({enabled:true})
 for(let i=0;i<count/2;i++){ai.registerNpc(i,{region:i%3});m.registerCreature(kinds[i%10],i)}
 const start=performance.now()
 for(let n=0;n<180;n++){ai.frame(1);m.frame(1)}
 const elapsed=performance.now()-start
 for(let i=0;i<count/2;i++){
  assert.ok(ai.getNpc(i).lastUpdatedAt>=179)
  assert.ok(m.getCreature(i).lastUpdatedAt>=179)
 }
 global.gc?.()
 const heap=process.memoryUsage().heapUsed
 ai._reset();m._reset()
 assert.equal(ai.listNpcs().length+m.listCreatures().length,0)
 global.gc?.()
 console.log({count,ms:Math.round(elapsed),heapDelta:heap-before,afterReset:process.memoryUsage().heapUsed-before})
}
