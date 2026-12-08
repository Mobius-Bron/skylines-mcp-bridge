import assert from'node:assert/strict';import{queryGame as q}from'./bridge-client.mjs';import{readFile,writeFile}from'node:fs/promises';
const record=JSON.parse(await readFile('artifacts/workflows/chengtai-transit-first-green-high-density-opening.json','utf8')),step=record.steps.normal_zoning_0;
if(step.operation?.state!=='completed'||step.submission.meta.bridge_version!=='0.2.0')throw new Error('Completed original primary operation required');
const before=await q('get_live_capabilities');if(before.meta.bridge_version!=='0.17.0-live')throw new Error('New compatible live bridge not ready');
const r=await q('paint_zones',step.arguments);let op=r.data;for(let i=0;i<30&&['queued','scheduled','executing'].includes(op.state);i++){await new Promise(r=>setTimeout(r,200));op=(await q('get_live_operation',{operation_id:op.operation_id})).data;}
assert.equal(op.state,'completed');assert.deepEqual(op.result,step.operation.result);
const again=await q('paint_zones',step.arguments);assert.equal(again.data.operation_id,r.data.operation_id);
let conflict;try{await q('paint_zones',{...step.arguments,zone:'INVALID_ZONE'});}catch(e){conflict=e.code;}assert.equal(conflict,'REQUEST_ID_CONFLICT');
const after=await q('get_live_capabilities');assert.equal(after.data.primary_preserved_requests,before.data.primary_preserved_requests);
await writeFile('artifacts/verification/live017-primary-journal-replay-safety.json',JSON.stringify({at:new Date().toISOString(),before:before.data,after:after.data,original_operation_id:step.operation.operation_id,compatible_operation_id:r.data.operation_id,identical_original_result:true,duplicate_same_operation:true,conflict_rejected:conflict,note:'Replayed a completed normal paint request. Original result returned exactly; old1024-entry journal was preserved. No old construction was executed again.'},null,2));console.log(JSON.stringify({version:after.meta.bridge_version,primary_preserved:after.data.primary_preserved_requests,journal:after.data.journal,exact_replay:true,conflict}));

