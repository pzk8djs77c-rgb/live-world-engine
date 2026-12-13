"""Rebuild MASTER-003B from the existing sources. Requires Node and esbuild 0.25.12 on PATH.
Run python3 tools/build-world-005.py [--check] from a checkout. No runtime CDN.
"""
from pathlib import Path
import json, os, subprocess, sys, tempfile, re, hashlib

root = Path(__file__).resolve().parents[1]
src = root / 'preview/master-002'
check = '--check' in sys.argv
esbuild = os.getenv('ESBUILD', 'esbuild')

def run(*args, data=None):
    return subprocess.run(args, cwd=src, input=data, check=True, stdout=subprocess.PIPE).stdout

def emit(path, content):
    if check:
        if path.read_bytes() != content:
            raise ValueError(f'Outdated release file {path}')
    else:
        path.write_bytes(content)

if run(esbuild, '--version').strip() != b'0.25.12':
    raise ValueError('Use esbuild 0.25.12 for reproducible output')

# Parse and link the actual entry, its dynamic import, and all transitive imports.
# The unmodified shared Three.js build stays cached under its stable vendor URL.
with tempfile.TemporaryDirectory() as temp:
    meta = Path(temp)/'graph.json'
    args = [esbuild,'foundation/world-005-entry.js','--bundle','--platform=browser',
            '--format=esm','--target=safari15','--log-level=warning']
    run(*args, '--metafile='+str(meta), '--outfile='+str(Path(temp)/'validate.js'))
    graph = json.loads(meta.read_text())['inputs']
    paths = {key.split('?')[0] for key in graph}
    for path in sorted(paths):
        run('node','--check','--input-type=module',data=(src/path).read_bytes())
    # Emit next to the original modules so texture URLs relative to import.meta remain valid.
    bundle = run(*args,'--external:./foundation/vendor/three.module.min.js',
                 '--outdir='+temp, '--entry-names=world', '--metafile='+str(meta))
    output = Path(temp,'world.js').read_text()
    vendor = os.path.relpath(src/'foundation/vendor/three.module.min.js', temp).replace(os.sep, '/')
    if not vendor.startswith('.'):
        vendor = './'+vendor
    if json.dumps(vendor) not in output:
        raise ValueError('Unexpected Three.js URL')
    output = output.replace(json.dumps(vendor), '"./vendor/three.module.min.js"')
    if re.search(r'import\s*\(', output):
        raise ValueError('Unexpected dynamic dependency in release')
    bundle = output.encode()
    print(f'{len(paths)} original ES modules parsed and linked')
digest = hashlib.sha256(bundle).hexdigest()[:12]
asset = 'foundation/world-005-'+digest+'.js'
emit(src/asset, bundle)
run('node','--input-type=module','-e',
    "const m=await import('./"+asset+"');if(typeof m.mountValley!=='function')process.exit(1)")

html = (src/'world-003.html').read_text()
def replace(old,new):
    global html
    if html.count(old) != 1:
        raise ValueError('Unexpected shell markup at '+old[:60])
    html = html.replace(old,new)

# The shell and recovery UI do not depend on WebGL, the stylesheet or the bundle.
replace('</title>', ' · v0.14.0</title>')
replace('<body>', '''<body>
<div id="world-build" style="position:fixed;left:max(16px,env(safe-area-inset-left));bottom:calc(max(23px,env(safe-area-inset-bottom)) + 78px);z-index:9;pointer-events:none;color:#fff8df;background:#173631b8;border-radius:12px;padding:4px 8px;font:600 11px system-ui">v0.14.0 · 140</div>
<div hidden id="world-error" role="alert" style="position:fixed;top:44%;left:50%;transform:translate(-50%,-50%);z-index:10;width:min(78vw,360px);padding:16px;background:#233c34;color:white;border-radius:14px;font:14px/1.5 system-ui;overflow-wrap:anywhere">
  <strong>Ивовый Брод · сборка 140</strong><p></p>
  <a style="color:#ffdc91" href="world-005.html?metrics=1&amp;v=140">Повторить запуск</a> · <a style="color:white" href="world-004.html?v=132">Открыть v132</a>
</div>
<script>
function worldStartupError(error) {
  console.error(error);
  const el=document.getElementById('world-error');
  el.querySelector('p').textContent=String(error?.message||error).slice(0,240);
  el.hidden=false;
}
</script>''')
replace("import('./foundation/world-003-entry.js?v=131')", "import('./"+asset+"')")
replace(""".catch(()=>{location.replace(document.querySelector('meta[name="lwe-home"]')?.content||'?v=093')})""",
        """.then(()=>{
  const root=document.querySelector('#valley');
  if(root?.dataset.status==='fallback'){
    const notice=root.querySelector('.notice');
    notice.hidden=true;
    worldStartupError(notice.textContent);
  }
}).catch(worldStartupError)""")
for script in re.findall(r'<script>(.*?)</script>',html,flags=re.S):
    run('node','--check',data=script.encode())
emit(src/'world-005.html',html.encode())
print(asset)
