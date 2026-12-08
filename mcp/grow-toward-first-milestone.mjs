import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('growth-toward-first-milestone');
await flow.mutate('water_day', 'set_service_budget', { service: 'Water', budget: 75, night: false });
await flow.mutate('water_night', 'set_service_budget', { service: 'Water', budget: 75, night: true });
for (const [label, args] of [
  ['homes_north_outer', { min_x: 248, min_z: 712, max_x: 472, max_z: 740, zone: 'ResidentialLow' }],
  ['industry_outer_south', { min_x: 248, min_z: 264, max_x: 472, max_z: 288, zone: 'Industrial' }],
  ['shops_west_main', { min_x: 12, min_z: 464, max_x: 112, max_z: 488, zone: 'CommercialLow' }],
]) {
  const result = await flow.mutate(label, 'paint_zones', args);
  console.log(JSON.stringify({ label, changed_cells: result.changed_cells, total_cells: result.total }));
}
await flow.finish();
