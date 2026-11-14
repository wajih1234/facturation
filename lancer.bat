@echo off
title Facturation
cd /d "%~dp0"

REM If the app is already running, open the browser once and stop here
netstat -ano | findstr ":5173" | findstr "LISTENING" >nul
if %errorlevel%==0 (
  start "" http://localhost:5173
  exit
)

if not exist node_modules call npm install
if not exist backend\node_modules call npm install --prefix backend
if not exist frontend\node_modules call npm install --prefix frontend

call npm run dev

pause