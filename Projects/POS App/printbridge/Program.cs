// Studio 404 PrintBridge: a small tray app that lets the Studio 404 POS web app print
// straight to a thermal (ESC/POS) printer. It listens only on 127.0.0.1:17788.
// Every print request must carry the pairing code (header X-S404-Token).
using System.Drawing.Printing;
using System.Net;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;
using Microsoft.Win32;

namespace Studio404PrintBridge;

class Config
{
    public string Token { get; set; } = "";
    public string Printer { get; set; } = "";
    public bool AskedStartup { get; set; }
    public List<string> Origins { get; set; } = new() { "https://*.netlify.app" };
    static string Dir => Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "Studio404PrintBridge");
    static string File => Path.Combine(Dir, "config.json");
    public static Config Load()
    {
        Config c;
        try { c = JsonSerializer.Deserialize<Config>(System.IO.File.ReadAllText(File)) ?? new Config(); } catch { c = new Config(); }
        if (string.IsNullOrWhiteSpace(c.Token)) { c.Token = System.Security.Cryptography.RandomNumberGenerator.GetInt32(100000, 999999).ToString(); c.Save(); }
        return c;
    }
    public void Save() { Directory.CreateDirectory(Dir); System.IO.File.WriteAllText(File, JsonSerializer.Serialize(this, new JsonSerializerOptions { WriteIndented = true })); }
}

static class RawPrinter
{
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    class DOCINFO { public string pDocName; public string pOutputFile; public string pDataType; }
    [DllImport("winspool.drv", CharSet = CharSet.Unicode, SetLastError = true)] static extern bool OpenPrinter(string name, out IntPtr h, IntPtr d);
    [DllImport("winspool.drv", SetLastError = true)] static extern bool ClosePrinter(IntPtr h);
    [DllImport("winspool.drv", CharSet = CharSet.Unicode, SetLastError = true)] static extern int StartDocPrinter(IntPtr h, int level, [In] DOCINFO di);
    [DllImport("winspool.drv", SetLastError = true)] static extern bool EndDocPrinter(IntPtr h);
    [DllImport("winspool.drv", SetLastError = true)] static extern bool StartPagePrinter(IntPtr h);
    [DllImport("winspool.drv", SetLastError = true)] static extern bool EndPagePrinter(IntPtr h);
    [DllImport("winspool.drv", SetLastError = true)] static extern bool WritePrinter(IntPtr h, byte[] buf, int count, out int written);

    public static void Send(string printer, byte[] data, string job)
    {
        if (!OpenPrinter(printer, out var h, IntPtr.Zero)) throw new Exception("Cannot open printer " + printer);
        try
        {
            if (StartDocPrinter(h, 1, new DOCINFO { pDocName = job, pDataType = "RAW" }) == 0) throw new Exception("Cannot start print job");
            StartPagePrinter(h);
            if (!WritePrinter(h, data, data.Length, out var w) || w != data.Length) throw new Exception("Printer did not take all data");
            EndPagePrinter(h); EndDocPrinter(h);
        }
        finally { ClosePrinter(h); }
    }
    public static string[] All() => PrinterSettings.InstalledPrinters.Cast<string>().ToArray();
    public static string Pick(Config c)
    {
        var all = All();
        if (!string.IsNullOrEmpty(c.Printer) && all.Contains(c.Printer)) return c.Printer;
        var hit = all.FirstOrDefault(p => System.Text.RegularExpressions.Regex.IsMatch(p, @"pos|thermal|receipt|80mm|58mm|xp-|tm-|rongta|gprinter|bixolon|sewoo", System.Text.RegularExpressions.RegexOptions.IgnoreCase));
        return hit ?? new PrinterSettings().PrinterName;
    }
}

class Server
{
    readonly Config cfg; TcpListener tcp; public Action<string> Log = _ => { };
    public Server(Config c) { cfg = c; }
    public void Start() { tcp = new TcpListener(IPAddress.Loopback, 17788); tcp.Start(); _ = Loop(); }
    async Task Loop() { while (true) { var cl = await tcp.AcceptTcpClientAsync(); _ = Task.Run(() => Handle(cl)); } }

    bool OriginOk(string o)
    {
        if (string.IsNullOrEmpty(o)) return true; // same-machine tools (curl) have no origin
        if (!Uri.TryCreate(o, UriKind.Absolute, out var u)) return false;
        if (u.Host is "localhost" or "127.0.0.1") return true;
        foreach (var pat in cfg.Origins)
        {
            if (!Uri.TryCreate(pat.Replace("*.", "x."), UriKind.Absolute, out var p) || p.Scheme != u.Scheme) continue;
            if (pat.Contains("*.") ? u.Host.EndsWith(p.Host.Substring(1)) : u.Host == p.Host) return true;
        }
        return false;
    }

