from testart import *
import urllib.request
def poll():
 for i in range(28):
  try:
   with urllib.request.urlopen(public+'world-005.html?probe=140&attempt='+str(i),timeout=15) as response:
    if response.read()==(src/'world-005.html').read_bytes():
     print('live HTML verified',flush=True)
     return
  except Exception as e:print('poll',str(e)[:90],flush=True)
  time.sleep(5)
 raise Exception('Pending deployment')
def check(q,stamp):
 audit(q,stamp)
 assert len(q.responses)>=11 and all(i.get('identical') and i['status']==200 for i in q.log['network'])
 assert not q.log['errors'] and not q.log['failed']
def art(p,kind,live):
 b=launch(p,kind,live)
 q=page(b,870,610,1.5)
 url=(public if live else local())+'world-005.html?view=lake&season=spring&still=1&v=140'
 start(q,url)
 q.locator('.live-pause').dispatch_event('click');q.wait_for_timeout(1450)
 q.log['seasons']=[]
 for i,s in enumerate(['spring','summer','autumn','winter','spring','auto']):
  if i:
   q.select_option('.season',s)
   q.wait_for_function("s=>document.querySelector('#valley').dataset.season===s && document.querySelector('#valley').dataset.settled==='true'",arg=s,timeout=30000)
  q.wait_for_timeout(630)
  gl=q.evaluate("document.querySelector('#valley canvas').getContext('webgl2').getError()")
  assert gl==0
  q.log['seasons'].append([s,gl,q.locator('.view').inner_text()]);print(q.log['seasons'][-1],flush=True)
  if i<4:shot(q,'lake-'+s)
 if live:
  for k in ['gate','ridge','north','south']:
   view(q,'.next')
   q.wait_for_timeout(450)
   print(k,q.locator('.view').inner_text(),flush=True)
   shot(q,'pages-'+k)
 check(q,'pages-seasons' if live else 'local-seasons')
 b.close()
def phone(p,kind,metrics):
 b=launch(p,kind,True)
 q=page(b)
 start(q,public+'world-005.html?'+('metrics=1&' if metrics else '')+'v=140')
 q.wait_for_timeout(2200)
 assert q.log['startup']['build']=='v0.14.0 · 140'
 shot(q,'pages-'+kind)
 if metrics:
  q.log['start']=q.evaluate('samples.at(-1)')
  q.locator('.live-pause').dispatch_event('click')
  q.locator('.live-step').dispatch_event('click')
  q.wait_for_function('d=>samples.at(-1).day>d',arg=q.log['start']['day'])
  view(q);view(q)
  q.log['south']=q.evaluate('samples.at(-1)')
  shot(q,'pages-south-phone')
  view(q)
  q.log['north']=q.evaluate('samples.at(-1)')
  for n in range(3):q.locator('.prev').click()
  q.wait_for_timeout(2500)
  for s in ['winter','summer','winter','summer','auto']:
   change(q,s);q.wait_for_timeout(330)
   x=q.evaluate('samples.at(-1)')
   q.log.setdefault('cycles',[]).append(x)
   print(s,x['landmark'],x['geometries'],x['textures'],x['programs'],x['mix'],flush=True)
   if s=='winter':shot(q,'pages-winter-phone')
  q.log['dayEnd']=q.evaluate('samples.at(-1).day')
  assert q.log['south']['landmark']=='Южная долина' and q.log['cycles'][0]['landmark']=='Озеро Лунное'
 q.log['glEnd']=q.evaluate("document.querySelector('#valley canvas').getContext('webgl2').getError()")
 assert q.log['glEnd']==0
 check(q,'pages-'+kind)
 b.close()
if __name__=='__main__':
 if 'poll' in sys.argv:poll()
 with sync_playwright() as p:
  for a in sys.argv[1:]:
   if a=='art':art(p,'webkit',True)
   if a=='wk':phone(p,'webkit',True)
   if a=='cr':phone(p,'chromium',False)
