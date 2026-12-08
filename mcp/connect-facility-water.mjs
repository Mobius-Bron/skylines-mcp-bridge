import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const city = (await queryGame('get_city_summary')).data;
if (city.city_name !== '澄湾' || !city.paused || city.money_display < 15000) throw new Error('Expected paused city with reserves');
const facilities = (await queryGame('get_buildings', { min_x: -100, min_z: 200, max_x: 700, max_z: 800, limit: 100 })).data.items;
function connector(prefab) {
  const building = facilities.find(item => item.prefab === prefab);
  const points = building?.network_nodes?.filter(item => item.prefab === 'Water Pipe');
  if (points?.length !== 1) throw new Error(`Expected one real water connector for ${prefab}`);
  return points[0];
}
const tower = connector('Water Tower'), outlet = connector('Water Outlet');
const flow = await Workflow.open('facility-water-connections-v012');
await flow.network('tower', { prefab: 'Water Pipe', start_x: tower.position.x, start_z: tower.position.z, start_node: tower.node_id, end_x: 480, end_z: 500 });
await flow.network('middle', { prefab: 'Water Pipe', start_x: 480, start_z: 500, end_x: 240, end_z: 500 });
await flow.network('east_north', { prefab: 'Water Pipe', start_x: 480, start_z: 500, end_x: 480, end_z: 700 });
await flow.network('north', { prefab: 'Water Pipe', start_x: 480, start_z: 700, end_x: 240, end_z: 700 });
await flow.network('west_north', { prefab: 'Water Pipe', start_x: 240, start_z: 700, end_x: 240, end_z: 500 });
await flow.network('east_south', { prefab: 'Water Pipe', start_x: 480, start_z: 500, end_x: 480, end_z: 300 });
await flow.network('south', { prefab: 'Water Pipe', start_x: 480, start_z: 300, end_x: 240, end_z: 300 });
await flow.network('west_south', { prefab: 'Water Pipe', start_x: 240, start_z: 300, end_x: 240, end_z: 500 });
await flow.network('outlet', { prefab: 'Water Pipe', start_x: 240, start_z: 300, end_x: outlet.position.x, end_z: outlet.position.z, end_node: outlet.node_id });
await flow.finish();
