import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
const city=(await queryGame('get_city_summary')).data;
if(!city.paused||city.money_display<50000)throw new Error('Require paused city and resource-centre budget');
const flow=await Workflow.open('south-resource-centre-coal-and-garbage');
for(const[label,start_x,start_z,end_x,end_z]of[
 ['arrival_extension',-94,-740,160,-740],['east_street',160,-740,160,-500],
 ['north_street',160,-500,-94,-500],['west_street',-94,-500,-94,-740],
])await flow.network(label,{prefab:'Basic Road',start_x,start_z,end_x,end_z});
for(const[label,start_x,start_z,end_x,end_z]of[
 ['water_link',-240,-740,-94,-740],['water_south',-94,-740,160,-740],
 ['water_east',160,-740,160,-500],['water_north',160,-500,-94,-500],['water_west',-94,-500,-94,-740],
])await flow.network(label,{prefab:'Water Pipe',start_x,start_z,end_x,end_z});
await flow.building('coal',{prefab:'Coal Power Plant',x:80,z:-764,angle:0},{live:true,budget:1900000});
await flow.building('landfill',{prefab:'Landfill Site',x:80,z:-716,angle:180},{live:true,budget:400000});
for(const[label,start_x,start_z,end_x,end_z]of[
 ['west_drop',-540,-740,-540,-840],['west_link',-540,-840,-260,-840],
 ['entrance_crossing',-260,-840,-40,-840],['coal_branch',-40,-840,80,-840],['coal_terminal',80,-840,80,-808],
])await flow.network(label,{prefab:'Power Line',start_x,start_z,end_x,end_z});
for(const[label,bounds,zone]of[
 ['industrial_east',{min_x:124,min_z:-692,max_x:148,max_z:-548},'Industrial'],
 ['industrial_north',{min_x:-24,min_z:-536,max_x:144,max_z:-512},'Industrial'],
 ['western_shops',{min_x:-84,min_z:-692,max_x:-56,max_z:-548},'CommercialLow'],
]){const r=await flow.mutate(label,'paint_zones',{...bounds,zone});console.log(JSON.stringify({label,changed_cells:r.changed_cells}));}
await flow.finish();
