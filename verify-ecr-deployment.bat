@echo off
REM Script to verify ECR deployment
echo 🔍 Verifying ECR deployment...

REM Check if AWS CLI is installed
aws --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ AWS CLI is not installed or not in PATH
    exit /b 1
)

echo ✅ AWS CLI is installed

REM Check AWS credentials
aws sts get-caller-identity >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ AWS credentials not configured properly
    exit /b 1
)

echo ✅ AWS credentials are configured

REM Check if ECR repository exists
aws ecr describe-repositories --repository-names ai/ml-project --region ap-south-1 >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ECR repository 'ai/ml-project' does not exist
    exit /b 1
)

echo ✅ ECR repository 'ai/ml-project' exists

REM Check if image exists in repository
aws ecr describe-images --repository-name ai/ml-project --region ap-south-1 >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ No images found in repository
    exit /b 1
)

echo ✅ Docker image successfully pushed to ECR
echo 🎉 ECR deployment verification completed successfully!

REM Display repository information
echo.
echo 📋 Repository Information:
echo Repository: 173587201435.dkr.ecr.ap-south-1.amazonaws.com/ai/ml-project
echo Region: ap-south-1
echo.

REM List images in repository
echo 📦 Images in repository:
aws ecr describe-images --repository-name ai/ml-project --region ap-south-1 --output table