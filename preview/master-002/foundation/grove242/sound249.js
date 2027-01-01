import {firepit} from './path.js?r=242b';
import {camps} from './camps244.js';
import {river} from '../land.js';
// Everything is synthesised locally. The audio clock runs independently of the day rate.
export function soundscape(root){
 const ui=document.createElement('div'),style=document.createElement('style');
 style.textContent=`
 #valley .live-panel:not([open]) summary:after{content:" +"}
 #valley .mix{position:absolute;z-index:4;bottom:calc(max(23px,env(safe-area-inset-bottom)) + 58px);right:max(15px,env(safe-area-inset-right));color:#fff8df}
 #valley .mix button{background:#152e2bd9;display:flex;align-items:center;justify-content:center;min-height:44px;width:44px;padding:0;float:right}
 #valley .mix section{position:absolute;right:0;bottom:50px;padding:14px 18px;background:#102625f5;border:1px solid #ffe7b844;border-radius:20px;box-shadow:0 6px 22px #1724273b;width:min(61vw,230px)}
 #valley .mix label{display:block;font:600 13px/1.5 system-ui}
 #valley .mix input{height:31px;display:block;width:100%;margin:0 0 5px;accent-color:#e8bc78}
 #valley .mix section button{min-width:100%;float:none;font-size:13px;border:1px solid #e8bc7866}
 #valley .mix [aria-pressed=true] path.mute{display:none}`;
 ui.className='mix';ui.innerHTML='<button aria-label="Звук" aria-pressed="false"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3Z M16 9q3 3 0 6 M19 6q6 6 0 12"/><path class="mute" d="M3 3l18 18" stroke="#ffd798" stroke-width="2.4"/></svg></button><section hidden></section>';
 root.append(style,ui);
 const btn=ui.firstChild,menu=ui.lastChild;
 const labels=['Природа','События и шаги','Музыка'];
 const levels=[.62,.62,.22],channels=[];
 let ctx,out,noise,enabled=false,paused=false,frame=0,nextBird=0,nextFire=0,nextBeat=0,nextStep=0,nextWork=0,beat=0,active=0,wind,leaves,stream,flame,rain,insects;
 for(const [i,name] of labels.entries()){
  const label=document.createElement('label'),input=document.createElement('input');
  label.textContent=name;input.type='range';input.min=0;input.max=100;input.value=Math.round(levels[i]*100);
  input.oninput=()=>{levels[i]=Number(input.value)/100;if(ctx)smooth(channels[i].gain,levels[i],.02)};
  label.append(input);menu.append(label)
 }
 const toggle=document.createElement('button');toggle.textContent='Включить звук';menu.append(toggle);
 function smooth(param,v,lag=.16){param.setTargetAtTime(v,ctx.currentTime,lag)}
 function location(node,pan=0){
  const p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
  if(p.pan)p.pan.value=pan;node.connect(p);return p
 }
 function bed(i,type,f,q){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain();
  src.buffer=noise;src.loop=true;filter.type=type;filter.frequency.value=f;filter.Q.value=q;
  amp.gain.value=0;src.connect(filter).connect(amp);const p=location(amp);p.connect(channels[i]);
  src.start(0,Math.random()*3);return {p,amp,filter}
 }
 function init(){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  out=ctx.createGain();out.gain.value=0;
  // Give the quiet mix room on phone speakers, tame coincident hits.
  const ceiling=ctx.createDynamicsCompressor();
  ceiling.threshold.value=-10;ceiling.knee.value=7;ceiling.ratio.value=8;
  ceiling.attack.value=.005;ceiling.release.value=.19;
  out.connect(ceiling).connect(ctx.destination);
  for(const v of levels){const g=ctx.createGain();g.gain.value=v;g.connect(out);channels.push(g)}
  noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);
  const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  wind=bed(0,'lowpass',360,.82);leaves=bed(0,'bandpass',3800,.9);stream=bed(0,'bandpass',1150,.63);flame=bed(1,'lowpass',510,1.1);rain=bed(0,'highpass',2100,.63);insects=bed(0,'bandpass',3400,4.2)
 }
 function update(){
  const live=enabled&&!paused&&!document.hidden;
  if(ctx){
   smooth(out.gain,live?1.15:0,.06);
   if(live)ctx.resume().catch(()=>{toggle.textContent='Повторить запуск'});
   else if(document.hidden)ctx.suspend().catch(()=>{})
  }
  btn.setAttribute('aria-pressed',String(enabled));toggle.textContent=enabled?'Выключить звук':'Включить звук'
 }
 function unlock(){
  try{if(!ctx)init();enabled=!enabled;update()}catch(e){toggle.textContent='Звук недоступен';console.warn(e)}
 }
 btn.onclick=()=>{if(!enabled&&menu.hidden)unlock();menu.hidden=!menu.hidden};
 toggle.onclick=unlock;
 root.addEventListener('pointerdown',e=>{if(!ui.contains(e.target))menu.hidden=true});
 document.addEventListener('visibilitychange',update);
 window.addEventListener('pagehide',()=>{if(ctx)ctx.suspend().catch(()=>{})});
 window.addEventListener('pageshow',update);
 function note(i,hz,end,secs,volume,pan=0,delay=0,wave='sine'){
  if(active>=20||volume<.0004||levels[i]===0)return;
  const n=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+.012+delay;
  n.type=wave;n.frequency.setValueAtTime(hz,t);n.frequency.exponentialRampToValueAtTime(end,t+secs*.83);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+Math.min(secs*.12,i===2?.11:.019));
  g.gain.exponentialRampToValueAtTime(.0001,t+secs);
  n.connect(g);const spatialNode=location(g,pan);spatialNode.connect(i===-1?out:channels[i]);
  active++;n.onended=()=>{n.disconnect();g.disconnect();spatialNode.disconnect();active--};n.start(t);n.stop(t+secs+.03)
 }
 // Local gesture feedback, on the same unlocked bus and voice budget.
 root.addEventListener('click',e=>{
  if(!enabled||paused||!ctx||ctx.state!=='running'||document.hidden||!root.dataset.uiVolume||!e.target.closest('button,summary'))return;
  const level=Number(root.dataset.uiVolume);
  if(level>0)note(-1,720,493,.089,.056*level)
 });
 root.addEventListener('lake-bell',()=>{
  if(!enabled||!ctx||document.hidden)return;
  ctx.resume().catch(()=>{});
  if(paused){paused=false;update()}
  for(const [hz,vol,duration] of [[494,.19,2.1],[990,.117,1.48],[1185,.068,1.1],[1497,.044,.79],[2687,.038,.29]]){
   note(0,hz,hz*.998,duration,vol,-.14);
   note(0,hz,hz*.998,duration*.72,vol*.52,-.14,.32);
  }
 });
 function spatial(x,z,view){
  const dx=x-view.x,dz=z-view.z,d=Math.hypot(dx,dz);
  return [1/(1+d*d*.074),Math.max(-.93,Math.min(.93,(dx*view.c-dz*view.s)/Math.max(d,2)))]
 }
 function mix(b,gain,pan){smooth(b.amp.gain,gain);if(b.p.pan)smooth(b.p.pan,pan)}
 const chords=[[146.83,220,293.66,369.99,440,554.37],[110,164.81,246.94,329.63,440,493.88],[123.47,185,246.94,293.66,369.99,493.88],[98,146.83,220,293.66,392,440]];
 return (s,light,camera,target,activity,season={},conditions={storm:0,rainGain:0,birdGain:1,insectGain:0})=>{
  if(s.paused!==paused){paused=s.paused;update()}
  if(!enabled||paused||document.hidden||ctx.state!=='running')return;
  const t=ctx.currentTime;if(t<frame)return;frame=t+.07;
  const a=Math.atan2(camera.position.x-target.x,camera.position.z-target.z);
  const ear={x:target.x,z:target.z,c:Math.cos(a),s:Math.sin(a)},gust=.53+.24*Math.sin(t*.72)+.21*Math.sin(t*.31);
  mix(wind,(.12+.14*gust)*(1+.67*conditions.storm),.29*Math.sin(t*.23));
  mix(rain,.115*conditions.rainGain,.07*Math.sin(t*.2));
  mix(insects,.014*conditions.insectGain*(.48+.52*Math.sin(t*7.1)**2),.27*Math.sin(t*.38));
  smooth(wind.filter.frequency,240+gust*226);mix(leaves,.017+.024*gust,-.44*Math.sin(.35*t));
  const [wet,side]=spatial(river(ear.z),ear.z,ear);mix(stream,.147*wet*(1-.78*(season.ice||0)),side);
  let fire=0,balance=0;
  for(const [x,z] of [[16.35,-83.91],firepit,...camps.map(([x,z])=>[x+1.67,z]),[38,-54.4]]){
   const [k,p]=spatial(x,z,ear);if(k>fire){fire=k;balance=p}
  }
  mix(flame,fire*(.15+.056*Math.sin(13*t)),balance);
  if(t>nextFire){
   nextFire=t+.21+Math.random()*.93;
   note(1,400+Math.random()*760,170,.035+Math.random()*.058,.061*fire,balance,0,'triangle')
  }
  if(t>nextBird){
   nextBird=t+3.1+Math.random()*7.2;
   const pan=1.6*Math.random()-.8,f=light.night>.56?475:1900+Math.random()*690;
   const k=conditions.birdGain;
   note(0,f,f*1.3,.205,.037*k,pan);note(0,f*1.24,f*.94,.23,.028*k,pan,.22);
   if(light.night<.56)note(0,f*1.18,f*1.47,.112,.021*k,pan,.51)
  }
  if(t>nextBeat){
   const chord=chords[Math.floor(beat/8)%4],n=beat%8,f=chord[[2,4,3,5,1,3,4,2][n]];
   if(n===0||n===4)note(2,chord[0],chord[0],3.7,.164,-.18);
   if(n!==7&&Math.random()>.13){note(2,f,f,2.38,.114,.19);note(2,f*2.001,f*2.001,.8,.025,.17)}
   beat++;nextBeat=t+.89
  }
  if(activity?.steps&&t>=nextStep){
   const [k,p]=spatial(...activity.steps,ear);nextStep=t+.36+Math.random()*.14;
   note(1,151,66,.114,k*.093,p,0,'triangle')
  }
  if(activity?.job&&t>=nextWork){
   const [k,p]=spatial(...activity.job,ear);nextWork=t+.67+Math.random()*.37;
   note(1,294,141,.13,k*.14,p,0,'triangle');note(1,475,339,.089,k*.048,p,.05)
  }
 }
}
