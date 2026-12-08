import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('first-municipal-landfill');
await flow.building('landfill', { prefab: 'Landfill Site', x: 712, z: 260, angle: 180 }, { budget: 400000 });
await flow.finish();
