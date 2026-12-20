import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location={search:'?village269=1'};
const {coreLayout,regionalLayout,navigator,clearPoint}=await import('../../preview/master-002/golden/regional-layout255.js');
for(const l of [coreLayout(2),coreLayout(16),regionalLayout(2),regionalLayout(3)]){
 test('269 doors to work stations '+l.region+' / '+l.houses.length,()=>{
  const route=navigator(l);
  for(const h of l.houses)for(const s of l.stations)
   assert.ok(route(h.door,s.work),'lot '+h.i+' to '+s.key);
 });
}
test('workshop is blocked before settlement growth',()=>{
 assert.equal(clearPoint(coreLayout(3).houses[2].p,coreLayout(2).blockers),false);
});
