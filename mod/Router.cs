using System;
using System.Collections.Generic;
using System.IO;
using System.Text.RegularExpressions;
using ColossalFramework;
using ColossalFramework.Globalization;
using ColossalFramework.Packaging;
using ColossalFramework.Plugins;
using ColossalFramework.PlatformServices;
using ColossalFramework.UI;
using UnityEngine;

namespace AutoCities
{
    internal static class Router
    {
        internal static readonly string[] Tools = { "get_game_status", "get_capabilities", "get_operation", "list_maps", "new_city", "get_city_summary", "list_prefabs", "set_simulation", "get_camera", "set_camera", "capture_view", "save_city", "set_achievement_compatibility", "get_achievements", "get_dlcs", "get_map_tiles", "sample_terrain", "get_networks", "get_network_nodes", "get_buildings", "get_zone_cells", "paint_zones", "preview_network", "preview_building", "apply_construction", "list_saves", "load_city", "return_to_menu", "get_city_services", "sample_utilities", "set_tax_rate", "set_service_budget", "get_economy", "get_progression", "rename_road", "get_ui_state", "dismiss_milestone", "list_info_views", "set_info_view" };
        internal static bool IsWrite(string name)
        {
            if (Array.IndexOf(Tools, name) < 0) throw new Exception("UNKNOWN_TOOL");
            return name == "new_city" || name == "load_city" || name == "return_to_menu" || name == "set_simulation" || name == "set_camera" || name == "save_city" || name == "set_achievement_compatibility" || name == "capture_view" || name == "paint_zones" || name.StartsWith("preview_") || name == "apply_construction" || name == "set_tax_rate" || name == "set_service_budget" || name == "rename_road" || name == "dismiss_milestone" || name == "set_info_view";
        }
        internal static bool OnSimulationThread(string name) { return name == "get_city_summary" || name == "list_prefabs" || name == "set_simulation" || name == "set_achievement_compatibility" || name == "get_map_tiles" || name == "sample_terrain" || name == "get_networks" || name == "get_network_nodes" || name == "get_buildings" || name == "get_zone_cells" || name == "paint_zones" || name.StartsWith("preview_") || name == "apply_construction" || name == "get_city_services" || name == "sample_utilities" || name == "set_tax_rate" || name == "set_service_budget" || name == "get_economy" || name == "get_progression" || name == "rename_road"; }
        internal static string Text(Dictionary<string, object> args, string key)
        {
            object value; if (!args.TryGetValue(key, out value) || !(value is string) || ((string)value).Length == 0 || ((string)value).Length > 300) throw new Exception("INVALID_" + key);
            return (string)value;
        }
        internal static double Number(Dictionary<string, object> args, string key, double min, double max)
        {
            object value; if (!args.TryGetValue(key, out value) || !(value is double)) throw new Exception("INVALID_" + key);
            double number = (double)value; if (number < min || number > max || double.IsNaN(number) || double.IsInfinity(number)) throw new Exception("INVALID_" + key);
            return number;
        }
        internal static bool Flag(Dictionary<string, object> args, string key)
        {
            object value; if (!args.TryGetValue(key, out value) || !(value is bool)) throw new Exception("INVALID_" + key); return (bool)value;
        }
        internal static object Execute(string tool, Dictionary<string, object> args)
        {
            switch (tool)
            {
                case "get_economy": case "get_progression": case "rename_road": case "get_ui_state": case "dismiss_milestone": case "list_info_views": case "set_info_view":
                    return CityManagement.Execute(tool, args);
                case "get_capabilities": return Json.Object("tools", Tools, "game", "Cities: Skylines 1", "construction", "straight native networks; simple service buildings; zoning; live verification pending", "mutations", "submit_then_poll_get_operation", "coordinates", "Unity world x/y/z; metres; y is height");
                case "get_achievements":
                {
                    var items = new List<object>(); int achieved = 0;
                    foreach (Achievement entry in PlatformService.achievements)
                    {
                        if (entry.achieved) achieved++;
                        items.Add(Json.Object("id", entry.id, "name", Locale.Get("ACH_TITLE", entry.id), "description", Locale.Get("ACH_DESC", entry.id), "achieved", entry.achieved));
                    }
                    return Json.Object("platform_active", PlatformService.active, "items", items, "total", items.Count, "achieved", achieved);
                }
                case "get_dlcs":
                {
                    var items = new List<object>();
                    foreach (SteamHelper.DLC dlc in Enum.GetValues(typeof(SteamHelper.DLC))) items.Add(Json.Object("name", dlc.ToString(), "owned", SteamHelper.IsDLCOwned(dlc)));
                    return Json.Object("items", items);
                }
                case "get_operation": return Bridge.Operation(Text(args, "operation_id"));
                case "get_game_status":
                    return Json.Object("city_loaded", Runtime.CityLoaded, "session_id", Runtime.Session, "loading", Singleton<LoadingManager>.exists && Singleton<LoadingManager>.instance.m_currentlyLoading,
                        "enabled_mods", Singleton<PluginManager>.instance.enabledModCount, "bridge", "AutoCities", "version", Runtime.Version);
                case "list_maps": return Maps();
                case "list_saves":
                {
                    var items = new List<object>();
                    foreach (var entry in PackageManager.FilterAssets(UserAssetType.SaveGameMetaData))
                    {
                        var data = entry.Instantiate<SaveGameMetaData>();
                        items.Add(Json.Object("asset_name", entry.fullName, "city_name", data.cityName, "path", entry.package.packagePath));
                    }
                    return Json.Object("items", items);
                }
                case "load_city":
                {
                    if (Runtime.CityLoaded || Singleton<LoadingManager>.instance.m_currentlyLoading) throw new Exception("CITY_ALREADY_LOADED_OR_LOADING");
                    var asset = PackageManager.FindAssetByName(Text(args, "asset_name"), UserAssetType.SaveGameMetaData);
                    if (asset == null) throw new Exception("SAVE_NOT_FOUND");
                    var data = asset.Instantiate<SaveGameMetaData>();
                    var meta = new SimulationMetaData { m_CityName = data.cityName, m_updateMode = SimulationManager.UpdateMode.LoadGame };
                    if (!string.IsNullOrEmpty(data.mapThemeRef))
                    {
                        var theme = PackageManager.FindAssetByName(data.mapThemeRef, UserAssetType.MapThemeMetaData);
                        if (theme != null) { meta.m_MapThemeMetaData = theme.Instantiate<MapThemeMetaData>(); meta.m_MapThemeMetaData.SetSelfRef(theme); }
                    }
                    Singleton<LoadingManager>.instance.LoadLevel(data.assetRef, "Game", "InGame", meta);
                    return Json.Object("state", "loading_requested", "city_name", data.cityName);
                }
                case "return_to_menu":
                {
                    if (!Flag(args, "confirm_discard_unsaved_changes")) throw new Exception("EXPLICIT_DISCARD_ACKNOWLEDGEMENT_REQUIRED");
                    if (Singleton<LoadingManager>.instance.m_currentlyLoading) throw new Exception("LOADING_IN_PROGRESS");
                    Singleton<LoadingManager>.instance.UnloadLevel();
                    return Json.Object("state", "return_to_menu_requested");
                }
                case "new_city": return NewCity(args);
                case "get_city_summary":
                {
                    var sim = Singleton<SimulationManager>.instance;
                    var zone = Singleton<ZoneManager>.instance;
                    var milestone = Singleton<UnlockManager>.instance.GetCurrentMilestone();
                    return Json.Object("city_name", sim.m_metaData.m_CityName, "map_name", sim.m_metaData.m_MapName,
                        "population", Singleton<DistrictManager>.instance.m_districts.m_buffer[0].m_populationData.m_finalCount,
                        "money_raw", Singleton<EconomyManager>.instance.LastCashAmount.ToString(System.Globalization.CultureInfo.InvariantCulture), "money_display", Singleton<EconomyManager>.instance.LastCashAmount / 100.0, "money_unit", "raw=1/100 display currency",
                        "paused", sim.SimulationPaused || sim.ForcedSimulationPaused, "user_paused", sim.SimulationPaused, "forced_paused", sim.ForcedSimulationPaused, "speed", sim.SelectedSimulationSpeed, "simulation_frame", sim.m_currentFrameIndex,
                        "game_time", sim.m_currentGameTime.ToString("o"), "achievement_disabled", sim.m_metaData.m_disableAchievements.ToString(),
                        "residential_demand", zone.m_actualResidentialDemand, "commercial_demand", zone.m_actualCommercialDemand, "workplace_demand", zone.m_actualWorkplaceDemand,
                        "milestone", milestone == null ? null : milestone.name);
                }
                case "get_city_services":
                {
                    var district = Singleton<DistrictManager>.instance.m_districts.m_buffer[0];
                    return Json.Object("units", "raw game statistical units; compare capacities with corresponding usage",
                        "electricity_capacity", district.GetElectricityCapacity(), "electricity_consumption", district.GetElectricityConsumption(),
                        "water_capacity", district.GetWaterCapacity(), "water_consumption", district.GetWaterConsumption(),
                        "sewage_capacity", district.GetSewageCapacity(), "sewage_accumulation", district.GetSewageAccumulation(),
                        "garbage_capacity", district.GetGarbageCapacity(), "garbage_amount", district.GetGarbageAmount(),
                        "healthcare_capacity", district.GetHealCapacity(), "sick", district.GetSickCount(), "dead", district.GetDeadCount(),
                        "school_primary_capacity", district.GetEducation1Capacity(), "school_secondary_capacity", district.GetEducation2Capacity(), "university_capacity", district.GetEducation3Capacity(),
                        "ground_pollution", district.GetGroundPollution(), "water_pollution", district.GetWaterPollution());
                }
                case "sample_utilities":
                {
                    var point = new Vector3((float)Number(args, "x", -8600, 8600), 0, (float)Number(args, "z", -8600, 8600));
                    bool power, water, sewage; byte pollution;
                    Singleton<ElectricityManager>.instance.CheckElectricity(point, out power);
                    Singleton<WaterManager>.instance.CheckWater(point, out water, out sewage, out pollution);
                    return Json.Object("electricity", power, "water", water, "sewage", sewage, "water_pollution_raw", pollution);
                }
                case "set_tax_rate":
                {
                    if (!Singleton<UnlockManager>.instance.Unlocked(UnlockManager.Feature.Taxes)) throw new Exception("TAXES_LOCKED");
                    string serviceName = Text(args, "service");
                    if (Array.IndexOf(new[] { "Residential", "Commercial", "Industrial", "Office" }, serviceName) < 0) throw new Exception("INVALID_TAX_SERVICE");
                    var service = (ItemClass.Service)Enum.Parse(typeof(ItemClass.Service), serviceName);
                    int rate = (int)Number(args, "rate", 1, 29);
                    var economy = Singleton<EconomyManager>.instance;
                    economy.SetTaxRate(service, ItemClass.SubService.None, ItemClass.Level.None, rate);
                    return Json.Object("service", serviceName, "rate", economy.GetTaxRate(service, ItemClass.SubService.None, ItemClass.Level.None));
                }
                case "set_service_budget":
                {
                    if (!Singleton<UnlockManager>.instance.Unlocked(UnlockManager.Feature.Budget)) throw new Exception("BUDGET_LOCKED");
                    string serviceName = Text(args, "service");
                    if (Array.IndexOf(new[] { "Electricity", "Water", "Garbage", "HealthCare", "FireDepartment", "PoliceDepartment", "Education", "Road", "PublicTransport" }, serviceName) < 0 || !Enum.IsDefined(typeof(ItemClass.Service), serviceName)) throw new Exception("INVALID_BUDGET_SERVICE");
                    var service = (ItemClass.Service)Enum.Parse(typeof(ItemClass.Service), serviceName);
                    bool night = Flag(args, "night"); int amount = (int)Number(args, "budget", 50, 150);
                    var economy = Singleton<EconomyManager>.instance;
                    economy.SetBudget(service, ItemClass.SubService.None, amount, night);
                    return Json.Object("service", serviceName, "night", night, "budget", economy.GetBudget(service, ItemClass.SubService.None, night));
                }
                case "list_prefabs": return Prefabs(args);
                case "set_simulation":
                {
                    int speed = (int)Number(args, "speed", 1, 3);
                    var sim = Singleton<SimulationManager>.instance; sim.SelectedSimulationSpeed = speed; sim.SimulationPaused = Flag(args, "paused");
                    return Json.Object("speed", sim.SelectedSimulationSpeed, "paused", sim.SimulationPaused || sim.ForcedSimulationPaused, "user_paused", sim.SimulationPaused, "forced_paused", sim.ForcedSimulationPaused);
                }
                case "set_achievement_compatibility":
                {
                    // Same in-game metadata switch used by Achieve It; no achievement is awarded here.
                    bool enabled = Flag(args, "enabled");
                    Runtime.AchievementCompatibility = enabled;
                    Singleton<SimulationManager>.instance.m_metaData.m_disableAchievements = enabled ? SimulationMetaData.MetaBool.False : SimulationMetaData.MetaBool.True;
                    return Json.Object("enabled", enabled, "awards_achievements_directly", false);
                }
                case "get_camera":
                case "set_camera":
                {
                    if (!Runtime.CityLoaded) throw new Exception("CITY_NOT_READY");
                    var cam = ToolsModifierControl.cameraController;
                    if (tool == "set_camera")
                    {
                        cam.m_targetPosition = new Vector3((float)Number(args, "x", -9000, 9000), cam.m_targetPosition.y, (float)Number(args, "z", -9000, 9000));
                        cam.m_targetAngle = new Vector2((float)Number(args, "angle_x", -360, 360), (float)Number(args, "angle_y", 10, 90));
                        cam.m_targetSize = (float)Number(args, "zoom", 20, 5000);
                    }
                    return Json.Object("x", cam.m_currentPosition.x, "z", cam.m_currentPosition.z, "angle_x", cam.m_currentAngle.x, "angle_y", cam.m_currentAngle.y, "zoom", cam.m_currentSize);
                }
                case "capture_view":
                {
                    string path = Path.Combine(Bridge.DataDirectory, "view-" + Guid.NewGuid().ToString("N") + ".png");
                    Application.CaptureScreenshot(path);
                    return Json.Object("path", path, "state", "capture_requested", "note", "File appears asynchronously after rendering; verify file before reading.");
                }
                case "save_city":
                {
                    if (!Runtime.CityLoaded) throw new Exception("CITY_NOT_READY");
                    string name = Text(args, "name");
                    if (!Regex.IsMatch(name, @"^[\p{L}\p{N}_-]{1,80}$")) throw new Exception("INVALID_SAVE_NAME");
                    string path = Path.Combine(Path.Combine(Path.Combine(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Colossal Order"), "Cities_Skylines"), "Saves"), name + ".crp");
                    if (File.Exists(path)) throw new Exception("SAVE_ALREADY_EXISTS_USE_NEW_NAME");
                    var panel = UIView.library.Get<SavePanel>("SavePanel");
                    if (panel == null) throw new Exception("SAVE_PANEL_UNAVAILABLE");
                    return Json.Object("accepted", panel.SaveGame(name), "path", path, "note", "Asynchronous native save; verify file and reloading separately.");
                }
                default: return Construction.Execute(tool, args);
            }
        }
        static object Maps()
        {
            var maps = new List<object>();
            foreach (var asset in PackageManager.FilterAssets(UserAssetType.MapMetaData))
            {
                if (asset == null || !asset.isEnabled) continue;
                var map = asset.Instantiate<MapMetaData>();
                if (!map.isPublished) continue;
                maps.Add(Json.Object("asset_name", asset.fullName, "map_name", map.mapName, "environment", map.environment, "builtin", map.IsBuiltinMap(asset.package.packagePath)));
            }
            return Json.Object("items", maps, "note", "List includes DLC maps; new_city currently accepts only a fixed base-game allowlist.");
        }
        static object NewCity(Dictionary<string, object> args)
        {
            if (Runtime.CityLoaded || Singleton<LoadingManager>.instance.m_currentlyLoading) throw new Exception("CITY_ALREADY_LOADED_OR_LOADING");
            string assetName = Text(args, "asset_name"), name = Text(args, "city_name");
            var asset = PackageManager.FindAssetByName(assetName, UserAssetType.MapMetaData);
            if (asset == null || !asset.isEnabled) throw new Exception("MAP_NOT_FOUND");
            var map = asset.Instantiate<MapMetaData>();
            string[] allowed = { "Cliffside Bay", "Foggy Hills", "Grand River", "Green Plains", "Riverrun", "Black Woods", "Islands", "Shady Strands", "Two Rivers", "Sandy Beach", "Diamond Coast", "Lagoon Shore" };
            if (!map.IsBuiltinMap(asset.package.packagePath) || Array.IndexOf(allowed, map.mapName) < 0 || !map.isPublished) throw new Exception("MAP_NOT_IN_BASE_GAME_ALLOWLIST");
            var meta = new SimulationMetaData {
                m_CityName = name, m_MapName = map.mapName, m_gameInstanceIdentifier = Guid.NewGuid().ToString(),
                m_invertTraffic = SimulationMetaData.MetaBool.False, m_disableAchievements = SimulationMetaData.MetaBool.False,
                m_startingDateTime = DateTime.Now, m_currentDateTime = DateTime.Now,
                m_newGameAppVersion = BuildConfig.APPLICATION_VERSION,
                m_updateMode = SimulationManager.UpdateMode.NewGameFromMap
            };
            if (map.assetRef == null) throw new Exception("MAP_SIMULATION_ASSET_MISSING");
            Singleton<LoadingManager>.instance.LoadLevel(map.assetRef, "Game", "InGame", meta);
            return Json.Object("state", "loading_requested", "city_name", name, "map_name", map.mapName);
        }
        static object Prefabs(Dictionary<string, object> args)
        {
            string kind = Text(args, "kind"), filter = args.ContainsKey("filter") ? Text(args, "filter") : "";
            int offset = args.ContainsKey("offset") ? (int)Number(args, "offset", 0, 100000) : 0;
            int limit = args.ContainsKey("limit") ? (int)Number(args, "limit", 1, 200) : 100;
            var items = new List<object>(); int matched = 0;
            if (kind == "network")
            {
                int count = PrefabCollection<NetInfo>.LoadedCount();
                for (uint i = 0; i < count; i++)
                {
                    var info = PrefabCollection<NetInfo>.GetLoaded(i);
                    if (info == null || info.name.IndexOf(filter, StringComparison.OrdinalIgnoreCase) < 0) continue;
                    if (matched++ < offset || items.Count >= limit) continue;
                    items.Add(Json.Object("name", info.name, "half_width", info.m_halfWidth, "service", info.m_class.m_service.ToString(), "subservice", info.m_class.m_subService.ToString()));
                }
            }
            else if (kind == "building")
            {
                int count = PrefabCollection<BuildingInfo>.LoadedCount();
                for (uint i = 0; i < count; i++)
                {
                    var info = PrefabCollection<BuildingInfo>.GetLoaded(i);
                    if (info == null || info.name.IndexOf(filter, StringComparison.OrdinalIgnoreCase) < 0) continue;
                    if (matched++ < offset || items.Count >= limit) continue;
                    items.Add(Json.Object("name", info.name, "width_cells", info.m_cellWidth, "length_cells", info.m_cellLength, "ai", info.m_buildingAI.GetType().Name, "service", info.m_class.m_service.ToString()));
                }
            }
            else throw new Exception("INVALID_PREFAB_KIND");
            return Json.Object("items", items, "total", matched, "offset", offset, "truncated", offset + items.Count < matched);
        }
    }
}
