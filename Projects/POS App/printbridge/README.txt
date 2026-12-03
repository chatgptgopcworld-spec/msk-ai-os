Studio 404 PrintBridge (Windows)
================================
Lets Studio 404 POS print bills straight to your thermal printer, with no print window.

1. Connect the thermal printer (58 or 80 mm) by USB and install its Windows driver.
2. Run Studio404PrintBridge.exe. A blue tag icon appears near the clock (tray).
   Windows may show "Windows protected your PC": click More info -> Run anyway.
3. Choose Yes if you want it to start with Windows (recommended for the counter PC).
4. Right-click the tray icon -> Pairing code. Note the 6-digit code.
5. In Studio 404 POS open Printer -> "Pair code..." and type the code.
6. The Printer page turns green. Right-click the tray icon -> Test print to check paper.

The printer is picked by itself (names like POS, Thermal, 80mm, XP-, TM-). To choose one,
right-click the tray icon -> Printer. It only listens on this computer (127.0.0.1:17788).
If PrintBridge is closed, bills still print through the normal print window.
