# NgocLinh Hotel - Database Schema

Complete database schema design for NgocLinh Hotel.

## Database Overview

- **Database Type**: SQLite (Development) / PostgreSQL (Production)
- **ORM**: Django ORM
- **Migrations**: Django migrations system

## Models & Relationships

### 1. Hotel

Main hotel information container.

```
Hotel
├── name (CharField)
├── description (TextField)
├── address (CharField)
├── city (CharField)
├── phone (CharField)
├── email (EmailField)
├── check_in_time (TimeField)
├── check_out_time (TimeField)
└── timestamps
    ├── created_at (DateTimeField)
    └── updated_at (DateTimeField)
```

### 2. Amenity

Room amenities and features.

```
Amenity
├── name (CharField)
├── description (TextField)
└── icon (CharField) - Font Awesome icon
```

### 3. Room

Hotel rooms with pricing and availability.

```
Room
├── room_number (CharField) - Unique
├── room_type (CharField)
│   ├── single
│   ├── double
│   ├── suite
│   ├── deluxe
│   └── presidential
├── floor (IntegerField)
├── capacity (IntegerField)
├── price_base (DecimalField) - Base price in USD
├── description (TextField)
├── is_available (BooleanField)
├── image (ImageField)
├── amenities (ManyToMany) → Amenity
└── timestamps
```

**Relationships**:
- One-to-Many with Booking (through many-to-many)
- One-to-Many with Review
- One-to-Many with PricingRule

### 4. Guest

Guest/customer information.

```
Guest
├── name (CharField)
├── email (EmailField)
├── phone (CharField)
├── account_created (BooleanField)
├── language_preference (CharField)
│   ├── en - English
│   └── vi - Vietnamese
└── timestamps
    ├── date_joined (DateTimeField)
    └── updated_at (DateTimeField)
```

**Relationships**:
- One-to-Many with Booking
- One-to-Many with Review
- One-to-One with NotificationPreference

### 5. NotificationPreference

Guest notification settings.

```
NotificationPreference
├── guest (OneToOne) → Guest
├── email_notifications (BooleanField)
├── sms_notifications (BooleanField)
├── booking_confirmations (BooleanField)
├── room_service_updates (BooleanField)
└── promotions (BooleanField)
```

### 6. ExchangeRate

Currency exchange rate management.

```
ExchangeRate
├── from_currency (CharField) - e.g., "USD"
├── to_currency (CharField) - e.g., "VND"
├── rate (DecimalField) - Exchange rate value
├── last_updated (DateTimeField) - Auto-updated
└── updated_by (ForeignKey) → AdminUser
```

**Constraint**: Unique together (from_currency, to_currency)

### 7. PricingRule

Seasonal pricing and discount management.

```
PricingRule
├── room (ForeignKey) → Room
├── rule_type (CharField)
│   ├── base
│   ├── seasonal
│   ├── discount
│   └── promotion
├── name (CharField)
├── start_date (DateField)
├── end_date (DateField)
├── price (DecimalField) - Nullable
├── discount_percent (DecimalField) - 0-100, Nullable
├── description (TextField)
└── timestamps
```

### 8. Booking

Room reservations and booking records.

```
Booking
├── confirmation_number (CharField) - Unique
├── guest (ForeignKey) → Guest
├── rooms (ManyToMany) → Room
├── room_count (IntegerField)
├── check_in_date (DateField)
├── check_out_date (DateField)
├── rent_type (CharField)
│   ├── full_day
│   └── hourly
├── check_in_time (TimeField) - For hourly bookings
├── duration_hours (IntegerField) - For hourly bookings
├── room_price (DecimalField) - Per night/hour
├── discount_amount (DecimalField)
├── total_price (DecimalField)
├── currency (CharField) - USD or VND
├── status (CharField)
│   ├── pending
│   ├── confirmed
│   ├── checked_in
│   ├── checked_out
│   └── cancelled
├── notes (TextField)
└── timestamps
```

**Relationships**:
- Many-to-One with Guest
- Many-to-Many with Room
- One-to-Many with Review
- One-to-Many with RoomServiceRequest

### 9. Review

Guest reviews and ratings.

