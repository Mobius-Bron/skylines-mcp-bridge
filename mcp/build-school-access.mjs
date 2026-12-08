import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('school-service-court');
await flow.network('entry', { prefab: 'Basic Road', start_x: 240, start_z: 564, end_x: 176, end_z: 564 });
await flow.network('service_lane', { prefab: 'Basic Road', start_x: 176, start_z: 564, end_x: 176, end_z: 636 });
await flow.finish();
