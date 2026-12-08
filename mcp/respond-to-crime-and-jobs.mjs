import { Workflow } from './workflow.mjs';
const flow = await Workflow.open('crime-and-employment-response');
await flow.mutate('police_day', 'set_service_budget', { service: 'PoliceDepartment', budget: 125, night: false });
await flow.mutate('police_night', 'set_service_budget', { service: 'PoliceDepartment', budget: 125, night: true });
for (const [label, args] of [
  ['industrial_jobs', { min_x: 208, min_z: 308, max_x: 232, max_z: 420, zone: 'Industrial' }],
  ['north_shops', { min_x: -36, min_z: 820, max_x: -12, max_z: 884, zone: 'CommercialLow' }],
]) {
  const result = await flow.mutate(label, 'paint_zones', args);
  console.log(JSON.stringify({ label, changed_cells: result.changed_cells, total_cells: result.total }));
}
await flow.finish();
