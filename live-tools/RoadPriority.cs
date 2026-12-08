using System;
using System.Collections;
using System.Collections.Generic;
using ColossalFramework;

namespace AutoCities
{
    internal static class RoadPriority
    {
        internal static object Execute(string tool,Dictionary<string,object>a)
        {
            ushort id=(ushort)Router.Number(a,"segment_id",1,65535);var nm=Singleton<NetManager>.instance;var s=nm.m_segments.m_buffer[id];
            if((s.m_flags&NetSegment.Flags.Created)==0||s.Info==null||s.Info.m_class.m_service!=ItemClass.Service.Road||!(s.Info.m_netAI is RoadAI)||((RoadAI)s.Info.m_netAI).m_highwayRules)throw new Exception("LOCAL_ROAD_REQUIRED");
            if(Singleton<GameAreaManager>.instance.PointOutOfArea(s.m_middlePosition))throw new Exception("OUTSIDE_OWNED_LAND");
            bool canToggle;bool priority=nm.IsPriorityRoad(id,out canToggle);
            if(tool=="set_live_road_priority"){
                if(!canToggle)throw new Exception("NATIVE_PRIORITY_NOT_TOGGLEABLE");bool enabled=Router.Flag(a,"enabled");
                if(enabled!=priority){var it=nm.SetPriorityRoad(id,enabled);try{while(it.MoveNext()) {}}finally{var d=it as IDisposable;if(d!=null)d.Dispose();}}
                priority=nm.IsPriorityRoad(id,out canToggle);
            }
            var nodes=new List<object>();foreach(ushort n in new[]{s.m_startNode,s.m_endNode}){
                var node=nm.m_nodes.m_buffer[n];var legs=new List<object>();for(int j=0;j<8;j++){ushort sid=node.GetSegment(j);if(sid==0)continue;var leg=nm.m_segments.m_buffer[sid];legs.Add(Json.Object("segment_id",sid,"prefab",leg.Info==null?null:leg.Info.name,"flags",leg.m_flags.ToString(),"yield_at_node",(leg.m_flags&(leg.m_startNode==n?NetSegment.Flags.YieldStart:NetSegment.Flags.YieldEnd))!=0));}
                nodes.Add(Json.Object("node_id",n,"x",node.m_position.x,"z",node.m_position.z,"flags",node.m_flags.ToString(),"traffic_lights",(node.m_flags&NetNode.Flags.TrafficLights)!=0,"legs",legs));
            }
            return Json.Object("segment_id",id,"native_priority_road",priority,"can_toggle",canToggle,"junctions",nodes,"note","Normal native SetPriorityRoad affects the named road and its side-road yield signs. Traffic lights are read only here; bus stop flags and lane arrows are not edited.");
        }
    }
}
