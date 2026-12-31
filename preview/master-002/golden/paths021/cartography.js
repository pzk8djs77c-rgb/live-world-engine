// North-up map. All paths, houses, decks and water are in presentation metres.
// Terrain symbols are generalized from the elevation and forest-density fields.
// One cached raster, independent of the WebGL context and simulation loop.
import {world,local,roads,trails} from '../world255.js'
import {shore} from '../expanse255.js'
import {floor,waterLevel,deckSegments,extent} from '../terrain255.js'
import {districts270,roundBends} from '../placement270.js'
import {approaches} from '../parchment256.js'
import {ground} from '../world019/lattice020.js'
import {WORLD019_BOUNDS as bounds,BIOMES_019 as sites,CARAVAN_ROUTES_019 as routes} from '../world019/biomes.js'
import {network,samples} from './roads.js'
import {road} from '../castle021/rise.js'
import {rng,xyz} from '../castle021/stone.js'

const {min,max,sin,cos,hypot,PI}=Math,tau=PI*2
const {minX,maxX,minZ,maxZ}=bounds.expanded,W=1800,H=2000,k=W/(maxX-minX)
const ink='#4c2b1f',ivory='#ffedbd',red='#b54a30',blue='#356173',gold='#ecb74a'
function nib(c,fill,stroke,width=1){
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function pen(c){
 return (d,fill,stroke=ink,w=1.6)=>{
  const path=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(path)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(path)}
 }
}
function dot(c,x,z,r,col){
 c.fillStyle=col;c.beginPath();c.arc(x,z,r,0,tau);c.fill()
}
function pine(c,x,z,h,v){
 c.save();c.translate(x,z);c.scale(h,h)
 c.beginPath();c.moveTo(0,.01);c.lineTo(0,-.52);nib(c,null,'#694423',.087)
 c.beginPath();c.moveTo(0,-1);c.lineTo(-.25,-.61);c.lineTo(-.16,-.63)
 c.lineTo(-.34,-.36);c.lineTo(-.21,-.39);c.lineTo(-.43,-.11)
 c.quadraticCurveTo(0,-.03,.39,-.14);c.lineTo(.18,-.42);c.lineTo(.3,-.39)
 c.lineTo(.12,-.64);c.lineTo(.21,-.62);c.closePath()
 nib(c,v>.7?'#596a43':v>.4?'#76804f':'#8c8f55','#4d5033',.055)
 c.beginPath();c.moveTo(0,-.91);c.lineTo(-.14,-.67);c.lineTo(-.08,-.68)
 c.lineTo(-.23,-.44);c.lineTo(-.1,-.48);c.lineTo(-.297,-.21);c.lineTo(-.04,-.32)
 nib(c,'#f9d69491')
 c.restore()
}
const ridge=[
 ['M-29 0L-21 -8L-18 -9L-8 -22L-6 -21L-1 -31L7 -21L9 -21L19 -7L23 -6L31 1Q19 -4 13 -3L8 -5L-4 -1L-14 -4L-24 0','#e3bc76','#785734',1.25],
 ['M-2 -30L6 -16L3 -17L11 -6L18 -4L27 -1L8 -22L7 -21','#95714a',null],
 ['M-2 -30L-9 -19L-5 -21L-10 -12L-3 -17L-2 -15L1 -22L7 -18','#fff0c4',null],
 ['M-7 -18L-18 -8M-5 -16L-13 -6M3 -12L9 -6M8 -14L13 -8M-4 -10L-7 -5M1 -15L6 -7M-22 0L-19 -2',null,'#84552f',.94]
]
function peak(c,x,z,h){
 c.save();c.translate(x,z);c.scale(h/31,h/31)
 const p=pen(c);for(const row of ridge)p(...row)
 c.restore()
}
// Clip exactly at the rendered water level. The bank function rejects the
// vast majority of dry terrain before looking up any lattice elevations.
function waterways(c){
 const [x0,z0,x1,z1]=extent
 c.save();c.beginPath()
 const start=Math.floor(x0),end=Math.ceil(x1)
 for(let z=Math.ceil(z0);z<z1;z+=.75){
  let x=start
  while(x<end){
   const [u,v]=local(x,z)
   const d=shore(u,v)
   if(d>2){x+=min(7,max(.75,d*.32));continue}
   if(floor(x,z)>waterLevel){x+=.65;continue}
   const x2=x
   while(x<end&&floor(x,z)<=waterLevel)x+=.57
   c.rect(x2-.3,z-.41,x-x2+.08,.89)
  }
 }
 c.strokeStyle='#5e6654';c.lineWidth=2.3;c.stroke()
 c.strokeStyle='#81b0a1';c.lineWidth=1.04;c.stroke()
 c.fillStyle='#629598';c.fill()
 c.clip()
 c.beginPath()
 for(let z=z0;z<z1;z+=2.43)for(let x=x0;x<x1;x+=8.2){
  const u=x+2*sin(z);c.moveTo(u,z);c.quadraticCurveTo(u+3,z+1,u+5,z)
 }
 nib(c,null,'#c7e4c4a6',.63);c.restore()
}
function passages(c){
 const paths=[
  ...trails.map(q=>[roundBends(q.map(p=>world(...p))),1.2]),
  ...approaches({tower:true,yard:true,castle:true}),
  ...roads.map(q=>[roundBends(q.map(p=>world(...p))),2.1]),
  ...network({castle021:true,lair021:true}).map(r=>[samples(r).map(q=>[q.x,q.z]),r.width]),
  [road.getPoints(66).map(p=>{const v=xyz(p.x,p.y,p.z);return [v.x,v.z]}),2.3],
  [[sites.dragon_peaks.entrance,[485,-391]],1.8]
 ]
 c.save()
 for(const [color,mult] of [['#f7d596',2.93],['#895232',1.84],['#fbe1a4',.9]]){
  c.strokeStyle=color
  for(const [points,w] of paths){
   c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p)
   c.lineWidth=w*mult;c.stroke()
  }
 }
 const spans=[]
 for(const {a,b} of deckSegments()){
  const end=spans.at(-1)?.at(-1)
  if(!end||hypot(end[0]-a[0],end[2]-a[2])>.01)spans.push([a])
  spans.at(-1).push(b)
 }
 for(const span of spans){
  const [x,,z]=span[0],[u,,v]=span.at(-1),d=hypot(u-x,v-z)
  c.save();c.translate(x,z);c.rotate(Math.atan2(v-z,u-x))
  c.fillStyle='#dfa868';c.fillRect(0,-2.14,d,4.28)
  c.strokeStyle=ink;c.lineWidth=.85;c.strokeRect(0,-2.16,d,4.32)
  for(let i=1;i<d;i+=1.38){c.fillStyle='#81512c';c.fillRect(i,-2.16,.33,4.32)}
  c.restore()
 }
 for(const d of districts270)for(const h of d.houses){
  const [x,z]=h.p
  c.fillStyle='#684229';c.fillRect(x-2.28,z-1.9,4.56,4.06)
  c.fillStyle='#ad4a27';c.fillRect(x-1.76,z-1.35,3.54,2.24)
  c.fillStyle='#ffdea0';c.fillRect(x-1.71,z-1.46,3.35,.88)
 }
 for(const {waystation:s} of routes){
  c.beginPath();c.moveTo(s.x-4,s.z+2);c.lineTo(s.x,s.z-4);c.lineTo(s.x+4,s.z+2);c.closePath()
  nib(c,'#a84428','#60321e',.7)
 }
 c.restore()
}
let cache
export function paper(){
 if(cache)return cache
 const page=document.createElement('canvas'),seed=rng(104626)
 page.width=W;page.height=H
 const c=page.getContext('2d',{alpha:false})
 c.lineJoin=c.lineCap='round'
 const grad=c.createRadialGradient(W*.43,H*.44,30,W*.48,H*.47,H*.72)
 grad.addColorStop(0,'#fae8b3');grad.addColorStop(.64,'#ead09a');grad.addColorStop(.86,'#e1ba7d');grad.addColorStop(1,'#b08147')
 c.fillStyle=grad;c.fillRect(0,0,W,H)
 c.save();c.scale(k,k);c.translate(-minX,-minZ)
 // Watercolour underpainting follows the planted belts and high ground.
 const sketch=[]
 for(let j=minZ+5;j<maxZ;j+=21)for(let i=minX+7;i<maxX;i+=21){
  const x=i+seed()*15,z=j+seed()*15,y=ground(x,z)
  const belt=.44+.256*cos(x*.137+z*.073)+.23*sin(z*.176-x*.082)+.14*sin(z*.04+x*.032)
  const deep=hypot(x+460,z+355)<97||hypot(x,z)<43
  const pinewood=deep||belt>.545
  const color=y>7?'#ac623852':deep?'#3a754d86':pinewood?'#747f3d71':'#db994728'
  const g=c.createRadialGradient(x,z,0,x,z,36);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-36,z-36,72,72)
  if(y>7.23&&seed()>.38)sketch.push([x,z,0,min(38,9+y*.98+seed()*4)])
  else if(pinewood&&seed()<.79){
   const n=deep?6:1+3*seed()
   for(let v=0;v<n;v++)sketch.push([x+seed()*19-9,z+seed()*16-8,1,7+seed()*10])
  }else if(y>1&&seed()<.21)sketch.push([x,z,2,4])
 }
 for(const [x,z,kind,h] of sketch.sort((a,b)=>a[1]-b[1])){
  if(kind===0)peak(c,x,z,h)
  else if(kind===1)pine(c,x,z,h,seed())
  else{
   c.beginPath();for(let i=-1;i<=1;i++){c.moveTo(x+i*1.25,z);c.lineTo(x+i*2.7+.66,z-1.92-seed())}
   nib(c,null,'#9475359c',.68)
  }
 }
 waterways(c);passages(c);c.restore()
 // Fine fibres and speckle are drawn once, without reading the full canvas.
 const tile=document.createElement('canvas');tile.width=tile.height=256
 const g=tile.getContext('2d'),img=g.createImageData(256,256)
 for(let j=0;j<img.data.length;j+=4){
  const n=seed()
  img.data[j]=n>.5?255:74;img.data[j+1]=n>.5?231:42;img.data[j+2]=n>.5?176:20
  img.data[j+3]=Math.abs(n-.5)*16
 }
 g.putImageData(img,0,0)
 c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,W,H)
 for(let j=0;j<3900;j++){
  const x=seed()*W,z=seed()*H
  c.beginPath();c.moveTo(x,z);c.lineTo(x+seed()*13,z+seed()*4-2)
  nib(c,null,j%2?'#76411918':'#fff9c22e',.28+seed())
 }
 return cache=page
}

