from testart import *
with sync_playwright() as p:
 b=launch(p,'webkit');q=page(b)
 v=sys.argv[1]
 url='world-art-001a.html' if v=='155' else 'north-160.html'
 start(q,local()+url+'?view=forest-village&season=summer&still=1&metrics=1&v='+v)
 q.wait_for_timeout(1700)
 measure(q,'wide',36);shot(q,'wide'+v)
 q.wait_for_timeout(900);measure(q,'second',32);shot(q,'second'+v)
 audit(q,'local'+v);b.close()
