const str = (description, maxLength = 300) => ({ type: 'string', minLength: 1, maxLength, description });
const num = (minimum, maximum, description) => ({ type: 'number', minimum, maximum, description });
const integer = (minimum, maximum) => ({ type: 'integer', minimum, maximum });
const bool = { type: 'boolean' };
const bounds = { min_x: num(-8600, 8600), min_z: num(-8600, 8600), max_x: num(-8600, 8600), max_z: num(-8600, 8600) };
const mutation = { session_id: str('Current get_game_status session_id'), request_id: { type: 'string', pattern: '^[A-Za-z0-9_-]{8,100}$', description: 'Stable idempotency key. Reuse exact ID and arguments on retry.' } };
function tool(name, description, properties = {}, required = Object.keys(properties), write = false) {
  return { name, description, inputSchema: { type: 'object', properties: write ? { ...mutation, ...properties } : properties, required: write ? [...Object.keys(mutation), ...required] : required, additionalProperties: false },
    annotations: { readOnlyHint: !write, destructiveHint: write, idempotentHint: true, openWorldHint: false } };
}
export const tools = [
  tool('get_live_line_routes','Read native route-leg PathUnit lengths and actual physical track/road/lane references, bounded to512 positions per leg. No path edits.',{line_id:integer(1,255)}),
  tool('preview_live_metro_platforms','Use native transport-tool snapping for opposite sides of a real active station-track midpoint. Normal preview only; no stop movement.',{station_id:integer(1,65535)},undefined,true),
  tool('get_live_road_priority','Read native priority-road state, traffic lights and actual side-road yield signs.',{segment_id:integer(1,65535)}),
  tool('set_live_road_priority','Use native road priority toggle for an owned local road and side-road yielding. No highway, lane arrow or bus-stop flag edits.',{segment_id:integer(1,65535),enabled:bool},undefined,true),
  tool('get_live_transit_loads','Read native instantaneous route-matched waiting passengers and on-board capacities. Metro head counts trailing cars exactly once.'),
  tool('preview_live_green_redevelopment','Quote a bounded normal private redevelopment, maximum 128m per side, 256 source cells, 8 growables, 200 assigned residents and 400 assigned workers. Protect all non-source buildings and require full affected footprints.',{...bounds,source_zone:{type:'string',enum:['ResidentialLow','CommercialLow','Industrial']},target_zone:{type:'string',enum:['ResidentialHigh','CommercialHigh','Office']}},undefined,true),
  tool('apply_live_green_redevelopment','Revalidate one-use quoted cells, buildings and assigned occupants; normal native bulldoze then erase/repaint. No forced private growth. Observe household/job recovery.',{quote_id:str('One-use redevelopment quote'),allow_occupied:bool},undefined,true),
  tool('get_live_pedestrian_connections','Read actual pavement endpoints, shared road nodes and native implicit sidewalk lane links. Absence of shared nodes alone does not prove a path unusable.'),
  tool('get_live_pedestrian_activity','Read actual walking characters, current path segments, positions and bounded native routes using constructed pavement. Does not spawn or move citizens.',{...bounds,limit:integer(1,200)}),
  tool('rezone_live_vacant_cells','Normally erase and repaint at most 512 verified vacant nonresidential cells in a bounded 512m area. Occupied footprints and all residential zones are preserved; no demolition or forced growth.',{...bounds,source_zone:{type:'string',enum:['Industrial','Office','CommercialLow','CommercialHigh']},target_zone:{type:'string',enum:['Industrial','Office','CommercialLow','CommercialHigh']}},undefined,true),
  tool('set_live_cemetery_emptying','Use normal cemetery emptying through real hearses and cremation. Requires active cremation and at least 500 conservative alternative grave spaces; never clears body counters directly.',{building_id:integer(1,65535),emptying:bool},undefined,true),
  tool('get_live_line_paths','Read every actual operating bus/metro line segment path and pending/failure state.',{line_id:integer(1,255)}),
  tool('insert_live_metro_stop','Insert a normally snapped station into an already complete metro line through native AddStop. Read back paths, trains and riders.',{line_id:integer(1,255),index:integer(0,39),station_id:integer(1,65535)},undefined,true),
  tool('remove_live_metro_stop','Use native RemoveStop for line adjustment or rollback, retaining at least two stops and physical stations.',{line_id:integer(1,255),index:integer(0,39)},undefined,true),
  tool('rename_live_line','Rename a real player bus or metro line through native SetLineName.',{line_id:integer(1,255),name:str('Line name',80)},undefined,true),
  tool('preview_live_line_removal','Quote replacing an obsolete bus/metro line. Replacement must have ready paths, real vehicles and cover every former stop location.',{line_id:integer(1,255),replacement_line_id:integer(1,255)},undefined,true),
  tool('remove_live_line','Apply a one-use quoted native line removal after revalidating the operating replacement and unchanged stops. Tracks and stations remain.',{quote_id:str('Unexpired line replacement quote')},undefined,true),
  tool('set_live_facility_enabled','Use the normal public-facility on/off control. Does not spawn capacity or modify budgets; verify alternative service and real output before switching off.',{building_id:integer(1,65535),enabled:bool},undefined,true),
  tool('get_live_building_diagnostics','Read native office upgrade score and local service resources, education progress and content requirements. No building level changes.',{building_id:integer(1,65535)}),
  tool('set_live_landfill_emptying','Toggle only a real standard landfill native emptying mode. Requires active waste processing; garbage moves through real vehicles and costs.',{building_id:integer(1,65535),emptying:bool},undefined,true),
  tool('get_live_milestone_state','Read the actual UnlockManager-registered milestone panel, top modal, guard events and pause state on Unity main thread.'),
  tool('set_live_milestone_guard','Enable same-city automatic native X closing of real congratulation popups. Preserve user pause and other dialogs; restore requested speed after confirmed closing.',{enabled:bool,resume_speed:integer(1,3)},undefined,true),
  tool('show_live_milestone_panel','Open the normal progression page or re-show its last congratulations for an end-to-end close test. Does not change unlocks, population, money or rewards.',{congratulations:bool},undefined,true),
  tool('dismiss_live_milestone','Invoke the registered milestone panel native X OnClosed event. Closing and pause release finish asynchronously; read milestone state to verify.',{},[],true),
  tool('move_live_metro_stop','Resnap an existing metro stop to a real active platform through native MoveStop. Native path finding remains required.',{line_id:integer(1,255),index:integer(0,39),station_id:integer(1,65535)},undefined,true),
  tool('get_live_facility_status','Read native facility statistics, garbage buffer and actual own vehicles.',{building_id:integer(1,65535)}),
  tool('preview_live_building_removal','Quote a real owned building demolition through normal native bulldozer checks. No building is removed.',{building_id:integer(1,65535)},undefined,true),
  tool('remove_live_building','Apply a one-use native building demolition quote with normal refund and deactivation. Explicitly acknowledge private occupants or services/original scenery.',{quote_id:str('Unexpired building quote'),allow_occupied:bool,allow_service_or_original:bool},undefined,true),
  tool('create_live_metro_line','Start a normally unlocked metro line at an active real station platform. Requires actual track infrastructure; trains remain native dispatches.',{name:str('Metro line name',80),station_id:integer(1,65535)},undefined,true),
  tool('add_live_metro_stop','Add a real metro station platform to an incomplete metro line.',{line_id:integer(1,255),station_id:integer(1,65535)},undefined,true),
  tool('finish_live_metro_line','Close the metro route through its actual first platform. Verify path completion, dispatch and riders after simulation.',{line_id:integer(1,255)},undefined,true),
  tool('get_live_progression_conditions','Read matching native milestone conditions and live progress without changing unlocks.',{filter:str('Native condition-name substring'),limit:integer(1,200)}),
  tool('get_live_city_audit','Read native traffic flow, employment, lifespan, burial, imports/exports, student counts, age groups and final district statistics. Native suffixed fields keep native units.'),
  tool('get_live_net_prefab','Read exact network unlock, width and driving-lane count.',{name:str('Exact network prefab name')}),
  tool('preview_live_road_upgrade','Preview the native road upgrade operation, preserving real endpoints, elevation and curve. No permanent change until apply_live_construction.',{segment_id:integer(1,65535),prefab:str('Exact new road prefab name')},undefined,true),
  tool('get_live_removal_quote','Create a journaled, one-use native demolition refund quote for a real owned network segment. No segment is removed.',{segment_id:integer(1,65535)},undefined,true),
  tool('remove_live_network','Execute a quoted native bulldozer action with normal refund. Verify replacement connectivity before removing a motorway.',{quote_id:str('Unexpired quote ID'),allow_highway_removal:bool},undefined,true),
  tool('move_live_bus_stop','Move a real stop through the native snapped-stop operation after road changes.',{line_id:integer(1,255),index:integer(0,39),segment_id:integer(1,65535),x:num(-8600,8600),z:num(-8600,8600)},undefined,true),
  tool('set_live_line_budget','Set a real player bus/metro line budget in the normal 50–150 range. Vehicles remain native dispatches.',{line_id:integer(1,255),budget:integer(50,150)},undefined,true),
  tool('get_live_city_metrics','Read actual education demand and education levels. Does not change citizens.'),
  tool('get_live_roads','Read real road traffic density bytes and flags inside bounds.',{...bounds,limit:integer(1,1000)}),
  tool('get_live_districts','Read painted native districts, names, population and policies.'),
  tool('create_live_district','Paint a new named district on owned land without overlapping existing districts. Native district creation and naming; no arbitrary unlocks.',{...bounds,name:str('District name',80)},undefined,true),
  tool('get_live_policies','List loaded service/tax/planning policies with native content and unlock checks.'),
  tool('set_live_policy','Apply or remove a normally unlocked policy in a real district. Normal economic and simulation consequences apply.',{district_id:integer(1,127),policy:str('Exact policy enum name'),enabled:bool},undefined,true),
  tool('get_live_tiles','Read base map ownership, normal purchase availability and exact native prices.'),
  tool('purchase_live_tile','Buy an adjacent normally unlocked map tile through the native area tool, with normal payment and price cap.',{x:integer(0,4),z:integer(0,4),max_cost_raw:integer(0,2147483647)},undefined,true),
  tool('get_live_loans','Read actual loans and normal bank offers with milestone unlocks.'),
  tool('take_live_loan','Take only the first native offer for a normally unlocked bank. Real debt and interest apply; amount cap is in raw currency.',{index:integer(0,2),max_amount_raw:integer(0,2147483647)},undefined,true),
  tool('get_live_transport','Read actual lines, stop nodes, completion, vehicle counts and length. Paths update asynchronously.'),
  tool('create_live_bus_line','Start a bus line at a native sidewalk/vehicle-lane snapped stop. Requires active real bus depot. Return line ID for subsequent stops.',{name:str('Line name',80),segment_id:integer(1,65535),x:num(-8600,8600),z:num(-8600,8600)},undefined,true),
  tool('add_live_bus_stop','Append one natively snapped stop to an incomplete bus line. Inspect actual paths and buses after closing.',{line_id:integer(1,255),segment_id:integer(1,65535),x:num(-8600,8600),z:num(-8600,8600)},undefined,true),
  tool('finish_live_bus_line','Close the native bus loop by joining its first actual stop. Does not spawn vehicles or directly award achievements.',{line_id:integer(1,255)},undefined,true),
  tool('get_live_capabilities', 'Read separately loaded native construction extension and verify current process/session.'),
  tool('get_live_operation', 'Read operation from the live construction extension journal.', { operation_id: str('Operation ID from a live tool') }),
  tool('get_live_prefab', 'Read exact public-building dimensions, placement, slope allowance and native unlock.', { name: str('Exact building prefab name') }),
  tool('preview_live_building', 'Native public-building preview with normal roadside anchor and native footprint fallback. Keeps unlock, owned-land, slope, collision, money and no-demolition checks.', { prefab: str('Exact building prefab'), x: num(-8600,8600), z: num(-8600,8600), angle: num(-360,360) }, undefined, true),
  tool('preview_live_network', 'Native network preview. Roads, paths and metro support normal native elevation limits and curve control. Existing nodes preserve their actual heights. Collision, slope, paid-land and cost checks remain.', { prefab: str('Exact network prefab'), start_x: num(-8600,8600), start_z: num(-8600,8600), end_x: num(-8600,8600), end_z: num(-8600,8600), start_node: integer(1,32767), end_node: integer(1,32767), start_segment:integer(1,65535),end_segment:integer(1,65535), start_elevation: num(-60,60), end_elevation: num(-60,60),control_x:num(-8600,8600),control_z:num(-8600,8600) }, ['prefab','start_x','start_z','end_x','end_z'], true),
  tool('apply_live_construction', 'Revalidate and commit one approved live preview. Normal native charging; poll get_live_operation and verify permanent objects.', { preview_id: str('Live preview ID'), max_cost_raw: integer(0,2147483647) }, undefined, true),
  tool('get_game_status', 'Read bridge, loading and playable-city state. Works in main menu. Call first.'),
  tool('get_capabilities', 'Read implemented tools and construction limitations. In-game validation status is separate from compilation.'),
  tool('get_operation', 'Read a submitted mutation. Only state=completed confirms the handler finished; asynchronous loading/saving needs separate verification.', { operation_id: str('Returned operation ID') }),
  tool('list_maps', 'Discover exact map metadata asset names. Includes DLC maps; new_city has a base-map allowlist.'),
  tool('list_saves', 'Discover existing local/cloud save metadata asset names and city names. Read only.'),
  tool('load_city', 'Load an exact existing save discovered by list_saves. Main menu only; does not replace an active city.', { asset_name: str('Exact metadata asset name from list_saves') }, undefined, true),
  tool('return_to_menu', 'Return to main menu. Unsaved work is discarded: save to a new filename and verify the file first. Requires explicit acknowledgement in the request.', { confirm_discard_unsaved_changes: { type: 'boolean', const: true } }, undefined, true),
  tool('new_city', 'Start a new base-game city only from the main menu. Will not replace a loaded city. Poll loading status afterwards.', { asset_name: str('Exact asset_name from list_maps'), city_name: str('New city name', 80) }, undefined, true),
  tool('get_city_summary', 'Read city identity, real population, raw money, simulation time and achievement-disable metadata.'),
  tool('get_economy', 'Read native cash reporting delta, service income/expenses/budgets, happiness, crime and unemployment. Raw currency is 1/100 of display units.'),
  tool('get_progression', 'Read actual milestone targets/progress and normal feature unlocks. Does not force unlock milestones.'),
  tool('rename_road', 'Run the native whole-road naming operation on a real permanent road. This can naturally satisfy naming achievements; never directly awards them.', { segment_id: integer(1, 65535), name: str('New road name', 80) }, undefined, true),
  tool('get_ui_state', 'Read visibility of the native milestone panel and whether modal UI is imposing a pause.'),
  tool('dismiss_milestone', 'Close only the native milestone congratulations panel through its normal Hide method. Does not dismiss agreements or arbitrary dialogs.', {}, [], true),
  tool('list_info_views', 'List real information view enum names, content availability and normal unlock state.'),
  tool('set_info_view', 'Open an available, normally unlocked information view using the native UI API. View transitions and achievements update asynchronously.', { mode: str('Exact mode name from list_info_views') }, undefined, true),
  tool('get_city_services', 'Read real city-wide water/electricity/sewage usage and capacities, garbage, health, education and pollution statistics in raw game units.'),
  tool('sample_utilities', 'Check actual electricity, water, sewage and water pollution at a location after simulation has propagated network state.', { x: num(-8600, 8600), z: num(-8600, 8600) }),
  tool('set_tax_rate', 'Set tax rate for one zone service across its levels, after normal tax unlock. Changes real citizen tax burden.', { service: { type: 'string', enum: ['Residential', 'Commercial', 'Industrial', 'Office'] }, rate: integer(1, 29) }, undefined, true),
  tool('set_service_budget', 'Set a day/night budget in the normal 50–150 range after normal budget unlock. Lower budgets also reduce service output.', { service: { type: 'string', enum: ['Electricity', 'Water', 'Garbage', 'HealthCare', 'FireDepartment', 'PoliceDepartment', 'Education', 'Road', 'PublicTransport'] }, budget: integer(50, 150), night: bool }, undefined, true),
  tool('list_prefabs', 'Discover exact loaded network/building prefab names with bounded pagination.', { kind: { type: 'string', enum: ['network', 'building'] }, filter: str('Substring filter'), offset: integer(0, 100000), limit: integer(1, 200) }, ['kind']),
  tool('set_simulation', 'Set pause and speed. Does not change game time or population.', { paused: bool, speed: integer(1, 3) }, undefined, true),
  tool('get_camera', 'Read current camera position, view angles and zoom.'),
  tool('set_camera', 'Move game camera. Read the camera or a new screenshot after frames render.', { x: num(-9000, 9000), z: num(-9000, 9000), angle_x: num(-360, 360), angle_y: num(10, 90), zoom: num(20, 5000) }, undefined, true),
  tool('capture_view', 'Request native screenshot in the fixed local AutoCities data directory. File is generated asynchronously after rendering.', {}, [], true),
  tool('save_city', 'Request a native local save to a new filename. Existing saves are never overwritten. Verify the file and reloading afterwards.', { name: { type: 'string', pattern: '^[\\p{L}\\p{N}_-]{1,80}$' } }, undefined, true),
  tool('set_achievement_compatibility', 'Toggle the same city metadata used by achievement-enabling mods. Does not award achievements or alter their conditions.', { enabled: bool }, undefined, true),
  tool('get_achievements', 'Read actual platform achievement IDs, descriptions and achieved flags. Never awards or clears achievements.'),
  tool('get_dlcs', 'Read DLC ownership through the game. Does not purchase or unlock DLC.'),
  tool('get_map_tiles', 'Read the 25 base-game map tile bounds and ownership.'),
  tool('sample_terrain', 'Read terrain and surface heights and purchased-land status at a point.', { x: num(-8600, 8600), z: num(-8600, 8600) }),
  tool('get_networks', 'Read permanent segments, node IDs, positions, directions and prefab names inside bounds. Respect truncation.', { ...bounds, limit: integer(1, 1000) }),
  tool('get_network_nodes', 'Read actual nodes including isolated facility connection points with no segments. Discover these before attaching utilities.', { ...bounds, limit: integer(1, 1000), filter: str('Optional prefab substring') }, [...Object.keys(bounds), 'limit']),
  tool('get_buildings', 'Read permanent buildings and problem flags inside bounds. Respect truncation.', { ...bounds, limit: integer(1, 500) }),
  tool('get_zone_cells', 'Read valid road-side zoning cells and their exact positions in bounds; response cap 2000 cells.', bounds),
  tool('paint_zones', 'Zone only currently unzoned valid cells in purchased land. Uses normal natural growth; does not spawn buildings. Check demand first.', { ...bounds, zone: { type: 'string', enum: ['ResidentialLow', 'CommercialLow', 'Industrial', 'ResidentialHigh', 'CommercialHigh', 'Office'] } }, undefined, true),
  tool('preview_network', 'Run native NetTool validation and quote for a straight network. Existing endpoints require exact node IDs to connect. Creates no permanent network.', { prefab: str('Exact network prefab name'), start_x: num(-8600, 8600), start_z: num(-8600, 8600), end_x: num(-8600, 8600), end_z: num(-8600, 8600), start_node: integer(1, 32767), end_node: integer(1, 32767) }, ['prefab', 'start_x', 'start_z', 'end_x', 'end_z'], true),
  tool('preview_building', 'Run native AI/collision/money checks for a simple service facility. Composite and growable buildings are rejected. Road and utility operation still need readback.', { prefab: str('Exact building prefab name'), x: num(-8600, 8600), z: num(-8600, 8600), angle: num(-360, 360, 'Degrees') }, undefined, true),
  tool('apply_construction', 'Revalidate and apply an unexpired preview with native construction charging. One-use preview. Poll operation, read permanent topology and money, then observe simulation. Stop on outcome_unknown.', { preview_id: str('preview_ready identifier'), max_cost_raw: integer(0, 2147483647) }, undefined, true),
];

export function validateArguments(schema, args) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new Error('Arguments must be an object');
  for (const key of schema.required) if (!Object.hasOwn(args, key)) throw new Error(`Missing ${key}`);
  for (const [key, value] of Object.entries(args)) {
    const spec = schema.properties[key];
    if (!spec) throw new Error(`Unknown argument ${key}`);
    if (spec.type === 'integer' ? !Number.isInteger(value) : typeof value !== spec.type) throw new Error(`Invalid type for ${key}`);
    if (typeof value === 'number' && (!Number.isFinite(value) || value < spec.minimum || value > spec.maximum)) throw new Error(`Out of range ${key}`);
    if (typeof value === 'string' && ((spec.minLength && value.length < spec.minLength) || (spec.maxLength && value.length > spec.maxLength) || (spec.pattern && !new RegExp(spec.pattern, 'u').test(value)))) throw new Error(`Invalid ${key}`);
    if (spec.enum && !spec.enum.includes(value)) throw new Error(`Invalid ${key}`);
    if (Object.hasOwn(spec, 'const') && value !== spec.const) throw new Error(`Invalid ${key}`);
  }
}
