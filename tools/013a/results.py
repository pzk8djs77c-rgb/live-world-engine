"""Run from repository root with Python 3, no dependencies."""
import json, math
from pathlib import Path
src=Path('evidence/master-013a')
def read(stem):return json.loads((src/(stem+'.json')).read_text())
def stats(values):
 a=sorted(values)
 def percentile(p):
  i=(len(a)-1)*p; k=int(i)
  return round(a[k]+(a[math.ceil(i)]-a[k])*(i-k),2)
 return dict(n=len(a),p50=percentile(.5),p90=percentile(.9),p99=percentile(.99),worst=max(a))
out={}
for name in ['249','C','F','250']:
 trace=read(name+'-track')
 times=[b[0]-a[0] for a,b in zip(trace,trace[1:])]
 out[name]=dict(frame=stats(times),fps=round(len(times)*1000/sum(times),2),calls=stats([r[1] for r in trace]),triangles=stats([r[2] for r in trace]),submit=stats([r[4] for r in trace]))
for light in ['day','night']:
 data=read(light+'-report');rows=data['rows']
 assert len(data['taken'])==12 and not data['faults'] and data['unchanged']
 rec=out[light]=dict(loadMs=data['initial']['loadMs'],gpu=data['initial']['gpuTimer'],minClearance=data['low'],frames=len(rows))
 for phase in ['opening','steady','season','view']:
  group=[r for r in rows if r[0].startswith(phase) and r[2]>0]
  rec[phase]=dict(frame=stats([r[2] for r in group]),update=stats([r[3] for r in group]),submit=stats([r[4] for r in group]),calls=stats([r[6] for r in group]),triangles=stats([r[7] for r in group]))
run=read('three-report')
assert run['unchanged'] and not run['faults'] and run['low']>0
assert all(k in run['seen']['R13'] for k in ['visit','trade','carry','drink'])
assert run['rows'][-1][1]>=run['initial']['day']+3
out['longRun']={k:run[k] for k in ['low','high','frames','ms','unchanged','seen']}
(src/'performance.json').write_text(json.dumps(out,indent=2,ensure_ascii=False))