export function compass(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r/32,r/32)
 for(const [rad,fill] of [[22,'#cd9458'],[20,ivory],[16,'#e5bf74']]){
  c.beginPath();c.arc(0,0,rad,0,tau);nib(c,fill,ink,.96)
 }
 const p=pen(c)
 for(let i=0;i<8;i++){
  const h=i%2?18:i===0?32:28
  p('M-4 0L0 -'+h+'L4 0Z',i===0?red:ivory,ink,1.21)
  p('M0 0L0 -'+h+'L4 0Z',i===0?'#80271a':blue,null)
  c.rotate(PI/4)
 }
 dot(c,0,0,4,ink);dot(c,0,0,2.5,gold)
 c.restore()
}

// Illustrated location stamps with the same outer silhouette at icon and card scales.
export function icon(c,id,x,y,size){
 c.save();c.translate(x,y);c.scale(size/48,size/48);c.lineJoin=c.lineCap='round'
 const p=pen(c),key=String(id)
 c.beginPath();c.ellipse(1,16,19,3.5,0,0,tau);nib(c,'#502f204d')
 const wall='#efd9a5'
 const tower=(x,base,h,w,roof)=>{
  c.save();c.translate(x,base)
  p('M-'+w+' 0V-'+h+'H'+w+'V0Z',wall)
  c.fillStyle='#ae835a';c.fillRect(0,-h+1,w-1,h-2)
  c.translate(0,-h)
  p('M-'+(w+2)+' 0L0 -11L'+(w+2)+' 0Z',roof)
  p('M-1 6V3Q0 1 1 3V6Z',ink,null)
  c.restore()
 }
 if(/castle|foothills|watch|manor/.test(key)){
  const top=/manor/.test(key)?'#803044':blue
  tower(0,12,22,6,top);tower(-12,15,14,4.5,top);tower(12,15,14,4.5,top)
  p('M-10 15V4H-7V7H-4V4H0V7H4V4H7V7H10V15Z',wall)
  p('M-3 15V11Q0 6 3 11V15Z',ink,null)
  p('M0 -21L9 -19L0 -16Z',red,ink,1)
 }else if(/dragon|hoard|pass021/.test(key)){
  p('M-18 17Q-14 3 -5 -1L-20 -6L-7 -9L-11 -18L3 -11L16 -19L11 -7L18 -1L20 6L14 10L4 6Q1 14 9 17Z','#2e7163')
  p('M-12 15Q-7 6 -1 5Q-4 11 2 17Z',gold,ink,1)
  p('M2 -4L11 -2L6 0Z',ivory,ink,1)
  dot(c,15,3,1.4,ink)
 }else if(/mage|tower/.test(key)){
  tower(0,15,23,7,'#525581')
  p('M-10 -8L2 -22L11 -8Z','#585690');p('M-9 13H9V16H-9Z',gold)
  p('M12 -19L14 -15L19 -14L14 -12L12 -7L10 -12L6 -14L10 -15Z',gold,ink,1)
 }else if(/grave/.test(key)){
  p('M-14 15H14M-10 14L-9 -5Q0 -17 9 -5L10 14Z','#948e79')
  p('M0 -6V11M-5 -2H5',null,ivory,3)
  p('M-18 14L-17 2M-20 6L-13 7M15 13L16 0M12 4L20 5',null,ink,2)
 }else if(/forest|trail|magic|glade|pines/.test(key)){
  pine(c,-11,15,25,.5);pine(c,11,15,24,.6);pine(c,0,17,36,.94)
  p('M12 -21L14 -16L19 -15L14 -13L12 -8L11 -13L6 -15L11 -16Z',gold,ink,1)
 }else if(/wolf|den|were/.test(key)){
  p('M-14 -5L-16 -19L-5 -10H6L16 -19L14 -4L18 3L12 3L1 17L-12 4L-18 4Z','#6a6a64')
  p('M-9 0L0 6L10 0L1 15Z',ivory,null)
  p('M-3 9H3L0 13Z',ink,null);dot(c,-7,-2,2,gold);dot(c,7,-2,2,gold)
 }else if(/witch|close/.test(key)){
  p('M-10 14V2H11V14Z',wall)
  p('M-19 1L-10 -3L-2 -17L10 -20L4 -14L12 -4L19 0Q1 7 -19 1Z','#67466b')
  p('M-8 -5Q0 -2 9 -6',null,gold,2.5)
  p('M-5 14V9Q0 4 5 9V14Z','#853926')
 }else if(/bridge|lake|crossing|river/.test(key)&&!key.startsWith('world-river')){
  for(let j=0;j<3;j++){
   c.save();c.translate(0,j*6)
   p('M-18 0Q-12 -6 -6 0T6 0T18 0',null,blue,3.4);c.restore()
  }
  if(/bridge|crossing/.test(key))p('M-19 0Q0 -26 19 0L19 5Q0 -18 -19 5Z',wall)
 }else if(/ridge|peak|hill/.test(key)){peak(c,0,12,22)}
 else if(/caravan|cart|merchant/.test(key)){
  p('M-17 7V-4Q-16 -19 -3 -14L11 -11Q16 -9 16 -1V7Z',wall)
  p('M-17 7V-5Q-11 -19 -4 -5V7Z','#875838')
  p('M-18 2L17 1V9H-18Z','#b35f30')
  for(const a of [-11,10]){dot(c,a,10,6,ink);dot(c,a,10,2.5,gold)}
 }else if(/knight|guard/.test(key)){
  p('M-14 -14Q0 -5 14 -14V-2Q13 13 0 18Q-13 13 -14 -2Z',red)
  p('M0 -6V11M-8 -1H8',null,gold,3)
 }else if(/point|free/.test(key)){
  p('M0 18Q-15 1 -13 -8C-11 -22 11 -22 13 -8Q15 1 0 18Z',red)
  dot(c,0,-6,6,ivory)
 }else{
  p('M-17 15V-2H8V15Z',wall)
  p('M-21 -1L-11 -13H1L12 -1Z',red)
  p('M-6 15V5Q-3 1 0 5V15Z','#714122');dot(c,-12,6,2,gold)
  c.save();c.translate(13,14);c.scale(.65,.65);tower(0,0,23,6,blue);c.restore()
 }
 c.restore()
}
