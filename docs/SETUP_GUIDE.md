# NgocLinh Hotel - Setup Guide

Complete guide to set up NgocLinh Hotel for local development.

## Prerequisites

- Python 3.9+
- Node.js 16+
- npm or yarn
- Git
- PostgreSQL (optional, SQLite used by default)

## Backend Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/NgocLinh.git
cd NgocLinh
```

### 2. Set Up Python Environment

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate

# On macOS/Linux:
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your configuration
# Update email credentials, Twilio settings, etc.
nano .env
```

### 5. Run Database Migrations

```bash
python manage.py migrate
```

### 6. Create Superuser (Admin Account)

```bash
python manage.py createsuperuser
```

Follow the prompts to create an admin account.

### 7. Load Initial Data (Optional)

```bash
# Create sample hotel and rooms data
python manage.py shell
```

In the shell:

```python
from api.models import Hotel, Room, Amenity

# Create hotel
hotel = Hotel.objects.create(
    name="NgocLinh Hotel",
    description="Luxury accommodation in the heart of the city",
    address="123 Hotel Street",
    city="Ho Chi Minh City",
    phone="+84 123 456 789",
    email="info@ngoclinhhotel.com"
)

# Create amenities
wifi = Amenity.objects.create(name="Free WiFi")
ac = Amenity.objects.create(name="Air Conditioning")
tv = Amenity.objects.create(name="Smart TV")

# Create rooms
room1 = Room.objects.create(
    room_number="101",
    room_type="double",
    floor=1,
    capacity=2,
    price_base=100.00,
    description="Comfortable double room with city view"
)
room1.amenities.add(wifi, ac, tv)

exit()
```

### 8. Run Development Server

```bash
python manage.py runserver
```

Backend will be available at `http://localhost:8000`

Admin panel: `http://localhost:8000/admin`

## Frontend Setup

### 1. Navigate to Frontend Directory

```bash
cd ../frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

```bash
# Copy example environment file
cp .env.example .env.local

# The default configuration points to http://localhost:8000
# Update if your backend is running on a different address
```

### 4. Start Development Server

```bash
npm start
```

Frontend will be available at `http://localhost:3000`

## Using Docker

If you prefer Docker, the entire application can be run with Docker Compose:

```bash
# From the NgocLinh root directory
docker-compose up
```

This will start:

- Backend at `http://localhost:8000`
- Frontend at `http://localhost:3000`

## API Endpoints

### Public Endpoints

```
GET    /api/hotels/                  - List hotels
GET    /api/rooms/                   - List rooms
GET    /api/rooms/availability/      - Check room availability
GET    /api/amenities/               - List amenities
POST   /api/bookings/                - Create booking
GET    /api/reviews/                 - List reviews
POST   /api/reviews/                 - Submit review
POST   /api/guests/register/         - Register guest account
GET    /api/room-service-requests/   - List room service requests
POST   /api/room-service-requests/   - Create service request
```

### Admin Endpoints (Require Authentication)

```
PUT    /api/bookings/{id}/           - Update booking
DELETE /api/bookings/{id}/           - Cancel booking
PUT    /api/rooms/{id}/              - Update room
POST   /api/exchange-rates/          - Create exchange rate
PUT    /api/exchange-rates/{id}/     - Update exchange rate
POST   /api/pricing-rules/           - Create pricing rule
PUT    /api/room-service-requests/{id}/update_status/ - Update request status
```

## Testing

### Backend Tests

```bash
cd backend
python manage.py test api
```

### Frontend Tests

```bash
cd frontend
npm test
```

## Troubleshooting

### Port Already in Use

If port 8000 (backend) or 3000 (frontend) is already in use:

```bash
# Find process using port
lsof -i :8000
lsof -i :3000

# Kill the process
kill -9 <PID>
```

### Database Errors

If you encounter database errors:

```bash
cd backend
# Reset database (WARNING: This will delete all data)
rm db.sqlite3
python manage.py migrate
python manage.py createsuperuser
```

### CORS Issues

If frontend can't connect to backend, check `CORS_ALLOWED_ORIGINS` in `backend/.env`

### Missing Packages

```bash
# Backend
pip install --upgrade pip
pip install -r requirements.txt

# Frontend
npm install
npm audit fix
```

## Development Workflow

1. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes

3. Commit and push:

   ```bash
   git add .
   git commit -m "feat: Add your feature"
   git push origin feature/your-feature-name
   ```

4. Create a Pull Request

5. After review and approval, merge to `develop`

6. After testing on staging, merge to `main` for production

## Next Steps

1. Read the [API Documentation](API_DOCUMENTATION.md)
2. Review the [Deployment Guide](DEPLOYMENT_GUIDE.md)
3. Check the [Database Schema](DATABASE_SCHEMA.md)
4. Understand the [Architecture](ARCHITECTURE.md)
