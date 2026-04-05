# NgocLinh Hotel Booking System

A modern, full-stack hotel booking and management system with React frontend, Django REST API backend, and comprehensive admin dashboard.

## 🌟 Features

- 🏨 Room booking system with real-time availability checking
- 👥 Guest management with optional account registration
- 📱 Multi-language support (Vietnamese & English)
- 💱 Dynamic pricing in VND (Vietnamese) and USD (English)
- 🛏️ Admin dashboard for complete hotel management
- 🔔 Real-time notifications (Email & SMS via Twilio)
- 🛎️ Room service request system
- ⭐ Guest reviews and ratings
- 🔐 Secure JWT authentication for admin
- 📊 Analytics and reporting
- 🔒 HTTPS with Let's Encrypt
- 🐳 Docker support
- 🚀 CI/CD with GitHub Actions

## 🛠️ Tech Stack

### Frontend

- **React** - UI framework
- **LESS** - CSS preprocessing
- **Axios** - HTTP client
- **react-i18next** - Internationalization
- **React Router** - Navigation

### Backend

- **Django** - Web framework
- **Django REST Framework** - REST API
- **SQLite** - Database
- **Twilio** - SMS notifications
- **JWT** - Authentication

### DevOps

- **Docker** - Containerization
- **GitHub Actions** - CI/CD
- **Let's Encrypt** - SSL/TLS
- **AWS/Google Cloud** - Hosting (free tier)

## 📋 Quick Start

### Prerequisites

- Python 3.9+
- Node.js 16+
- npm/pip
- Git

### Development Setup

#### 1. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver
```

#### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm start
```

The application will be available at `http://localhost:3000`

## 📁 Project Structure

```
NgocLinh/
├── frontend/              # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── locales/
│   │   └── App.jsx
│   └── package.json
├── backend/               # Django backend
│   ├── hotel_config/
│   ├── api/
│   ├── manage.py
│   └── requirements.txt
├── .github/workflows/     # CI/CD pipelines
├── docs/                  # Documentation
└── README.md
```

## 🚀 Deployment

### Environment Variables

Create `.env` files based on `.env.example` for both backend and frontend with your configuration.

### Using Docker

```bash
docker-compose up
```

### Manual Deployment (AWS/Google Cloud)

See [DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) for detailed instructions.

## 📚 Documentation

- [API Documentation](docs/API_DOCUMENTATION.md) - Complete API reference
- [Setup Guide](docs/SETUP_GUIDE.md) - Development environment setup
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md) - Production deployment
- [Database Schema](docs/DATABASE_SCHEMA.md) - Database structure
- [Architecture](docs/ARCHITECTURE.md) - System architecture
- [Plan](PLAN.md) - Project plan and requirements

## 🔄 CI/CD Pipeline

The project uses GitHub Actions for continuous integration and deployment:

- **On PR:** Run linting, testing, and build verification
- **On `develop` push:** Test → Build → Manual approval → Deploy to staging
- **On `main` push:** Test → Build → Manual approval → Deploy to production

## 🗂️ Git Workflow

- `main` - Production-ready code
- `develop` - Staging/pre-production
- `feature/*` - Feature branches
- `bugfix/*` - Bug fix branches

## 🔐 Security

- HTTPS enforced in production (Let's Encrypt SSL)
- JWT authentication for admin endpoints
- CORS configured for security
- Environment variables for sensitive data
- Database migrations for schema management

## 📊 Admin Dashboard

The admin dashboard provides:

- Booking management (create, update, delete)
- Room and pricing management
- Exchange rate management
- Guest account management
- Room service request tracking
- Review moderation
- Analytics and reporting

## 🛎️ Room Service

Guests can request services including:

- Food and beverage delivery
- Cleaning and housekeeping
- Maintenance and repairs
- General inquiries

Admins receive real-time alerts via email, SMS, and dashboard notifications.

## 🌐 Multi-Language Support

- Vietnamese (vi) - Pricing in VND
- English (en) - Pricing in USD

Language preference is stored per user and automatically applied across the application.

## 📱 Notifications

The system sends notifications via:

- Email (SMTP)
- SMS (Twilio)

Guests can configure notification preferences during booking or in their account settings.

## 🧪 Testing

Run tests with:

**Backend:**

```bash
cd backend
python manage.py test
```

**Frontend:**

```bash
cd frontend
npm test
```

## 📞 Support

For issues, feature requests, or questions:

1. Check existing [issues](https://github.com/yourusername/NgocLinh/issues)
2. Create a new issue with detailed description
3. Contact development team

## 📄 License

This project is proprietary software for NgocLinh Hotel. All rights reserved.

## 👥 Contributors

- Development Team
- NgocLinh Hotel Management

---

**Last Updated:** 5 April 2026  
**Status:** Active Development
