// Offline only. Run after fetching the pinned sources in north/SOURCES.md.
import {NodeIO,Document,VertexLayout} from '@gltf-transform/core';
import {MeshoptSimplifier as simplifier} from 'meshoptimizer';
import {Matrix4,Vector3,Color,Box3} from 'three';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
const [base,out]=process.argv.slice(2);
const io=new NodeIO().setVertexLayout(VertexLayout.SEPARATE);
await simplifier.ready;
const manifest={};
async function record(key){
 const bin=await fs.readFile(path.join(base,key));
 manifest[key]=createHash('sha256').update(bin).digest('hex');
}
const palette={
 Wood:0x80472d,Wood_Light:0xc2834a,Wood_Side:0x693a26,DarkWood:0x58332a,Windows:0xffc054,
 Stone_Light:0xbba691,Stone_Dark:0x706568,Stone:0x938686,Plaster:0xffde9d,Beige:0xffedc4,
 MI_WoodTrim:0xab6737,MI_WoodTrim_Wear:0x94542c,Bag:0xdc9959,
 LightBlue:0x5790a9,Brown:0x7f4022,Brown2:0x49332b,Skin:0xffae76,Eyebrows:0x4f2c23,Red:0xff5634,Eye:0x23181d
};
const roofs={House_1:0xcc4825,House_2:0x377c79,Blacksmith:0x375979,Inn:0x973b36,Well:0xb34b26,MarketStand_1:0xdc3f29};
const joints=['Hips','Torso','Head',...['L','R'].flatMap(s=>['UpperArm','LowerArm','Hand','UpperLeg','LowerLeg','Foot'].map(j=>j+'.'+s))];
function joint(name){
 const i=joints.indexOf(name);
 if(i>=0)return i;
 if(/Shoulder|Abdomen|Chest|Neck/.test(name))return 1;
 return name.includes('.L')?5:name.includes('.R')?11:0;
}
async function pack(file,names){
 const doc=new Document(),scene=doc.createScene(),buf=doc.createBuffer();
 doc.getRoot().setDefaultScene(scene);
 for(const key of names){
  const far=key.endsWith("LOD"),name=key.replace(/LOD$/,"");
  const actor=name==='Farmer',kit=name.startsWith('Prop_');
  const src=kit?'kit/glTF/'+name+'.gltf':name+'.glb';
  await record(src);
  if(kit)await record(src.replace('.gltf','.bin'));
  const root=(await io.read(path.join(base,src))).getRoot();
  const pos=[],rgb=[],info=[],idx=[];
  for(const node of root.listNodes().filter(n=>n.getMesh())){
   const matrix=new Matrix4().fromArray(node.getWorldMatrix());
   const bones=node.getSkin()?.listJoints().map(j=>joint(j.getName()));
   for(const p of node.getMesh().listPrimitives()){
    const material=p.getMaterial().getName(),a=p.getAttribute('POSITION');
    const roof=material.startsWith('RoofTiles');
    const c=new Color(roof?roofs[name]:palette[material]??0xa5825f);
    const vert=[],extras=[],ids=[],unique=new Map();
    const weights=p.getAttribute('WEIGHTS_0'),bone=p.getAttribute('JOINTS_0');
    for(const k of p.getIndices().getArray()){
     const v=new Vector3().fromArray(a.getElement(k,[])).applyMatrix4(matrix).toArray().map(x=>Math.round(x*10000)/10000);
     const key=v.join();
     if(!unique.has(key)){
      unique.set(key,vert.length/3);vert.push(...v);
      if(actor){
       const w=weights.getElement(k,[]),j=bone.getElement(k,[]),b=new Float32Array(joints.length);
       j.forEach((v,i)=>b[bones[v]]+=w[i]);
       const [u,t]=Array.from(b.keys()).sort((x,y)=>b[y]-b[x]);
       extras.push([u,t,Math.round(255*b[t]/(b[u]+b[t]||1)),material==='LightBlue'?1:material==='Brown'&&node.getName()==='Farmer_Body'?2:material==='Beige'&&node.getName()==='Farmer_Head'?3:0]);
      }else extras.push([roof?1:material==='Windows'?2:0,0,0,0]);
     }
     ids.push(unique.get(key));
    }
    const ratio=far?.055:actor?.22:roof?.84:.40;
    const [indices]=ids.length>120?simplifier.simplify(new Uint32Array(ids),new Float32Array(vert),3,3*Math.floor(ids.length*ratio/3),far?.12:actor?.032:.011,[]):[ids];
    const remap=new Map();
    for(const i of indices){
     if(!remap.has(i)){
      remap.set(i,pos.length/3);
      const [x,y,z]=vert.slice(i*3,i*3+3),jitter=Math.sin(x*193+y*313+z*109);
      const light=actor?1:Math.min(1,.63+Math.max(0,y)*.48)+(roof?.14:.062)*jitter;
      rgb.push(...c.toArray().map(v=>Math.max(1,Math.min(255,Math.round(v*light*255)))));
      info.push(...extras[i]);pos.push(x,y,z);
     }
     idx.push(remap.get(i));
    }
   }
  }
  if(pos.length/3>=65536||!idx.length)throw Error(name);
  const accessor=(type,array)=>doc.createAccessor().setType(type).setBuffer(buf).setArray(array);
  const prim=doc.createPrimitive().setAttribute('POSITION',accessor('VEC3',new Float32Array(pos)))
   .setAttribute('COLOR_0',accessor('VEC4',new Uint8Array(rgb.flatMap((v,i)=>i%3===2?[v,255]:[v]))).setNormalized(true))
   .setAttribute('_INFO',accessor('VEC4',new Uint8Array(info))).setIndices(accessor('SCALAR',new Uint16Array(idx)));
  const mesh=doc.createMesh(key).addPrimitive(prim);
  if(actor)mesh.setExtras({joints:joints.map(key=>{const n=root.listNodes().find(n=>n.getName()===key);return [key,...n.getWorldMatrix().slice(12,15)]})});
  scene.addChild(doc.createNode(key).setMesh(mesh));
  console.log(name,pos.length/3,idx.length/3);
 }
 await io.write(path.join(out,file+'.glb'),doc);
}
await pack('hamlet',['House_1','House_2','Blacksmith','Inn','Well','MarketStand_1','Bench_1','Prop_Wagon','Prop_Crate','Prop_WoodenFence_Single']);
await pack('farmer',['Farmer','FarmerLOD']);
await fs.writeFile(path.join(out,'inputs.json'),JSON.stringify(manifest,null,2)+'\n');
