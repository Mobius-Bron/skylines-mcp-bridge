import { Workflow } from './workflow.mjs';
import { queryGame } from './bridge-client.mjs';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
const flow=await Workflow.open('two-bank-city-first-overview');
await flow.mutate('camera','set_camera',{x:-120,z:40,angle_x:135,angle_y:65,zoom:1600});
await flow.mutate('view','set_info_view',{mode:'None'});
await new Promise(resolve=>setTimeout(resolve,1800));
const capture=await flow.mutate('screenshot','capture_view',{});
const dataRoot=path.join(process.env.LOCALAPPDATA,'Colossal Order','Cities_Skylines','AutoCities');
if(path.dirname(capture.path)!==dataRoot)throw new Error('Unexpected screenshot directory');
let png;
for(let attempt=0;attempt<20;attempt++){
  try{const bytes=await readFile(capture.path);if(bytes.length>24&&bytes.subarray(-8,-4).toString()==='IEND'){png=bytes;break;}}
  catch(error){if(error.code!=='ENOENT')throw error;}
  await new Promise(resolve=>setTimeout(resolve,250));
}
if(!png)throw new Error('Screenshot has not finished rendering');
const directory=new URL('../docs/城市运营/图片/',import.meta.url);await mkdir(directory,{recursive:true});
await writeFile(new URL('澄湾_双岸初建.png',directory),png,{flag:'wx'});
console.log(JSON.stringify({image:'docs/城市运营/图片/澄湾_双岸初建.png',width:png.readUInt32BE(16),height:png.readUInt32BE(20),sha256:createHash('sha256').update(png).digest('hex'),camera:(await queryGame('get_camera')).data}));
await flow.finish();
