import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const city=(await queryGame('get_city_summary')).data;
if(!city.paused||city.money_display<23000)throw new Error('Require paused city and neighborhood funds');
const flow=await Workflow.open('southwest-garden-neighborhood');
for(const[label,start_x,start_z,end_x,end_z]of[
 ['north_connector',-480,-260,-880,-260],['west_connector',-880,-260,-880,-700],
 ['north_street',-880,-700,-640,-700],['east_street',-640,-700,-640,-900],
 ['south_street',-640,-900,-880,-900],['west_street',-880,-900,-880,-700],
])await flow.network(label,{prefab:'Basic Road',start_x,start_z,end_x,end_z});
for(const[label,start_x,start_z,end_x,end_z]of[
 ['water_north_link',-480,-260,-880,-260],['water_west_link',-880,-260,-880,-700],
 ['water_north',-880,-700,-640,-700],['water_east',-640,-700,-640,-900],
 ['water_south',-640,-900,-880,-900],['water_west',-880,-900,-880,-700],
])await flow.network(label,{prefab:'Water Pipe',start_x,start_z,end_x,end_z});
for(const[label,start_x,start_z,end_x,end_z]of[
 ['north_power',-650,-660,-840,-660],['road_clearance',-840,-660,-920,-660],
 ['boundary_offset',-920,-660,-940,-660],['outer_power',-940,-660,-940,-900],
 ['east_power',-540,-740,-620,-800],
])await flow.network(label,{prefab:'Power Line',start_x,start_z,end_x,end_z});
for(const[label,bounds]of[
 ['north_inner',{min_x:-868,min_z:-736,max_x:-652,max_z:-712}],
 ['north_outer',{min_x:-868,min_z:-688,max_x:-652,max_z:-664}],
 ['south_inner',{min_x:-868,min_z:-888,max_x:-652,max_z:-864}],
 ['south_outer',{min_x:-868,min_z:-936,max_x:-652,max_z:-912}],
 ['west_inner',{min_x:-868,min_z:-856,max_x:-844,max_z:-744}],
 ['west_outer',{min_x:-916,min_z:-856,max_x:-892,max_z:-744}],
 ['east_inner',{min_x:-676,min_z:-856,max_x:-652,max_z:-744}],
]){const r=await flow.mutate(label,'paint_zones',{...bounds,zone:'ResidentialLow'});console.log(JSON.stringify({label,changed_cells:r.changed_cells}));}
await flow.finish();
