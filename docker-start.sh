#!/bin/bash

# Start script for AI Microservices Docker container
echo "🚀 Starting AI Microservices..."

# Start nginx in background
echo "📡 Starting Nginx..."
nginx -g "daemon off;" &
NGINX_PID=$!

# Start the Python backend
echo "🐍 Starting Python backend..."
cd /app
python main.py &
BACKEND_PID=$!

# Function to handle shutdown
cleanup() {
    echo "🛑 Shutting down services..."
    kill $NGINX_PID 2>/dev/null
    kill $BACKEND_PID 2>/dev/null
    exit 0
}

# Trap signals for graceful shutdown
trap cleanup SIGTERM SIGINT

# Wait for processes
wait $NGINX_PID $BACKEND_PID