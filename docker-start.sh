#!/bin/bash

# Start script for Docker container
echo "🚀 Starting AI Microservices on port 80..."

# Start nginx in the background
echo "📄 Starting Nginx..."
nginx &
NGINX_PID=$!

# Wait a moment for nginx to start
sleep 2

# Start the Python backend
echo "🐍 Starting Python backend on port 8000..."
cd /app
python main.py &
BACKEND_PID=$!

# Function to handle shutdown
shutdown() {
    echo "🛑 Shutting down services..."
    kill $NGINX_PID 2>/dev/null
    kill $BACKEND_PID 2>/dev/null
    exit 0
}

# Trap shutdown signals
trap shutdown SIGTERM SIGINT

# Wait for services
echo "✅ Services started successfully!"
echo "🌐 Application available at: http://localhost:80"
echo "📚 API Documentation: http://localhost:80/docs"
echo "❤️  Health Check: http://localhost:80/health"

# Keep the container running
wait