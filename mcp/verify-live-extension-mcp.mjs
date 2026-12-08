import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
const client=new Client({name:'verify-live-extension',version:'1.0.0'});
try{
 await client.connect(new StdioClientTransport({command:process.execPath,args:[path.join(import.meta.dirname,'server.mjs')]}));
 const {tools}=await client.listTools();
 const read=async(name)=>{const result=await client.callTool({name,arguments:{}});assert.ok(!result.isError,name);return result.structuredContent;};
 const primary=await read('get_game_status'),live=await read('get_live_capabilities');
 assert.equal(primary.meta.session_id,live.meta.session_id);assert.ok(tools.some(tool=>tool.name==='preview_live_building'));
 const report={at:new Date().toISOString(),transport:'real MCP STDIO',tools:tools.length,primary:primary.data,live:live.data,session:primary.meta.session_id};
 await writeFile(new URL('../artifacts/verification/live-extension-mcp.json',import.meta.url),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
}finally{await client.close();}
