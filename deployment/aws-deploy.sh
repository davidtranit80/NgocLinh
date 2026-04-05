#!/bin/bash

# NgocLinh Hotel - AWS Deployment Script
# This script deploys the NgocLinh Hotel application to AWS

set -e

echo "=========================================="
echo "NgocLinh Hotel - AWS Deployment Script"
echo "=========================================="

# Configuration
REGION="us-east-1"
INSTANCE_NAME="ngoclinhhotel-server"
SECURITY_GROUP="ngoclinhhotel-sg"
KEY_PAIR="ngoclinhhotel-keypair"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_info() {
    echo -e "${YELLOW}[ℹ]${NC} $1"
}

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    print_error "AWS CLI is not installed. Please install it first."
    exit 1
fi

print_status "AWS CLI found"

# Create security group if it doesn't exist
print_info "Checking security group..."
if ! aws ec2 describe-security-groups --group-names $SECURITY_GROUP --region $REGION 2>/dev/null; then
    print_info "Creating security group..."
    aws ec2 create-security-group \
        --group-name $SECURITY_GROUP \
        --description "Security group for NgocLinh Hotel" \
        --region $REGION
    
    # Open HTTP, HTTPS, and SSH ports
    aws ec2 authorize-security-group-ingress \
        --group-name $SECURITY_GROUP \
        --protocol tcp \
        --port 22 \
        --cidr 0.0.0.0/0 \
        --region $REGION
    
    aws ec2 authorize-security-group-ingress \
        --group-name $SECURITY_GROUP \
        --protocol tcp \
        --port 80 \
        --cidr 0.0.0.0/0 \
        --region $REGION
    
    aws ec2 authorize-security-group-ingress \
        --group-name $SECURITY_GROUP \
        --protocol tcp \
        --port 443 \
        --cidr 0.0.0.0/0 \
        --region $REGION
    
    print_status "Security group created"
else
    print_status "Security group already exists"
fi

# Create or import key pair
print_info "Checking SSH key pair..."
if ! aws ec2 describe-key-pairs --key-names $KEY_PAIR --region $REGION 2>/dev/null; then
    print_info "Creating new key pair..."
    aws ec2 create-key-pair \
        --key-name $KEY_PAIR \
        --region $REGION \
        --query 'KeyMaterial' \
        --output text > ${KEY_PAIR}.pem
    
    chmod 400 ${KEY_PAIR}.pem
    print_status "Key pair created: ${KEY_PAIR}.pem"
else
    print_status "Key pair already exists"
fi

# Launch EC2 instance (t2.micro for free tier)
print_info "Launching EC2 instance..."
INSTANCE_ID=$(aws ec2 run-instances \
    --image-ids ami-0c55b159cbfafe1f0 \
    --instance-type t2.micro \
    --key-name $KEY_PAIR \
    --security-groups $SECURITY_GROUP \
    --region $REGION \
    --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=$INSTANCE_NAME}]" \
    --query 'Instances[0].InstanceId' \
    --output text)

print_status "Instance launched with ID: $INSTANCE_ID"

# Wait for instance to be running
print_info "Waiting for instance to start..."
aws ec2 wait instance-running --instance-ids $INSTANCE_ID --region $REGION
print_status "Instance is running"

# Get instance public IP
PUBLIC_IP=$(aws ec2 describe-instances \
    --instance-ids $INSTANCE_ID \
    --region $REGION \
    --query 'Reservations[0].Instances[0].PublicIpAddress' \
    --output text)

print_status "Instance public IP: $PUBLIC_IP"

# Wait for SSH to be available
print_info "Waiting for SSH to be available..."
sleep 30

# Deploy application
print_info "Deploying application..."
ssh -i ${KEY_PAIR}.pem -o StrictHostKeyChecking=no ec2-user@$PUBLIC_IP << 'EOF'
  # Update system
  sudo yum update -y
  
  # Install Docker
  sudo amazon-linux-extras install -y docker
  sudo usermod -a -G docker ec2-user
  sudo systemctl start docker
  sudo systemctl enable docker
  
  # Install Docker Compose
  sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  sudo chmod +x /usr/local/bin/docker-compose
  
  # Clone repository
  cd /home/ec2-user
  git clone https://github.com/yourusername/NgocLinh.git
  cd NgocLinh
  
  # Setup environment files
  cp backend/.env.example backend/.env
  cp frontend/.env.example frontend/.env.local
  
  # Update API URLs
  sed -i 's|http://localhost:8000|https://api.'$PUBLIC_IP'|g' frontend/.env.local
  
  # Start services with Docker Compose
  docker-compose up -d
EOF

print_status "Application deployed!"
print_info "Access your application at: http://$PUBLIC_IP:3000"
print_info "API available at: http://$PUBLIC_IP:8000"

echo ""
echo "=========================================="
echo "Deployment Summary"
echo "=========================================="
echo "Instance ID: $INSTANCE_ID"
echo "Public IP: $PUBLIC_IP"
echo "Security Group: $SECURITY_GROUP"
echo "Key Pair: ${KEY_PAIR}.pem"
echo ""
echo "Next steps:"
echo "1. Configure domain DNS to point to: $PUBLIC_IP"
echo "2. Setup SSL certificate (Let's Encrypt)"
echo "3. Configure environment variables in .env files"
echo "4. Access admin panel to setup initial data"
echo "=========================================="
