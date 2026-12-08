import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const city = (await queryGame('get_city_summary')).data;
if (!city.paused || city.money_display < 70000) throw new Error('Require paused city and expansion funds');
const flow = await Workflow.open('river-bridge-and-opposite-utilities');
await flow.network('east_ramp',{prefab:'Basic Road',start_x:240,start_z:180,start_node:25356,end_x:160,end_z:100,start_elevation:0,end_elevation:12},{live:true,budget:200000});
await flow.network('river_span',{prefab:'Basic Road',start_x:160,start_z:100,end_x:-160,end_z:-180,start_elevation:12,end_elevation:12},{live:true,budget:1000000});
await flow.network('west_ramp',{prefab:'Basic Road',start_x:-160,start_z:-180,end_x:-240,end_z:-260,start_elevation:12,end_elevation:0},{live:true,budget:200000});
await flow.network('under_river_main',{prefab:'Water Pipe',start_x:240,start_z:180,end_x:-240,end_z:-260},{budget:250000});
for (const [label,start_x,start_z,end_x,end_z] of [
  ['water_east_north',-240,-260,-240,-500],['water_east_south',-240,-500,-240,-740],
  ['water_south',-240,-740,-480,-740],['water_west_south',-480,-740,-480,-500],
  ['water_west_north',-480,-500,-480,-260],['water_north',-480,-260,-240,-260],
  ['water_centre',-240,-500,-480,-500],
]) await flow.network(label,{prefab:'Water Pipe',start_x,start_z,end_x,end_z});
await flow.building('wind',{prefab:'Wind Turbine',x:-650,z:-500,angle:0},{budget:600000});
await flow.building('water_tower',{prefab:'Water Tower',x:-600,z:-660,angle:0},{budget:350000});
await flow.network('tower_water_south',{prefab:'Water Pipe',start_x:-480,start_z:-740,end_x:-600,end_z:-740});
await flow.network('tower_water_terminal',{prefab:'Water Pipe',start_x:-600,start_z:-740,end_x:-600,end_z:-660});
for (const [label,start_x,start_z,end_x,end_z] of [
  ['wind_line',-650,-540,-540,-540],['power_west_south',-540,-540,-540,-740],
  ['power_west_north',-540,-540,-540,-280],['tower_line',-650,-540,-650,-660],
  ['tower_terminal',-650,-660,-618,-660],['campus_feed',-540,-540,-420,-540],
  ['campus_terminal',-420,-540,-420,-360],
]) await flow.network(label,{prefab:'Power Line',start_x,start_z,end_x,end_z});
await flow.finish();
