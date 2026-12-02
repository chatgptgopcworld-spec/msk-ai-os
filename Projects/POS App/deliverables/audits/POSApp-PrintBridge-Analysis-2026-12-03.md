# PrintBridge (Windows): static analysis

- Date: 2026-12-03
- File: `PrintBridge-Windows.zip` (from <vendor-site> → Printer → Download), SHA-256
  `23dc1510…f41ff6e85c`. Contents: `PrintBridge-Setup.exe` (67.5 MB, SHA-256 `7ca50efb…12c61b222`)
  and `READ-ME.txt`.
- Method: **static only, never run.** Extracted into an isolated scratch folder, read strings, carved the app's
  own assembly `PrintBridge.dll` (60 KB) out of the .NET single-file bundle, and read its metadata and
  call graph with REA. Nothing was installed on this PC.

## What it is
A .NET 8 (8.0.28, win-x64) self-contained console app, version 1.0.1. It runs a tiny HTTP server on
**`http://127.0.0.1:17777`** so the POS App website in Chrome can send raw thermal-printer bytes (ESC/POS) to a
USB printer, without the browser's print dialog.

| Part | What the code does |
|---|---|
| Setup (double-click / `--setup` / `--install`) | Copies itself to `%LOCALAPPDATA%\POS App\PrintBridge\PrintBridge.exe`, stops an older running copy, finds printers with `powershell Get-Printer`, auto-picks one, saves `config.json`, shows "Installed successfully". |
| Auto-start | Writes `PrintBridge.cmd` (`start "" "<exe>" --run`) into the user's **Startup** folder. (macOS build: a LaunchAgent `com.vendor.printbridge`.) |
| Printer auto-pick | Prefers names containing BlackCopper / POS-80 / 80mm / thermal / receipt; skips OneNote, AnyDesk, "Microsoft Print to…". Manual: `--set-printer "Name"`. |
| HTTP API | `GET /v1/status` → version, bridge id, printers. `POST /v1/print` → JSON with base64 payload, sent with Win32 `OpenPrinter/StartDocPrinter/WritePrinter`, then it watches the job queue. |
| Error messages | Clear, plain-language: out of paper, cover open, offline, paused, "Use Printer Offline" ticked, stuck in queue. |
| Cloud | None. The only web addresses in the app are the allowed origins below. No telemetry, no auto-update, no download code of its own. |

## Who can talk to it (origin check, `LocalOrigins.IsAllowed`)
Allowed: loopback, any `*.localhost` or `*.test` host, and `<vendor-site>` / `pakbilling.com` with `www.` and
their subdomains. CORS headers: `Access-Control-Allow-Origin` (the caller's origin), `GET, POST, OPTIONS`,
`Access-Control-Allow-Private-Network: true`. Other websites get **403 "Origin not allowed"**. It binds to
127.0.0.1 only, so other computers on the network cannot reach it.

## Findings
| # | Sev | Finding |
|---|---|---|
| P1 | **Medium** | **Not code-signed.** Windows SmartScreen warns, and the README tells shop owners to click "More info → Run anyway". It trains users to bypass a security warning, and anyone could pass around a fake "PrintBridge". Fix: sign with an EV/OV certificate. |
| P2 | Medium | **No auth token on the local API.** Any page on an allowed origin (any subdomain of <vendor-site> or pakbilling.com, and any `*.localhost` / `*.test` site the user opens) can print to the shop's printer, and any local program can call it. Impact is limited to printing slips and opening the cash drawer if the printer drives one. Fix: pair the bridge with the shop (one-time token). |
| P3 | Low | Requests that send no `Origin` header (non-browser programs) — whether they are allowed was not proven from the IL (static only). |
| P4 | Low | The installer is 67 MB for a 60 KB app (whole .NET runtime bundled, not trimmed). A trimmed or framework-dependent build would be a few MB. |
| P5 | Low | A visible console ("black window") must stay open while selling; closing it stops printing. A tray icon or Windows service would be safer for shop staff. |
| P6 | Info | The developer's build path is left in the binary: `/Applications/XAMPP/xamppfiles/htdocs/claude-pos/print-bridge/…` (built on a Mac, project folder "claude-pos"). Harmless, but leaks internal names. |
| P7 | Info | A second brand is allowed as origin: **pakbilling.com**: the same bridge serves another billing product. |
| P8 | Info | Version info is minimal: CompanyName = ProductName = "PrintBridge", no copyright, no publisher. |

## Verdict
No malicious behaviour was seen in the code that was read: it only installs itself in the user's own
AppData, adds one Startup entry, lists printers and prints. It sends nothing to the internet. The main
risks are trust and hygiene: it is unsigned (P1) and the local API has no pairing token (P2).

## Not done
- Not run, so no live test of printing, the `Origin` edge case (P3), or Windows Defender behaviour.
- Only the app's own 60 KB assembly was read; the bundled Microsoft runtime files were not audited.
- No VirusTotal upload (that would publish the file; owner's call).

## How to remove it, if installed
1. Close the black window.
2. Delete `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\PrintBridge.cmd`.
3. Delete the folder `%LOCALAPPDATA%\POS App\PrintBridge`.
