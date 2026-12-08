using System;
using System.Collections.Generic;
using ColossalFramework;

namespace AutoCities
{
    internal static class TransitLoads
    {
        internal static object Execute()
        {
            var tm=Singleton<TransportManager>.instance;var vm=Singleton<VehicleManager>.instance;var lines=new List<object>();
            for(ushort id=1;id<256;id++){
                var line=tm.m_lines.m_buffer[id];if((line.m_flags&TransportLine.Flags.Created)==0||line.Info==null||(line.Info.m_transportType!=TransportInfo.TransportType.Bus&&line.Info.m_transportType!=TransportInfo.TransportType.Metro))continue;
                var vehicles=new List<object>();int onboard=0,capacity=0,totalWaiting=0;
                for(int j=0;j<line.CountVehicles(id);j++){ushort vid=line.GetVehicle(j);if(vid==0)continue;var v=vm.m_vehicles.m_buffer[vid];if(v.Info==null||(v.m_flags&Vehicle.Flags.DummyTraffic)!=0)continue;string key;int n,max;v.Info.m_vehicleAI.GetBufferStatus(vid,ref vm.m_vehicles.m_buffer[vid],out key,out n,out max);onboard+=n;capacity+=max;vehicles.Add(Json.Object("vehicle_id",vid,"passengers",n,"capacity",max,"target_stop",v.m_targetBuilding,"flags",v.m_flags.ToString()));}
                var stops=new List<object>();for(int j=0;j<line.CountStops(id);j++){ushort stop=line.GetStop(j);int n=line.CalculatePassengerCount(stop);totalWaiting+=n;stops.Add(Json.Object("stop_id",stop,"waiting_for_line",n));}
                lines.Add(Json.Object("line_id",id,"name",tm.GetLineName(id),"budget",line.m_budget,"onboard",onboard,"capacity",capacity,"waiting",totalWaiting,"vehicles",vehicles,"stops",stops));
            }
            return Json.Object("lines",lines,"note","Instantaneous native GetBufferStatus (metro head includes trailing cars) and route-matched CalculatePassengerCount. Sample over time before changing budgets.");
        }
    }
}
