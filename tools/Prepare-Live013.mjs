import{readFile,writeFile}from'node:fs/promises';
async function edit(file,pairs){let s=await readFile(file,'utf8');for(const[a,b]of pairs){if(!s.includes(a))throw new Error('Expected source: '+file);s=s.replace(a,b);}await writeFile(file,s);}
await edit('live-tools/Host.cs',[
 ['plugin.name == "AutoCitiesLiveTools011")','plugin.name == "AutoCitiesLiveTools011" || plugin.name == "AutoCitiesLiveTools012")'],['new GameObject("AutoCitiesLiveTools012")','new GameObject("AutoCitiesLiveTools013")'],['"0.12.0-live"','"0.13.0-live"']]);
await edit('live-tools/Router.cs',[
 ['internal static readonly string[] Tools = {','internal static readonly string[] Tools = { "get_live_pedestrian_activity",'],
 ['if (tool == "get_live_capabilities")','if(tool=="get_live_pedestrian_activity")return PedestrianActivity.Execute(args);\n            if (tool == "get_live_capabilities")']]);
await edit('mcp/tools.mjs',[[
 'start_node: integer(1,32767), end_node: integer(1,32767), start_elevation:',
 'start_node: integer(1,32767), end_node: integer(1,32767), start_segment:integer(1,65535),end_segment:integer(1,65535), start_elevation:'
]]);
console.log('Prepared native local-road endpoint binding and read-only real pedestrian observation.');