```
Review
├── booking (ForeignKey) → Booking
├── room (ForeignKey) → Room
├── guest (ForeignKey) → Guest
├── rating (IntegerField) - 1-5
├── title (CharField)
├── comment (TextField)
├── is_approved (BooleanField)
└── timestamps
    ├── created_at (DateTimeField)
    └── updated_at (DateTimeField)
```

### 10. RoomServiceRequest

Guest room service requests.

```
RoomServiceRequest
├── booking (ForeignKey) → Booking
├── service_type (CharField)
│   ├── food_beverage
│   ├── cleaning
│   ├── maintenance
│   ├── inquiry
│   └── other
├── description (TextField)
├── status (CharField)
│   ├── new
│   ├── accepted
│   ├── in_progress
│   ├── completed
│   └── cancelled
├── priority (CharField)
│   ├── low
│   ├── medium
│   └── high
├── completed_at (DateTimeField) - Nullable
└── timestamps
```

### 11. AdminUser

Admin/staff user profiles.

```
AdminUser
├── user (OneToOne) → Django User
├── role (CharField)
│   ├── admin
│   ├── manager
│   └── staff
├── phone (CharField)
├── department (CharField)
├── is_active (BooleanField)
└── timestamps
```

## Entity Relationship Diagram

```
┌─────────────────────────────────────┐
│           Hotel                      │
├─────────────────────────────────────┤
│ id, name, description, address      │
│ city, phone, email, timestamps      │
└─────────────────────────────────────┘
            │
            │ (Contains)
            ↓
┌──────────────────┐        ┌─────────────────┐
│     Room         │────────│    Amenity      │
├──────────────────┤        ├─────────────────┤
│ id, room_type    │        │ id, name        │
│ floor, capacity  │        │ description     │
│ price_base       │        │ icon            │
│ is_available     │        └─────────────────┘
└──────────────────┘
       │
       │ (1-to-M) 
       ├───→ PricingRule
       ├───→ Review
       └───→ Booking (M-to-M)
            │
            │ (1-to-M)
            ├───→ Review
            ├───→ RoomServiceRequest
            │
            └─────→ Guest (M-to-1)
                    │
                    ├─ (1-to-1) → NotificationPreference
                    └─ (1-to-M) → Review
                    
┌──────────────────────────────────────┐
│       ExchangeRate                   │
├──────────────────────────────────────┤
│ from_currency, to_currency           │
│ rate, last_updated, updated_by       │
└──────────────────────────────────────┘
            │
            └─ updated_by (FK) → AdminUser

┌──────────────────────────────────────┐
│       AdminUser                      │
├──────────────────────────────────────┤
│ user (OneToOne), role, phone         │
│ department, is_active, timestamps    │
└──────────────────────────────────────┘
```

## Indexing Strategy

- `Booking.confirmation_number` - Unique index for fast lookup
- `Booking.check_in_date, Booking.check_out_date` - Composite index for availability queries
- `Guest.email` - Index for quick guest lookup
- `Room.room_type` - Index for room type filtering
- `Review.is_approved` - Index for query filtering

## Data Volume Assumptions

- Hotels: 1-10 records
- Rooms: 50-500 records per hotel
- Amenities: 10-20 records
- Guests: Grows continuously
- Bookings: Grows continuously (1000s per year)
- Reviews: Grows continuously
- Room Service Requests: Grows continuously

## Backup Strategy

- **Frequency**: Daily
- **Retention**: 30 days
- **Location**: Cloud storage (AWS S3/Google Cloud)
- **Automation**: Automated via cron jobs

## Migration Strategy

Django migrations are version controlled in Git:

```
backend/api/migrations/
├── 0001_initial.py
├── 0002_add_notifications.py
└── ...
```

### Running Migrations

```bash
# Apply migrations
python manage.py migrate

# Create new migration
python manage.py makemigrations

# Show migration status
python manage.py showmigrations

# Rollback migrations
python manage.py migrate api 0001
```

## Performance Considerations

1. **Query Optimization**: Use `select_related()` and `prefetch_related()` for foreign keys
2. **Pagination**: Implement pagination for large result sets
3. **Caching**: Cache exchange rates and pricing rules
4. **Indexing**: Index frequently queried fields
5. **Denormalization**: Consider caching total_price in Booking
