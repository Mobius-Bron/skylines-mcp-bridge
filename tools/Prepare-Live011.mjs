import{readFile,writeFile}from'node:fs/promises';
async function edit(file,pairs){let s=await readFile(file,'utf8');for(const[from,to]of pairs){if(!s.includes(from))throw new Error('Expected source not found: '+file);s=s.replace(from,to);}await writeFile(file,s);}
await edit('live-tools/Router.cs',[
 ['internal static readonly string[] Tools = {','internal static readonly string[] Tools = { "rezone_live_vacant_cells",'],
 ['if (Array.IndexOf(Tools, name) < 0)','if(name=="rezone_live_vacant_cells")return true;\n            if (Array.IndexOf(Tools, name) < 0)'],
 ['if (tool == "get_live_capabilities")','if(tool=="rezone_live_vacant_cells")return VacantRezoning.Execute(args);\n            if (tool == "get_live_capabilities")']
]);
await edit('live-tools/Host.cs',[
 ['plugin.name == "AutoCitiesLiveTools009")','plugin.name == "AutoCitiesLiveTools009" || plugin.name == "AutoCitiesLiveTools010")'],
 ['new GameObject("AutoCitiesLiveTools010")','new GameObject("AutoCitiesLiveTools011")'],
 ['"0.10.0-live"','"0.11.0-live"']
]);
await edit('live-tools/Advanced.cs',[
 ['"residential_native",Finals(d.m_residentialData),','"player_native",Finals(d.m_playerData),"effective_residential_demand",Singleton<ZoneManager>.instance.m_residentialDemand,"effective_commercial_demand",Singleton<ZoneManager>.instance.m_commercialDemand,"effective_workplace_demand",Singleton<ZoneManager>.instance.m_workplaceDemand,"residential_native",Finals(d.m_residentialData),']
]);
console.log('Prepared live011 source. Main bridge binary unchanged.');
