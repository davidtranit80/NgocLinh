# NgocLinh Hotel - API Documentation

Complete API reference for NgocLinh Hotel backend.

## Base URL

- Development: `http://localhost:8000/api`
- Production: `https://api.ngoclinhhotel.com/api`

## Authentication

Admin endpoints use JWT (JSON Web Token) authentication:

```
Authorization: Bearer <token>
```

## Response Format

All responses are in JSON format:

```json
{
  "id": 1,
  "name": "Example",
  "created_at": "2026-04-05T10:30:00Z"
}
```

## Error Handling

```json
{
  "error": "Error message",
  "detail": "Detailed error information"
}
```

## Hotels

### List Hotels

```
GET /hotels/
```

Response:

```json
{
  "count": 1,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 1,
      "name": "NgocLinh Hotel",
      "description": "Luxury accommodation",
      "address": "123 Hotel Street",
      "city": "Ho Chi Minh City",
      "phone": "+84 123 456 789",
      "email": "info@ngoclinhhotel.com",
      "check_in_time": "14:00:00",
      "check_out_time": "11:00:00"
    }
  ]
}
```

### Get Hotel Details

```
GET /hotels/{id}/
```

## Rooms

### List Rooms

```
GET /rooms/?room_type=double&ordering=price_base
```

Query Parameters:

- `room_type` - Filter by room type
- `search` - Search by room number
- `ordering` - Sort by field

Response:

```json
{
  "results": [
    {
      "id": 1,
      "room_number": "101",
      "room_type": "double",
      "floor": 1,
      "capacity": 2,
      "price_base": "100.00",
      "description": "Comfortable double room",
      "amenities": [
        { "id": 1, "name": "Free WiFi" },
        { "id": 2, "name": "Air Conditioning" }
      ],
      "is_available": true,
      "image": "url/to/image.jpg"
    }
  ]
}
```

### Check Room Availability

```
GET /rooms/availability/?check_in=2026-04-10&check_out=2026-04-15&room_type=double
```

Query Parameters:

- `check_in` - Check-in date (YYYY-MM-DD)
- `check_out` - Check-out date (YYYY-MM-DD)
- `room_type` - Filter by room type (optional)

Response:

```json
[
  {
    "id": 1,
    "room_number": "101",
    "room_type": "double",
    "capacity": 2,
    "price_base": "100.00"
  }
]
```

### Get Room Details

```
GET /rooms/{id}/
```

### Create Room (Admin Only)

```
POST /rooms/
Content-Type: application/json

{
  "room_number": "102",
  "room_type": "double",
  "floor": 1,
  "capacity": 2,
  "price_base": "100.00",
  "description": "Room description",
  "amenity_ids": [1, 2, 3],
  "is_available": true
}
```

## Bookings

### Create Booking

```
POST /bookings/
Content-Type: application/json

{
  "guest_name": "John Doe",
  "guest_email": "john@example.com",
  "guest_phone": "+84 901 234 567",
  "language_preference": "en",
  "room_type": "double",
  "room_count": 1,
  "check_in_date": "2026-04-10",
  "check_out_date": "2026-04-15",
  "rent_type": "full_day",
  "check_in_time": "14:00",
  "duration_hours": null,
  "notes": "Special requests"
}
```

Response:

```json
{
  "id": 1,
  "confirmation_number": "BK1234567890",
  "guest": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+84 901 234 567"
  },
  "rooms": [...],
  "room_count": 1,
  "check_in_date": "2026-04-10",
  "check_out_date": "2026-04-15",
  "rent_type": "full_day",
  "room_price": "500.00",
  "discount_amount": "0.00",
  "total_price": "500.00",
  "currency": "USD",
  "status": "pending",
  "created_at": "2026-04-05T10:30:00Z"
}
```

### Get Booking Details

```
GET /bookings/{id}/
```

### Get Bookings by Email

```
GET /bookings/by_email/?email=john@example.com
```

### Update Booking (Admin Only)

```
PUT /bookings/{id}/
Content-Type: application/json

{
  "status": "confirmed",
  "room_count": 2,
  "discount_amount": "50.00"
}
```

### Update Booking Status (Admin Only)

```
PUT /bookings/{id}/update_status/
Content-Type: application/json

{
  "status": "checked_in"
}
```

