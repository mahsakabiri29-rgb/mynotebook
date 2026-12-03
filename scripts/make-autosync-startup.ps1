# Create Windows Startup shortcut for automatic GitHub sync at every logon.
$startup = [Environment]::GetFolderPath('Startup')
$lnkPath = Join-Path $startup 'Daftarche-autosync.lnk'

if (Test-Path -LiteralPath $lnkPath) {
  Remove-Item -LiteralPath $lnkPath -Force
}

$ws = New-Object -ComObject WScript.Shell
$s = $ws.CreateShortcut($lnkPath)
$s.TargetPath = 'wscript.exe'
$s.Arguments = '"C:\daftarche\scripts\start-autosync.vbs"'
$s.WorkingDirectory = 'C:\daftarche'
$s.WindowStyle = 1
$s.Description = 'Auto-sync local notebook site changes to GitHub'
$s.Save()

Write-Output ('created: ' + (Test-Path -LiteralPath $lnkPath))
