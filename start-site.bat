@echo off
chcp 65001 >nul
title Dafterche Elmi - Local Site

echo.
echo  === شروع سایت و API ===
echo  سایت:      http://localhost:4321
echo  اسکن امن محتوا: npm run content:dry-run
echo  توقف:      پنجرهٔ سایت را ببندید (یا Ctrl+C)
echo.

cd /d "%~dp0"

start "DentoTalk (site + API)" cmd /k "npm run dev"

echo  سایت و API در یک پنجره باز شدند. فایل‌های ورودی جابه‌جا یا منتشر نمی‌شوند.
timeout /t 3 >nul
