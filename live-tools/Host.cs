using System;
using System.Reflection;
using ColossalFramework;
using ColossalFramework.Plugins;
using ICities;
using UnityEngine;

namespace AutoCities
{
    public sealed class LiveMod : IUserMod
    {
        public string Name { get { return "AutoCities Live Tools"; } }
        public string Description { get { return "Native service-building placement and elevated road operations for the running AutoCities city."; } }
        public LiveMod() { Singleton<PluginManager>.instance.eventPluginsChanged += FinishFirstInstall; }
        void FinishFirstInstall()
        {
            var manager = Singleton<PluginManager>.instance;
            PluginManager.PluginInfo self = null; bool primaryEnabled = false;
            foreach (var plugin in manager.GetPluginsInfo())
            {
                if (plugin.name == "AutoCitiesBridge" && plugin.isEnabled) primaryEnabled = true;
                if (plugin.ContainsAssembly(typeof(LiveMod).Assembly)) self = plugin;
            }
            if (self == null || !primaryEnabled) return;
            manager.eventPluginsChanged -= FinishFirstInstall;
            var setting = new SavedBool(self.name + self.modPath.GetHashCode() + ".enabled", PluginManager.assetStateSettingsFile, false);
            bool enabled = setting.value;
            if (setting.exists && !enabled) return;
            if (!self.isEnabled) self.isEnabled = true;
            if (LiveHost.Instance == null || !LiveHost.Instance.Ready) return;
            foreach (var plugin in manager.GetPluginsInfo())
                if ((plugin.name == "AutoCitiesLiveProbe001" || plugin.name == "AutoCitiesLiveTools001" || plugin.name == "AutoCitiesLiveTools002" || plugin.name == "AutoCitiesLiveTools003" || plugin.name == "AutoCitiesLiveTools004" || plugin.name == "AutoCitiesLiveTools005" || plugin.name == "AutoCitiesLiveTools006" || plugin.name == "AutoCitiesLiveTools007" || plugin.name == "AutoCitiesLiveTools008" || plugin.name == "AutoCitiesLiveTools009" || plugin.name == "AutoCitiesLiveTools010" || plugin.name == "AutoCitiesLiveTools011" || plugin.name == "AutoCitiesLiveTools012" || plugin.name == "AutoCitiesLiveTools013" || plugin.name == "AutoCitiesLiveTools014" || plugin.name == "AutoCitiesLiveTools015" || plugin.name == "AutoCitiesLiveTools016") && plugin.isEnabled) plugin.isEnabled = false;
        }
        public void OnEnabled()
        {
            if (LiveHost.Instance != null) return;
            var host = new GameObject("AutoCitiesLiveTools017");
            UnityEngine.Object.DontDestroyOnLoad(host); host.AddComponent<LiveHost>();
        }
        public void OnDisabled() { if (LiveHost.Instance != null) UnityEngine.Object.Destroy(LiveHost.Instance.gameObject); }
    }
    public sealed class LiveHost : MonoBehaviour
    {
        internal static LiveHost Instance;
        internal bool Ready;
        void Awake() { Instance = this; Bridge.Start(); Ready = true; }
        void Update() { Bridge.Pump(); MilestoneGuardian.Tick(); }
        void OnDestroy() { Bridge.Stop(); Instance = null; }
        void OnApplicationQuit() { Bridge.Stop(); }
    }
    internal static class Runtime
    {
        public const string Version = "0.17.0-live";
        static Type primary;
        static object Read(string field)
        {
            if (primary == null)
                foreach (var assembly in AppDomain.CurrentDomain.GetAssemblies())
                    if (assembly.GetName().Name == "AutoCitiesBridge") primary = assembly.GetType("AutoCities.Runtime", false);
            if (primary == null) throw new Exception("PRIMARY_BRIDGE_NOT_FOUND");
            return primary.GetField(field, BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic).GetValue(null);
        }
        public static string Session { get { return (string)Read("Session"); } }
        public static bool CityLoaded { get { return (bool)Read("CityLoaded"); } }
        public static void Log(string message) { Debug.Log("[AutoCitiesLiveTools] " + message); }
    }
}






