@echo off
setlocal enabledelayedexpansion
title Divinity Pictures - Full Stack Launcher

echo ======================================================================
echo          DIVINITY PICTURES VFX - FULL APPLICATION LAUNCHER
echo          [Backend (FastAPI) + Frontend (Vite) + Database (SQLite)]
echo ======================================================================
echo.

:: 1. Locate Python executable
set "PYTHON_EXE="
if exist "C:\Users\Admin\AppData\Local\Programs\Python\Python313\python.exe" (
    set "PYTHON_EXE=C:\Users\Admin\AppData\Local\Programs\Python\Python313\python.exe"
) else (
    where python >nul 2>&1
    if !errorlevel! equ 0 (
        set "PYTHON_EXE=python"
    ) else (
        where py >nul 2>&1
        if !errorlevel! equ 0 (
            set "PYTHON_EXE=py"
        )
    )
)

if not defined PYTHON_EXE (
    echo [ERROR] Python not found on this system.
    echo Please install Python 3.10+ and ensure it is on PATH.
    pause
    exit /b 1
)

echo [1/3] Found Python runtime: !PYTHON_EXE!

:: 2. Check Node / npm
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is not found on PATH.
    echo Please install Node.js v18+ to run the frontend.
    pause
    exit /b 1
)
echo [2/3] Found npm runtime.

:: 3. Database initialization note
echo [3/3] SQLite Database located at: backend\divinity.db
echo       Auto-created and seeded with initial studio records by FastAPI
echo.

:: Ensure ports 8000 and 5173 are free before starting
echo [*] Checking and clearing ports 8000 and 5173...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000 ^| findstr LISTENING') do (
    taskkill /f /pid %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5173 ^| findstr LISTENING') do (
    taskkill /f /pid %%a >nul 2>&1
)

:: 4. Start Backend Server (FastAPI + SQLite Database) from root directory
echo [*] Launching FastAPI Backend ^& Database on http://127.0.0.1:8000 ...
start "Divinity Pictures - Backend API & Database" /D "%~dp0" cmd /k ""!PYTHON_EXE!" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload --reload-dir backend"

:: 5. Start Frontend Dev Server (React Vite) from frontend directory
echo [*] Launching React Frontend on http://localhost:5173 ...
start "Divinity Pictures - Frontend Dev Server" /D "%~dp0frontend" cmd /k "npm run dev"

:: 6. Wait for servers to spin up
echo.
echo [*] Initializing servers, opening application in browser...
timeout /t 3 /nobreak >nul

:: 7. Launch browser to application
start http://localhost:5173/

echo.
echo ======================================================================
echo  APPLICATION IS RUNNING SUCCESSFULLY!
echo ======================================================================
echo  - Public Website:      http://localhost:5173/
echo  - Admin Portal:        http://localhost:5173/admin
echo  - Backend API:         http://127.0.0.1:8000
echo  - Swagger API Docs:    http://127.0.0.1:8000/docs
echo  - ReDoc API Docs:      http://127.0.0.1:8000/redoc
echo  - SQLite Database:     backend\divinity.db
echo ======================================================================
echo  Note: To stop both servers, close the respective terminal windows
echo        or run stop.bat.
echo.
echo Press any key to exit this launcher window (servers keep running)...
pause >nul
