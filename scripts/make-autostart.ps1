# Create the Windows Startup shortcut: silent server boot at every logon.
# Points at the SAME locked v4 launcher (site-desktop.vbs /boot) - no stacking possible.
$startup = [Environment]::GetFolderPath('Startup')
$lnkPath = Join-Path $startup 'Daftarche-boot.lnk'

if (Test-Path -LiteralPath $lnkPath) {
  Remove-Item -LiteralPath $lnkPath -Force
}

$ws = New-Object -ComObject WScript.Shell
$s = $ws.CreateShortcut($lnkPath)
$s.TargetPath = 'wscript.exe'
$s.Arguments = '"C:\daftarche\scripts\site-desktop.vbs" /boot'
$s.WorkingDirectory = 'C:\daftarche'
$s.WindowStyle = 1
$s.Description = 'Boot the local notebook site silently'
$s.Save()

Write-Output ('created: ' + (Test-Path -LiteralPath $lnkPath))
