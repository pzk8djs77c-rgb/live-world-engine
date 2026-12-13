"""Fresh isolated profile. No user storage access."""
from testart import *
with sync_playwright() as p:
 b=launch(p)
 q=page(b)
 base=local()
 home=base.partition('/preview/')[0]
 def save():
  data=q.evaluate("localStorage.getItem('lwe-colony-v1')")
  return {'bytes':len(data.encode()),'day':json.loads(data).get('day'),'sha256':hashlib.sha256(data.encode()).hexdigest()}
 q.goto(home+'/?v=093',timeout=90000)
 q.wait_for_function("localStorage.getItem('lwe-colony-v1')!==null")
 q.goto(home+'/PROJECT_STATE.md')
 before=save()
 q.responses.clear();q.log['errors'].clear();q.log['failed'].clear()
 start(q,base+'north-160.html?view=forest-village&metrics=1&v=160')
 day=q.evaluate('samples.at(-1).day')
 q.locator('.live-pause').dispatch_event('click')
 q.locator('.live-step').dispatch_event('click')
 q.wait_for_function('d=>samples.at(-1).day>d',arg=day)
 info={'before':before,'afterStep':save(),'days':[day,q.evaluate('samples.at(-1).day')]}
 q.goto(home+'/PROJECT_STATE.md')
 info['exit']=save()
 assert before==info['afterStep']==info['exit']
 print(info)
 (evidence/'save.json').write_text(json.dumps(info,indent=2))
 b.close()
