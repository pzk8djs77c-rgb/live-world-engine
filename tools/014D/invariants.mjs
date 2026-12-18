import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir='preview/master-002/',load=n=>fs.readFileSync(dir+'hearth-'+n+'.html','utf8');
const original=load(255).replace('entry255.js','entry256.js').replace('hearth-255','hearth-256').replace('сборка 254','сборка 256').replace('v=254','v=256');
assert.equal(original,load(256),'Unexpected change to simulation or UI shell');
const files=['life255.js','regional-life255.js','village255.js','camera255.js','world255.js','cemetery255.js','terrain255.js','expanse255.js','actions254.js','../foundation/grove242/sound249.js'];
const out={sameShell:true,files:Object.fromEntries(files.map(f=>[f,createHash('sha256').update(fs.readFileSync(dir+'golden/'+f)).digest('hex')])),tests:{}};
for(const name of ['map','expanse','terrain','life','regional','cemetery']){
 const result=execFileSync(process.execPath,['tools/014/check-'+name+'.mjs'],{encoding:'utf8'}).trim();
 out.tests[name]=result;
 console.log(name,'passed',result.length);
}
fs.writeFileSync('evidence/master-014-art/invariants.json',JSON.stringify(out,null,2))
