using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using AutoCities;
using ColossalFramework;
using ColossalFramework.Plugins;
using ICities;
using UnityEngine;

namespace AutoCitiesLiveProbe
{
    // A separate read-only component. It never replaces the running primary bridge.
    public sealed class Mod : IUserMod
    {
        public string Name { get { return "AutoCities Live Probe"; } }
        public string Description { get { return "Read-only diagnostic of native live mod loading. No city mutations."; } }
        public Mod() { Singleton<PluginManager>.instance.eventPluginsChanged += FinishFirstInstall; }
        void FinishFirstInstall()
        {
            var manager = Singleton<PluginManager>.instance;
            PluginManager.PluginInfo self = null; bool primaryEnabled = false;
            foreach (var plugin in manager.GetPluginsInfo())
            {
                if (plugin.name == "AutoCitiesBridge" && plugin.isEnabled) primaryEnabled = true;
                if (plugin.ContainsAssembly(typeof(Mod).Assembly)) self = plugin;
            }
            if (self == null || !primaryEnabled) return;
            manager.eventPluginsChanged -= FinishFirstInstall;
            string key = self.name + self.modPath.GetHashCode() + ".enabled";
            var setting = new SavedBool(key, PluginManager.assetStateSettingsFile, false);
            bool enabled = setting.value;
            // A deliberate later user disable is respected; only a fresh authorized install is enabled.
            if (setting.exists && !enabled) return;
            if (!self.isEnabled) self.isEnabled = true;
        }
        public void OnEnabled()
        {
            if (ProbeHost.Instance != null) return;
            var host = new GameObject("AutoCitiesLiveProbe001");
            UnityEngine.Object.DontDestroyOnLoad(host); host.AddComponent<ProbeHost>();
        }
        public void OnDisabled()
        {
            if (ProbeHost.Instance != null) UnityEngine.Object.Destroy(ProbeHost.Instance.gameObject);
        }
    }
    public sealed class ProbeHost : MonoBehaviour
    {
        internal static ProbeHost Instance;
        void Awake() { Instance = this; ProbeBridge.Start(); }
        void Update() { ProbeBridge.Pump(); }
        void OnDestroy() { ProbeBridge.Stop(); Instance = null; }
        void OnApplicationQuit() { ProbeBridge.Stop(); }
    }
    internal static class ProbeBridge
    {
        sealed class Job { public bool Done, Cancelled; public object Result; }
        static readonly object Gate = new object();
        static readonly Queue<Job> Jobs = new Queue<Job>();
        static TcpListener listener;
        static volatile bool running;
        static string token, endpoint;
        static int clients;
        static Type PrimaryRuntime()
        {
            foreach (var assembly in AppDomain.CurrentDomain.GetAssemblies())
                if (assembly.GetName().Name == "AutoCitiesBridge") return assembly.GetType("AutoCities.Runtime", false);
            throw new Exception("PRIMARY_BRIDGE_NOT_FOUND");
        }
        static object PrimaryField(string name) { return PrimaryRuntime().GetField(name, BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Static).GetValue(null); }
        internal static void Start()
        {
            if (running) return;
            var secret = new byte[32]; RandomNumberGenerator.Create().GetBytes(secret); token = Convert.ToBase64String(secret);
            listener = new TcpListener(IPAddress.Loopback, 0); listener.Start(4); running = true;
            string directory = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Colossal Order\\Cities_Skylines\\AutoCities");
            Directory.CreateDirectory(directory); endpoint = Path.Combine(directory, "live-probe.json");
            File.WriteAllText(endpoint, Json.Stringify(Json.Object("protocol_version", 1, "host", "127.0.0.1", "port", ((IPEndPoint)listener.LocalEndpoint).Port, "token", token, "process_id", System.Diagnostics.Process.GetCurrentProcess().Id)), new UTF8Encoding(false));
            new Thread(Accept) { IsBackground = true, Name = "AutoCitiesLiveProbe.Accept" }.Start();
            Debug.Log("[AutoCitiesLiveProbe] Read-only live probe ready; primary bridge and city unchanged.");
        }
        internal static void Stop()
        {
            running = false; try { listener.Stop(); } catch { }
            lock (Gate) { while (Jobs.Count > 0) { var job = Jobs.Dequeue(); job.Result = Error("STOPPED"); job.Done = true; } Monitor.PulseAll(Gate); }
            try { if (File.Exists(endpoint) && ((Dictionary<string, object>)Json.Parse(File.ReadAllText(endpoint)))["token"].Equals(token)) File.Delete(endpoint); } catch { }
        }
        static void Accept()
        {
            while (running)
            {
                TcpClient client; try { client = listener.AcceptTcpClient(); } catch { return; }
                if (Interlocked.Increment(ref clients) > 4) { Interlocked.Decrement(ref clients); client.Close(); continue; }
                new Thread(() => Serve(client)) { IsBackground = true }.Start();
            }
        }
        static void Serve(TcpClient client)
        {
            try
            {
                using (client)
                {
                    client.ReceiveTimeout = 10000; client.SendTimeout = 10000;
                    using (var stream = client.GetStream())
                    {
                        var bytes = new List<byte>(); int b;
                        while ((b = stream.ReadByte()) >= 0 && b != 10) { bytes.Add((byte)b); if (bytes.Count > 65536) throw new IOException("Frame too large"); }
                        if (b != 10) return;
                        object result;
                        try
                        {
                            var request = Json.Parse(new UTF8Encoding(false, true).GetString(bytes.ToArray())) as Dictionary<string, object>;
                            if (request == null || !request.ContainsKey("token") || !token.Equals(request["token"])) result = Error("UNAUTHORIZED");
                            else if (!request.ContainsKey("protocol_version") || !(request["protocol_version"] is double) || (double)request["protocol_version"] != 1) result = Error("PROTOCOL_MISMATCH");
                            else if (!request.ContainsKey("tool") || !"get_live_probe_status".Equals(request["tool"])) result = Error("READ_ONLY_PROBE_UNKNOWN_TOOL");
                            else
                            {
                                var job = new Job();
                                lock (Gate)
                                {
                                    if (Jobs.Count >= 16) throw new Exception("BUSY"); Jobs.Enqueue(job);
                                    DateTime deadline = DateTime.UtcNow.AddSeconds(8);
                                    while (!job.Done)
                                    {
                                        int remaining = (int)(deadline - DateTime.UtcNow).TotalMilliseconds;
                                        if (remaining <= 0) { job.Cancelled = true; break; } Monitor.Wait(Gate, remaining);
                                    }
                                    result = job.Done ? job.Result : Error("GAME_TIMEOUT");
                                }
                            }
                        }
                        catch (Exception ex) { result = Error(ex.GetType().Name); }
                        byte[] output = Encoding.UTF8.GetBytes(Json.Stringify(result) + "\n"); stream.Write(output, 0, output.Length);
                    }
                }
            }
            catch (Exception) { }
            finally { Interlocked.Decrement(ref clients); }
        }
        internal static void Pump()
        {
            Job job;
            lock (Gate) { if (Jobs.Count == 0) return; job = Jobs.Dequeue(); if (job.Cancelled) return; }
            if ((bool)PrimaryField("CityLoaded")) Singleton<SimulationManager>.instance.AddAction(() => Complete(job));
            else Complete(job);
        }
        static void Complete(Job job)
        {
            object response;
            try
            {
                bool loaded = (bool)PrimaryField("CityLoaded"); string session = (string)PrimaryField("Session");
                var data = Json.Object("probe_version", "0.0.1", "read_only", true, "process_id", System.Diagnostics.Process.GetCurrentProcess().Id, "primary_version", PrimaryField("Version"), "city_loaded", loaded,
                    "session_id", session, "city_name", loaded ? Singleton<SimulationManager>.instance.m_metaData.m_CityName : null,
                    "population", loaded ? (object)Singleton<DistrictManager>.instance.m_districts.m_buffer[0].m_populationData.m_finalCount : null,
                    "funds_raw", loaded ? Singleton<EconomyManager>.instance.LastCashAmount.ToString() : null);
                response = Json.Object("ok", true, "data", data, "meta", Json.Object("session_id", session, "queried_at_utc", DateTime.UtcNow.ToString("o")));
            }
            catch (Exception ex) { response = Error(ex.GetType().Name); }
            lock (Gate) { job.Result = response; job.Done = true; Monitor.PulseAll(Gate); }
        }
        static object Error(string code) { return Json.Object("ok", false, "error", Json.Object("code", code, "message", code)); }
    }
}
