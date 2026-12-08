import { queryGame } from './bridge-client.mjs';
for (const name of ['highschool_EU','Cemetery','Water Tower','Wind Turbine']) console.log(JSON.stringify({ prefab:(await queryGame('get_live_prefab',{name})).data }));
for (const [x,z] of [[160,100],[-160,-180],[-240,-260],[-480,-260],[-480,-500],[-480,-740],[-240,-740],[-650,-500],[-600,-660]]) {
  console.log(JSON.stringify({ terrain:(await queryGame('sample_terrain',{x,z})).data }));
}
