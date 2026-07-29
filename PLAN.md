# Ngoc Linh Hotel Website - Implementation Plan

**Status:** v1 implemented (see README.md for setup)
**Hotel Name:** Ngoc Linh
**Address:** 332/42 Đ. Phan Văn Trị, Bình Lợi Trung, Hồ Chí Minh 70000, Vietnam
**Phone:** +84 903 380 858

> Hotel name, address, phone, room count, and pricing are confirmed. Everything else below (amenities, branding, feature list, tech stack) is still a **placeholder assumption**, carried over from the general shape of a typical small/boutique Vietnamese hotel site, so that planning and scaffolding can start. Replace anything in *italics* once real details are provided.

---

## 1. Project Overview

Ngoc Linh Hotel needs a public-facing website plus a lightweight admin area to manage the business online.

- **Location:** 332/42 Đ. Phan Văn Trị, Bình Lợi Trung, Hồ Chí Minh 70000, Vietnam
- **Phone:** +84 903 380 858
- **Rooms:** 10 double rooms, 5 single rooms (15 rooms total)
- **Pricing:**
  - Double room: 600,000 VND/day (overnight) or 100,000 VND/hour
  - Single room: 500,000 VND/day (overnight) or 80,000 VND/hour
  - Extra bed (double rooms only): +50,000 VND, daily rent only (not available for hourly bookings)
- **Amenities/location selling points:** urban location; many restaurants and offices nearby; very close to the airport; comfortable rooms, a welcoming atmosphere, and clean, well-maintained equipment
- **Per-room amenities:**
  - Double room: queen bed, pillows, LED lighting, freezer, shower (hot/cold water)
  - Single room: single bed, pillow, LED lighting, freezer, shower (hot/cold water)
- *Type: boutique/business hotel*
- Guests can browse rooms and submit a booking without creating an account
- Admin staff can manage rooms, pricing, bookings, and guest-facing content
- Vietnamese-only for v1 (bilingual English support deferred until confirmed as a real requirement)
- Pricing shown in VND only for v1 (no USD conversion / exchange-rate admin)

## 2. Open Questions (need answers before building real content/features)

- [x] Address / city / map location — 332/42 Đ. Phan Văn Trị, Bình Lợi Trung, Hồ Chí Minh 70000, Vietnam
- [x] Phone number — +84 903 380 858
- [x] Number of rooms and room types — 10 double rooms, 5 single rooms
- [x] Pricing — Double: 600,000 VND/day or 100,000 VND/hour; Single: 500,000 VND/day or 80,000 VND/hour; extra bed (double only) +50,000 VND/day
- [x] Must-have feature — booking (overnight + hourly)
- [x] Amenities/selling points — urban location, close to restaurants/offices, very close to the airport
- [x] Tech stack — React + Django + Django REST Framework
- [x] Per-room amenities — Double: queen bed, pillows, LED lighting, hot/cold shower; Single: single bed, pillow, LED lighting, hot/cold shower
- [ ] Photos/branding (logo, color palette, hero images)
- [x] Online payment — use a fake/placeholder payment step for v1; real payment gateway TBD later
- [x] Do guests need accounts/login, or is booking guest-only? — guest-only for v1, no accounts (matches section 3 scope)
- [x] Admin dashboard scope — full flow: receive booking request, confirm it, assign a room, hand over the key, take payment
- [ ] Any integrations required (email notifications, SMS, payment gateway, Google Maps, analytics)? — no requirement identified yet, default to none for v1
- [x] Hosting/deployment target — use a free-tier host for now (specific provider TBD)

## 3. Proposed Scope (v1)

### Guest-facing site
- Home page: hotel intro, highlights, call to action to book
- Rooms page: list of room types with photos, description, price, availability
- Room details page
- Booking page: choice of overnight (date range) or hourly stay, room type/count, guest contact info, no login required
- Contact page: address, phone, email, map

### Admin area
- Login (staff only)
- Manage rooms (create/edit/delete, price, availability, photos, extra-bed add-on for double rooms)
- Booking inbox: receive requests, confirm/cancel, assign a room, hand over the key, record payment (payment step is a placeholder for v1 — no real gateway yet)
- Manage basic hotel info (description, contact details, check-in/out times)

### Out of scope for v1 (candidates for later)
- Payment processing
- Guest accounts/booking history
- Reviews/ratings
- Room service requests
- SMS notifications

## 4. Tech Stack

- **Frontend:** React
- **Backend:** Django + Django REST Framework
- **Database:** SQLite for development
- **Styling:** plain CSS/LESS, TBD
- **Hosting:** free-tier host for now (specific provider TBD)

## 5. Proposed Project Structure

```
NgocLinh/
├── frontend/             # React frontend (Vite)
│   ├── index.html
│   ├── vite.config.js
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── styles/
├── backend/              # Django backend
│   ├── hotel_config/     # project settings
│   ├── api/               # app: models, serializers, views, urls
│   └── manage.py
├── PLAN.md
└── README.md
```

Note: frontend uses Vite (not Create React App as originally sketched) — CRA is deprecated. Same React + LESS + React Router stack.

## 6. Next Steps

Amenity: Airport connectivity, comfortable, clean, well-maintained equipments, safety & security, Free Wi-Fi
Free parking, Front desk [24-hour], Airport transfer,Family room, Luggage storage, Balcony/terrace, Breakfast takeaway service

