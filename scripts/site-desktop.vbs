' Desktop launcher v5 - two modes:
'   normal (double-click): make sure the site server is running, then open it in the default browser.
'   /boot  (Windows Startup): same, but SILENT - never opens a browser, just keeps the server ready.
' Anti-duplicate lock prevents stacking half-dead servers (the old recurring failure).
Dim shell, fso, args
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
Set args = WScript.Arguments

Const SITE = "http://localhost:4321/"
Const LOCK = "C:\daftarche\.launcher.lock"
Const DEVLOG = "C:\daftarche\.dev-log.txt"

Dim bootMode
bootMode = False
If args.Count > 0 Then
  If LCase(args(0)) = "/boot" Then bootMode = True
End If

Function SiteUp()
  SiteUp = False
  On Error Resume Next
  Dim http, statusCode
  Set http = CreateObject("MSXML2.ServerXMLHTTP")
  http.setTimeouts 1000, 1000, 1500, 1500
  http.Open "GET", SITE, False
  Err.Clear
  http.Send ""
  If Err.Number = 0 Then
    statusCode = http.Status
    If Err.Number = 0 Then
      If statusCode = 200 Then SiteUp = True
    End If
  End If
  Set http = Nothing
  Err.Clear
  On Error Goto 0
End Function

' Already running -> open browser (normal mode) or just exit (boot mode)
If SiteUp() Then
  If Not bootMode Then shell.Run SITE
  WScript.Quit 0
End If

' Another launcher instance is booting -> wait for it, never stack
If fso.FileExists(LOCK) Then
  Dim w
  For w = 1 To 45
    WScript.Sleep 2000
    If SiteUp() Then
      If Not bootMode Then shell.Run SITE
      On Error Resume Next
      fso.DeleteFile LOCK, True
      On Error Goto 0
      WScript.Quit 0
    End If
  Next
  ' Stale lock from an old crash -> remove and continue
  On Error Resume Next
  fso.DeleteFile LOCK, True
  On Error Goto 0
End If

' Take the lock
Dim modeText
If bootMode Then
  modeText = "boot"
Else
  modeText = "click"
End If

Dim ts
Set ts = fso.CreateTextFile(LOCK, True)
ts.WriteLine Now & " launcher booting server (mode: " & modeText & ")"
ts.Close

' Boot the server hidden (run-dev.mjs resolves real path so Astro/Vite injects all CSS)
shell.CurrentDirectory = "C:\daftarche"
shell.Run "cmd /c node C:\daftarche\scripts\run-dev.mjs > " & DEVLOG & " 2>&1", 0, False

' Wait for readiness (first boot after Windows start takes ~20-30s)
Dim i
For i = 1 To 45
  WScript.Sleep 2000
  If SiteUp() Then Exit For
Next

' Open the browser only in click mode
If Not bootMode Then shell.Run SITE

' Release the lock
WScript.Sleep 3000
On Error Resume Next
fso.DeleteFile LOCK, True
On Error Goto 0
