@echo off
title Stop Divinity Pictures Servers
echo ======================================================================
echo  Stopping Divinity Pictures Backend and Frontend Servers...
echo ======================================================================
echo.

:: Stop node processes on port 5173
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5173 ^| findstr LISTENING') do (
    echo Stopping Frontend process PID %%a...
    taskkill /f /pid %%a >nul 2>&1
)

:: Stop uvicorn/python processes on port 8000
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000 ^| findstr LISTENING') do (
    echo Stopping Backend process PID %%a...
    taskkill /f /pid %%a >nul 2>&1
)

echo.
echo [OK] Divinity Pictures servers stopped.
timeout /t 2 /nobreak >nul
