import{Workflow}from'./workflow.mjs';import{queryGame}from'./bridge-client.mjs';
const city=(await queryGame('get_city_summary')).data;
if(city.city_name!=='澄湾'||city.money_display<40000)throw new Error('Require western-town starting budget');
if((await queryGame('get_ui_state')).data.modal_input)throw new Error('User/modal UI active');
const owned=(await queryGame('get_map_tiles')).data.items.some(t=>t.x===1&&t.z===2&&t.owned);if(!owned)throw new Error('Western land must be normally purchased first');
const flow=await Workflow.open('western-new-town-grid-and-civic-centre');
const loan=(await queryGame('get_live_loans')).data.items.find(l=>l.index===1);
if(!flow.record.steps.development_loan&&(!loan.unlocked||loan.active||loan.offer_display!==60000))throw new Error('Expected normal second-bank offer');
console.log(JSON.stringify({label:'development_loan',result:await flow.mutate('development_loan','take_live_loan',{index:1,max_amount_raw:6000000})}));
const xs=[-1120,-1240,-1360,-1480,-1600],zs=[-280,-400,-520,-640,-760,-880];
for(let i=0;i<zs.length-1;i++)await flow.network('spine_'+i,{prefab:'Basic Road',start_x:xs[0],start_z:zs[i],end_x:xs[0],end_z:zs[i+1]},{live:true});
await flow.network('old_town_connection',{prefab:'Basic Road',start_x:-880,start_z:-700,end_x:-1120,end_z:-640},{live:true});
// The original highway occupies the southwest corner near z=-780. Preserve the
// rejected preview and retain already-built southern access streets as a buffer.
for(let row=0;row<5;row++)for(let col=0;col<xs.length-1;col++){
 if(row===4&&col===3)continue;
 await flow.network('cross_'+row+'_'+col,{prefab:'Basic Road',start_x:xs[col],start_z:zs[row],end_x:xs[col+1],end_z:zs[row]},{live:true});
}
for(let col=1;col<xs.length;col++)for(let row=0;row<3;row++)await flow.network('street_'+col+'_'+row,{prefab:'Basic Road',start_x:xs[col],start_z:zs[row],end_x:xs[col],end_z:zs[row+1]},{live:true});
for(let col=0;col<xs.length;col++)await flow.network('north_extension_'+col,{prefab:'Basic Road',start_x:xs[col],start_z:-280,end_x:xs[col],end_z:-160},{live:true});
for(let col=0;col<xs.length-1;col++)await flow.network('north_new_cross_'+col,{prefab:'Basic Road',start_x:xs[col],start_z:-160,end_x:xs[col+1],end_z:-160},{live:true});
await flow.network('water_link',{prefab:'Water Pipe',start_x:-880,start_z:-700,end_x:-1120,end_z:-640},{live:true});
await flow.network('water_spine_north',{prefab:'Water Pipe',start_x:-1120,start_z:-640,end_x:-1120,end_z:-160},{live:true});
await flow.network('water_spine_south',{prefab:'Water Pipe',start_x:-1120,start_z:-640,end_x:-1120,end_z:-880},{live:true});
for(let col=0;col<xs.length-1;col++)await flow.network('water_top_'+col,{prefab:'Water Pipe',start_x:xs[col],start_z:-160,end_x:xs[col+1],end_z:-160},{live:true});
for(let col=1;col<xs.length;col++)await flow.network('water_column_'+col,{prefab:'Water Pipe',start_x:xs[col],start_z:-160,end_x:xs[col],end_z:-640},{live:true});
for(const[label,start_x,start_z,end_x,end_z]of[
 ['power_link',-940,-900,-1020,-900],['power_east',-1020,-900,-1020,-100],
 ['power_north',-1020,-100,-1660,-100],['power_west',-1660,-100,-1660,-700],
 ['power_south',-1660,-700,-1080,-700],
])await flow.network(label,{prefab:'Power Line',start_x,start_z,end_x,end_z},{live:true});
const nodes=(await queryGame('get_network_nodes',{min_x:-1300,min_z:-105,max_x:-1120,max_z:-95,filter:'Power Line',limit:100})).data.items;
const source=nodes.sort((a,b)=>Math.abs(a.position.x+1204)-Math.abs(b.position.x+1204))[0];if(!source)throw new Error('No real north power node');
await flow.network('civic_power_terminal',{prefab:'Power Line',start_x:source.position.x,start_z:source.position.z,start_node:source.node_id,end_x:-1204,end_z:-260},{live:true});
for(const[label,prefab,x,z,angle,budget]of[
 ['clinic','medicalclinicEU',-1204,-304,0,1000000],['police','police_station_EU',-1148,-304,0,1200000],
 ['fire','firehouse_EU',-1216,-364,270,1200000],['garden','JapaneseGarden',-1160,-376,180,250000],
])await flow.building(label,{prefab,x,z,angle},{live:true,budget});
for(const[label,bounds]of[
 ['western_homes',{min_x:-1640,min_z:-688,max_x:-1488,max_z:-120}],
 ['central_homes',{min_x:-1488,min_z:-688,max_x:-1248,max_z:-120}],
 ['eastern_south_homes',{min_x:-1240,min_z:-688,max_x:-1080,max_z:-408}],
 ['north_outer_homes',{min_x:-1240,min_z:-272,max_x:-1080,max_z:-120}],
 ['east_outer_homes',{min_x:-1112,min_z:-408,max_x:-1080,max_z:-272}],
]){const r=await flow.mutate(label,'paint_zones',{...bounds,zone:'ResidentialLow'});console.log(JSON.stringify({label,changed_cells:r.changed_cells}));}
console.log(JSON.stringify(await flow.mutate('southern_commerce','paint_zones',{min_x:-1468,min_z:-748,max_x:-1132,max_z:-724,zone:'CommercialLow'})));
console.log(JSON.stringify(await flow.mutate('district','create_live_district',{name:'林岚新城',min_x:-1640,min_z:-700,max_x:-1080,max_z:-120})));
await flow.finish();
