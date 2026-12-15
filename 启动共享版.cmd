@echo off
setlocal
cd /d "%~dp0"
title Christmas Tree - Keep this window open
where node.exe >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 22 or newer from https://nodejs.org/ and try again.
 pause
 exit /b 1
)
set "PORT=1225"
set "BASE_URL="
set "HOST="
set "DATA_DIR=%LOCALAPPDATA%\NoelTree\photos"
echo Open http://127.0.0.1:1225/ and keep this window open.
node.exe launch.cjs
if errorlevel 1 pause

