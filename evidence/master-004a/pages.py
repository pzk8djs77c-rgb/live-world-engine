"""Public Pages deployment validation. Fresh Playwright contexts only."""
from testart import *
import urllib.request
preview=public+'north-160.html'
def poll():
 for i in range(25):
  try:
   with urllib.request.urlopen(preview+'?v=160&probe='+str(i),timeout=15) as response:
    if response.read()==(src/'north-160.html').read_bytes():
     print('Public HTML verified',flush=True)
     return
  except Exception as e:print(str(e)[:100],flush=True)
  time.sleep(6)
 raise RuntimeError('Publication not visible yet')
def verify(q,name):
 q.log['glEnd']=q.evaluate("document.querySelector('#valley canvas').getContext('webgl2').getError()")
 audit(q,name)
 assert q.log['startup']['build']=='v0.16.0 · 160'
 assert q.log['glEnd']==0 and not q.log['errors'] and not q.log['failed']
 assert len(q.responses)==43 and all(i.get('identical') and i['status']==200 for i in q.log['network'])
def art(p):
 b=launch(p,'webkit',True)
 q=page(b,940,640,1.5)
 q.emulate_media(reduced_motion='reduce')
 start(q,preview+'?view=square&still=1&season=spring&v=160')
 q.wait_for_function(r"""()=>{const t=document.querySelector('#worldClock').textContent.match(/(\d\d):(\d\d)/);return t&&(+t[1]*60 + +t[2])>=535&&(+t[1]*60 + +t[2])<575}""",timeout=90000)
 q.locator('.live-pause').dispatch_event('click')
 q.log['seasonRun']=[]
 for season in ['spring','summer','autumn','winter','auto']:
  q.select_option('.season',season)
  q.wait_for_function("s=>document.querySelector('#valley').dataset.season===s && document.querySelector('#valley').dataset.settled==='true'",arg=season,timeout=30000)
  q.wait_for_timeout(360)
  gl=q.evaluate("document.querySelector('#valley canvas').getContext('webgl2').getError()")
  assert gl==0
  q.log['seasonRun'].append([season,gl,q.locator('.view').inner_text()]);print(season,gl,flush=True)
  if season!='auto':shot(q,'square-'+season)
 q.locator('.live-pause').dispatch_event('click')
 q.wait_for_function(r"""()=>{const t=document.querySelector('#worldClock').textContent.match(/(\d\d):(\d\d)/);return t&&(+t[1]>=12)}""",timeout=90000)
 q.locator('.live-pause').dispatch_event('click')
 for key in ['craft','forest-village','river-village','stone-village']:
  q.locator('select[aria-label^="Перейти"]').select_option(key)
  q.wait_for_timeout(650);shot(q,'pages-'+key);print(q.locator('.view').inner_text(),flush=True)
 verify(q,'public-art');b.close()
def live(p):
 b=launch(p,'webkit',True)
 q=page(b)
 start(q,preview+'?view=forest-village&metrics=1&v=160')
 state='samples.at(-1)'
 def mark(k):
  q.log[k]=q.evaluate(state)
  print(k,q.log[k]['landmark'],q.log[k]['north'],flush=True)
 for k in ['walk','work','idle','indoor']:
  q.wait_for_function('k=>samples.at(-1)?.north?.[k]===16',arg=k,timeout=90000)
  mark(k)
  if k=='work':
   shot(q,'public-phone')
   q.locator('.live-speed').dispatch_event('click')
 q.locator('.live-pause').dispatch_event('click')
 assert q.evaluate("localStorage.getItem('lwe-colony-v1')===null")
 for d in range(1,63):
  q.locator('.live-step').dispatch_event('click')
  q.wait_for_function('d=>samples.at(-1).day>d',arg=d)
  if q.evaluate(state+'.caravansActive>0'):
   q.get_by_text('К каравану',exact=True).dispatch_event('click')
   q.wait_for_function('samples.at(-1).landmark.startsWith("Караван")')
   q.wait_for_timeout(2300)
   mark('follow');shot(q,'caravan');break
 q.get_by_text('К поселению',exact=True).click()
 q.wait_for_timeout(1800);mark('home')
 assert q.evaluate("localStorage.getItem('lwe-colony-v1')===null")
 q.log['saveAbsent']=True
 verify(q,'public-life');b.close()
def direct(p):
 b=launch(p,'webkit',True)
 q=page(b);start(q,preview+'?view=forest-village&v=160')
 q.wait_for_timeout(3100)
 shot(q,'direct');verify(q,'direct');b.close()
if __name__=='__main__':
 if 'poll' in sys.argv:poll()
 with sync_playwright() as p:
  for a in sys.argv[1:]:
   if a in ['art','live','direct']:globals()[a](p)
