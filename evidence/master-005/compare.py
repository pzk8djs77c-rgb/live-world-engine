from testart import *
build=sys.argv[1]
with sync_playwright() as p:
 b=launch(p)
 for kind in ['mobile','wide']:
  q=page(b) if kind=='mobile' else page(b,1024,684,1.5)
  start(q,local()+('north-161' if build=='161' else 'valley-170')+'.html?view=forest-village&season=summer&still=1&metrics=1&v='+build)
  q.wait_for_function('samples.at(-1)?.neighborWorking===16')
  if kind=='mobile':measure(q,'work',60)
  q.locator('.live-pause').dispatch_event('click')
  if kind=='wide':
   for k in ['forest-village','square','river-village','stone-village']:
    q.select_option('select[aria-label^="Перейти"]',k);q.wait_for_timeout(1750)
    shot(q,k+build)
  else:shot(q,kind+build)
  audit(q,kind+build);q.close()
 b.close()
