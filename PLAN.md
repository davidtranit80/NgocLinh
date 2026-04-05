# NgocLinh Hotel Webpage - Complete Implementation Plan

**Status:** Implementation In Progress  
**Date Created:** 5 April 2026  
**Last Updated:** 5 April 2026

---

## 📋 Project Overview

NgocLinh Hotel is a full-stack hotel booking and management system featuring:

- Modern React frontend with LESS styling
- Django REST API backend with SQLite database
- Multi-language support (Vietnamese/English) with dynamic pricing (VND/USD)
- Admin dashboard for comprehensive hotel management
- Room service request system with real-time notifications
- Guest booking with optional account registration
- Email and SMS notifications via SMTP and Twilio

### Tech Stack

- **Frontend:** React, LESS, Axios, react-i18next
- **Backend:** Django, Django REST Framework, SQLite
- **Source Control:** GitHub with CI/CD (GitHub Actions)
- **Deployment:** AWS/Google Cloud (free tier) with HTTPS (Let's Encrypt)
- **Containerization:** Docker (optional)

---

## ✅ Finalized Requirements

### Core Features

- [x] Guest booking without login requirement
- [x] Optional guest account registration for booking history
- [x] Multi-language (Vietnamese/English)
- [x] Dynamic pricing (VND/USD with admin-controlled exchange rates)
- [x] Admin dashboard with full management capabilities
- [x] Room service requests (food, cleaning, maintenance, inquiries)
- [x] Admin notifications (email + SMS + real-time dashboard)
- [x] Real-time room availability checking
- [x] Guest reviews and ratings system
- [x] Booking confirmation emails/SMS (guest preference)
- [x] Admin alerts for new bookings and room service requests
- [x] HTTPS protocol (HTTP for development, Let's Encrypt for production)
- [x] GitHub with branch strategy (main/develop/feature)
- [x] CI/CD pipeline (test → build → manual approval for deploy)

### Admin Capabilities

- [x] Modify existing bookings (details, status, guest information)
- [x] Manage room base prices
- [x] Set seasonal pricing (date ranges with custom prices)
- [x] Apply discounts/promotions
- [x] Update exchange rates with timestamp tracking
- [x] View and manage room service requests
- [x] Moderate guest reviews
- [x] Generate reports and analytics

---

## 🏗️ Project Structure

```
/NgocLinh/
├── frontend/                    # React + LESS frontend
│   ├── public/
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── pages/              # Page components
│   │   ├── services/           # API services
│   │   ├── styles/             # LESS stylesheets
│   │   ├── locales/            # i18n translations
│   │   ├── context/            # React context
│   │   ├── __tests__/          # Test files
│   │   └── App.jsx
│   ├── package.json
│   └── .env.example
├── backend/                     # Django backend
│   ├── hotel_config/           # Django project settings
│   ├── api/
│   │   ├── models.py           # Database models
│   │   ├── serializers.py      # REST serializers
│   │   ├── views.py            # API viewsets
│   │   ├── urls.py             # URL routing
│   │   ├── permissions.py      # Custom permissions
│   │   ├── notifications/      # Email/SMS services
│   │   ├── tests/              # Test files
│   │   └── migrations/
│   ├── requirements.txt
│   ├── manage.py
│   └── .env.example
├── .github/
│   └── workflows/              # GitHub Actions CI/CD
│       ├── backend-test.yml
│       ├── frontend-test.yml
│       ├── deploy-staging.yml
│       └── deploy-production.yml
├── deployment/                 # Deployment scripts
│   ├── aws-deploy.sh
│   └── gcloud-deploy.sh
├── docs/                       # Documentation
│   ├── API_DOCUMENTATION.md
│   ├── SETUP_GUIDE.md
│   ├── DEPLOYMENT_GUIDE.md
│   ├── DATABASE_SCHEMA.md
│   └── ARCHITECTURE.md
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
├── .gitignore
├── README.md
└── PLAN.md
```

---

## 🗄️ Database Schema

### Models

1. **Hotel** - Hotel information and metadata
2. **Room** - Room details, pricing, amenities
3. **Guest** - Guest information (name, email, phone, account data)
4. **Booking** - Room reservations with guest, dates, pricing
5. **Review** - Guest reviews and ratings
6. **AdminUser** - Admin/staff accounts with roles
7. **ExchangeRate** - VND/USD rates managed by admin
8. **RoomServiceRequest** - Service requests (food, cleaning, etc.)
9. **NotificationPreference** - Guest notification settings
10. **PricingRule** - Seasonal pricing, discounts, special rates

---

## 🎯 Implementation Phases

### Phase 1: Backend Setup (Tasks 1-3)

- Django project initialization
- Database models definition
- REST API endpoints

### Phase 2: Frontend Setup (Tasks 4-8)

- React project scaffolding
- i18n configuration
- Component structure
- LESS styling system

### Phase 3: Core Features (Tasks 9-11)

- Booking form with dynamic pricing
- Admin dashboard
- Notification system

### Phase 4: DevOps & Deployment (Tasks 12-15)

- Docker containerization
- GitHub Actions CI/CD
- HTTPS configuration
- Deployment scripts

### Phase 5: Testing & Documentation (Tasks 16)

- Unit and integration tests
- API documentation
- Setup and deployment guides

---

## 📝 API Endpoints

### Public Endpoints

- `GET /api/rooms/` - List all rooms
- `GET /api/rooms/<id>/` - Get room details
- `GET /api/rooms/availability/` - Check availability
- `POST /api/bookings/` - Create booking
- `GET /api/reviews/` - List reviews
- `POST /api/reviews/` - Submit review
- `POST /api/guests/register/` - Register guest account
- `POST /api/guests/login/` - Guest login

### Room Service Endpoints

- `POST /api/room-service-requests/` - Submit request
- `GET /api/room-service-requests/` - List requests (guest or admin)

### Admin Endpoints (Require Authentication)

- `PUT /api/bookings/<id>/` - Update booking
- `DELETE /api/bookings/<id>/` - Cancel booking
- `POST /api/rooms/` - Create room
- `PUT /api/rooms/<id>/` - Update room
- `GET /api/exchange-rates/` - View rates
- `PUT /api/exchange-rates/<id>/` - Update rate
- `POST /api/pricing-rules/` - Create pricing rule
- `PUT /api/pricing-rules/<id>/` - Update pricing rule
- `PUT /api/room-service-requests/<id>/` - Update request status
- `GET /api/admin/dashboard/` - Dashboard analytics

---

## 🔐 Authentication & Security

- JWT tokens for admin authentication
- Django permission classes for endpoint protection
- HTTPS enforced in production (HTTP for development)
- CORS headers configured
- Environment variables for sensitive data

---

## 🌐 Multi-Language & Currency

### Supported Languages

- **Vietnamese (vi):** Currency in VND
- **English (en):** Currency in USD

### Exchange Rate Management

- Admin can manually update VND/USD rates
- Rates stored in database with timestamps
- Automatic currency conversion on frontend based on language selection

---

## 📬 Notification System

### Email Notifications

- Booking confirmations
- Booking modifications
- Room service updates
- Admin booking alerts

### SMS Notifications (Twilio)

- Booking confirmations (if opted in)
- Room service updates (if opted in)
- Admin alerts for room service requests

### Templates

- Bilingual support (Vietnamese/English)
- Dynamic content (guest name, booking details, etc.)

---

## 🧪 Testing Strategy

### Backend Testing

- Unit tests for models and serializers
- Integration tests for API endpoints
- Permission and authentication tests
- 80%+ code coverage target

### Frontend Testing

- Component unit tests (Jest/Vitest)
- Integration tests for user flows
- E2E tests (Cypress)
- Snapshot tests for UI consistency

---

## 🚀 CI/CD Pipeline

### GitHub Actions Workflows

1. **Backend Tests** (on PR)
   - Run Django tests
   - Flake8 linting
   - Coverage reporting

2. **Frontend Tests** (on PR)
   - Run React tests
   - ESLint validation
   - Build verification

3. **Deploy to Staging** (on `develop` push)
   - Run all tests
   - Build artifacts
   - Manual approval gate
   - Deploy to staging environment

4. **Deploy to Production** (on `main` push)
   - Run all tests
   - Build artifacts
   - Manual approval gate
   - Deploy to production environment

---

## 📦 Deployment

### Hosting Options

- **AWS Free Tier:** EC2 + RDS/SQLite
- **Google Cloud Free Tier:** Compute Engine + Cloud SQL

### SSL/TLS

- Let's Encrypt certificates (free)
- Auto-renewal configuration
- HTTPS-only enforcement in production

### Environment Management

- `.env` files for configuration
- Separate dev/staging/production settings
- Secrets management best practices

---

## 📚 Documentation Files

1. **API_DOCUMENTATION.md** - Complete API reference with examples
2. **SETUP_GUIDE.md** - Local development setup instructions
3. **DEPLOYMENT_GUIDE.md** - Production deployment steps
4. **DATABASE_SCHEMA.md** - Database design details
5. **ARCHITECTURE.md** - System architecture overview

---

## 🔄 Git Workflow

### Branch Strategy

- `main` - Production-ready code
- `develop` - Staging/pre-production
- `feature/*` - Feature branches (create from develop)
- `bugfix/*` - Bug fix branches (create from develop)

### Commit Conventions

```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Code style changes
refactor: Code refactoring
test: Add/update tests
chore: Maintenance tasks
```

---

## 🎨 Frontend Components

### Pages (15+)

- HomePage
- RoomsPage (with filters and search)
- RoomDetailPage (with reviews and booking button)
- BookingPage (form and pricing calculation)
- BookingConfirmationPage
- GuestAccountPage (registration, login, history)
- ReviewPage (add review form)
- RoomServicePage (service request form)
- AdminDashboard
- AdminBookingsPage
- AdminRoomsPage (pricing management)
- AdminExchangeRatesPage
- AdminRoomServicePage
- AdminAnalyticsPage
- ContactPage

### Components (20+)

- Navbar (with language switcher and currency display)
- Footer
- RoomCard
- BookingForm (dynamic pricing, availability)
- BookingDetails
- ReviewForm and ReviewCard
- RoomServiceForm
- AdminHeader and Sidebar
- PricingManager
- ExchangeRateManager
- RoomServiceAlerts
- And more...

---

## 🎨 LESS Styling System

### Structure

- `variables.less` - Colors, fonts, spacing, breakpoints
- `mixins.less` - Reusable styles
- `global.less` - Reset and base styles
- `components/` - Component-specific styles
- `pages/` - Page-specific styles

### Design Principles

- Mobile-first responsive design
- Consistent color scheme (Vietnamese inspiration)
- Professional hotel aesthetic
- Accessibility standards

---

## 📊 Admin Features

### Booking Management

- View all bookings with filters
- Edit booking details (room, dates, guest info)
- Change booking status (confirmed, cancelled, checked-in, checked-out)
- Delete bookings
- View booking history and revenue

### Room Management

- Create/edit room details
- Manage amenities and images
- Set base prices
- Configure seasonal pricing
- Apply discounts and promotions
- Track pricing history

### Exchange Rate Management

- View current VND/USD rates
- Manually update rates
- Timestamp tracking
- View rate history

### Room Service Management

- View all service requests
- Update request status
- Send notifications to guests
- Track completion times

### Reviews Management

- View all guest reviews
- Approve/reject reviews
- Delete inappropriate reviews
- View rating statistics

### Analytics & Reporting

- Booking statistics
- Revenue reports by date/room
- Occupancy rates
- Popular rooms and times
- Guest satisfaction metrics

---

## ⚙️ Configuration

### Environment Variables

#### Backend (.env)

```
DEBUG=False
SECRET_KEY=your-secret-key
DATABASE_URL=sqlite:///db.sqlite3
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-email-password

# Twilio SMS
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=+1234567890

# HTTPS
SECURE_SSL_REDIRECT=True
SESSION_COOKIE_SECURE=True
CSRF_COOKIE_SECURE=True
```

#### Frontend (.env)

```
REACT_APP_API_URL=http://localhost:8000
REACT_APP_ENVIRONMENT=development
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.9+
- Node.js 16+
- pip and npm
- Git

### Quick Start

1. Clone repository
2. Copy `.env.example` to `.env` and configure
3. Backend: `cd backend && pip install -r requirements.txt && python manage.py migrate`
4. Frontend: `cd frontend && npm install && npm start`
5. Access http://localhost:3000

---

## 📞 Support & Maintenance

- Regular security updates
- Monthly backup schedule
- 24/7 monitoring of critical endpoints
- Performance optimization as needed
- Regular code reviews and testing

---

**Document maintained by:** Development Team  
**Last reviewed:** 5 April 2026
