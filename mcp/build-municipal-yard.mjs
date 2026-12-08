import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('municipal-yard-infrastructure');
await flow.network('connector', { prefab: 'Basic Road', start_x: 480, start_z: 300, end_x: 640, end_z: 300 });
await flow.network('north_frontage', { prefab: 'Basic Road', start_x: 640, start_z: 300, end_x: 768, end_z: 300 });
await flow.network('east_access', { prefab: 'Basic Road', start_x: 768, start_z: 300, end_x: 768, end_z: 220 });
await flow.network('south_frontage', { prefab: 'Basic Road', start_x: 768, start_z: 220, end_x: 640, end_z: 220 });
await flow.network('water', { prefab: 'Water Pipe', start_x: 480, start_z: 300, end_x: 768, end_z: 300 });
await flow.network('power', { prefab: 'Power Line', start_x: 560, start_z: 240, end_x: 656, end_z: 240 });
await flow.finish();
