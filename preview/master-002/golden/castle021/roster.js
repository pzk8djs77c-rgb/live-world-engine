// The manager owns all position, schedule and route state. Nodes use local
// metres (x, z, elevation). Only the highlands knight updater traverses them.
import {xyz,V,local,pi} from './stone.js'
import {road} from './rise.js'
const nodes={
 gate:[.94,14.33,.08,0],relief:[-.91,13.43,.08,0],entry:[0,11.31,.04],cross:[0,7.77],court:[0,2.56],
 range:[3.13,5.67],shoot:[6.97,6.18,0,pi],east:[9.55,5.25],pell:[10.61,6.64,0,pi/2],
 irons:[5.51,4.35],lane:[5.36,1.12],forge:[7.34,-1.69],anvil:[7.72,-4.21,0,1.06],
 west:[-2.37,3.04],talk1:[-2.42,5.33,0,0],talk2:[-2.45,6.51,0,pi],mess:[-3.66,4.76,0,-pi/2],
 around:[-5.67,2.95],gap:[-6.12,1.65],walk:[-7.7,1.686],door:[-7.69,5.57,0,-pi/2],stable:[-7.63,-1.07],turn:[-6.71,-1.55],feed:[-6.64,-3.23,0,-pi/2],
 base:[-14.34,1.58],landing:[-14.34,-6.84,4.78],wall:[-16.05,-6.87,4.78],north:[-16.05,-9.41,4.78,-pi/2],south:[-16.05,9.12,4.78,-pi/2],
 bridge:[0,18,.081]
}
const edges={}
function chain(...names){
 names.forEach((v,i)=>{edges[v]??=[];if(i){edges[v].push(names[i-1]);edges[names[i-1]].push(v)}})
}
chain('gate','entry','cross','court','west','around','gap','walk','base','landing','wall','south')
chain('north','wall');chain('entry','relief');chain('cross','range','shoot','east','pell')
chain('court','range','irons','lane','forge','anvil')
chain('west','talk1','talk2','cross');chain('west','mess')
chain('door','walk','stable','turn','feed')
chain('gate','bridge');chain('relief','bridge')
let prev='bridge'
for(let j=0;j<=16;j++){
 const p=road.getPointAt(.86-.028*j),key='trail'+j
 nodes[key]=[p.x,p.z,p.y+.055];chain(prev,key);prev=key
}
const pos=k=>{const [x,z,y=0]=nodes[k];return xyz(x,y,z)}
function route(from,to){
 const queue=[[from]],seen=new Set([from])
 for(const path of queue){
  const k=path.at(-1)
  if(k===to)return path.slice(1)
  for(const n of edges[k])if(!seen.has(n)){seen.add(n);queue.push([...path,n])}
 }
 throw Error('Disconnected garrison walk')
}
const jobs={gate:'guarding',relief:'guarding',north:'watching',south:'watching',talk1:'talking',talk2:'talking',mess:'eating',door:'sleeping',feed:'feeding',anvil:'smithing',shoot:'shooting',pell:'training',trail16:'scouting',trail14:'scouting'}
function order(c,now,night){
 const i=+c.id.at(-1),d=Math.floor(now/60),h=now%60
 if(d%5===3&&i>=2&&h>4&&h<32)return i===2?'trail16':'trail14'
 const duty=(d+2)%3
 if(i===(d+2)%3&&h<9&&d>1&&(c.station==='gate'||c.station==='relief'))return c.station
 if(i===d%3)return d%2?'gate':'relief'
 if(night){
  if(i===duty)return c.sentry||'south'
  return 'door'
 }
 if(i===3)return h<19?'shoot':h<26?'talk2':'mess'
 if(i===duty)return h<15?'anvil':h<24?'talk1':c.sentry||'south'
 if(h<14.4)return 'pell'
 if(h<22.6)return 'mess'
 return 'feed'
}
export function register(manager){
 const now=manager.getGameTime()
 for(let i=0;i<4;i++){
  const id='knight'+i,site=order({id},now,now%60>31.37&&now%60<58.61)
  const c=manager.registerCreature('knight',id,{region:'castle_highlands',home:{...pos(site)}})
  c.station=site;c.route=[];c.direction=nodes[site][3]||0;c.state=jobs[site];c.inside=site==='door'
 }
}
export function advance(c,now,dt,ctx){
 const night=ctx.night
 c.shift=night?'night':'day'
 // A snapshot from before the optional route module retains its position.
 if(!c.station){
  c.station='entry'
  c.route=[Object.keys(nodes).sort((a,b)=>pos(a).distanceTo(c.position)-pos(b).distanceTo(c.position))[0]]
 }
 if(c.station==='south'||c.station==='north'){
  if(c.state==='watching'&&!c.route.length&&now-c.stateSince>2.65)c.sentry=c.station==='south'?'north':'south'
 }
 const target=order(c,now,night)
 if(target!==c.goal||!c.route.length&&c.station!==target){
  c.goal=target
  const next=c.route[0]
  c.route=next?[next,...route(next,target)]:route(c.station,target)
 }
 const prev=V().copy(c.position),p=prev.clone(),i=+c.id.at(-1)
 let left=dt*(1.68+.043*i)
 while(c.route.length&&left>0){
  const q=pos(c.route[0]),dist=p.distanceTo(q)
  if(dist>left){p.lerp(q,left/dist);break}
  p.copy(q);left-=dist;c.station=c.route.shift()
 }
 c.position={...p}
 c.velocity={x:(p.x-prev.x)/dt,z:(p.z-prev.z)/dt}
 const moving=prev.distanceTo(p)>.001
 if(moving)c.direction=Math.atan2(prev.z-p.z,p.x-prev.x)
 else c.direction=nodes[c.station][3]??c.direction
 const job=moving?'patrolling':jobs[c.station]||'watching'
 if(job!==c.state)c.stateSince=now
 c.state=job;c.inside=job==='sleeping'
}
