"""Pack only the chosen clips and meshes. Run against unpacked, unchanged sources."""
from pathlib import Path
import struct,json,hashlib,sys
root=Path(sys.argv[1])
dest=Path('preview/master-002/golden/models')
dest.mkdir(parents=True,exist_ok=True)
manifest={}
def pack(name,clips=None):
 src=next(root.rglob(name+'.glb'));data=src.read_bytes()
 size=int.from_bytes(data[12:16],'little')
 doc=json.loads(data[20:20+size]);raw=data[28+size:]
 if clips:
  mesh=[]
  for n in doc['nodes']:
   if 'mesh' not in n:continue
   if n['name'].startswith(('Rogue_','Knight_','Mage_','Barbarian_')) or n['name'] in ['Deer','Fox','Wolf','Horse','1H_Wand','Spellbook_open','Mug']:
    mesh.append(doc['meshes'][n['mesh']]);n['mesh']=len(mesh)-1
   else:
    n.pop('mesh');n.pop('skin',None)
  doc['meshes']=mesh
  keep=[]
  for c in doc['animations']:
   c['name']=c['name'].split('|')[-1]
   if c['name'] in clips:keep.append(c)
  doc['animations']=keep
  buf=bytearray();views=[];acc=[];ids={}
  def view(o):
   v=doc['bufferViews'][o['bufferView']].copy();off=v.get('byteOffset',0)
   v['byteOffset']=len(buf);buf.extend(raw[off:off+v['byteLength']]);buf.extend(b'\0'*(-len(buf)%4));o['bufferView']=len(views);views.append(v)
  def take(o,k):
   i=o[k]
   if i not in ids:
    a=doc['accessors'][i].copy();view(a);ids[i]=len(acc);acc.append(a)
   o[k]=ids[i]
  for im in doc.get('images',[]):view(im)
  for sk in doc['skins']:take(sk,'inverseBindMatrices')
  for m in mesh:
   for p in m['primitives']:
    if 'indices'in p:take(p,'indices')
    for k in p['attributes']:take(p['attributes'],k)
  for c in keep:
   for samp in c['samplers']:take(samp,'input');take(samp,'output')
  doc.update(accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(buf))])
  j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
  data=struct.pack('<4sIII4s',b'glTF',2,28+len(j)+len(buf),len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf
 (dest/src.name).write_bytes(data)
 if "KayKit-Character-" in str(src):
  url='https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0/blob/672074b73ba276876a19e8816ecdc5241817ab47/'+str(src.relative_to(next(root.glob('KayKit-Character-Pack-Adventures*'))))
  author='Kay Lousberg'
 else:
  tree=json.loads((root/'qa.json').read_text())
  url='https://github.com/trebeljahr/quaternius-showcase/blob/'+tree['sha']+'/'+next(k['path'] for k in tree['tree'] if k['path'].endswith('/'+src.name) and hashlib.sha1(b'blob '+str(len(src.read_bytes())).encode()+b'\0'+src.read_bytes()).hexdigest()==k['sha'])
  author='Quaternius'
 manifest[name]=dict(source=url,author=author,license='CC0-1.0',sourceSHA256=hashlib.sha256(src.read_bytes()).hexdigest(),outputSHA256=hashlib.sha256(data).hexdigest(),clips=[a['name']for a in doc.get('animations',[])],joints=sum(len(s['joints'])for s in doc.get('skins',[])),triangles=sum(doc['accessors'][p['indices']]['count']//3 for m in doc['meshes']for p in m['primitives']),UV=all('TEXCOORD_0' in p['attributes'] for m in doc['meshes']for p in m['primitives']),bytes=len(data))
for name in 'Knight Rogue'.split():pack(name,['Idle','Walking_A','Interact','PickUp','Use_Item','Sit_Floor_Idle','Running_A'])
for name in ['Wolf','Horse']:pack(name,['Idle','Walk','Walking','Eating','Gallop','Idle_2'])
for name in 'Blacksmith Inn Stable Mill Bell_Tower Sawmill Gazebo MarketStand_1 Tower Well Column_Broken Column_Broken2 Column LargeSquareTower WallEntrance BirchTree_Dead_1 Bonfire_Lit Cart Hay ChickenLeg Bag_Open'.split():pack(name)
(dest.parent/'additions255.json').write_text(json.dumps(manifest,indent=2))
