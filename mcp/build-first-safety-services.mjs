import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('first-fire-and-police');
await flow.mutate('milestone_notice', 'dismiss_milestone', {});
await flow.building('fire', { prefab: 'firehouse_EU', x: -24, z: 588, angle: 90 }, { budget: 1200000 });
await flow.building('police', { prefab: 'police_station_EU', x: -24, z: 628, angle: 90 }, { budget: 1200000 });
await flow.finish();
