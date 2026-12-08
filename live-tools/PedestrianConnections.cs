using System;
using System.Collections.Generic;
using ColossalFramework;
using UnityEngine;
namespace AutoCities
{
    internal static class PedestrianConnections
    {
        internal static object Execute(Dictionary<string,object>a)
        {
            var nm=Singleton<NetManager>.instance;var ids=new HashSet<ushort>();var segments=new List<object>();
            for(int i=1;i<nm.m_segments.m_buffer.Length;i++){
                var s=nm.m_segments.m_buffer[i];if((s.m_flags&NetSegment.Flags.Created)==0||s.Info==null||s.Info.name!="Pedestrian Pavement"||(s.m_flags&NetSegment.Flags.Untouchable)!=0)continue;
                ids.Add(s.m_startNode);ids.Add(s.m_endNode);segments.Add(Json.Object("segment_id",i,"start_node",s.m_startNode,"end_node",s.m_endNode));
            }
            var nodes=new List<object>();int shared=0,implicitRoad=0;
            foreach(ushort id in ids){
                var n=nm.m_nodes.m_buffer[id];var roads=new List<ushort>();for(int j=0;j<8;j++){ushort sid=n.GetSegment(j);if(sid!=0&&nm.m_segments.m_buffer[sid].Info!=null&&nm.m_segments.m_buffer[sid].Info.m_class.m_service==ItemClass.Service.Road)roads.Add(sid);}
                uint laneId=n.m_lane;ushort target=0;string targetName=null,laneType=null;float distance=0;bool valid=false;
                if(laneId>0&&laneId<nm.m_lanes.m_buffer.Length){var lane=nm.m_lanes.m_buffer[laneId];target=lane.m_segment;if(target>0&&target<nm.m_segments.m_buffer.Length){var ts=nm.m_segments.m_buffer[target];if(ts.Info!=null&&(ts.m_flags&NetSegment.Flags.Created)!=0){targetName=ts.Info.name;uint l=ts.m_lanes;for(int j=0;j<ts.Info.m_lanes.Length&&l!=0;j++){if(l==laneId){laneType=ts.Info.m_lanes[j].m_laneType.ToString();valid=(ts.Info.m_lanes[j].m_laneType&NetInfo.LaneType.Pedestrian)!=0;break;}l=nm.m_lanes.m_buffer[l].m_nextLane;}distance=Vector3.Distance(n.m_position,lane.CalculatePosition(n.m_laneOffset/255f));}}}
                if(roads.Count>0)shared++;if(valid&&target>0&&nm.m_segments.m_buffer[target].Info.m_class.m_service==ItemClass.Service.Road)implicitRoad++;
                nodes.Add(Json.Object("node_id",id,"prefab",n.Info==null?null:n.Info.name,"flags",n.m_flags.ToString(),"position",Json.Object("x",n.m_position.x,"y",n.m_position.y,"z",n.m_position.z),"direct_road_segments",roads,"native_lane_id",laneId,"lane_segment_id",target,"lane_target_prefab",targetName,"lane_type",laneType,"valid_pedestrian_lane_connection",valid,"native_lane_offset",n.m_laneOffset,"distance_to_connected_lane",distance));
            }
            return Json.Object("nodes",nodes,"segments",segments,"direct_road_anchor_nodes",shared,"implicit_pedestrian_road_anchor_nodes",implicitRoad,"note","Read-only native NetNode.m_lane links. PedestrianWayAI can connect to nearby sidewalk lanes without a shared road node; a node-only graph cannot prove a path unusable.");
        }
    }
}
