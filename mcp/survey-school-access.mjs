import { queryGame } from './bridge-client.mjs';
const [nodes, buildings] = await Promise.all([
  queryGame('get_network_nodes', { min_x: -10, min_z: 490, max_x: 250, max_z: 710, limit: 1000, filter: 'Basic Road' }),
  queryGame('get_buildings', { min_x: 150, min_z: 540, max_x: 250, max_z: 660, limit: 100 }),
]);
console.log(JSON.stringify({ road_nodes: nodes.data.items.map(item => ({ id: item.node_id, x: item.position.x, z: item.position.z })), civic_area_buildings: buildings.data.items.map(item => ({ id: item.building_id, prefab: item.prefab, position: item.position })) }, null, 2));
