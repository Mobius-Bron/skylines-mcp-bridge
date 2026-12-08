import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { queryGame } from './bridge-client.mjs';
import { tools, validateArguments } from './tools.mjs';
import { operationToolFor } from './live-tool-names.mjs';
import { surveyNetworks } from './city-survey.mjs';

export class Workflow {
  static async open(name) {
    if (!/^[a-z0-9_-]{1,60}$/.test(name)) throw new Error('Invalid workflow name');
    const status = await queryGame('get_game_status');
    if (!status.data.city_loaded || status.data.loading) throw new Error('City is not ready');
    const directory = path.resolve(import.meta.dirname, '../artifacts/workflows');
    await mkdir(directory, { recursive: true });
    const file = path.join(directory, name + '.json');
    let record;
    try { record = JSON.parse(await readFile(file, 'utf8')); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    if (record && record.session_id !== status.meta.session_id) throw new Error('Workflow belongs to another city session; inspect its permanent objects before planning a new workflow');
    if (record?.state === 'completed') throw new Error('Workflow already completed; read city state instead of replaying');
    record ??= { name, session_id: status.meta.session_id, created_at: new Date().toISOString(), state: 'running', steps: {} };
    const workflow = new Workflow(file, record); await workflow.persist(); return workflow;
  }
  constructor(file, record) { this.file = file; this.record = record; }
  async persist() { await writeFile(this.file, JSON.stringify(this.record, null, 2)); }
  async mutate(label, name, provided) {
    let entry = this.record.steps[label];
    if (!entry) {
      entry = this.record.steps[label] = { name, arguments: { session_id: this.record.session_id, request_id: randomUUID(), ...provided } };
      validateArguments(tools.find(tool => tool.name === name).inputSchema, entry.arguments);
      await this.persist();
    } else {
      const original = { ...entry.arguments }; delete original.session_id; delete original.request_id;
      if (entry.name !== name || JSON.stringify(original) !== JSON.stringify(provided)) throw new Error('Step arguments changed; investigate the original operation');
      if (entry.operation?.state === 'completed') return entry.operation.result;
      if (entry.operation && !['queued', 'scheduled', 'executing'].includes(entry.operation.state)) throw new Error('Previous step failed or outcome is unknown; inspect before retrying');
    }
    if (!entry.submission) { entry.submission = await queryGame(name, entry.arguments); await this.persist(); }
    let operation = entry.operation ?? entry.submission.data;
    const deadline = Date.now() + 45000;
    while (['queued', 'scheduled', 'executing'].includes(operation.state) && Date.now() < deadline) {
      await new Promise(resolve => setTimeout(resolve, 200));
      operation = (await queryGame(operationToolFor(name,entry.submission?.meta), { operation_id: operation.operation_id })).data;
    }
    entry.operation = operation; await this.persist();
    if (operation.state !== 'completed') throw new Error(JSON.stringify({ label, operation, record: this.file }));
    return operation.result;
  }
  async network(label, args, { budget = 300000, live = false } = {}) {
    const reused = this.record.steps[label + '_apply']?.operation?.state === 'completed';
    const snapshot = (await surveyNetworks()).data;
    if (snapshot.truncated) throw new Error('Network snapshot truncated');
    const roadName = name => /Road|Highway/.test(name);
    const compatible = segment => segment.prefab === args.prefab || (live && segment.prefab.startsWith(args.prefab)) || (roadName(args.prefab) && roadName(segment.prefab));
    const nodeAt = (x, z) => {
      const nodes = new Set();
      for (const segment of snapshot.items.filter(compatible)) for (const end of ['start', 'end'])
        if (Math.hypot(segment[end].x - x, segment[end].z - z) < 0.25) nodes.add(segment[end + '_node']);
      if (nodes.size > 1) throw new Error('Multiple nodes occupy the same point; inspect topology');
      return [...nodes][0];
    };
    const bound = { ...args };
    for (const end of ['start', 'end']) {
      const id = nodeAt(args[end + '_x'], args[end + '_z']);
      if (id && !bound[end + '_node'] && !bound[end + '_segment']) bound[end + '_node'] = id;
    }
    const previousPreview = this.record.steps[label + '_preview'];
    if (previousPreview) {
      for (const key of Object.keys(bound)) delete bound[key];
      Object.assign(bound, previousPreview.arguments); delete bound.session_id; delete bound.request_id;
    }
    const preview = await this.mutate(label + '_preview', live ? 'preview_live_network' : 'preview_network', bound);
    if (preview.state !== 'preview_ready' || preview.cost_raw > budget) throw new Error(JSON.stringify({ label, preview, budget }));
    const built = await this.mutate(label + '_apply', live ? 'apply_live_construction' : 'apply_construction', { preview_id: preview.preview_id, max_cost_raw: preview.cost_raw });
    const readback = (await surveyNetworks()).data;
    if (readback.truncated || !readback.items.some(segment => segment.segment_id === built.details.segment && compatible(segment))) throw new Error('Permanent network readback failed');
    const summary = (await queryGame('get_city_summary')).data;
    console.log(JSON.stringify(reused ? { label, state: 'previously_built_verified', segment_id: built.details.segment, current_funds: summary.money_display } : { label, built, funds: summary.money_display }));
    return built;
  }
  async building(label, args, { budget = 1000000, live = false } = {}) {
    const reused = this.record.steps[label + '_apply']?.operation?.state === 'completed';
    const preview = await this.mutate(label + '_preview', live ? 'preview_live_building' : 'preview_building', args);
    if (preview.state !== 'preview_ready' || preview.cost_raw > budget) throw new Error(JSON.stringify({ label, preview, budget }));
    const built = await this.mutate(label + '_apply', live ? 'apply_live_construction' : 'apply_construction', { preview_id: preview.preview_id, max_cost_raw: preview.cost_raw });
    const snapshot = (await queryGame('get_buildings', { min_x: args.x - 100, min_z: args.z - 100, max_x: args.x + 100, max_z: args.z + 100, limit: 500 })).data;
    if (!snapshot.items.some(item => item.building_id === built.details.building_id && item.prefab === args.prefab)) throw new Error('Permanent building readback failed');
    const funds=(await queryGame('get_city_summary')).data.money_display;
    console.log(JSON.stringify(reused?{label,state:'previously_built_verified',building_id:built.details.building_id,current_funds:funds}:{label,built,funds}));
    return built;
  }
  async finish() { this.record.state = 'completed'; this.record.completed_at = new Date().toISOString(); await this.persist(); }
}
