@echo off
echo 🚀 Building and running AI Microservices Docker container...

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker first.
    pause
    exit /b 1
)

echo ✅ Docker is running

REM Stop and remove existing container if it exists
echo 🧹 Cleaning up existing containers...
docker stop ai-microservices-app 2>nul
docker rm ai-microservices-app 2>nul

REM Build the Docker image
echo 🏗️ Building Docker image...
docker build -t ai-microservices:latest .

if %errorlevel% neq 0 (
    echo ❌ Docker build failed!
    pause
    exit /b 1
)

echo ✅ Docker image built successfully

REM Run the container
echo 🚀 Starting container...
docker run -d ^
    --name ai-microservices-app ^
    -p 3000:80 ^
    -p 8001:8000 ^
    -v "%cd%\backend\.env:/app/.env:ro" ^
    -v ai-microservices-uploads:/app/uploads ^
    --restart unless-stopped ^
    ai-microservices:latest

if %errorlevel% neq 0 (
    echo ❌ Failed to start container!
    pause
    exit /b 1
)

echo ✅ Container started successfully!
echo.
echo 🌐 Your application is now running at:
echo    Frontend: http://localhost:3000
echo    Backend API: http://localhost:8001
echo.
echo 📚 API Documentation available at:
echo    http://localhost:3000/docs
echo    http://localhost:8001/docs
echo.
echo ❤️  Health Check:
echo    http://localhost:3000/health
echo    http://localhost:8001/health
echo.
echo 📋 Container Management:
echo    View logs: docker logs ai-microservices-app -f
echo    Stop:      docker stop ai-microservices-app
echo    Restart:   docker restart ai-microservices-app
echo.

REM Show container status
echo 📊 Container Status:
docker ps --filter "name=ai-microservices-app" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

echo.
echo 🎉 Deployment completed successfully!
pause