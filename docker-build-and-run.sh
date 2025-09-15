#!/bin/bash

set -e

echo "🚀 Building and running AI Microservices Docker container..."

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

echo "✅ Docker is running"

# Stop and remove existing container if it exists
echo "🧹 Cleaning up existing containers..."
docker stop ai-microservices-app 2>/dev/null || true
docker rm ai-microservices-app 2>/dev/null || true

# Build the Docker image
echo "🏗️ Building Docker image..."
docker build -t ai-microservices:latest .

if [ $? -ne 0 ]; then
    echo "❌ Docker build failed!"
    exit 1
fi

echo "✅ Docker image built successfully"

# Run the container
echo "🚀 Starting container..."
docker run -d \
    --name ai-microservices-app \
    -p 3000:80 \
    -p 8001:8000 \
    -v "$(pwd)/backend/.env:/app/.env:ro" \
    -v ai-microservices-uploads:/app/uploads \
    --restart unless-stopped \
    ai-microservices:latest

if [ $? -ne 0 ]; then
    echo "❌ Failed to start container!"
    exit 1
fi

echo "✅ Container started successfully!"
echo ""
echo "🌐 Your application is now running at:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:8001"
echo ""
echo "📚 API Documentation available at:"
echo "   http://localhost:3000/docs"
echo "   http://localhost:8001/docs"
echo ""
echo "❤️  Health Check:"
echo "   http://localhost:3000/health"
echo "   http://localhost:8001/health"
echo ""
echo "📋 Container Management:"
echo "   View logs: docker logs ai-microservices-app -f"
echo "   Stop:      docker stop ai-microservices-app"
echo "   Restart:   docker restart ai-microservices-app"
echo ""

# Show container status
echo "📊 Container Status:"
docker ps --filter "name=ai-microservices-app" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

echo ""
echo "🎉 Deployment completed successfully!"