using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using ColossalFramework;

namespace AutoCities
{
    internal static class Bridge
    {
        internal sealed class Work
        {
            public string Tool, Session, RequestId, Fingerprint, Id = Guid.NewGuid().ToString("N");
            public Dictionary<string, object> Args;
            public string State = "queued";
            public object Result;
            public string Error;
            public bool Write, Cancelled;
            public object Snapshot() { return Json.Object("operation_id", Id, "state", State, "result", Result, "error", Error); }
        }
        static readonly object Gate = new object();
        static readonly Queue<Work> Queue = new Queue<Work>();
        static readonly Dictionary<string, Work> Requests = new Dictionary<string, Work>();
        static readonly Dictionary<string, Work> Operations = new Dictionary<string, Work>();
        static TcpListener listener;
        static volatile bool running;
        static int clients;
        static Work activeWrite;
        static string token, endpoint;
        internal static object JournalStatus()
        {
            lock(Gate) return Json.Object("retained_requests",Requests.Count,"retained_operations",Operations.Count,"queued",Queue.Count,"active_write",activeWrite!=null,
#if LIVE_TOOLS
                "limit",32768);
#else
                "limit",1024);
#endif
        }
        public static readonly string DataDirectory = Path.Combine(Path.Combine(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Colossal Order"), "Cities_Skylines"), "AutoCities");
        public static void Start()
        {
            if (running) return;
            Directory.CreateDirectory(DataDirectory);
            byte[] secret = new byte[32]; var rng = RandomNumberGenerator.Create(); rng.GetBytes(secret);
            var disposableRng = (rng as object) as IDisposable; if (disposableRng != null) disposableRng.Dispose();
            token = Convert.ToBase64String(secret);
            listener = new TcpListener(IPAddress.Loopback, 0); listener.Start(8); running = true;
#if LIVE_TOOLS
            endpoint = Path.Combine(DataDirectory, "live-tools.json");
#else
            endpoint = Path.Combine(DataDirectory, "bridge.json");
#endif
            File.WriteAllText(endpoint, Json.Stringify(Json.Object("protocol_version", 1, "host", "127.0.0.1", "port", ((IPEndPoint)listener.LocalEndpoint).Port,
                "token", token, "process_id", System.Diagnostics.Process.GetCurrentProcess().Id, "bridge_version", Runtime.Version)), new UTF8Encoding(false));
            new Thread(Accept) { IsBackground = true, Name = "AutoCities.Accept" }.Start();
            Runtime.Log("Bridge ready on loopback; credentials written to private local endpoint file.");
        }
        public static void Stop()
        {
            if (!running) return; running = false;
            try { listener.Stop(); } catch { }
            lock (Gate) { while (Queue.Count > 0) { var job = Queue.Dequeue(); job.Cancelled = true; job.State = "failed"; job.Error = "BRIDGE_STOPPED"; } Monitor.PulseAll(Gate); }
            try { if (File.Exists(endpoint) && ((Dictionary<string, object>)Json.Parse(File.ReadAllText(endpoint)))["token"].Equals(token)) File.Delete(endpoint); } catch { }
        }
        static void Accept()
        {
            while (running)
            {
                TcpClient client;
                try { client = listener.AcceptTcpClient(); } catch { return; }
                if (Interlocked.Increment(ref clients) > 8) { Interlocked.Decrement(ref clients); client.Close(); continue; }
                new Thread(() => Serve(client)) { IsBackground = true, Name = "AutoCities.Client" }.Start();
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
                        object response;
                        try
                        {
                            var request = Json.Parse(new UTF8Encoding(false, true).GetString(bytes.ToArray())) as Dictionary<string, object>;
                            if (request == null || Router.Text(request, "token") != token) response = Failure("UNAUTHORIZED");
                            else if (Router.Number(request, "protocol_version", 1, 1) != 1) response = Failure("PROTOCOL_MISMATCH");
                            else response = Submit(request);
                        }
                        catch (Exception ex) { response = Failure(ex.Message); }
                        byte[] output = Encoding.UTF8.GetBytes(Json.Stringify(response) + "\n");
                        if (output.Length > 2 * 1024 * 1024) output = Encoding.UTF8.GetBytes(Json.Stringify(Failure("RESPONSE_TOO_LARGE")) + "\n");
                        stream.Write(output, 0, output.Length);
                    }
                }
            }
            catch (Exception) { /* A peer disconnect must not terminate Unity. */ }
            finally { Interlocked.Decrement(ref clients); }
        }
        static object Submit(Dictionary<string, object> request)
        {
            string tool = Router.Text(request, "tool"); bool write = Router.IsWrite(tool);
            object argValue; request.TryGetValue("arguments", out argValue);
            var args = argValue as Dictionary<string, object>;
            if (args == null) throw new Exception("INVALID_ARGUMENTS");
            var work = new Work { Tool = tool, Args = args, Write = write, Session = Runtime.Session };
            if (write)
            {
                work.Session = Router.Text(args, "session_id");
                if (work.Session != Runtime.Session) throw new Exception("SESSION_CHANGED");
                work.RequestId = Router.Text(args, "request_id");
                if (!System.Text.RegularExpressions.Regex.IsMatch(work.RequestId, "^[a-zA-Z0-9_-]{8,100}$")) throw new Exception("INVALID_REQUEST_ID");
                work.Fingerprint = tool + Json.Stringify(args);
            }
            lock (Gate)
            {
                if (write)
                {
                    string key = work.Session + ":" + work.RequestId; Work previous;
                    if (Requests.TryGetValue(key, out previous))
                    {
                        if (previous.Fingerprint != work.Fingerprint) throw new Exception("REQUEST_ID_CONFLICT");
                        return Success(previous.Snapshot());
                    }
#if LIVE_TOOLS
                    if (Requests.Count >= 32768) throw new Exception("LIVE_JOURNAL_FULL_32768_PRESERVED_NO_REPLAY");
#else
                    if (Requests.Count >= 1024) throw new Exception("JOURNAL_FULL_RECONNECT_OR_RESTART");
#endif
                    Requests.Add(key, work); Operations.Add(work.Id, work);
                }
                if (Queue.Count >= 32)
                {
                    work.State = "failed"; work.Error = "BUSY";
                    if (write) return Success(work.Snapshot());
                    throw new Exception("BUSY");
                }
                Queue.Enqueue(work);
                if (write) return Success(work.Snapshot());
            }
            lock (Gate)
            {
                DateTime deadline = DateTime.UtcNow.AddSeconds(8);
                while (work.State != "completed" && work.State != "failed")
                {
                    int remaining = (int)(deadline - DateTime.UtcNow).TotalMilliseconds;
                    if (remaining <= 0) { if (work.State == "queued") work.Cancelled = true; return Failure("GAME_TIMEOUT"); }
                    Monitor.Wait(Gate, remaining);
                }
                return work.Error == null ? Success(work.Result) : Failure(work.Error);
            }
        }
        public static object Operation(string id)
        {
            lock (Gate) { Work work; if (!Operations.TryGetValue(id, out work)) throw new Exception("OPERATION_NOT_FOUND"); return work.Snapshot(); }
        }
        public static void Pump()
        {
            for (int i = 0; i < 4; i++)
            {
                Work work;
                lock (Gate)
                {
                    if (Queue.Count == 0) return; work = Queue.Dequeue();
                    if (work.Write && activeWrite != null) { Queue.Enqueue(work); continue; }
                    if (work.Cancelled) { work.State = "failed"; work.Error = "CANCELLED"; Monitor.PulseAll(Gate); continue; }
                    work.State = "scheduled";
                    if (work.Write) activeWrite = work;
                }
                if (Router.OnSimulationThread(work.Tool))
                {
                    if (!Runtime.CityLoaded) { Complete(work, null, "CITY_NOT_READY"); continue; }
                    Singleton<SimulationManager>.instance.AddAction(() => Execute(work));
                }
                else Execute(work);
            }
        }
        static void Execute(Work work)
        {
            lock (Gate)
            {
                if (work.Session != Runtime.Session) { Complete(work, null, "SESSION_CHANGED"); return; }
                work.State = "executing";
            }
            try { Complete(work, Router.Execute(work.Tool, work.Args), null); }
            catch (Exception ex) { Complete(work, null, ex.Message); Runtime.Log(work.Tool + " failed: " + ex); }
        }
        static void Complete(Work work, object result, string error)
        {
            lock (Gate) { work.Result = result; work.Error = error; work.State = error == null ? "completed" : error.StartsWith("OUTCOME_UNKNOWN") ? "outcome_unknown" : "failed"; if (activeWrite == work) activeWrite = null; Monitor.PulseAll(Gate); }
        }
        static object Success(object data) { return Json.Object("ok", true, "data", data, "meta", Json.Object("session_id", Runtime.Session, "bridge_version", Runtime.Version, "queried_at_utc", DateTime.UtcNow.ToString("o"))); }
        static object Failure(string message) { return Json.Object("ok", false, "error", Json.Object("code", message, "message", message)); }
    }
}
