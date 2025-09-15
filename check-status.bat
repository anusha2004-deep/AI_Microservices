@echo off
echo 🔍 AI Microservices - Status Checker
echo.

REM Check backend status
echo 📡 Checking Backend Status (Port 8000)...
curl -s http://localhost:8000/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend is running and healthy
    curl -s http://localhost:8000/health
) else (
    echo ❌ Backend is not responding on port 8000
)

echo.

REM Check frontend status
echo 🌐 Checking Frontend Status...
for %%p in (3000 3001 3002 3003 3004) do (
    curl -s http://localhost:%%p >nul 2>&1
    if !errorlevel! equ 0 (
        echo ✅ Frontend is running on port %%p
        goto :frontend_found
    )
)
echo ❌ Frontend is not responding on any common ports

:frontend_found

echo.

REM Check running processes
echo 📊 Running Node.js and Python processes:
tasklist /fi "imagename eq node.exe" /fo table 2>nul | findstr node.exe
tasklist /fi "imagename eq python.exe" /fo table 2>nul | findstr python.exe

echo.

REM Check port usage
echo 🔌 Port Usage:
netstat -ano | findstr :8000
netstat -ano | findstr :3000
netstat -ano | findstr :3001

echo.
echo 📋 Quick Actions:
echo - Kill all: taskkill /f /im node.exe /im python.exe
echo - Restart: .\fix-running-issues.bat
echo - Logs: Check the opened terminal windows

pause