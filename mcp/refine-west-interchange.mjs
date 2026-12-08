import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const flow=await Workflow.open('west-interchange-refined-exit-and-land');
const tile=(await queryGame('get_live_tiles')).data.items.find(t=>t.x===1&&t.z===1);
if(tile?.can_purchase&&tile.price_raw<=1000000)console.log(JSON.stringify({land:await flow.mutate('southwest_land','purchase_live_tile',{x:1,z:1,max_cost_raw:tile.price_raw})}));
for(const[label,control_x,control_z]of[['exit_wide',-1540,-795.8979],['exit_outer',-1520,-775],['exit_north',-1550,-750]]){
 const p=await flow.mutate(label,'preview_live_network',{prefab:'HighwayRamp',start_x:-1451.254,start_z:-795.8979,start_node:23614,end_x:-1540,end_z:-720,start_elevation:0,end_elevation:12,control_x,control_z});console.log(JSON.stringify({label,preview:p}));
}
const south=await flow.mutate('south_landing','preview_live_network',{prefab:'Medium Road',start_x:-1540,start_z:-880,end_x:-1420,end_z:-940,start_elevation:12,end_elevation:0});console.log(JSON.stringify({label:'south_landing',preview:south}));
await flow.finish();
