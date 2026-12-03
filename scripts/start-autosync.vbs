' Hidden launcher for GitHub auto-sync watcher (no console window)
Dim shell
Set shell = CreateObject("WScript.Shell")
shell.CurrentDirectory = "C:\daftarche"
shell.Run "node C:\daftarche\scripts\auto-sync-github.mjs", 0, False
