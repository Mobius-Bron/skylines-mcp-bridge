import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('west-neighborhood-reuse-entry-street');
// The existing entry street already covers x=74..240 at z=700; do not overlap it.
await flow.network('road_north_gap', { prefab: 'Basic Road', start_x: 0, start_z: 700, end_x: 74, end_z: 700 });
await flow.network('pipe_south', { prefab: 'Water Pipe', start_x: 240, start_z: 500, end_x: 0, end_z: 500 });
await flow.network('pipe_west', { prefab: 'Water Pipe', start_x: 0, start_z: 500, end_x: 0, end_z: 700 });
await flow.network('pipe_north', { prefab: 'Water Pipe', start_x: 0, start_z: 700, end_x: 240, end_z: 700 });
await flow.network('power_south', { prefab: 'Power Line', start_x: 100, start_z: 300, end_x: 100, end_z: 480 });
await flow.finish();
