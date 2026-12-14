# Camera-only inspection. Use the same observer angle for both versions.
from testart import *
old='171' in sys.argv
with sync_playwright() as p:
 b=launch(p)
 q=page(b,940,585,1.5)
 if old:
  def camera(route):
   s=route.fetch().text().replace("aim:[42.55,4.06,-62],angle:1.12,pitch:.275,r:7.25","aim:[33,3.8,-62],angle:-.396,pitch:.71,r:7.1")
   route.fulfill(content_type='application/javascript',body=s)
  q.route('**/valley-render-170.js*',camera)
 start(q,local()+('valley-170.html?view=craft' if old else 'hearth-180.html?view=logs')+'&still=1&metrics=1&season=summer')
 q.evaluate("document.querySelector('#valley output').hidden=true")
 for f,k in [(.227,'chop'),(.306,'carry'),(.37,'return')]:
  q.wait_for_function('t=>samples.at(-1)?.dayFraction>=t&&samples.at(-1).dayFraction<t+.02',arg=f,timeout=90000)
  q.locator('.live-pause').dispatch_event('click');q.wait_for_timeout(200)
  name='wood'+('171' if old else '180')+k
  print(name,q.evaluate('samples.at(-1).dayFraction'),flush=True)
  shot(q,name)
  q.locator('.live-pause').dispatch_event('click')
 assert not q.log['errors']
 b.close()
