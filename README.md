# Ngoc Linh Hotel Website

Website for **Ngoc Linh Hotel**, located at 332/42 Đ. Phan Văn Trị, Bình Lợi Trung, Hồ Chí Minh 70000, Vietnam (+84 903 380 858). See [PLAN.md](PLAN.md) for the full scope and requirements.

## Status

v1 implemented: guest-facing site (home, rooms, booking, contact) and a staff admin area (room management, booking inbox). Vietnamese-only, VND pricing, guest booking without an account. Real photos and hosting are still TBD.

## Stack

- **Frontend:** React + Vite + LESS + React Router
- **Backend:** Django + Django REST Framework
- **Database:** SQLite (development)

## Getting Started

### Backend

```bash
cd backend
python3 -m venv venv && source venv/bin/activate   # or use --break-system-packages if venv isn't available
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py createsuperuser   # creates your admin login
python manage.py runserver
```

The API is available at `http://localhost:8000/api/`. The seed migration populates the 15 real rooms (10 double, 5 single) with real pricing.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The site is available at `http://localhost:5173/`. Admin login is at `/admin/login` (use the superuser account created above).

## Documentation

- [Plan](PLAN.md) — project scope, requirements, and structure
