#!/usr/bin/env python3
"""
Script to build and deploy Docker image to AWS ECR
"""

import subprocess
import sys
import os

def run_command(command, shell=False):
    """Run a command and return the result"""
    try:
        print(f"Executing: {command}")
        result = subprocess.run(
            command, 
            shell=shell, 
            check=True, 
            capture_output=True, 
            text=True
        )
        print(result.stdout)
        return result.stdout
    except subprocess.CalledProcessError as e:
        print(f"Error executing command: {command}")
        print(f"Error: {e.stderr}")
        sys.exit(1)

def main():
    # Configuration
    ECR_REGISTRY = "173587201435.dkr.ecr.ap-south-1.amazonaws.com"
    ECR_REPOSITORY = "ai/ml-project"
    IMAGE_TAG = "latest"
    
    print("🚀 Starting deployment to AWS ECR")
    
    # Check if Docker is installed and running
    print("🔍 Checking Docker installation...")
    try:
        run_command(["docker", "--version"])
    except:
        print("❌ Docker is not installed or not in PATH")
        sys.exit(1)
    
    # Check if AWS CLI is installed
    print("🔍 Checking AWS CLI installation...")
    try:
        run_command(["aws", "--version"])
    except:
        print("❌ AWS CLI is not installed or not in PATH")
        sys.exit(1)
    
    # Build Docker image
    print("📦 Building Docker image...")
    image_name = f"{ECR_REGISTRY}/{ECR_REPOSITORY}:{IMAGE_TAG}"
    build_command = [
        "docker", "build", 
        "-t", image_name,
        "."
    ]
    run_command(build_command)
    
    # Login to ECR
    print("🔐 Logging in to AWS ECR...")
    login_command = f"aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin {ECR_REGISTRY}"
    run_command(login_command, shell=True)
    
    # Push image to ECR
    print("📤 Pushing image to ECR...")
    push_command = ["docker", "push", image_name]
    run_command(push_command)
    
    print("🎉 Deployment completed successfully!")
    print(f"Image pushed to: {image_name}")
    
    # Optional: Tag with timestamp for versioning
    import datetime
    timestamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    version_tag = f"{ECR_REGISTRY}/{ECR_REPOSITORY}:{timestamp}"
    print(f"🔖 Creating version tag: {version_tag}")
    
    tag_command = ["docker", "tag", image_name, version_tag]
    run_command(tag_command)
    
    push_version_command = ["docker", "push", version_tag]
    run_command(push_version_command)
    
    print(f"🎉 Version tag also pushed: {version_tag}")

if __name__ == "__main__":
    main()