# 🚀 Complete AWS ECR Deployment Guide

**Your ECR Repository**: `173587201435.dkr.ecr.ap-south-1.amazonaws.com/myapp`
**Region**: ap-south-1 | **Account**: 173587201435

## 📝 Prerequisites Checklist

### 1. Install Required Tools
- [ ] **AWS CLI** - [Download here](https://aws.amazon.com/cli/)
- [ ] **Docker Desktop** - [Download here](https://www.docker.com/products/docker-desktop/)
- [ ] **Git** (already installed)

### 2. Configure AWS Credentials
```powershell
# Open PowerShell and run:
aws configure
```
Enter your:
- AWS Access Key ID
- AWS Secret Access Key  
- Default region: `ap-south-1`
- Default output format: `json`

### 3. Verify Setup
```powershell
# Check AWS CLI
aws sts get-caller-identity

# Check Docker
docker --version
docker info
```

### 4. Create ECR Repository (if needed)
```powershell
# Create repository
aws ecr create-repository --repository-name myapp --region ap-south-1

# Or verify it exists
aws ecr describe-repositories --repository-names myapp --region ap-south-1
```

## 🛠️ Step-by-Step Deployment

### Step 1: Navigate to Project
```cmd
cd c:\Users\anush\Desktop\AIMLPROJECT
```

### Step 2: Run Deployment Script
```cmd
.\deploy-to-your-ecr.bat
```

**The script will automatically:**
1. ✅ Check AWS CLI and Docker
2. 🔐 Login to your ECR
3. 🏢 Build 3 Docker images
4. 📤 Push images to ECR
5. 🧽 Clean up local images

### Step 3: Verify Deployment
```powershell
# List your ECR images
aws ecr list-images --repository-name myapp --region ap-south-1
```

### Step 4: Test Locally
```cmd
# Test your deployed image
.\test-ecr-image.bat
```

## Quick Deployment Options

### Option 1: Deploy to Your ECR (Recommended)
```cmd
.\deploy-to-your-ecr.bat
```

This will build and push THREE images to your ECR:
- `backend-latest` - Backend service only
- `frontend-latest` - Frontend service only  
- `port3000-latest` - Combined app (frontend + backend)

### Option 2: Test ECR Image Locally
```cmd
.\test-ecr-image.bat
```

This pulls and runs your ECR image locally for testing.

## Your ECR Images

After deployment, you'll have these images in your ECR:

1. **Separate Services:**
   - Backend: `173587201435.dkr.ecr.ap-south-1.amazonaws.com/myapp:backend-latest`
   - Frontend: `173587201435.dkr.ecr.ap-south-1.amazonaws.com/myapp:frontend-latest`

2. **Combined Service (Port 3000):**
   - `173587201435.dkr.ecr.ap-south-1.amazonaws.com/myapp:port3000-latest`

## ECS Deployment

Use the provided task definition:
```bash
aws ecs register-task-definition --cli-input-json file://ecs-task-definition-your-ecr.json
```

Create ECS service:
```bash
aws ecs create-service \
    --cluster your-cluster-name \
    --service-name ai-microservices \
    --task-definition ai-microservices-combined:1 \
    --desired-count 1 \
    --launch-type FARGATE \
    --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx],securityGroups=[sg-xxx],assignPublicIp=ENABLED}"
```

## Production Setup

### 1. Create CloudWatch Log Group
```bash
aws logs create-log-group \
    --log-group-name /ecs/ai-microservices-app \
    --region ap-south-1
```

### 2. Set up Application Load Balancer
- Target port: 3000
- Health check path: `/health`

### 3. Configure Auto Scaling
- Min: 1 instance
- Max: 10 instances
- Target CPU: 70%

## Environment Variables

Set these in your ECS task definition or container:

```env
APP_HOST=0.0.0.0
APP_PORT=8000
DEBUG=false
UPLOAD_FOLDER=/app/uploads
```

## API Keys (Optional)

Store in AWS Secrets Manager:
- OpenAI API Key: `ai-microservices/openai-api-key`
- OpenRouter API Key: `ai-microservices/openrouter-api-key`

## Monitoring

- **CloudWatch Logs**: `/ecs/ai-microservices-app`
- **Health Check**: `http://your-domain:3000/health`
- **Metrics**: CPU, Memory, Request count

## Troubleshooting

### Check container logs:
```bash
aws logs tail /ecs/ai-microservices-app --follow --region ap-south-1
```

### ECS service status:
```bash
aws ecs describe-services --cluster your-cluster --services ai-microservices --region ap-south-1
```

### Test locally:
```bash
docker run -p 3000:3000 173587201435.dkr.ecr.ap-south-1.amazonaws.com/myapp:port3000-latest
```

## Cost Optimization

- Use Fargate Spot for non-production
- Set up auto-scaling policies
- Use ECR lifecycle policies to cleanup old images

---

**Your AI Microservices platform is ready for AWS deployment! 🎉**