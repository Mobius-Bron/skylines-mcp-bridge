import { queryGame } from './bridge-client.mjs';
import {surveyBuildings}from'./city-survey.mjs';
const [city, economy, services, buildings, prefabs] = await Promise.all([
  queryGame('get_city_summary'), queryGame('get_economy'), queryGame('get_city_services'),
  surveyBuildings(),
  queryGame('list_prefabs', { kind: 'building', filter: 'High', limit: 100 }),
]);
if (buildings.data.truncated) throw new Error('Building survey truncated');
console.log(JSON.stringify({ city: city.data, economy: { net: economy.data.cash_delta_display, happiness: economy.data.happiness, crime: economy.data.crime_rate, unemployment: economy.data.unemployment }, services: services.data,
  garden: buildings.data.items.filter(item => item.prefab === 'JapaneseGarden'),
  problems: buildings.data.items.filter(item => item.problems !== 'None').map(item => ({ id: item.building_id, prefab: item.prefab, position: item.position, problems: item.problems })),
  high_school: prefabs.data.items,
}, null, 2));
