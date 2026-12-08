import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('first-civic-services');
await flow.building('clinic', { prefab: 'medicalclinicEU', x: 160, z: 476, angle: 180 }, { budget: 1000000 });
await flow.building('school', { prefab: 'Elementary_School_EU', x: 216, z: 600, angle: 270 }, { budget: 1000000 });
await flow.finish();
