import{Workflow}from'./workflow.mjs';import{queryGame as q}from'./bridge-client.mjs';import{copyFile,stat,writeFile}from'node:fs/promises';
const f=await Workflow.open('green-city-nuclear-and-transit-visual-record'),original=(await q('get_camera')).data,views=[];
for(const[name,camera]of[['绿色转型全景',{x:-500,z:-900,angle_x:15,angle_y:75,zoom:4000}],['核电与公用设施园区',{x:-2700,z:-1430,angle_x:110,angle_y:55,zoom:900}]]){
await f.mutate(name==='绿色转型全景'?'wide_camera':'nuclear_camera','set_camera',camera);await new Promise(r=>setTimeout(r,1200));const result=await f.mutate(name==='绿色转型全景'?'wide_capture':'nuclear_capture','capture_view',{});
let exists=false;for(let i=0;i<30;i++){try{exists=(await stat(result.path)).size>10000;}catch(e){if(e.code!=='ENOENT')throw e;}if(exists)break;await new Promise(r=>setTimeout(r,500));}if(!exists)throw new Error('Native screenshot not completed');
const destination='docs/城市运营/图片/2026-12-08_'+name+'.png';await copyFile(result.path,destination);views.push({name,camera,path:destination,bytes:(await stat(destination)).size});}
await f.mutate('restore_user_camera','set_camera',original);await writeFile('artifacts/verification/green-city-visual-record.json',JSON.stringify({at:new Date().toISOString(),views,original_camera_restored:true},null,2));await f.finish();console.log(JSON.stringify(views));
