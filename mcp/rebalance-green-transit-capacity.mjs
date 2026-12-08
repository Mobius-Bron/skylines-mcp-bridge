import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{writeFile}from'node:fs/promises';
const f=await Workflow.open('green-transition-evidence-based-transit-capacity');
const before={loads:(await q('get_live_transit_loads')).data,economy:(await q('get_economy')).data};
const changes=[];
// Global150 permits M2 (already line150) to dispatch more trains. Scale quieter routes
// to retain roughly their previous effective allocation, not indiscriminately double them.
for(const[id,budget]of[[62,100],[106,75],[132,75],[189,50],[247,50],[149,75],[234,75],[140,150],[30,150],[42,150],[100,150],[124,150],[164,150],[166,150],[200,125],[207,125]])changes.push(await f.mutate('line_'+id,'set_live_line_budget',{line_id:id,budget}));
for(const night of[false,true])changes.push(await f.mutate('public_transport_'+(night?'night':'day'),'set_service_budget',{service:'PublicTransport',budget:150,night}));
await writeFile('artifacts/verification/green-transit-capacity-rebalance.json',JSON.stringify({at:new Date().toISOString(),before,changes,after:(await q('get_live_transport')).data,note:'Native allocation only. Dispatch, occupancy, waits and maintenance cost require subsequent observation. Waiting counts may overlap on compatible shared stops; do not sum all lines as unique residents.'},null,2));await f.finish();console.log(JSON.stringify({state:'native_budgets_applied',changes:changes.length}));
