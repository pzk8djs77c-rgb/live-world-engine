from pathlib import Path
import os,json,time,sys,hashlib,urllib.parse,threading,functools,http.server,statistics
from playwright.sync_api import sync_playwright
repo=Path(__file__).resolve().parents[2]
src=repo/'preview/master-002'
evidence=repo/'evidence/master-003b'
public='https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/'
def local():
 class Silent(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*a):pass
 h=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Silent,directory=str(repo)))
 threading.Thread(target=h.serve_forever,daemon=True).start()
 return 'http://127.0.0.1:'+str(h.server_port)+'/preview/master-002/'
def launch(p,kind='webkit',web=False):
 opts={'proxy':{'server':os.environ['HTTPS_PROXY']}} if web and os.environ.get('HTTPS_PROXY') else {}
 if kind=='webkit':return p.webkit.launch(executable_path=os.getenv('WEBKIT_BIN'),env={**os.environ,'LIBGL_ALWAYS_SOFTWARE':'1'},**opts)
 return p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],**opts)
def page(b,w=390,h=844,dpr=3):
 q=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=dpr,is_mobile=w<900,has_touch=True,ignore_https_errors=True)
 q.log={'browser':b.browser_type.name+' '+b.version,'viewport':[w,h,dpr],'errors':[],'warnings':[],'failed':[],'network':[]}
 q.responses=[]
 def err(e):q.log['errors'].append(str(e)[:1600]);print('ERROR',str(e)[:650],flush=True)
 def msg(m):
  if m.type=='error':err(m.text)
  if m.type=='warning':q.log['warnings'].append(m.text[:300])
 q.on('console',msg);q.on('pageerror',err)
 q.on('response',lambda r:q.responses.append(r))
 q.on('requestfailed',lambda r:q.log['failed'].append([r.url,r.failure]))
 q.add_init_script("""window.samples=[];let off=0,rt=false;
 const proto=WebGL2RenderingContext.prototype, bind=proto.bindFramebuffer;
 proto.bindFramebuffer=function(t,buf){if(t!==this.READ_FRAMEBUFFER)rt=!!buf;return bind.apply(this,arguments)};
 for(let name of ['drawArrays','drawArraysInstanced','drawElements','drawElementsInstanced']){const fn=proto[name];proto[name]=function(){if(rt)off++;return fn.apply(this,arguments)}}
 document.addEventListener('lwe-frame',e=>{samples.push({...e.detail,off});off=0;if(samples.length>500)samples.shift()});""")
 return q
def start(q,url):
 q.log['url']=url
 print('start',url,flush=True)
 r=q.goto(url,timeout=90000,wait_until='domcontentloaded')
 q.wait_for_function("document.querySelector('#valley')?.dataset.status||!document.querySelector('#world-error')?.hidden&&document.querySelector('#world-error')!==null",timeout=90000)
 q.wait_for_timeout(450)
 status=q.evaluate("""() => {let root=document.querySelector('#valley'),c=root?.querySelector('canvas'),gl=c?.getContext('webgl2');return {status:root?.dataset.status,notice:root?.querySelector('.notice').textContent,canvas:c&&[c.width,c.height],aa:gl?.getContextAttributes()?.antialias,gl:gl?.getError(),build:document.querySelector('#world-build')?.innerText}}""")
 print(status,flush=True);q.log['startup']=status;assert status['status']=='ready' and status['aa'];return status
def audit(q,name,out=evidence):
 for r in q.responses:
  u=urllib.parse.urlparse(r.url);key=u.path.split('/preview/master-002/')[-1].lstrip('/')
  item={'file':key+('?' +u.query if u.query else ''),'status':r.status,'type':r.headers.get('content-type','')}
  try:
   data=r.body();target=repo/'assets/worker-v093.js' if key.endswith('assets/worker-v093.js') else src/key;item.update(bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),identical=target.read_bytes()==data)
  except Exception as e:item.update(error=str(e)[:140])
  q.log['network'].append(item)
 print('network',len(q.responses),[i for i in q.log['network'] if not i.get('identical')],q.log['failed'],flush=True)
 (out/(name+'.json')).write_text(json.dumps(q.log,indent=2,ensure_ascii=False))
def shot(q,k,out=evidence):q.screenshot(path=str(out/(k+'.jpg')),type='jpeg',quality=92,scale='device')
def measure(q,k,n=32):
 q.evaluate('samples.length=0');q.wait_for_function('n=>samples.length>=n',arg=n,timeout=90000)
 ss=q.evaluate('samples');s=ss[-1];dt=[b['time']-a['time'] for a,b in zip(ss,ss[1:])]
 s['perf']={'frames':len(ss),'fps':round(1000/statistics.mean(dt),2),'p90_ms':round(sorted(dt)[int(.90*len(dt))],2),'calls':[min(v['calls'] for v in ss),max(v['calls'] for v in ss)],'offscreen_draws':[v['off'] for v in ss if v['off']],'triangles':[min(v['triangles'] for v in ss),max(v['triangles'] for v in ss)]}
 s['gl']=q.evaluate("document.querySelector('#valley canvas').getContext('webgl2').getError()");q.log[k]=s;print(k,s['landmark'],s['ratio'],s['perf'],s['gl'],flush=True)
 assert not s['gl'] and s['ratio']>=1.5
def change(q,name):
 q.select_option('.season',name)
 q.wait_for_function("s=>samples.length&&document.querySelector('#valley').dataset.season===s && document.querySelector('#valley').dataset.settled==='true'",arg=name,timeout=30000)
def view(q,selector='.prev'):
 q.locator(selector).click()
 q.wait_for_timeout(1950)
if __name__=='__main__':
 with sync_playwright() as p:
  b=launch(p);q=page(b)
  ver=sys.argv[1]
  path='world-004.html' if ver=='132' else 'world-005.html'
  start(q,local()+path+'?metrics=1&still=1&season=summer')
  q.wait_for_timeout(3800)
  for n,key in enumerate(['village','overhead','south','north']):
   if n:view(q)
   measure(q,key,36);shot(q,ver+'-'+key)
  audit(q,ver);b.close()
