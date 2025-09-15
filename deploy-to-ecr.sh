#!/bin/bash

# AWS ECR Deployment Script for AI Microservices
# This script builds and pushes Docker images to AWS ECR

set -e

# Configuration
AWS_REGION="ap-south-1"  # Your region
ECR_REPOSITORY_BACKEND="myapp"
ECR_REPOSITORY_FRONTEND="myapp"
IMAGE_TAG="latest"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting AWS ECR Deployment for AI Microservices${NC}"

# Function to check if AWS CLI is installed
check_aws_cli() {
    if ! command -v aws &> /dev/null; then
        echo -e "${RED}❌ AWS CLI is not installed. Please install it first.${NC}"
        echo "Installation guide: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html"
        exit 1
    fi
    echo -e "${GREEN}✅ AWS CLI found${NC}"
}

# Function to check if Docker is running
check_docker() {
    if ! docker info &> /dev/null; then
        echo -e "${RED}❌ Docker is not running. Please start Docker first.${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Docker is running${NC}"
}

# Function to get AWS account ID
get_account_id() {
    ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to get AWS account ID. Please check your AWS credentials.${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ AWS Account ID: ${ACCOUNT_ID}${NC}"
}

# Function to create ECR repository if it doesn't exist
create_ecr_repo() {
    local repo_name=$1
    
    echo -e "${YELLOW}📦 Checking if ECR repository exists: ${repo_name}${NC}"
    
    if aws ecr describe-repositories --repository-names $repo_name --region $AWS_REGION &> /dev/null; then
        echo -e "${GREEN}✅ Repository ${repo_name} already exists${NC}"
    else
        echo -e "${YELLOW}🔨 Creating ECR repository: ${repo_name}${NC}"
        aws ecr create-repository \
            --repository-name $repo_name \
            --region $AWS_REGION \
            --image-scanning-configuration scanOnPush=true
        echo -e "${GREEN}✅ Repository ${repo_name} created successfully${NC}"
    fi
}

# Function to login to ECR
ecr_login() {
    echo -e "${YELLOW}🔐 Logging in to ECR...${NC}"
    aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com
    echo -e "${GREEN}✅ Successfully logged in to ECR${NC}"
}

# Function to build and push backend image
build_push_backend() {
    echo -e "${YELLOW}🏗️  Building backend Docker image...${NC}"
    
    # Build the image
    docker build -f Dockerfile.backend -t $ECR_REPOSITORY_BACKEND:$IMAGE_TAG .
    
    # Tag for ECR
    docker tag $ECR_REPOSITORY_BACKEND:$IMAGE_TAG $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY_BACKEND:$IMAGE_TAG
    
    echo -e "${YELLOW}📤 Pushing backend image to ECR...${NC}"
    docker push $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY_BACKEND:$IMAGE_TAG
    
    echo -e "${GREEN}✅ Backend image pushed successfully${NC}"
}

# Function to build and push frontend image
build_push_frontend() {
    echo -e "${YELLOW}🏗️  Building frontend Docker image...${NC}"
    
    # Build the image
    docker build -f Dockerfile.frontend -t $ECR_REPOSITORY_FRONTEND:$IMAGE_TAG .
    
    # Tag for ECR
    docker tag $ECR_REPOSITORY_FRONTEND:$IMAGE_TAG $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY_FRONTEND:$IMAGE_TAG
    
    echo -e "${YELLOW}📤 Pushing frontend image to ECR...${NC}"
    docker push $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY_FRONTEND:$IMAGE_TAG
    
    echo -e "${GREEN}✅ Frontend image pushed successfully${NC}"
}

# Function to cleanup local images
cleanup() {
    echo -e "${YELLOW}🧹 Cleaning up local images...${NC}"
    docker rmi $ECR_REPOSITORY_BACKEND:$IMAGE_TAG || true
    docker rmi $ECR_REPOSITORY_FRONTEND:$IMAGE_TAG || true
    docker rmi $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY_BACKEND:$IMAGE_TAG || true
    docker rmi $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY_FRONTEND:$IMAGE_TAG || true
    echo -e "${GREEN}✅ Cleanup completed${NC}"
}

# Function to display final information
display_info() {
    echo -e "${GREEN}"
    echo "🎉 Deployment completed successfully!"
    echo ""
    echo "📋 Image URLs:"
    echo "Backend:  $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY_BACKEND:$IMAGE_TAG"
    echo "Frontend: $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY_FRONTEND:$IMAGE_TAG"
    echo ""
    echo "🚀 Next Steps:"
    echo "1. Update your ECS task definitions or Kubernetes manifests with these image URLs"
    echo "2. Deploy to your container orchestration platform"
    echo "3. Configure load balancers and networking as needed"
    echo -e "${NC}"
}

# Main execution
main() {
    echo -e "${YELLOW}Starting deployment process...${NC}"
    
    # Pre-flight checks
    check_aws_cli
    check_docker
    get_account_id
    
    # Create repositories
    create_ecr_repo $ECR_REPOSITORY_BACKEND
    create_ecr_repo $ECR_REPOSITORY_FRONTEND
    
    # Login to ECR
    ecr_login
    
    # Build and push images
    build_push_backend
    build_push_frontend
    
    # Cleanup
    cleanup
    
    # Display final information
    display_info
}

# Run main function
main