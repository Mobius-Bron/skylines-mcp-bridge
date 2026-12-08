import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('school-in-service-court');
await flow.building('school', { prefab: 'Elementary_School_EU', x: 216, z: 600, angle: 270 }, { budget: 1000000 });
await flow.finish();
