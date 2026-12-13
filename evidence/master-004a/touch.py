# Chromium touch emulation with two independent pointers. Not a hardware run.
from testart import *
from math import hypot,atan2
with sync_playwright() as p:
 b=launch(p,'chromium',True)
 q=page(b)
 q.emulate_media(reduced_motion='reduce')
 start(q,public+'north-160.html?view=forest-village&metrics=1&v=160')
 api=q.context.new_cdp_session(q)
 def touch(kind,*coords):
  points=[dict(id=i+1,x=x,y=y) for i,(x,y) in enumerate(coords)]
  api.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=points))
 def pose(k):
  q.wait_for_timeout(850)
  frame=q.evaluate('samples.at(-1)')
  x,y,z=frame['camera'];a,h,c=frame['target']
  data=[a,c,frame['cameraRadius'],atan2(x-a,z-c)]
  q.log[k]=data
  print(k,data,flush=True)
  return data
 a=pose('start')
 touch('Start',(150,395))
 touch('Move',(194,413));touch('Move',(230,431));touch('End')
 d=pose('pan')
 assert hypot(d[0]-a[0],d[1]-a[1])>1
 touch('Start',(146,413),(244,413))
 touch('Move',(121,382),(269,444));touch('Move',(100,360),(290,466));touch('End')
 z=pose('pinchAndRotate')
 assert z[2]<d[2]*.8 and abs(z[3]-d[3])>.25
 q.get_by_text('К поселению',exact=True).tap()
 pose('home')
 assert q.evaluate('samples.at(-1).landmark')=='Панорама'
 q.log['glEnd']=q.evaluate("document.querySelector('#valley canvas').getContext('webgl2').getError()")
 assert q.log['glEnd']==0
 audit(q,'touch')
 b.close()
