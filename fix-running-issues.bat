@echo off
echo 🔧 AI Microservices - Running Issues Fix Script
echo.

REM Set error handling
setlocal enabledelayedexpansion

echo 📋 Checking and fixing common running issues...

REM Check if in correct directory
if not exist "backend" (
    echo ❌ Not in project root directory. Please run this from AIMLPROJECT folder.
    pause
    exit /b 1
)

echo ✅ In correct project directory

REM Kill any existing processes on common ports
echo 🧹 Cleaning up existing processes...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000') do (
    echo Killing process on port 8000: %%a
    taskkill /f /pid %%a 2>nul
)

for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000') do (
    echo Killing process on port 3000: %%a
    taskkill /f /pid %%a 2>nul
)

for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3001') do (
    echo Killing process on port 3001: %%a
    taskkill /f /pid %%a 2>nul
)

echo ✅ Ports cleaned up

REM Check Python installation
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://python.org
    pause
    exit /b 1
)
echo ✅ Python found

REM Check Node.js installation
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed or not in PATH
    echo Please install Node.js 16+ from https://nodejs.org
    pause
    exit /b 1
)
echo ✅ Node.js found

REM Fix backend dependencies
echo 🐍 Fixing backend dependencies...
cd backend

REM Check if requirements.txt exists
if not exist "requirements.txt" (
    echo ❌ requirements.txt not found in backend directory
    cd ..
    pause
    exit /b 1
)

REM Install missing Python packages
echo Installing/updating Python dependencies...
python -m pip install --upgrade pip
python -m pip install -r requirements.txt

if %errorlevel% neq 0 (
    echo ❌ Failed to install Python dependencies
    cd ..
    pause
    exit /b 1
)
echo ✅ Backend dependencies installed

REM Create .env file if it doesn't exist
if not exist ".env" (
    if exist ".env.example" (
        echo 📝 Creating .env file from template...
        copy .env.example .env
    ) else (
        echo 📝 Creating basic .env file...
        echo APP_HOST=0.0.0.0> .env
        echo APP_PORT=8000>> .env
        echo DEBUG=true>> .env
        echo UPLOAD_FOLDER=./uploads>> .env
        echo OLLAMA_BASE_URL=http://localhost:11434>> .env
    )
    echo ✅ .env file created
)

REM Create uploads directory
if not exist "uploads" (
    mkdir uploads
    echo ✅ Created uploads directory
)

cd ..

REM Fix frontend dependencies
echo ⚛️ Fixing frontend dependencies...
cd frontend

REM Check if package.json exists
if not exist "package.json" (
    echo ❌ package.json not found in frontend directory
    cd ..
    pause
    exit /b 1
)

REM Install missing Node packages
echo Installing/updating Node dependencies...
npm install

if %errorlevel% neq 0 (
    echo ❌ Failed to install Node dependencies
    echo Trying to fix with clean install...
    if exist "node_modules" rmdir /s /q node_modules
    if exist "package-lock.json" del package-lock.json
    npm install
    
    if %errorlevel% neq 0 (
        echo ❌ Still failed to install Node dependencies
        cd ..
        pause
        exit /b 1
    )
)
echo ✅ Frontend dependencies installed

cd ..

REM Start services
echo 🚀 Starting services...

REM Start backend in background
echo Starting backend server...
start "Backend Server" cmd /c "cd backend && python main.py"

REM Wait for backend to start
timeout /t 5 /nobreak >nul

REM Start frontend
echo Starting frontend server...
start "Frontend Server" cmd /c "cd frontend && npm run dev"

REM Wait and show status
timeout /t 3 /nobreak >nul

echo.
echo 🎉 Services should now be starting!
echo.
echo 🌐 Frontend: Check for available port (usually 3000, 3001, 3002, etc.)
echo 🔧 Backend API: http://localhost:8000
echo 📚 API Docs: http://localhost:8000/docs
echo ❤️ Health Check: http://localhost:8000/health
echo.
echo 📋 If issues persist:
echo 1. Check the opened terminal windows for error messages
echo 2. Ensure no antivirus is blocking the processes
echo 3. Try running as administrator
echo 4. Check Windows Defender firewall settings
echo.

pause