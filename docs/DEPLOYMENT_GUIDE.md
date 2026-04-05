# NgocLinh Hotel - Deployment Guide

Complete guide for deploying NgocLinh Hotel to production on AWS or Google Cloud.

## Prerequisites

- AWS or Google Cloud account (free tier eligible)
- Domain name (optional, can use IP address initially)
- Git repository configured
- Docker and Docker Compose knowledge

## Deployment Architecture

```
┌──────────────────────────────────────────────────┐
│         Domain / Load Balancer                   │
│         (Let's Encrypt SSL)                      │
└────────────────────────┬─────────────────────────┘
                         │
        ┌────────────────┴─────────────────┐
        │                                  │
   ┌────▼──────────────┐         ┌────────▼─────────┐
   │  Frontend (React) │         │ Backend (Django) │
   │  - Static Files   │         │ - REST API       │
   │  - Port 80/443    │         │ - Port 8000      │
   └───────────────────┘         └─────────┬────────┘
                                           │
                                    ┌──────▼──────┐
                                    │ SQLite DB   │
                                    │ (Prod: PG)  │
                                    └─────────────┘
```

## Option 1: AWS Deployment (Free Tier)

### 1. Prepare AWS Account

1. Sign up for [AWS Free Tier](https://aws.amazon.com/free/)
2. Create IAM user with EC2, RDS permissions
3. Generate access keys

### 2. Using Deployment Script

```bash
cd deployment
chmod +x aws-deploy.sh
./aws-deploy.sh
```

The script will:

- Create security group
- Generate SSH key pair
- Launch t2.micro EC2 instance
- Deploy application with Docker

### 3. Manual AWS Deployment

#### Step 1: Launch EC2 Instance

1. Go to AWS Management Console
2. Launch new EC2 instance:
   - Image: Amazon Linux 2
   - Type: t2.micro (free tier)
   - Security: Allow ports 22, 80, 443
   - Storage: 20GB (free tier)
3. Create and download key pair

#### Step 2: Connect to Instance

```bash
chmod 400 your-key.pem
ssh -i your-key.pem ec2-user@<public-ip>
```

#### Step 3: Install Dependencies

```bash
# Update system
sudo yum update -y

# Install Docker
sudo amazon-linux-extras install -y docker
sudo usermod -a -G docker ec2-user

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Nginx for reverse proxy
sudo yum install -y nginx

# Start Docker
sudo systemctl start docker
sudo systemctl enable docker
```

#### Step 4: Clone Repository

```bash
cd /home/ec2-user
git clone https://github.com/yourusername/NgocLinh.git
cd NgocLinh
```

#### Step 5: Configure Environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# Edit .env files with production values
nano backend/.env
nano frontend/.env.local
```

Key production settings:

```env
# backend/.env
DEBUG=False
SECRET_KEY=your-very-secure-random-key
SECURE_SSL_REDIRECT=True
SESSION_COOKIE_SECURE=True
CSRF_COOKIE_SECURE=True
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
```

#### Step 6: Start Services

```bash
docker-compose up -d
```

#### Step 7: Setup SSL with Let's Encrypt

```bash
# Install Certbot
sudo yum install -y certbot python2-certbot-nginx

# Get certificate
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com
```

#### Step 8: Configure Nginx

Create `/etc/nginx/conf.d/hotel.conf`:

```nginx
upstream django {
    server localhost:8000;
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    client_max_body_size 20M;

    location /api {
        proxy_pass http://django;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Restart Nginx:

```bash
sudo systemctl restart nginx
```

## Option 2: Google Cloud Deployment

### 1. Using Google Cloud Free Tier

1. Sign up for [Google Cloud Free Tier](https://cloud.google.com/free)
2. Create new project
3. Enable necessary APIs

### 2. Deploy to Cloud Run

```bash
# Install Google Cloud SDK
curl https://sdk.cloud.google.com | bash

# Authenticate
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID
```

Create `cloudbuild.yaml`:

```yaml
steps:
  - name: "gcr.io/cloud-builders/docker"
    args:
      - "build"
      - "-t"
      - "gcr.io/$PROJECT_ID/ngoclinhhotel-backend:latest"
      - "-f"
      - "Dockerfile.backend"
      - "."

  - name: "gcr.io/cloud-builders/docker"
    args:
      - "push"
      - "gcr.io/$PROJECT_ID/ngoclinhhotel-backend:latest"

  - name: "gcr.io/cloud-builders/gke-deploy"
    args:
      - run
      - --filename=k8s/
      - --image=gcr.io/$PROJECT_ID/ngoclinhhotel-backend:latest
      - --location=us-central1

images:
  - "gcr.io/$PROJECT_ID/ngoclinhhotel-backend:latest"
```

Deploy:

```bash
gcloud builds submit
```

## Post-Deployment Configuration

### 1. Database Migration

```bash
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py createsuperuser
```

### 2. Collect Static Files

```bash
docker-compose exec backend python manage.py collectstatic --noinput
```

### 3. Setup Email Service

Configure email credentials in `.env`:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
```

### 4. Configure Twilio

Get credentials from [Twilio Console](https://console.twilio.com/):

```env
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_PHONE_NUMBER=+1234567890
```

### 5. Setup Domain DNS

Point your domain to the server IP:

```
A Record: yourdomain.com → server-ip
A Record: www.yourdomain.com → server-ip
```

## Monitoring & Maintenance

### Health Checks

```bash
curl https://yourdomain.com/api/hotels/
curl https://yourdomain.com
```

### View Logs

```bash
# All services
docker-compose logs -f

# Backend only
docker-compose logs -f backend

# Frontend only
docker-compose logs -f frontend
```

### Backup Database

```bash
# Backup SQLite
docker-compose exec backend cp db.sqlite3 /backup/db.sqlite3.$(date +%Y%m%d)

# Backup to cloud
aws s3 cp db.sqlite3 s3://your-bucket/backups/
```

### Update Application

```bash
cd /home/ec2-user/NgocLinh
git pull origin main
docker-compose pull
docker-compose up -d
docker-compose exec backend python manage.py migrate
```

## SSL Certificate Renewal

Let's Encrypt certificates expire every 90 days. Setup auto-renewal:

```bash
# Test renewal
sudo certbot renew --dry-run

# Renew automatically (runs via cron)
sudo systemctl enable certbot-renew.timer
sudo systemctl start certbot-renew.timer
```

## Security Checklist

- [ ] Change `SECRET_KEY` to a random value
- [ ] Set `DEBUG = False`
- [ ] Configure `ALLOWED_HOSTS`
- [ ] Enable SSL/TLS (HTTPS)
- [ ] Setup firewall rules
- [ ] Configure email credentials
- [ ] Setup database backups
- [ ] Monitor error logs
- [ ] Keep dependencies updated
- [ ] Implement rate limiting

## Scaling Considerations

For production growth:

1. **Database**: Migrate from SQLite to PostgreSQL
2. **Storage**: Use cloud storage for media files (S3/GCS)
3. **Load Balancing**: Add Kubernetes or load balancer
4. **Caching**: Implement Redis for caching
5. **CDN**: Use CloudFront or Cloud CDN for static files
6. **Monitoring**: Setup CloudWatch or Stackdriver

## Troubleshooting

### Port 8000 Already in Use

```bash
sudo lsof -i :8000
sudo kill -9 <PID>
```

### Certificate Issues

```bash
sudo certbot renew --force-renewal
```

### Docker Compose Not Starting

```bash
docker-compose logs
docker-compose down
docker-compose up --build
```

### Nginx Not Proxying

Check config:

```bash
sudo nginx -t
sudo systemctl restart nginx
```

## Support

- Documentation: https://docs.ngoclinhhotel.com
- Issues: https://github.com/yourusername/NgocLinh/issues
- Email: support@ngoclinhhotel.com
