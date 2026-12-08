import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('industry-power-final-span');
await flow.network('terminal', { prefab: 'Power Line', start_x: 520, start_z: 300, end_x: 496, end_z: 360 });
await flow.finish();
