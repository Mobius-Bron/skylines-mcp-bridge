import { Workflow } from './workflow.mjs';
const flow=await Workflow.open('opposite-campus-power-north-route');
await flow.network('north_clearance',{prefab:'Power Line',start_x:-540,start_z:-280,end_x:-540,end_z:-220});
await flow.network('north_crossing',{prefab:'Power Line',start_x:-540,start_z:-220,end_x:-360,end_z:-220});
await flow.network('campus_terminal',{prefab:'Power Line',start_x:-360,start_z:-220,end_x:-360,end_z:-340});
await flow.finish();
