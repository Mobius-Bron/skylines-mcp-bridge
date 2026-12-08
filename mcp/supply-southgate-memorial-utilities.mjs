import{Workflow}from'./workflow.mjs';
const f=await Workflow.open('southgate-memorial-utilities-before-operation');
await f.network('memorial_water',{prefab:'Water Pipe',start_x:-2160,start_z:-2200,end_x:-2160,end_z:-2400},{live:true});
for(const[label,a,b]of[['outer_south',[ -2620,-2300],[-2620,-2460]],['south_backbone',[-2620,-2460],[-2200,-2460]],['outside_road_end',[-2200,-2460],[-2080,-2460]],['cemetery_east_terminal',[-2080,-2460],[-2080,-2320]]])await f.network(label,{prefab:'Power Line',start_x:a[0],start_z:a[1],end_x:b[0],end_z:b[1]},{live:true});await f.finish();
