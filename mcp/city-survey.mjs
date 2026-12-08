import{queryGame}from'./bridge-client.mjs';
export async function ownedBounds(){
 const tiles=(await queryGame('get_map_tiles')).data.items.filter(t=>t.owned);
 if(!tiles.length)throw new Error('No owned map tiles');
 return{min_x:Math.min(...tiles.map(t=>t.min_x)),min_z:Math.min(...tiles.map(t=>t.min_z)),max_x:Math.max(...tiles.map(t=>t.max_x)),max_z:Math.max(...tiles.map(t=>t.max_z))};
}
async function survey(tool,bounds,limit){
 const found=new Map();let meta,calls=0;const key=tool==='get_buildings'?'building_id':'segment_id';
 async function read(b,depth){
  if(++calls>256||depth>8)throw new Error('Survey density limit');
  const r=await queryGame(tool,{...b,limit});
  if(meta&&meta.session_id!==r.meta.session_id)throw new Error('City session changed during survey');meta=r.meta;
  if(!r.data.truncated){for(const item of r.data.items)found.set(item[key],item);return;}
  const x=(b.min_x+b.max_x)/2,z=(b.min_z+b.max_z)/2;
  for(const[min_x,max_x,min_z,max_z]of[[b.min_x,x,b.min_z,z],[x,b.max_x,b.min_z,z],[b.min_x,x,z,b.max_z],[x,b.max_x,z,b.max_z]])await read({min_x,max_x,min_z,max_z},depth+1);
 }
 await read(bounds??await ownedBounds(),0);
 return{ok:true,meta,data:{items:[...found.values()],total:found.size,truncated:false,survey_regions:calls}};
}
export const surveyNetworks=bounds=>survey('get_networks',bounds,1000);
export const surveyBuildings=bounds=>survey('get_buildings',bounds,500);
