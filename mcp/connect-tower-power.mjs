import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('tower-power-final-span');
await flow.network('tower_terminal', { prefab: 'Power Line', start_x: 570, start_z: 500, end_x: 582, end_z: 500 });
await flow.finish();
