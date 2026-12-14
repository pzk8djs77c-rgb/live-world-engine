from testart import *
old='171' in sys.argv
web='public' in sys.argv
with sync_playwright() as p:
 b=launch(p,'webkit',web)
 q=page(b)
 prefix=('d00da288' if old else 'master-006-hearth')
 key='171' if old else '180'
 path=('valley-170' if old else 'hearth-180')+'.html?view=forest-village&metrics=1&v='+key
 start(q,public.replace('master-006-hearth',prefix)+path if web else local()+path+'&season=spring&still=1')
 q.wait_for_function('samples.at(-1)?.dayFraction>=.205 && samples.at(-1).dayFraction<.25',timeout=90000)
 measure(q,'shift',50)
 q.wait_for_function('samples.at(-1)?.dayFraction>=.299 && samples.at(-1).dayFraction<.316',timeout=90000)
 q.locator('.live-pause').dispatch_event('click')
 q.log['paused']=q.evaluate('samples.at(-1)')
 name=('host-' if web else 'bench-')+key
 shot(q,name);audit(q,name)
 b.close()
