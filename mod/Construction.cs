using System;
using System.Collections.Generic;
using System.Reflection;
using ColossalFramework;
using ColossalFramework.Math;
using UnityEngine;

namespace AutoCities
{
    internal static class Construction
    {
        sealed class Plan
        {
            public string Session, Kind;
            public Dictionary<string, object> Args;
            public DateTime Expires;
            public int Cost;
            public bool Used;
        }
        static readonly Dictionary<string, Plan> Plans = new Dictionary<string, Plan>();
        internal static bool ContentOwned(PrefabInfo info)
        {
            var requiredPacks=SteamHelper.GetFlags(info.m_requiredModderPack1,info.m_requiredModderPack2);
            return (info.m_requiredExpansion&SteamHelper.GetOwnedExpansionMask())==info.m_requiredExpansion && (requiredPacks&SteamHelper.GetOwnedModderPackMask())==requiredPacks;
        }
        static float N(Dictionary<string, object> args, string key) { return (float)Router.Number(args, key, -8600, 8600); }
        static Vector3 Ground(float x, float z)
        {
            var point = new Vector3(x, 0, z);
            point.y = Singleton<TerrainManager>.instance.SampleRawHeightSmoothWithWater(point, false, 0);
            return point;
        }
        static object Position(Vector3 p) { return Json.Object("x", p.x, "y", p.y, "z", p.z); }
        static bool Inside(Vector3 p, Dictionary<string, object> args)
        { return p.x >= N(args, "min_x") && p.x <= N(args, "max_x") && p.z >= N(args, "min_z") && p.z <= N(args, "max_z"); }
        static void Bounds(Dictionary<string, object> args)
        { if (N(args, "min_x") >= N(args, "max_x") || N(args, "min_z") >= N(args, "max_z")) throw new Exception("INVALID_BOUNDS"); }
        internal static object Execute(string tool, Dictionary<string, object> args)
        {
            switch (tool)
            {
                case "get_map_tiles":
                {
                    var areas = Singleton<GameAreaManager>.instance; var items = new List<object>();
                    for (int z = 0; z < 5; z++) for (int x = 0; x < 5; x++)
                    {
                        float minX, minZ, maxX, maxZ; areas.GetAreaBounds(x, z, out minX, out minZ, out maxX, out maxZ);
                        items.Add(Json.Object("x", x, "z", z, "owned", areas.GetArea(x, z) > 0, "min_x", minX, "min_z", minZ, "max_x", maxX, "max_z", maxZ));
                    }
                    return Json.Object("items", items);
                }
                case "sample_terrain":
                {
                    Vector3 p = Ground(N(args, "x"), N(args, "z"));
                    float raw = Singleton<TerrainManager>.instance.SampleRawHeightSmooth(p);
                    return Json.Object("position", Position(p), "terrain_y", raw, "surface_y", p.y, "owned", !Singleton<GameAreaManager>.instance.PointOutOfArea(p));
                }
                case "get_networks": return Networks(args);
                case "get_network_nodes": return Nodes(args);
                case "get_buildings": return Buildings(args);
                case "get_zone_cells": return Zones(args, false);
                case "paint_zones": return Zones(args, true);
                case "preview_network": return Preview("network", args);
#if LIVE_TOOLS
                case "preview_upgrade": return Preview("network", UpgradeArgs(args));
#endif
                case "preview_building": return Preview("building", args);
                case "apply_construction": return Apply(args);
                default: throw new Exception("UNKNOWN_TOOL");
            }
        }
        static object Preview(string kind, Dictionary<string, object> args)
        {
            int cost; object details; ToolBase.ToolErrors errors;
            if (kind == "network") errors = Network(args, true, out cost, out details);
            else errors = Building(args, true, 0, out cost, out details);
            if (errors != ToolBase.ToolErrors.None) return Json.Object("state", "rejected", "native_errors", errors.ToString(), "cost_raw", cost, "details", details);
            var expired = new List<string>();
            foreach (var pair in Plans) if (pair.Value.Expires < DateTime.UtcNow || pair.Value.Session != Runtime.Session) expired.Add(pair.Key);
            foreach (var key in expired) Plans.Remove(key);
            if (Plans.Count >= 128) throw new Exception("TOO_MANY_PREVIEWS");
            string id = Guid.NewGuid().ToString("N");
            Plans.Add(id, new Plan { Session = Runtime.Session, Kind = kind, Args = args, Cost = cost, Expires = DateTime.UtcNow.AddSeconds(90) });
            return Json.Object("state", "preview_ready", "preview_id", id, "cost_raw", cost, "cost_display", cost / 100.0, "expires_in_seconds", 90, "details", details,
                "validation", kind == "network" ? "native NetTool.CreateNode test; commit repeats validation and charges money" : "native BuildingAI and BuildingTool collision checks; restricted simple facilities");
        }
        static object Apply(Dictionary<string, object> args)
        {
            Plan plan; string id = Router.Text(args, "preview_id");
            if (!Plans.TryGetValue(id, out plan) || plan.Session != Runtime.Session || plan.Expires < DateTime.UtcNow || plan.Used) throw new Exception("PREVIEW_EXPIRED_OR_USED");
            int maxCost = (int)Router.Number(args, "max_cost_raw", 0, int.MaxValue);
            int cost; object details; ToolBase.ToolErrors errors;
            if (plan.Kind == "network") errors = Network(plan.Args, true, out cost, out details);
            else errors = Building(plan.Args, true, 0, out cost, out details);
            if (errors != ToolBase.ToolErrors.None) throw new Exception("NATIVE_REVALIDATION_" + errors);
            if (cost > maxCost || cost != plan.Cost) throw new Exception("COST_CHANGED_OR_OVER_BUDGET");
            plan.Used = true;
            long before = Singleton<EconomyManager>.instance.LastCashAmount;
            try
            {
                if (plan.Kind == "network") errors = Network(plan.Args, false, out cost, out details);
                else errors = Building(plan.Args, false, plan.Cost, out cost, out details);
                if (errors != ToolBase.ToolErrors.None) throw new Exception(errors.ToString());
                long after = Singleton<EconomyManager>.instance.LastCashAmount;
                return Json.Object("state", "built", "cost_raw", plan.Cost, "native_result_cost_raw", cost, "actual_money_delta_raw", (before - after).ToString(), "money_before_raw", before.ToString(), "money_after_raw", after.ToString(), "details", details);
            }
            catch (Exception ex) { throw new Exception("OUTCOME_UNKNOWN_" + ex.GetType().Name + "_inspect_permanent_objects_and_money"); }
        }
        static ToolBase.ToolErrors Network(Dictionary<string, object> args, bool test, out int cost, out object details)
        {
            string name = Router.Text(args, "prefab"); NetInfo info = PrefabCollection<NetInfo>.FindLoaded(name);
            if (info == null || info.name != name) throw new Exception("EXACT_PREFAB_NOT_FOUND");
            if(!ContentOwned(info))throw new Exception("REQUIRES_UNOWNED_CONTENT");
            if (!Singleton<UnlockManager>.instance.Unlocked(info.m_UnlockMilestone)) throw new Exception("PREFAB_LOCKED");
            Vector3 start = Ground(N(args, "start_x"), N(args, "start_z")), end = Ground(N(args, "end_x"), N(args, "end_z"));
            // Match the native tool, including each prefab's m_buildHeight (water pipes are buried).
            start.y = NetSegment.SampleTerrainHeight(info, start, false, 0f);
            end.y = NetSegment.SampleTerrainHeight(info, end, false, 0f);
#if LIVE_TOOLS
            float startElevation = args.ContainsKey("start_elevation") ? (float)Router.Number(args, "start_elevation", -60, 60) : 0;
            float endElevation = args.ContainsKey("end_elevation") ? (float)Router.Number(args, "end_elevation", -60, 60) : 0;
            ValidateElevation(info,startElevation);ValidateElevation(info,endElevation);
            start.y = NetSegment.SampleTerrainHeight(info, start, false, startElevation);
            end.y = NetSegment.SampleTerrainHeight(info, end, false, endElevation);
#endif
            if ((end - start).sqrMagnitude < 64 || (end - start).sqrMagnitude > 1024 * 1024) throw new Exception("SEGMENT_LENGTH_OUT_OF_RANGE");
            var area = Singleton<GameAreaManager>.instance;
            for (int i = 0; i <= 16; i++) if (area.PointOutOfArea(Vector3.Lerp(start, end, i / 16f))) throw new Exception("OUTSIDE_PURCHASED_LAND");
            var direction = end - start; direction.y = 0; direction.Normalize();
            var a = new NetTool.ControlPoint { m_position = start, m_direction = direction };
            var b = new NetTool.ControlPoint { m_position = (start + end) * 0.5f, m_direction = direction };
            var c = new NetTool.ControlPoint { m_position = end, m_direction = direction };
#if LIVE_TOOLS
            a.m_elevation = startElevation; c.m_elevation = endElevation;
#endif
            bool startSegment=args.ContainsKey("start_segment"),endSegment=args.ContainsKey("end_segment");
            if((startSegment&&args.ContainsKey("start_node"))||(endSegment&&args.ContainsKey("end_node")))throw new Exception("CHOOSE_NODE_OR_SEGMENT_ENDPOINT");
            ushort startId = args.ContainsKey("start_node") ? (ushort)Router.Number(args, "start_node", 1, 32767) : startSegment?(ushort)0:FindExactNode(a.m_position, info);
            ushort endId = args.ContainsKey("end_node") ? (ushort)Router.Number(args, "end_node", 1, 32767) : endSegment?(ushort)0:FindExactNode(c.m_position, info);
            if (startId != 0) BindNode(ref a, startId, info);
            if (endId != 0) BindNode(ref c, endId, info);
#if LIVE_TOOLS
            if(startSegment)BindLocalRoadSegment(ref a,(ushort)Router.Number(args,"start_segment",1,65535),info);
            if(endSegment)BindLocalRoadSegment(ref c,(ushort)Router.Number(args,"end_segment",1,65535),info);
#else
            if(startSegment||endSegment)throw new Exception("SEGMENT_ENDPOINTS_REQUIRE_LIVE_EXTENSION");
#endif
            b.m_position = (a.m_position + c.m_position) * 0.5f;
#if LIVE_TOOLS
            b.m_elevation = (a.m_elevation + c.m_elevation) * 0.5f;
            if (args.ContainsKey("upgrade_segment"))
            {
                ushort oldId = (ushort)Router.Number(args, "upgrade_segment", 1, 65535);
                var old = Singleton<NetManager>.instance.m_segments.m_buffer[oldId];
                if ((old.m_flags & NetSegment.Flags.Created) == 0 || old.Info == null || old.Info.name != Router.Text(args,"original_prefab") || old.m_startNode != a.m_node || old.m_endNode != c.m_node) throw new Exception("UPGRADE_TARGET_CHANGED");
                if ((old.m_flags & NetSegment.Flags.Untouchable) != 0) throw new Exception("PROTECTED_NETWORK");
                a.m_direction = old.m_startDirection; c.m_direction = -old.m_endDirection;
                a.m_outside = (Singleton<NetManager>.instance.m_nodes.m_buffer[a.m_node].m_flags & NetNode.Flags.Outside) != 0;
                c.m_outside = (Singleton<NetManager>.instance.m_nodes.m_buffer[c.m_node].m_flags & NetNode.Flags.Outside) != 0;
                b.m_segment = oldId; b.m_position = a.m_position + a.m_direction * (info.GetMinNodeDistance() + 1f); b.m_direction = a.m_direction;
            }
            else if (args.ContainsKey("control_x") || args.ContainsKey("control_z"))
            {
                if (info.m_class.m_service != ItemClass.Service.Road && info.m_class.m_service != ItemClass.Service.Beautification && info.m_class.m_subService != ItemClass.SubService.PublicTransportMetro && info.m_class.m_subService != ItemClass.SubService.PublicTransportTrain) throw new Exception("CURVE_NETWORK_TYPE_UNSUPPORTED");
                b.m_position = Ground(N(args,"control_x"),N(args,"control_z")); b.m_position.y = (a.m_position.y + c.m_position.y) * .5f;
                var firstDirection=b.m_position-a.m_position;firstDirection.y=0;firstDirection.Normalize();
                var lastDirection=c.m_position-b.m_position;lastDirection.y=0;lastDirection.Normalize();
                if(firstDirection.sqrMagnitude<.5f||lastDirection.sqrMagnitude<.5f)throw new Exception("INVALID_CURVE_CONTROL");
                a.m_direction=firstDirection;b.m_direction=firstDirection;c.m_direction=lastDirection;
                var curve=new Bezier3 { a=a.m_position,d=c.m_position };
                NetSegment.CalculateMiddlePoints(curve.a,b.m_direction,curve.d,-c.m_direction,true,true,out curve.b,out curve.c);
                for(int i=0;i<=32;i++)if(area.PointOutOfArea(curve.Position(i/32f)))throw new Exception("CURVE_OUTSIDE_PURCHASED_LAND");
            }
#endif
            ushort first, last, segment; int production;
            var errors = NetTool.CreateNode(info, a, b, c, new FastList<NetTool.NodePosition>(), 1000, test, true, false, true, true, false, false, 0, out first, out last, out segment, out cost, out production);
            details = Json.Object("first_node", first, "last_node", last, "segment", segment, "prefab", info.name, "start", Position(a.m_position), "end", Position(c.m_position));
            return errors;
        }
#if LIVE_TOOLS
        static bool PedestrianToRoad(NetInfo source,NetInfo target)
        {
            return source!=null&&target!=null&&source.name.StartsWith("Pedestrian",StringComparison.Ordinal)&&target.m_class.m_service==ItemClass.Service.Road&&!target.name.StartsWith("Highway",StringComparison.Ordinal)&&target.name.IndexOf("Bridge",StringComparison.OrdinalIgnoreCase)<0&&target.name.IndexOf("Elevated",StringComparison.OrdinalIgnoreCase)<0&&target.name.IndexOf("Tunnel",StringComparison.OrdinalIgnoreCase)<0;
        }
        static void BindLocalRoadSegment(ref NetTool.ControlPoint point,ushort id,NetInfo info)
        {
            var manager=Singleton<NetManager>.instance;var segment=manager.m_segments.m_buffer[id];var target=segment.Info;
            if((segment.m_flags&(NetSegment.Flags.Created|NetSegment.Flags.Untouchable|NetSegment.Flags.Collapsed))!=NetSegment.Flags.Created||target==null||target.m_class.m_service!=ItemClass.Service.Road||target.name.StartsWith("Highway",StringComparison.Ordinal)||target.name.IndexOf("Bridge",StringComparison.OrdinalIgnoreCase)>=0||target.name.IndexOf("Elevated",StringComparison.OrdinalIgnoreCase)>=0||target.name.IndexOf("Tunnel",StringComparison.OrdinalIgnoreCase)>=0)throw new Exception("EDITABLE_GROUND_LOCAL_ROAD_SEGMENT_REQUIRED");
            if(info.m_class.m_service!=ItemClass.Service.Road&&!PedestrianToRoad(info,target))throw new Exception("ONLY_ROAD_OR_PEDESTRIAN_ROAD_BINDING_SUPPORTED");
            Vector3 position,direction;segment.GetClosestPositionAndDirection(point.m_position,out position,out direction);
            if(VectorUtils.XZ(position-point.m_position).sqrMagnitude>4||Singleton<GameAreaManager>.instance.PointOutOfArea(position))throw new Exception("SEGMENT_POINT_MISMATCH_OR_OUTSIDE_OWNED_LAND");
            var start=manager.m_nodes.m_buffer[segment.m_startNode];var end=manager.m_nodes.m_buffer[segment.m_endNode];
            if((start.m_flags&NetNode.Flags.Underground)!=0||(end.m_flags&NetNode.Flags.Underground)!=0||start.m_elevation!=0||end.m_elevation!=0)throw new Exception("GROUND_LOCAL_ROAD_REQUIRED");
            if((position-start.m_position).sqrMagnitude<64){point.m_position=start.m_position;BindNode(ref point,segment.m_startNode,info);return;}
            if((position-end.m_position).sqrMagnitude<64){point.m_position=end.m_position;BindNode(ref point,segment.m_endNode,info);return;}
            point.m_position=position;point.m_elevation=0;point.m_node=0;point.m_segment=id;
        }
        static void ValidateElevation(NetInfo info,float elevation)
        {
            if(elevation==0)return;
            if(info.m_class.m_service!=ItemClass.Service.Road&&info.m_class.m_service!=ItemClass.Service.Beautification&&info.m_class.m_subService!=ItemClass.SubService.PublicTransportMetro&&info.m_class.m_subService!=ItemClass.SubService.PublicTransportTrain)throw new Exception("ELEVATION_NETWORK_TYPE_UNSUPPORTED");
            int min,max;info.m_netAI.GetElevationLimits(out min,out max);
            if(elevation<min*12f||elevation>max*12f)throw new Exception("ELEVATION_OUTSIDE_NATIVE_TOOL_LIMITS");
        }
        static Dictionary<string,object> UpgradeArgs(Dictionary<string,object> args)
        {
            ushort id=(ushort)Router.Number(args,"segment_id",1,65535);var manager=Singleton<NetManager>.instance;var s=manager.m_segments.m_buffer[id];
            if((s.m_flags&NetSegment.Flags.Created)==0||s.Info==null||s.Info.m_class.m_service!=ItemClass.Service.Road)throw new Exception("ROAD_NOT_FOUND");
            var start=manager.m_nodes.m_buffer[s.m_startNode].m_position;var end=manager.m_nodes.m_buffer[s.m_endNode].m_position;
            return Json.Object("prefab",Router.Text(args,"prefab"),"start_x",(double)start.x,"start_z",(double)start.z,"end_x",(double)end.x,"end_z",(double)end.z,
                "start_node",(double)s.m_startNode,"end_node",(double)s.m_endNode,"upgrade_segment",(double)id,"original_prefab",s.Info.name);
        }
#endif
        static ushort FindExactNode(Vector3 position, NetInfo info)
        {
            ushort found = 0;
            var nodes = Singleton<NetManager>.instance.m_nodes.m_buffer;
            for (int i = 1; i < nodes.Length; i++)
            {
                var node = nodes[i];
                if ((node.m_flags & (NetNode.Flags.Created | NetNode.Flags.Deleted)) != NetNode.Flags.Created || node.Info != info) continue;
                float dx = node.m_position.x - position.x, dz = node.m_position.z - position.z;
                if (dx * dx + dz * dz > 0.25f) continue;
                if (found != 0) throw new Exception("MULTIPLE_NODES_AT_ENDPOINT_INSPECT_NETWORK_NODES");
                found = (ushort)i;
            }
            return found;
        }
        static void BindNode(ref NetTool.ControlPoint point, ushort id, NetInfo info)
        {
            var node = Singleton<NetManager>.instance.m_nodes.m_buffer[id];
            float dx = node.m_position.x - point.m_position.x, dz = node.m_position.z - point.m_position.z;
            bool compatible=node.Info!=null&&node.Info.m_class.m_service==info.m_class.m_service;
#if LIVE_TOOLS
            compatible=compatible||PedestrianToRoad(info,node.Info);
#endif
            if ((node.m_flags & NetNode.Flags.Created) == 0 || node.Info == null || !compatible || dx * dx + dz * dz > 4) throw new Exception("NODE_MISMATCH_OR_STALE");
            point.m_node = id; point.m_position = node.m_position;
            point.m_elevation = (node.m_flags & NetNode.Flags.Underground) != 0 ? -(float)node.m_elevation : node.m_elevation;
        }
        static object NodeData(int id)
        {
            var node = Singleton<NetManager>.instance.m_nodes.m_buffer[id];
            var segments = new List<object>();
            for (int i = 0; i < 8; i++) if (node.GetSegment(i) != 0) segments.Add(node.GetSegment(i));
            return Json.Object("node_id", id, "prefab", node.Info == null ? null : node.Info.name, "position", Position(node.m_position), "flags", node.m_flags.ToString(), "building_id", node.m_building, "segments", segments);
        }
        static object Nodes(Dictionary<string, object> args)
        {
            Bounds(args); int limit = (int)Router.Number(args, "limit", 1, 1000), total = 0;
            string filter = args.ContainsKey("filter") ? Router.Text(args, "filter") : "";
            var items = new List<object>(); var nodes = Singleton<NetManager>.instance.m_nodes.m_buffer;
            for (int i = 1; i < nodes.Length; i++)
            {
                var node = nodes[i];
                if ((node.m_flags & NetNode.Flags.Created) == 0 || node.Info == null || !Inside(node.m_position, args) || node.Info.name.IndexOf(filter, StringComparison.OrdinalIgnoreCase) < 0) continue;
                total++; if (items.Count < limit) items.Add(NodeData(i));
            }
            return Json.Object("items", items, "total", total, "truncated", total > items.Count);
        }
        static ToolBase.ToolErrors Building(Dictionary<string, object> args, bool test, int approvedCost, out int cost, out object details)
        {
            string name = Router.Text(args, "prefab"); BuildingInfo info = PrefabCollection<BuildingInfo>.FindLoaded(name);
            if (info == null || info.name != name) throw new Exception("EXACT_PREFAB_NOT_FOUND");
            if(!ContentOwned(info))throw new Exception("REQUIRES_UNOWNED_CONTENT");
            if (!Singleton<UnlockManager>.instance.Unlocked(info.m_UnlockMilestone)) throw new Exception("PREFAB_LOCKED");
            if ((info.m_subBuildings != null && info.m_subBuildings.Length != 0) || info.m_buildingAI.WorksAsNet() ||
                info.m_class.m_service == ItemClass.Service.Residential || info.m_class.m_service == ItemClass.Service.Commercial || info.m_class.m_service == ItemClass.Service.Industrial || info.m_class.m_service == ItemClass.Service.Office)
                throw new Exception("ONLY_SIMPLE_SERVICE_FACILITIES_SUPPORTED_USE_ZONING_FOR_GROWABLES");
            Vector3 p = Ground(N(args, "x"), N(args, "z")); float angle = (float)Router.Number(args, "angle", -360, 360) * Mathf.Deg2Rad;
            if (info.m_placementMode == BuildingInfo.PlacementMode.Roadside) SnapRoadside(info, ref p, ref angle);
            var placement=info.m_placementMode;float shoreWater=p.y,shoreBase=p.y;bool onShore=false;var preparationErrors=ToolBase.ToolErrors.None;
#if LIVE_TOOLS
            if(placement==BuildingInfo.PlacementMode.Shoreline||placement==BuildingInfo.PlacementMode.ShorelineOrGround){
                Vector3 shore,direction;float water;
                if(Singleton<TerrainManager>.instance.GetShorePos(p,50f,out shore,out direction,out water)&&Singleton<TerrainManager>.instance.GetShorePos(shore,50f,out shore,out direction,out water)){
                    p=shore+direction.normalized*info.m_placementOffset;angle=Mathf.Atan2(direction.x,-direction.z);shoreWater=water;shoreBase=p.y;onShore=true;placement=BuildingInfo.PlacementMode.Shoreline;
                }else if(placement==BuildingInfo.PlacementMode.ShorelineOrGround)placement=BuildingInfo.PlacementMode.OnGround;
                else preparationErrors|=ToolBase.ToolErrors.ShoreNotFound;
            }
#endif
            float minY, maxY, buildingY; global::Building.SampleBuildingHeight(p, angle, info.m_cellWidth, info.m_cellLength, info, out minY, out maxY, out buildingY); p.y = buildingY;
            if(onShore){minY=Mathf.Min(shoreWater,minY);p.y=Mathf.Max(shoreBase,buildingY);if(shoreBase-shoreWater>128f)preparationErrors|=ToolBase.ToolErrors.HeightTooHigh;if(p.y<=shoreWater)preparationErrors|=ToolBase.ToolErrors.ShoreNotFound;}
            float radius = Mathf.Sqrt(info.m_cellWidth * info.m_cellWidth + info.m_cellLength * info.m_cellLength) * 4f;
            if (Singleton<GameAreaManager>.instance.PointOutOfArea(p, radius)) throw new Exception("OUTSIDE_PURCHASED_LAND");
            Segment3 connection = default(Segment3); int production;
            var errors = preparationErrors|info.m_buildingAI.CheckBuildPosition(0, ref p, ref angle, onShore?shoreWater:p.y, 0, ref connection, out production, out cost);
            // The native UI does not apply the ground-footprint slope test to floating
            // or shoreline placements. Their AI and space/shore checks remain active.
            if (placement!=BuildingInfo.PlacementMode.OnWater && placement!=BuildingInfo.PlacementMode.Shoreline && maxY - minY > info.m_maxHeightOffset) errors |= ToolBase.ToolErrors.SlopeTooSteep;
            if (Singleton<EconomyManager>.instance.PeekResource(EconomyManager.Resource.Construction, cost) != cost) errors |= ToolBase.ToolErrors.NotEnoughMoney;
            var controller = ToolsModifierControl.toolController;
            ulong[] segments, buildings; controller.BeginColliding(out segments, out buildings);
            try
            {
                errors |= BuildingTool.CheckSpace(info, placement, 0, p, minY, p.y + info.m_collisionHeight, angle, info.m_cellWidth, info.m_cellLength, true, segments, buildings);
                // The native UI can automatically replace growables; autonomous siting must use empty land.
                for (int word = 0; word < buildings.Length; word++) if (buildings[word] != 0)
                    for (int bit = 0; bit < 64; bit++) if ((buildings[word] & (1UL << bit)) != 0)
                    {
                        int collidingId = word * 64 + bit;
                        if (collidingId != 0 && collidingId < Singleton<BuildingManager>.instance.m_buildings.m_buffer.Length && (Singleton<BuildingManager>.instance.m_buildings.m_buffer[collidingId].m_flags & global::Building.Flags.Created) != 0)
                            throw new Exception("OCCUPIED_SITE_NO_AUTOMATIC_BUILDING_DEMOLITION");
                    }
                if (!test && errors == ToolBase.ToolErrors.None)
                    errors |= BuildingTool.CheckSpace(info, placement, 0, p, minY, p.y + info.m_collisionHeight, angle, info.m_cellWidth, info.m_cellLength, false, segments, buildings);
            }
            finally { controller.EndColliding(); }
            details = Json.Object("prefab", info.name, "position", Position(p), "angle", angle * Mathf.Rad2Deg, "production_rate", production);
            if (test || errors != ToolBase.ToolErrors.None) return errors;
            if (cost != approvedCost) throw new Exception("COST_CHANGED");
            if (!Singleton<BuildingManager>.instance.CheckLimits()) throw new Exception("BUILDING_LIMIT");
            var tool = controller.GetComponent<BuildingTool>();
            var field = typeof(BuildingTool).GetField("m_constructionCost", BindingFlags.NonPublic | BindingFlags.Instance);
            var method = typeof(BuildingTool).GetMethod("CreateBuilding", BindingFlags.NonPublic | BindingFlags.Instance, null,
                new[] { typeof(BuildingInfo).MakeByRefType(), typeof(Vector3), typeof(float), typeof(int), typeof(bool), typeof(bool) }, null);
            if (field == null || method == null) throw new Exception("NATIVE_BUILDING_API_CHANGED");
            object oldCost = field.GetValue(tool); ushort id;
            try { field.SetValue(tool, cost); id = (ushort)method.Invoke(tool, new object[] { info, p, angle, 0, true, info.m_fixedHeight }); }
            finally { field.SetValue(tool, oldCost); }
            if (id == 0) throw new Exception("NATIVE_BUILDING_CREATE_FAILED");
            details = Json.Object("building_id", id, "prefab", info.name, "position", Position(p), "angle", angle * Mathf.Rad2Deg);
            return errors;
        }
        static void SnapRoadside(BuildingInfo info, ref Vector3 position, ref float angle)
        {
            var tool = ToolsModifierControl.toolController.GetComponent<BuildingTool>();
            var method = typeof(BuildingTool).GetMethod("FindClosestZone", BindingFlags.NonPublic | BindingFlags.Instance, null,
                new[] { typeof(BuildingInfo), typeof(ushort), typeof(Vector3), typeof(float).MakeByRefType(), typeof(float).MakeByRefType(), typeof(Vector3).MakeByRefType(), typeof(float).MakeByRefType() }, null);
            if (method == null) throw new Exception("NATIVE_ROADSIDE_API_CHANGED");
            float minDistance = float.MaxValue, tie = float.MaxValue;
            Vector3 candidate = position; float candidateAngle = angle;
            var blocks = Singleton<ZoneManager>.instance.m_blocks.m_buffer;
            for (int i = 1; i < blocks.Length; i++)
            {
                var block = blocks[i];
                if ((block.m_flags & 3) != 1 || Mathf.Abs(block.m_position.x - position.x) >= 52 || Mathf.Abs(block.m_position.z - position.z) >= 52) continue;
                object[] values = { info, (ushort)i, position, minDistance, tie, candidate, candidateAngle };
                method.Invoke(tool, values);
                minDistance = (float)values[3]; tie = (float)values[4]; candidate = (Vector3)values[5]; candidateAngle = (float)values[6];
            }
#if LIVE_TOOLS
            // Native BuildingTool also falls back to the anchored footprint when the full zoning-grid
            // test fails. Large public buildings can extend beyond four-deep growable zoning cells.
            // Building() still validates native AI, slope, owned land, collision, money and no demolition.
            if (minDistance >= 8) throw new Exception("NO_VALID_ROADSIDE_ANCHOR");
#else
            int offset;
            if (minDistance >= 8 || !Singleton<ZoneManager>.instance.CheckSpace(candidate, candidateAngle, info.m_cellWidth, info.m_cellLength, out offset)) throw new Exception("NO_VALID_EMPTY_ROADSIDE_FOOTPRINT");
#endif
            position = candidate; angle = candidateAngle;
        }
        static object Networks(Dictionary<string, object> args)
        {
            Bounds(args); int limit = (int)Router.Number(args, "limit", 1, 1000); int total = 0;
            var items = new List<object>(); var manager = Singleton<NetManager>.instance;
            for (int i = 1; i < manager.m_segments.m_buffer.Length; i++)
            {
                var segment = manager.m_segments.m_buffer[i]; if ((segment.m_flags & NetSegment.Flags.Created) == 0) continue;
                Vector3 start = manager.m_nodes.m_buffer[segment.m_startNode].m_position, end = manager.m_nodes.m_buffer[segment.m_endNode].m_position;
                if (!Inside(start, args) && !Inside(end, args) && !Inside((start + end) * 0.5f, args)) continue;
                total++; if (items.Count >= limit) continue;
                items.Add(Json.Object("segment_id", i, "prefab", segment.Info.name, "start_node", segment.m_startNode, "end_node", segment.m_endNode, "start", Position(start), "end", Position(end),
                    "start_direction", Position(segment.m_startDirection), "end_direction", Position(segment.m_endDirection), "flags", segment.m_flags.ToString(), "half_width", segment.Info.m_halfWidth));
            }
            return Json.Object("items", items, "total", total, "truncated", total > items.Count);
        }
        static object Buildings(Dictionary<string, object> args)
        {
            Bounds(args); int limit = (int)Router.Number(args, "limit", 1, 500); int total = 0; var items = new List<object>();
            var manager = Singleton<BuildingManager>.instance;
            for (int i = 1; i < manager.m_buildings.m_buffer.Length; i++)
            {
                var building = manager.m_buildings.m_buffer[i]; if ((building.m_flags & global::Building.Flags.Created) == 0 || !Inside(building.m_position, args)) continue;
                total++; if (items.Count >= limit) continue;
                var nodes = new List<object>(); ushort node = building.m_netNode; int remaining = 32;
                while (node != 0 && remaining-- > 0) { nodes.Add(NodeData(node)); node = Singleton<NetManager>.instance.m_nodes.m_buffer[node].m_nextBuildingNode; }
                items.Add(Json.Object("building_id", i, "prefab", building.Info.name, "position", Position(building.m_position), "angle", building.m_angle * Mathf.Rad2Deg, "flags", building.m_flags.ToString(), "problems", building.m_problems.ToString(),
                    "production_rate", building.m_productionRate, "network_node_id", building.m_netNode, "network_nodes", nodes,
                    "electricity_buffer", building.m_electricityBuffer, "water_buffer", building.m_waterBuffer, "sewage_buffer", building.m_sewageBuffer));
            }
            return Json.Object("items", items, "total", total, "truncated", total > items.Count);
        }
        static object Zones(Dictionary<string, object> args, bool paint)
        {
            Bounds(args); var items = new List<object>(); int total = 0, changed = 0;
            ItemClass.Zone zone = ItemClass.Zone.Unzoned;
            if (paint)
            {
                string name = Router.Text(args, "zone");
                if (Array.IndexOf(new[] { "ResidentialLow", "CommercialLow", "Industrial", "ResidentialHigh", "CommercialHigh", "Office" }, name) < 0) throw new Exception("INVALID_ZONE");
                zone = (ItemClass.Zone)Enum.Parse(typeof(ItemClass.Zone), name);
                if (!Singleton<UnlockManager>.instance.Unlocked(zone)) throw new Exception("ZONE_LOCKED");
            }
            var manager = Singleton<ZoneManager>.instance;
            for (int i = 1; i < manager.m_blocks.m_buffer.Length; i++)
            {
                var block = manager.m_blocks.m_buffer[i]; if ((block.m_flags & 3) != 1) continue;
                var across = new Vector3(Mathf.Cos(block.m_angle) * 8, 0, Mathf.Sin(block.m_angle) * 8);
                var along = new Vector3(across.z, 0, -across.x); bool dirty = false;
                for (int row = 0; row < block.RowCount; row++) for (int col = 0; col < 4; col++)
                {
                    if ((block.m_valid & (1UL << ((row << 3) | col))) == 0) continue;
                    Vector3 p = block.m_position + (col - 3.5f) * across + (row - 3.5f) * along;
                    if (!Inside(p, args) || Singleton<GameAreaManager>.instance.PointOutOfArea(p)) continue;
                    total++;
                    if (paint && block.GetZone(col, row) == ItemClass.Zone.Unzoned && block.SetZone(col, row, zone)) { changed++; dirty = true; }
                    if (items.Count < 2000) items.Add(Json.Object("block_id", i, "column", col, "row", row, "position", Position(p), "zone", block.GetZone(col, row).ToString()));
                }
                if (dirty) { manager.m_blocks.m_buffer[i] = block; manager.UpdateBlock((ushort)i); }
            }
            return Json.Object("items", items, "total", total, "changed_cells", changed, "truncated", total > items.Count);
        }
    }
}
