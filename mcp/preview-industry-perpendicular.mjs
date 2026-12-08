import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const nodes = (await queryGame('get_network_nodes', { min_x: 510, min_z: 290, max_x: 530, max_z: 510, limit: 20, filter: 'Power' })).data;
console.log(JSON.stringify({ existing_nodes: nodes.items }, null, 2));
const middle = nodes.items.filter(item => item.segments.length === 2).sort((a, b) => Math.abs(a.position.z - 356) - Math.abs(b.position.z - 356))[0];
if (!middle) throw new Error('Inspect actual line subdivisions before selecting a new branch');
const flow = await Workflow.open('industry-power-perpendicular-search');
for (const end_x of [500, 496, 492]) {
  const result = await flow.mutate('endpoint_' + end_x, 'preview_network', { prefab: 'Power Line', start_x: middle.position.x, start_z: middle.position.z, start_node: middle.node_id, end_x, end_z: middle.position.z });
  console.log(JSON.stringify({ end_x, ...result }));
}
await flow.finish();
