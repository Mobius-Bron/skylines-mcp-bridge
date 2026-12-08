import { queryGame } from './bridge-client.mjs';
const result = (await queryGame('get_buildings', { min_x: -960, min_z: -960, max_x: 960, max_z: 960, limit: 500 })).data;
const names = new Set(['police_station_EU', 'firehouse_EU', 'medicalclinicEU', 'Elementary_School_EU', 'Landfill Site']);
console.log(JSON.stringify(result.items.filter(item => names.has(item.prefab)), null, 2));
