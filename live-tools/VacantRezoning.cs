using System;
using System.Collections.Generic;
using ColossalFramework;
using UnityEngine;

namespace AutoCities
{
    internal static class VacantRezoning
    {
        static bool InBounds(Vector3 p,float x0,float z0,float x1,float z1){return p.x>=x0&&p.x<=x1&&p.z>=z0&&p.z<=z1;}
        static bool InBuilding(Vector3 p,Building b)
        {
            Vector3 delta=p-b.m_position,xAxis=b.CalculatePosition(Vector3.right)-b.m_position,zAxis=b.CalculatePosition(Vector3.forward)-b.m_position;
            return Mathf.Abs(Vector3.Dot(delta,xAxis))<=b.Width*4f+4f&&Mathf.Abs(Vector3.Dot(delta,zAxis))<=b.Length*4f+4f;
        }
        internal static object Execute(Dictionary<string,object>a)
        {
            string fromName=Router.Text(a,"source_zone"),toName=Router.Text(a,"target_zone");
            var allowed=new[]{"Industrial","Office","CommercialLow","CommercialHigh"};
            if(Array.IndexOf(allowed,fromName)<0||Array.IndexOf(allowed,toName)<0||fromName==toName)throw new Exception("ONLY_DISTINCT_NONRESIDENTIAL_ZONES_SUPPORTED");
            var from=(ItemClass.Zone)Enum.Parse(typeof(ItemClass.Zone),fromName);var to=(ItemClass.Zone)Enum.Parse(typeof(ItemClass.Zone),toName);
            if(!Singleton<UnlockManager>.instance.Unlocked(to))throw new Exception("TARGET_ZONE_LOCKED");
            float x0=(float)Router.Number(a,"min_x",-8600,8600),x1=(float)Router.Number(a,"max_x",-8600,8600),z0=(float)Router.Number(a,"min_z",-8600,8600),z1=(float)Router.Number(a,"max_z",-8600,8600);
            if(x1<=x0||z1<=z0||x1-x0>512||z1-z0>512)throw new Exception("BOUNDED_REZONING_AREA_REQUIRED");
            var buildings=new List<Building>();foreach(var b in Singleton<BuildingManager>.instance.m_buildings.m_buffer)
                if((b.m_flags&Building.Flags.Created)!=0&&b.Info!=null&&b.Info.name!="Electricity Pole"&&b.Info.name!="Water Pipe Junction")buildings.Add(b);
            var zm=Singleton<ZoneManager>.instance;var selected=new List<int[]>();int occupied=0,outside=0;
            for(int id=1;id<zm.m_blocks.m_buffer.Length;id++){
                var block=zm.m_blocks.m_buffer[id];if((block.m_flags&3)!=1)continue;
                var across=new Vector3(Mathf.Cos(block.m_angle)*8,0,Mathf.Sin(block.m_angle)*8);var along=new Vector3(across.z,0,-across.x);
                for(int row=0;row<block.RowCount;row++)for(int col=0;col<4;col++){
                    if((block.m_valid&(1UL<<((row<<3)|col)))==0||block.GetZone(col,row)!=from)continue;
                    Vector3 p=block.m_position+(col-3.5f)*across+(row-3.5f)*along;if(!InBounds(p,x0,z0,x1,z1))continue;
                    if(Singleton<GameAreaManager>.instance.PointOutOfArea(p)){outside++;continue;}
                    bool used=block.IsOccupied1(col,row)||block.IsOccupied2(col,row);if(!used)foreach(var b in buildings)if(InBuilding(p,b)){used=true;break;}
                    if(used){occupied++;continue;}selected.Add(new[]{id,col,row});
                }
            }
            if(selected.Count>512)throw new Exception("MAXIMUM_512_VACANT_CELLS_PER_OPERATION");
            var changed=new HashSet<ushort>();int count=0;
            foreach(var cell in selected){ushort id=(ushort)cell[0];var block=zm.m_blocks.m_buffer[id];
                if(block.SetZone(cell[1],cell[2],ItemClass.Zone.Unzoned)&&block.SetZone(cell[1],cell[2],to)){zm.m_blocks.m_buffer[id]=block;changed.Add(id);count++;}}
            foreach(ushort id in changed)zm.m_blocks.m_buffer[id].RefreshZoning(id);
            return Json.Object("source_zone",fromName,"target_zone",toName,"changed_vacant_cells",count,"occupied_cells_preserved",occupied,"outside_cells_skipped",outside,"note","Normal native SetZone/RefreshZoning on verified vacant nonresidential cells only. No building demolition, job/population edits or forced spawning.");
        }
    }
}