    async Task Handle(TcpClient cl)
    {
        using var _ = cl; using var ns = cl.GetStream(); ns.ReadTimeout = 5000;
        try
        {
            var head = new StringBuilder(); var buf = new byte[1]; var last4 = "";
            while (last4 != "\r\n\r\n") { if (await ns.ReadAsync(buf) == 0) return; var ch = (char)buf[0]; head.Append(ch); last4 = (last4 + ch).Length > 4 ? (last4 + ch)[^4..] : last4 + ch; if (head.Length > 16384) return; }
            var lines = head.ToString().Split("\r\n"); var first = lines[0].Split(' ');
            var hd = lines.Skip(1).Where(l => l.Contains(':')).ToDictionary(l => l[..l.IndexOf(':')].Trim().ToLowerInvariant(), l => l[(l.IndexOf(':') + 1)..].Trim());
            hd.TryGetValue("origin", out var origin);
            int len = hd.TryGetValue("content-length", out var cls) && int.TryParse(cls, out var n) ? Math.Min(n, 2_000_000) : 0;
            var body = new byte[len]; int got = 0; while (got < len) { int r = await ns.ReadAsync(body.AsMemory(got)); if (r == 0) break; got += r; }
            var method = first[0]; var path = first.Length > 1 ? first[1] : "/";
            if (!OriginOk(origin)) { await Reply(ns, 403, "{\"error\":\"origin not allowed\"}", null); return; }
            if (method == "OPTIONS") { await Reply(ns, 204, "", origin); return; }
            bool paired = hd.TryGetValue("x-s404-token", out var tok) && tok == cfg.Token;
            if (path.StartsWith("/v1/status"))
            {
                await Reply(ns, 200, JsonSerializer.Serialize(new { ok = true, paired, printer = paired ? RawPrinter.Pick(cfg) : null, version = "1.0.0", app = "Studio 404 PrintBridge" }), origin); return;
            }
            if (path.StartsWith("/v1/print") && method == "POST")
            {
                if (!paired) { await Reply(ns, 401, "{\"error\":\"pairing code missing or wrong\"}", origin); return; }
                var j = JsonDocument.Parse(body).RootElement;
                var data = Convert.FromBase64String(j.GetProperty("payload").GetString());
                var job = j.TryGetProperty("job", out var jb) ? jb.GetString() : "Studio 404 POS";
                var pr = RawPrinter.Pick(cfg); RawPrinter.Send(pr, data, job);
                Log($"Printed {job} on {pr}");
                await Reply(ns, 200, JsonSerializer.Serialize(new { ok = true, printer = pr }), origin); return;
            }
            await Reply(ns, 404, "{\"error\":\"not found\"}", origin);
        }
        catch (Exception e) { try { await Reply(ns, 500, JsonSerializer.Serialize(new { error = e.Message }), null); } catch { } Log("Error: " + e.Message); }
    }

    static async Task Reply(NetworkStream ns, int code, string json, string origin)
    {
        var b = Encoding.UTF8.GetBytes(json);
        var h = new StringBuilder($"HTTP/1.1 {code} {(code < 300 ? "OK" : "Error")}\r\nContent-Type: application/json\r\nContent-Length: {b.Length}\r\nConnection: close\r\n");
        if (!string.IsNullOrEmpty(origin)) h.Append($"Access-Control-Allow-Origin: {origin}\r\nVary: Origin\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type, X-S404-Token\r\nAccess-Control-Allow-Private-Network: true\r\n");
        h.Append("\r\n");
        await ns.WriteAsync(Encoding.ASCII.GetBytes(h.ToString())); await ns.WriteAsync(b);
    }
}

