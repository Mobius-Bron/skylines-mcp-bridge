import{Workflow}from'./workflow.mjs';import{readFile}from'node:fs/promises';
const infra=JSON.parse(await readFile('artifacts/workflows/south-bay-employment-twelve-block-infrastructure.json','utf8'));if(infra.state!=='completed')throw new Error('Roads and real dual water feeds required');
const f=await Workflow.open('south-bay-civic-exhibition-metro-and-water-reserve'),built={};
for(const[role,prefab,x,z,angle,budget]of[
 ['metro','Metro Entrance',-1420,-2184,180,1500000],['fire','firehouse_EU',-1640,-2176,180,1200000],['police','police_station_EU',-1504,-2176,180,1200000],['primary','Elementary_School_EU',-1280,-2172,180,1000000],['clinic','medicalclinicEU',-1120,-2176,180,1000000],
 ['library','Library 01',-1480,-2760,180,2200000],['highschool','highschool_EU',-1120,-2740,180,2400000],['expo','ExpoCenter',-1280,-2600,180,10000000],['garden','Regular Park',-1620,-2680,0,100000],
 ['water_west','Water Tower',-1680,-2840,0,350000],['water_east','Water Tower',-1600,-2840,0,350000]
]){
 const args={prefab,x,z,angle};let p;try{p=await f.mutate(role+'_check','preview_live_building',args);}catch(e){console.log(JSON.stringify({role,error:e.message}));continue;}
 console.log(JSON.stringify({role,preview:p}));if(p.state!=='preview_ready')continue;const b=await f.building(role,args,{live:true,budget});built[role]=b.details;f.record.facilities=built;await f.persist();await f.mutate(role+'_planned_commissioning_off','set_live_facility_enabled',{building_id:b.details.building_id,enabled:false});
}
for(const role of['metro','fire','police','primary','clinic','library','highschool','expo','garden','water_west','water_east'])if(!built[role])throw new Error('Normal placement adjustment required: '+role);
f.record.note='Normal public construction; kept disabled pending power and actual water-node connections. No private zoning yet.';await f.finish();console.log(JSON.stringify(built));
