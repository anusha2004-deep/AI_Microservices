#!/usr/bin/env python3
"""
Script to check if ECR repository exists and create it if it doesn't
"""

import subprocess
import sys
import json

def run_command(command):
    """Run a command and return the result"""
    try:
        print(f"Executing: {' '.join(command)}")
        result = subprocess.run(
            command,
            check=True,
            capture_output=True,
            text=True
        )
        return result.stdout
    except subprocess.CalledProcessError as e:
        print(f"Error executing command: {' '.join(command)}")
        print(f"Error: {e.stderr}")
        return None

def check_repository_exists(repository_name, region):
    """Check if ECR repository exists"""
    command = [
        "aws", "ecr", "describe-repositories",
        "--repository-names", repository_name,
        "--region", region
    ]
    
    result = run_command(command)
    return result is not None

def create_repository(repository_name, region):
    """Create ECR repository"""
    command = [
        "aws", "ecr", "create-repository",
        "--repository-name", repository_name,
        "--region", region,
        "--image-scanning-configuration", "scanOnPush=true",
        "--image-tag-mutability", "MUTABLE"
    ]
    
    result = run_command(command)
    return result is not None

def main():
    # Configuration
    ECR_REGISTRY = "173587201435.dkr.ecr.ap-south-1.amazonaws.com"
    ECR_REPOSITORY = "ai/ml-project"
    REGION = "ap-south-1"
    
    print("🔍 Checking AWS ECR repository setup")
    
    # Check if AWS CLI is installed
    print("🔍 Checking AWS CLI installation...")
    try:
        run_command(["aws", "--version"])
    except:
        print("❌ AWS CLI is not installed or not in PATH")
        sys.exit(1)
    
    # Check if repository exists
    print(f"🔍 Checking if repository '{ECR_REPOSITORY}' exists...")
    if check_repository_exists(ECR_REPOSITORY, REGION):
        print(f"✅ Repository '{ECR_REPOSITORY}' already exists")
    else:
        print(f"❌ Repository '{ECR_REPOSITORY}' does not exist")
        print(f"🚀 Creating repository '{ECR_REPOSITORY}'...")
        if create_repository(ECR_REPOSITORY, REGION):
            print(f"✅ Repository '{ECR_REPOSITORY}' created successfully")
        else:
            print(f"❌ Failed to create repository '{ECR_REPOSITORY}'")
            sys.exit(1)
    
    print("🎉 ECR repository setup completed!")

if __name__ == "__main__":
    main()