import {smooth} from '../lair021/atelier.js'
export function barrier(x,z,lair,castle){
 const ridge=(a,b,w,d,h)=>h*smooth(1.63-Math.hypot((x-a)/w,(z-b)/d))
 if(lair&&x>430&&z< -340)return ridge(485,-413,21,19,21)
 if(castle&&x< -410&&z>65&&z<200)return ridge(-465,130,26,29,19)+ridge(-473,130,16,16,21)
 if(x>420&&z>16&&z<95)return ridge(460,55,11,6,4.4)
 return 0
}
export function travel(host,picker,presets,lair,castle){
 const add=(k,title,pose)=>{
  presets[k]=pose;picker.add(new Option(title,k))
 }
 if(lair)add('pass021','Драконий перевал',[480,-384,49,-.41,.4])
 if(castle)add('foothills021','Подножие крепости',[-422,129,48,1.34,.57])
 add('road021','Восточная аллея',[395,40,28,-1.96,.6])
 add('overview021','Общий вид',[...presets['world-home'].slice(0,2),142,.23,1.07])
 const label=new Option('Свободный обзор','free021');label.disabled=true;picker.add(label)
 const button=document.createElement('button')
 button.className='visit-site'
 button.style.cssText='position:absolute;bottom:calc(76px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:7;color:#241a11;background:#f2cb85;font:600 14px system-ui;min-height:46px;border-radius:26px;width:auto;padding:0 20px;white-space:nowrap;box-shadow:0 3px 14px #0005'
 host.append(button)
 const sites=[]
 if(lair)sites.push([485,-386,57,'hoard','Войти в пещеру','Драконий перевал'])
 if(castle)sites.push([-452,130,68,'castle_highlands','Осмотреть замок','Замок рыцарей'])
 sites.push([460,55,45,'vampire_manor','К особняку','Особняк вампира'])
 let nearby,eye,focus
 const choose=key=>{picker.value=key;picker.dispatchEvent(new Event('change'))}
 button.onclick=()=>{
  if(nearby==='hoard'){
   host.dispatchEvent(new CustomEvent('lair-arrive',{detail:{eye:eye.position.clone(),focus:focus.clone(),fov:eye.fov}}))
  }
  choose(nearby)
 }
 function frame(cam,target,dt,control){
  eye=cam;focus=target
  const key=picker.value
  const local=key==='hoard'||key==='dragon_peaks'||key==='castle_highlands'||key.startsWith('castle-')
  const {x,z}=target
  const site=!local&&sites.find(([a,b,r])=>Math.hypot(x-a,z-b)<r)
  if((control.manual||control.assist?.flying||key==='free021')&&!local){
   const name=site?.[5]||control.assist?.territory?.(x,z)||'Свободный обзор'
   if(label.text!==name)label.text=name
   if(key!=='free021')picker.value='free021'
  }
  nearby=site?.[3]
  const visible=!control.assist?.flying&&!!nearby&&key!==nearby
  button.style.display=visible?'block':'none'
  if(visible&&button.textContent!==site[4])button.textContent=site[4]
 }
 return {frame,dispose(){button.remove();label.remove()}}
}
