import{queryGame as q}from'./bridge-client.mjs';
const p=(await q('get_live_line_paths',{line_id:62})).data,s=(await q('get_live_facility_status',{building_id:43822})).data;console.log(JSON.stringify({ready:p.all_paths_ready,paths:p.paths,line:p.line,station:{flags:s.flags,problems:s.problems}}));