class Tray : ApplicationContext
{
    readonly NotifyIcon icon; readonly Config cfg = Config.Load();
    const string RunKey = @"Software\Microsoft\Windows\CurrentVersion\Run";
    public Tray()
    {
        using var s = typeof(Tray).Assembly.GetManifestResourceStream("Studio404PrintBridge.app.ico");
        icon = new NotifyIcon { Icon = s != null ? new Icon(s) : SystemIcons.Application, Text = "Studio 404 PrintBridge", Visible = true };
        var srv = new Server(cfg) { Log = m => icon.Text = ("Studio 404 PrintBridge · " + m)[..Math.Min(63, ("Studio 404 PrintBridge · " + m).Length)] };
        try { srv.Start(); }
        catch (Exception e) { MessageBox.Show("PrintBridge could not start on port 17788.\n" + e.Message, "Studio 404 PrintBridge"); }
        icon.ContextMenuStrip = Menu();
        icon.DoubleClick += (_, _) => ShowCode();
        if (!Environment.GetCommandLineArgs().Contains("--test") && !StartupOn() && !cfg.AskedStartup)
        {
            cfg.AskedStartup = true; cfg.Save();
            if (MessageBox.Show("Start Studio 404 PrintBridge every time Windows starts?\n(Recommended for the shop counter PC. You can change this later from the tray icon.)", "Studio 404 PrintBridge", MessageBoxButtons.YesNo, MessageBoxIcon.Question) == DialogResult.Yes) SetStartup(true);
        }
        icon.ShowBalloonTip(4000, "Studio 404 PrintBridge is running", "Pairing code: " + cfg.Token + "\nType it in Studio 404 POS → Printer.", ToolTipIcon.Info);
    }
    ContextMenuStrip Menu()
    {
        var m = new ContextMenuStrip();
        m.Items.Add("Pairing code: " + cfg.Token, null, (_, _) => ShowCode());
        var pm = new ToolStripMenuItem("Printer");
        m.Opening += (_, _) =>
        {
            pm.DropDownItems.Clear();
            var cur = RawPrinter.Pick(cfg);
            var auto = new ToolStripMenuItem("Auto-pick (now: " + cur + ")") { Checked = string.IsNullOrEmpty(cfg.Printer) };
            auto.Click += (_, _) => { cfg.Printer = ""; cfg.Save(); };
            pm.DropDownItems.Add(auto);
            foreach (var p in RawPrinter.All()) { var it = new ToolStripMenuItem(p) { Checked = cfg.Printer == p }; it.Click += (_, _) => { cfg.Printer = p; cfg.Save(); }; pm.DropDownItems.Add(it); }
        };
        m.Items.Add(pm);
        m.Items.Add("Test print", null, (_, _) => Test());
        var st = new ToolStripMenuItem("Start with Windows") { Checked = StartupOn() };
        st.Click += (_, _) => { SetStartup(!StartupOn()); st.Checked = StartupOn(); };
        m.Items.Add(st);
        m.Items.Add("New pairing code", null, (_, _) => { cfg.Token = System.Security.Cryptography.RandomNumberGenerator.GetInt32(100000, 999999).ToString(); cfg.Save(); icon.ContextMenuStrip = Menu(); ShowCode(); });
        m.Items.Add(new ToolStripSeparator());
        m.Items.Add("Exit", null, (_, _) => { icon.Visible = false; Application.Exit(); });
        return m;
    }
    void ShowCode() => MessageBox.Show("Pairing code: " + cfg.Token + "\n\nIn Studio 404 POS open Printer → Pair code… and type this code.\nPrinter in use: " + RawPrinter.Pick(cfg), "Studio 404 PrintBridge");
    void Test()
    {
        try
        {
            var t = "\x1b@\x1ba\x01\x1d!\x11Studio 404\n\x1d!\x00PrintBridge test\n" + DateTime.Now.ToString("dd MMM yyyy HH:mm") + "\n\nIf you can read this,\nprinting works.\n\n\n\n\x1dV\x01";
            RawPrinter.Send(RawPrinter.Pick(cfg), Encoding.Latin1.GetBytes(t), "Studio 404 test");
        }
        catch (Exception e) { MessageBox.Show(e.Message, "Test print failed"); }
    }
    static bool StartupOn() { using var k = Registry.CurrentUser.OpenSubKey(RunKey); return k?.GetValue("Studio404PrintBridge") != null; }
    static void SetStartup(bool on)
    {
        using var k = Registry.CurrentUser.CreateSubKey(RunKey);
        if (on) k.SetValue("Studio404PrintBridge", "\"" + Environment.ProcessPath + "\""); else k.DeleteValue("Studio404PrintBridge", false);
    }
}

static class Program
{
    [STAThread]
    static void Main()
    {
        using var mx = new Mutex(true, "Studio404PrintBridge_single", out bool first);
        if (!first) { MessageBox.Show("Studio 404 PrintBridge is already running (see the tray icon).", "Studio 404 PrintBridge"); return; }
        ApplicationConfiguration.Initialize();
        Application.Run(new Tray());
    }
}
