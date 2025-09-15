# 🐳 Docker Deployment on Port 3000

## Quick Start (Windows)

Simply run the deployment script:
```cmd
.\deploy-docker-3000.bat
```

## Quick Start (Linux/Mac)

Make the script executable and run:
```bash
chmod +x deploy-docker-3000.sh
./deploy-docker-3000.sh
```

## What This Does

The deployment script will:
1. ✅ Check if Docker is running
2. 🧹 Clean up any existing containers
3. 🏗️ Build a new Docker image with both frontend and backend
4. 🚀 Start the container on port 3000
5. 📊 Show container status

## Manual Docker Commands

### Build the image:
```bash
docker build -t ai-microservices:latest .
```

### Run the container:
```bash
docker run -d \
    --name ai-microservices-app \
    -p 3000:3000 \
    -v ai-microservices-uploads:/app/uploads \
    --restart unless-stopped \
    ai-microservices:latest
```

### Using Docker Compose:
```bash
docker-compose -f docker-compose-3000.yml up -d
```

## Access Your Application

- 🌐 **Main Application**: http://localhost:3000
- 📚 **API Documentation**: http://localhost:3000/docs
- ❤️ **Health Check**: http://localhost:3000/health

## Container Management

### View logs:
```bash
docker logs ai-microservices-app -f
```

### Stop container:
```bash
docker stop ai-microservices-app
```

### Restart container:
```bash
docker restart ai-microservices-app
```

### Remove container:
```bash
docker stop ai-microservices-app
docker rm ai-microservices-app
```

## Environment Variables

You can customize the deployment by creating a `.env` file in the backend directory:

```env
# Backend configuration
APP_HOST=0.0.0.0
APP_PORT=8000
DEBUG=false
UPLOAD_FOLDER=/app/uploads

# Optional: LLM Provider API Keys
OPENAI_API_KEY=your_openai_key_here
OPENROUTER_API_KEY=your_openrouter_key_here
OLLAMA_BASE_URL=http://host.docker.internal:11434
```

## Architecture

The Docker container includes:
- **Frontend**: React app built and served by Nginx on port 3000
- **Backend**: FastAPI server running on internal port 8000
- **Nginx**: Reverse proxy handling routing between frontend and API

## Troubleshooting

### Container won't start:
```bash
docker logs ai-microservices-app
```

### Port already in use:
```bash
# Check what's using port 3000
netstat -ano | findstr :3000

# Use a different port
docker run -d --name ai-microservices-app -p 4000:3000 ai-microservices:latest
```

### Rebuild after changes:
```bash
docker stop ai-microservices-app
docker rm ai-microservices-app
docker build -t ai-microservices:latest .
docker run -d --name ai-microservices-app -p 3000:3000 ai-microservices:latest
```

## File Upload Persistence

Uploaded files are stored in a Docker volume `ai-microservices-uploads` which persists between container restarts.

## Production Considerations

For production deployment:
1. Use proper environment variable management
2. Set up SSL/TLS termination
3. Configure proper logging
4. Set up monitoring and health checks
5. Use container orchestration (Docker Swarm, Kubernetes)

---

**Your AI Microservices app is now containerized and ready to run on port 3000! 🎉**