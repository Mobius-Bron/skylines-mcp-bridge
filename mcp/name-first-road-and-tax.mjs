import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const roads = (await queryGame('get_networks', { min_x: 240, min_z: 280, max_x: 480, max_z: 320, limit: 1000 })).data;
const street = roads.items.find(item => item.prefab === 'Basic Road' && Math.abs(item.start.z - 300) < 0.5 && Math.abs(item.end.z - 300) < 0.5);
if (!street) throw new Error('Find a permanent industrial street before renaming');
const flow = await Workflow.open('first-road-name-and-normal-tax');
console.log(JSON.stringify(await flow.mutate('road_name', 'rename_road', { segment_id: street.segment_id, name: 'Steve' })));
for (const service of ['Residential', 'Commercial', 'Industrial']) console.log(JSON.stringify(await flow.mutate('tax_' + service, 'set_tax_rate', { service, rate: 11 })));
await flow.finish();
