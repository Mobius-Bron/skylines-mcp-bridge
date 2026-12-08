using System;
using System.Collections.Generic;
using ColossalFramework;
using ColossalFramework.Math;
using UnityEngine;
namespace AutoCities
{
    internal static class PedestrianActivity
    {
        internal static object Execute(Dictionary<string,object>a)
        {
            float x0=(float)Router.Number(a,"min_x",-8600,8600),x1=(float)Router.Number(a,"max_x",-8600,8600),z0=(float)Router.Number(a,"min_z",-8600,8600),z1=(float)Router.Number(a,"max_z",-8600,8600);int limit=(int)Router.Number(a,"limit",1,200);
            if(x1<=x0||z1<=z0||x1-x0>1500||z1-z0>1500)throw new Exception("BOUNDED_PEDESTRIAN_OBSERVATION_REQUIRED");
            var items=new List<object>();var citizens=Singleton<CitizenManager>.instance.m_instances.m_buffer;var units=Singleton<PathManager>.instance.m_pathUnits.m_buffer;var segments=Singleton<NetManager>.instance.m_segments.m_buffer;int total=0,onPavement=0,usingPavement=0;
            for(int i=1;i<citizens.Length;i++){
                var c=citizens[i];if((c.m_flags&(CitizenInstance.Flags.Created|CitizenInstance.Flags.Character))!=(CitizenInstance.Flags.Created|CitizenInstance.Flags.Character)||c.m_citizen==0)continue;
                var p=c.GetLastFramePosition();if(p.x<x0||p.x>x1||p.z<z0||p.z>z1)continue;total++;
                ushort current=0;uint path=c.m_path;if(path>0&&path<units.Length){var first=units[path];int index=c.m_pathPositionIndex>>1;if(index<first.m_positionCount&&index<12)current=first.GetPosition(index).m_segment;}
                bool physical=false;string currentPrefab=null;float distance=0;
                if(current>0&&current<segments.Length){var segment=segments[current];if(segment.Info!=null&&(segment.m_flags&NetSegment.Flags.Created)!=0){currentPrefab=segment.Info.name;if(currentPrefab.StartsWith("Pedestrian Pavement",StringComparison.Ordinal)){var near=segment.GetClosestPosition(p);distance=VectorUtils.XZ(near-p).magnitude;physical=distance<=segment.Info.m_halfWidth+2&&Mathf.Abs(near.y-p.y)<4;}}}
                var route=new HashSet<ushort>();uint unitId=path;for(int depth=0;depth<8&&unitId>0&&unitId<units.Length;depth++){var unit=units[unitId];for(int j=0;j<Math.Min(12,(int)unit.m_positionCount);j++){ushort id=unit.GetPosition(j).m_segment;if(id>0&&id<segments.Length&&segments[id].Info!=null&&segments[id].Info.name.StartsWith("Pedestrian Pavement",StringComparison.Ordinal))route.Add(id);}unitId=unit.m_nextPathUnit;}
                if(physical)onPavement++;if(route.Count>0)usingPavement++;if(items.Count<limit)items.Add(Json.Object("instance_id",i,"position",Json.Object("x",p.x,"y",p.y,"z",p.z),"flags",c.m_flags.ToString(),"current_segment",current,"current_prefab",currentPrefab,"distance_to_pavement_centre",distance,"physically_on_pavement",physical,"route_pavement_segments",new List<ushort>(route)));
            }
            return Json.Object("active_characters_in_bounds",total,"physically_on_pavement",onPavement,"routes_using_pavement",usingPavement,"items",items,"truncated",total>items.Count,"note","Read-only actual CitizenInstance positions and current path segment. Route scan is limited to eight native path units; no citizen/path state changed.");
        }
    }
}
