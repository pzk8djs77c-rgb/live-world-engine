from testart import *
from math import *
with sync_playwright() as p:
 b=launch(p);base=local()
 q=page(b,844,390,2)
 q.emulate_media(reduced_motion='reduce')
 l=base.partition('/preview/')[0]
 def save():
  data=q.evaluate("localStorage.getItem('lwe-colony-v1')")
  return {'bytes':len(data.encode()),'day':json.loads(data).get('day'),'sha256':hashlib.sha256(data.encode()).hexdigest()}
 q.goto(l+'/?v=093',timeout=90000);q.wait_for_function("localStorage.getItem('lwe-colony-v1')!==null")
 q.wait_for_timeout(500);print('base before leaving',save());q.goto(l+'/PROJECT_STATE.md');before=save();print('test save',before,flush=True)
 q.responses.clear();q.log['errors'].clear();q.log['failed'].clear()
 start(q,base+'world-005.html?metrics=1&still=1&season=summer')
 def sample():return q.evaluate('samples.at(-1)')
 q.locator('.live-pause').dispatch_event('click');q.wait_for_timeout(350)
 day=sample()['day'];q.locator('.live-step').dispatch_event('click');q.wait_for_function('d=>samples.at(-1).day>d',arg=day)
 q.log['days']=[day,sample()['day']]
 q.get_by_text('Обзор сверху',exact=True).click();q.wait_for_timeout(500)
 print(sample()['landmark'],flush=True)
 for name,x,z in [('NE',99,-88),('NW',-95,-88),('SW',-95,65),('SE',99,65)]:
  for i in range(19):
   s=sample();tx,ty,tz=s['target'];a=.42;k=2*s['cameraRadius']*tan(pi/10)/390
   if hypot(tx-x,tz-z)<.1:break
   du,dv=x-tx,z-tz
   dx=(-du*cos(a)+dv*sin(a))/k;dy=(-du*sin(a)-dv*cos(a))*sin(1.04)/k
   norm=max(1,abs(dx)/500,abs(dy)/128);dx/=norm;dy/=norm
   q.mouse.move(401-dx/2,184-dy/2);q.mouse.down();q.mouse.move(401+dx/2,184+dy/2,steps=2);q.mouse.up();q.wait_for_timeout(230)
  print(name,s['target'],s['calls'],flush=True)
  assert hypot(tx-x,tz-z)<.1
  q.log[name]=s
  q.wait_for_timeout(370);shot(q,'perimeter-'+name)
  q.get_by_text('Наклон',exact=True).click();q.wait_for_timeout(470);shot(q,'low-'+name);q.log['low-'+name]=sample()
  if name!='SE':q.get_by_text('Обзор сверху',exact=True).click();q.wait_for_timeout(415)
 q.wait_for_timeout(400)
 q.get_by_text('К поселению',exact=True).click();q.wait_for_function("samples.at(-1).landmark==='Панорама'");q.wait_for_timeout(560)
 q.log['back']=sample();print('back',q.log['back']['landmark'],save(),flush=True)
 q.log['save']={'before':before,'after':save()}
 assert q.log['back']['landmark']=='Панорама' and save()==before
 audit(q,'controls');q.goto(l+'/PROJECT_STATE.md')
 q.log['save']['exit']=save();assert save()==before
 (evidence/'controls.json').write_text(json.dumps(q.log,indent=2,ensure_ascii=False))
 b.close()
