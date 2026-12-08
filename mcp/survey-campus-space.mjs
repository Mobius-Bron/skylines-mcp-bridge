import { queryGame } from './bridge-client.mjs';
const result = await queryGame('get_buildings', { min_x: 0, min_z: 500, max_x: 176, max_z: 700, limit: 100 });
console.log(JSON.stringify(result.data.items.map(item => ({ id: item.building_id, prefab: item.prefab, position: item.position, problems: item.problems })), null, 2));
console.log(JSON.stringify((await queryGame('get_ui_state')).data));
