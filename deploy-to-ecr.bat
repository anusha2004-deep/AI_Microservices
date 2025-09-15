@echo off
REM AWS ECR Deployment Script for AI Microservices (Windows)
REM This script builds and pushes Docker images to AWS ECR

setlocal enabledelayedexpansion

REM Configuration
set AWS_REGION=ap-south-1
set ECR_REPOSITORY_BACKEND=myapp
set ECR_REPOSITORY_FRONTEND=myapp
set IMAGE_TAG=latest

echo 🚀 Starting AWS ECR Deployment for AI Microservices

REM Check if AWS CLI is installed
aws --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ AWS CLI is not installed. Please install it first.
    echo Installation guide: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html
    exit /b 1
)
echo ✅ AWS CLI found

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker first.
    exit /b 1
)
echo ✅ Docker is running

REM Get AWS account ID
for /f "tokens=*" %%i in ('aws sts get-caller-identity --query Account --output text') do set ACCOUNT_ID=%%i
if "%ACCOUNT_ID%"=="" (
    echo ❌ Failed to get AWS account ID. Please check your AWS credentials.
    exit /b 1
)
echo ✅ AWS Account ID: %ACCOUNT_ID%

REM Create ECR repositories
echo 📦 Creating ECR repositories if they don't exist...

aws ecr describe-repositories --repository-names %ECR_REPOSITORY_BACKEND% --region %AWS_REGION% >nul 2>&1
if %errorlevel% neq 0 (
    echo 🔨 Creating ECR repository: %ECR_REPOSITORY_BACKEND%
    aws ecr create-repository --repository-name %ECR_REPOSITORY_BACKEND% --region %AWS_REGION% --image-scanning-configuration scanOnPush=true
    echo ✅ Repository %ECR_REPOSITORY_BACKEND% created successfully
) else (
    echo ✅ Repository %ECR_REPOSITORY_BACKEND% already exists
)

aws ecr describe-repositories --repository-names %ECR_REPOSITORY_FRONTEND% --region %AWS_REGION% >nul 2>&1
if %errorlevel% neq 0 (
    echo 🔨 Creating ECR repository: %ECR_REPOSITORY_FRONTEND%
    aws ecr create-repository --repository-name %ECR_REPOSITORY_FRONTEND% --region %AWS_REGION% --image-scanning-configuration scanOnPush=true
    echo ✅ Repository %ECR_REPOSITORY_FRONTEND% created successfully
) else (
    echo ✅ Repository %ECR_REPOSITORY_FRONTEND% already exists
)

REM Login to ECR
echo 🔐 Logging in to ECR...
for /f "tokens=*" %%i in ('aws ecr get-login-password --region %AWS_REGION%') do set ECR_PASSWORD=%%i
echo %ECR_PASSWORD% | docker login --username AWS --password-stdin %ACCOUNT_ID%.dkr.ecr.%AWS_REGION%.amazonaws.com
echo ✅ Successfully logged in to ECR

REM Build and push backend image
echo 🏗️ Building backend Docker image...
docker build -f Dockerfile.backend -t %ECR_REPOSITORY_BACKEND%:%IMAGE_TAG% .
docker tag %ECR_REPOSITORY_BACKEND%:%IMAGE_TAG% %ACCOUNT_ID%.dkr.ecr.%AWS_REGION%.amazonaws.com/%ECR_REPOSITORY_BACKEND%:%IMAGE_TAG%

echo 📤 Pushing backend image to ECR...
docker push %ACCOUNT_ID%.dkr.ecr.%AWS_REGION%.amazonaws.com/%ECR_REPOSITORY_BACKEND%:%IMAGE_TAG%
echo ✅ Backend image pushed successfully

REM Build and push frontend image
echo 🏗️ Building frontend Docker image...
docker build -f Dockerfile.frontend -t %ECR_REPOSITORY_FRONTEND%:%IMAGE_TAG% .
docker tag %ECR_REPOSITORY_FRONTEND%:%IMAGE_TAG% %ACCOUNT_ID%.dkr.ecr.%AWS_REGION%.amazonaws.com/%ECR_REPOSITORY_FRONTEND%:%IMAGE_TAG%

echo 📤 Pushing frontend image to ECR...
docker push %ACCOUNT_ID%.dkr.ecr.%AWS_REGION%.amazonaws.com/%ECR_REPOSITORY_FRONTEND%:%IMAGE_TAG%
echo ✅ Frontend image pushed successfully

REM Cleanup local images
echo 🧹 Cleaning up local images...
docker rmi %ECR_REPOSITORY_BACKEND%:%IMAGE_TAG% 2>nul
docker rmi %ECR_REPOSITORY_FRONTEND%:%IMAGE_TAG% 2>nul
docker rmi %ACCOUNT_ID%.dkr.ecr.%AWS_REGION%.amazonaws.com/%ECR_REPOSITORY_BACKEND%:%IMAGE_TAG% 2>nul
docker rmi %ACCOUNT_ID%.dkr.ecr.%AWS_REGION%.amazonaws.com/%ECR_REPOSITORY_FRONTEND%:%IMAGE_TAG% 2>nul
echo ✅ Cleanup completed

REM Display final information
echo.
echo 🎉 Deployment completed successfully!
echo.
echo 📋 Image URLs:
echo Backend:  %ACCOUNT_ID%.dkr.ecr.%AWS_REGION%.amazonaws.com/%ECR_REPOSITORY_BACKEND%:%IMAGE_TAG%
echo Frontend: %ACCOUNT_ID%.dkr.ecr.%AWS_REGION%.amazonaws.com/%ECR_REPOSITORY_FRONTEND%:%IMAGE_TAG%
echo.
echo 🚀 Next Steps:
echo 1. Update your ECS task definitions or Kubernetes manifests with these image URLs
echo 2. Deploy to your container orchestration platform
echo 3. Configure load balancers and networking as needed

pause