Valid statuses: `pending`, `confirmed`, `checked_in`, `checked_out`, `cancelled`

### Cancel Booking

```
DELETE /bookings/{id}/
```

## Guests

### Register/Update Guest

```
POST /guests/register/
Content-Type: application/json

{
  "email": "john@example.com",
  "name": "John Doe",
  "phone": "+84 901 234 567",
  "language_preference": "en"
}
```

### Get Guest Profile

```
GET /guests/profile/?email=john@example.com
```

## Reviews

### List Reviews

```
GET /reviews/?ordering=-created_at
```

### Create Review

```
POST /reviews/
Content-Type: application/json

{
  "booking": 1,
  "room": 1,
  "rating": 5,
  "title": "Excellent Stay",
  "comment": "Great experience, highly recommended!"
}
```

### Approve Review (Admin Only)

```
POST /reviews/{id}/approve/
```

### Reject Review (Admin Only)

```
POST /reviews/{id}/reject/
```

## Room Service Requests

### Create Room Service Request

```
POST /room-service-requests/
Content-Type: application/json

{
  "booking": 1,
  "service_type": "food_beverage",
  "description": "Please bring 2 cups of coffee",
  "priority": "medium"
}
```

Service types: `food_beverage`, `cleaning`, `maintenance`, `inquiry`, `other`

### Update Request Status (Admin Only)

```
PUT /room-service-requests/{id}/update_status/
Content-Type: application/json

{
  "status": "completed"
}
```

Valid statuses: `new`, `accepted`, `in_progress`, `completed`, `cancelled`

## Exchange Rates

### List Exchange Rates

```
GET /exchange-rates/
```

Response:

```json
[
  {
    "id": 1,
    "from_currency": "USD",
    "to_currency": "VND",
    "rate": "25000.0000",
    "last_updated": "2026-04-05T10:30:00Z",
    "updated_by_name": "Admin User"
  }
]
```

### Update Exchange Rate (Admin Only)

```
PUT /exchange-rates/{id}/
Content-Type: application/json

{
  "rate": "25500.0000"
}
```

## Pricing Rules

### List Pricing Rules

```
GET /pricing-rules/?room=1
```

### Get Active Pricing Rules

```
GET /pricing-rules/active/
```

### Create Pricing Rule (Admin Only)

```
POST /pricing-rules/
Content-Type: application/json

{
  "room": 1,
  "rule_type": "seasonal",
  "name": "Summer Season",
  "start_date": "2026-06-01",
  "end_date": "2026-08-31",
  "price": "150.00",
  "discount_percent": null,
  "description": "Summer promotion"
}
```

## Notification Preferences

### Get Notification Preferences

```
GET /notification-preferences/by_email/?email=john@example.com
```

### Update Notification Preferences

```
PUT /notification-preferences/by_email/
Content-Type: application/json

{
  "email": "john@example.com",
  "email_notifications": true,
  "sms_notifications": false,
  "booking_confirmations": true,
  "room_service_updates": true,
  "promotions": false
}
```

## Pagination

List endpoints support pagination:

```
GET /rooms/?page=1&limit=10
```

Response includes:

- `count` - Total number of items
- `next` - URL to next page
- `previous` - URL to previous page
- `results` - Array of items

## Rate Limiting

API rate limits (to be configured):

- Public endpoints: 100 requests per hour
- Authenticated endpoints: 1000 requests per hour

## Examples

### Complete Booking Flow

1. Check room availability:

```bash
curl "http://localhost:8000/api/rooms/availability/?check_in=2026-04-10&check_out=2026-04-15&room_type=double"
```

2. Create booking:

```bash
curl -X POST "http://localhost:8000/api/bookings/" \
  -H "Content-Type: application/json" \
  -d '{
    "guest_name": "John Doe",
    "guest_email": "john@example.com",
    "guest_phone": "+84 901 234 567",
    "language_preference": "en",
    "room_type": "double",
    "room_count": 1,
    "check_in_date": "2026-04-10",
    "check_out_date": "2026-04-15",
    "rent_type": "full_day"
  }'
```

3. Get booking confirmation:

```bash
curl "http://localhost:8000/api/bookings/by_email/?email=john@example.com"
```

## Support

For API issues or questions:

- Email: api-support@ngoclinhhotel.com
- Docs: https://docs.ngoclinhhotel.com
