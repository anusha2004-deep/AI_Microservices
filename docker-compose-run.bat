@echo off
echo 🚀 Starting AI Microservices with Docker Compose...

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker first.
    pause
    exit /b 1
)

echo ✅ Docker is running

REM Stop existing services
echo 🧹 Stopping existing services...
docker-compose down

REM Build and start services
echo 🏗️ Building and starting services...
docker-compose up --build -d

if %errorlevel% neq 0 (
    echo ❌ Docker Compose failed!
    pause
    exit /b 1
)

echo ✅ Services started successfully!
echo.
echo 🌐 Your application is now running at:
echo    Frontend: http://localhost:3000
echo    Backend API: http://localhost:8001
echo.
echo 📚 API Documentation available at:
echo    http://localhost:3000/docs
echo.
echo ❤️  Health Check:
echo    http://localhost:3000/health
echo.
echo 📋 Container Management:
echo    View logs: docker-compose logs -f
echo    Stop:      docker-compose down
echo    Restart:   docker-compose restart
echo.

REM Show container status
echo 📊 Container Status:
docker-compose ps

echo.
echo 🎉 Deployment completed successfully!
pause