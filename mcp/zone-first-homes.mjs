import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('first-homes-east-strip');
const result = await flow.mutate('zone', 'paint_zones', { min_x: 440, min_z: 548, max_x: 472, max_z: 684, zone: 'ResidentialLow' });
console.log(JSON.stringify({ changed_cells: result.changed_cells, total_cells: result.total, sample_cells: result.items.slice(0, 3) }, null, 2));
await flow.finish();
