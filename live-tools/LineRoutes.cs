using System;
using System.Collections.Generic;
using ColossalFramework;
namespace AutoCities
{
    internal static class LineRoutes
    {
        internal static object Execute(Dictionary<string,object>a)
        {
            ushort id=(ushort)Router.Number(a,"line_id",1,255);var tm=Singleton<TransportManager>.instance;var line=tm.m_lines.m_buffer[id];if((line.m_flags&TransportLine.Flags.Created)==0||line.Info==null||!line.Complete)throw new Exception("COMPLETE_LINE_REQUIRED");
            var nm=Singleton<NetManager>.instance;var units=Singleton<PathManager>.instance.m_pathUnits.m_buffer;var routes=new List<object>();int total=0;
            for(int index=0;index<line.CountStops(id);index++){
                ushort stop=line.GetStop(index),virtualSegment=TransportLine.GetNextSegment(stop);var segment=nm.m_segments.m_buffer[virtualSegment];uint path=segment.m_path,unit=path;var positions=new List<object>();int count=0;var seen=new HashSet<uint>();ushort previous=0;float length=path>0&&path<units.Length?units[path].m_length:0;
                while(unit>0&&unit<units.Length&&seen.Add(unit)&&count<512&&total<4096){
                    var u=units[unit];for(int j=0;j<Math.Min(12,(int)u.m_positionCount)&&count<512&&total<4096;j++){var p=u.GetPosition(j);count++;if(p.m_segment==0||p.m_segment==previous)continue;previous=p.m_segment;var s=nm.m_segments.m_buffer[p.m_segment];string direction=s.Info!=null&&p.m_lane<s.Info.m_lanes.Length?s.Info.m_lanes[p.m_lane].m_finalDirection.ToString():null;
                        positions.Add(Json.Object("segment_id",p.m_segment,"prefab",s.Info==null?null:s.Info.name,"lane_index",p.m_lane,"offset",p.m_offset,"lane_direction",direction,"segment_flags",s.m_flags.ToString(),"start_node",s.m_startNode,"end_node",s.m_endNode));total++;}
                    unit=u.m_nextPathUnit;
                }
                routes.Add(Json.Object("index",index,"from_stop",stop,"virtual_segment",virtualSegment,"virtual_flags",segment.m_flags.ToString(),"path_id",path,"native_path_length",length,"route",positions,"truncated",unit!=0));
            }
            return Json.Object("line_id",id,"name",tm.GetLineName(id),"line_length",line.m_totalLength,"legs",routes,"note","Read-only native PathUnit chain and physical segment/lane references. Does not edit paths or force routing. Confirm ready state separately while native paths update.");
        }
    }
}

