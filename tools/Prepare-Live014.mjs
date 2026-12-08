import{readFile,writeFile}from'node:fs/promises';
async function edit(file,pairs){let s=await readFile(file,'utf8');for(const[a,b]of pairs){if(!s.includes(a))throw new Error('Expected source: '+file);s=s.replace(a,b);}await writeFile(file,s);}
await edit('live-tools/Host.cs',[
 ['plugin.name == "AutoCitiesLiveTools012")','plugin.name == "AutoCitiesLiveTools012" || plugin.name == "AutoCitiesLiveTools013")'],['new GameObject("AutoCitiesLiveTools013")','new GameObject("AutoCitiesLiveTools014")'],['"0.13.0-live"','"0.14.0-live"']]);
await edit('live-tools/Router.cs',[
 ['internal static readonly string[] Tools = {','internal static readonly string[] Tools = { "get_live_pedestrian_connections",'],
 ['if (tool == "get_live_capabilities")','if(tool=="get_live_pedestrian_connections")return PedestrianConnections.Execute(args);\n            if (tool == "get_live_capabilities")']]);
console.log('Prepared read-only native sidewalk lane connection audit. Gameplay controls unchanged.');
