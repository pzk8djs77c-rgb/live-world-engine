"""Matched WebKit, summer, fixed camera. Warm up until daily work starts."""
from testart import *
with sync_playwright() as p:
 b=launch(p)
 for ver,path in [('155','world-art-001a'),('160','north-160')]:
  q=page(b)
  start(q,local()+path+'.html?view=forest-village&season=summer&still=1&metrics=1&v='+ver)
  q.wait_for_function('samples.at(-1)?.neighborWorking===16')
  measure(q,'work',60)
  shot(q,'work'+ver)
  q.log['mode']=q.evaluate('samples.at(-1).neighborWorking')
  audit(q,'work'+ver)
  assert not q.log['errors'] and not q.log['failed'] and q.log['mode']==16 and q.log['work']['gl']==0
  q.close()
 b.close()
