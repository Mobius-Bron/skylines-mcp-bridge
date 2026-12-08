import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('river-bridge-native-survey');
for (const [label,args] of [
  ['east_ramp',{prefab:'Basic Road',start_x:240,start_z:180,start_node:25356,end_x:160,end_z:100,start_elevation:0,end_elevation:12}],
  ['river_span',{prefab:'Basic Road',start_x:160,start_z:100,end_x:-160,end_z:-180,start_elevation:12,end_elevation:12}],
  ['west_ramp',{prefab:'Basic Road',start_x:-160,start_z:-180,end_x:-240,end_z:-260,start_elevation:12,end_elevation:0}],
]) console.log(JSON.stringify({label,preview:await flow.mutate(label,'preview_live_network',args)}));
await flow.finish();
