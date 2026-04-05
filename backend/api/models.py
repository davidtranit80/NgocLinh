"""
Models for the Hotel Booking API
"""
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone

# =======================
# HOTEL INFORMATION
# =======================
class Hotel(models.Model):
    """Hotel information and metadata"""
    name = models.CharField(max_length=200)
    description = models.TextField()
    address = models.CharField(max_length=500)
    city = models.CharField(max_length=100)
    phone = models.CharField(max_length=20)
    email = models.EmailField()
    check_in_time = models.TimeField(default='14:00')
    check_out_time = models.TimeField(default='11:00')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name_plural = "Hotels"


# =======================
# ROOMS & AMENITIES
# =======================
class Amenity(models.Model):
    """Room amenities"""
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=50, blank=True)  # Font Awesome icon name

    def __str__(self):
        return self.name

    class Meta:
        verbose_name_plural = "Amenities"


class Room(models.Model):
    """Hotel rooms"""
    ROOM_TYPE_CHOICES = [
        ('single', 'Single Room'),
        ('double', 'Double Room'),
        ('suite', 'Suite'),
        ('deluxe', 'Deluxe Suite'),
        ('presidential', 'Presidential Suite'),
    ]

    room_number = models.CharField(max_length=50, unique=True)
    room_type = models.CharField(max_length=20, choices=ROOM_TYPE_CHOICES)
    floor = models.IntegerField()
    capacity = models.IntegerField(validators=[MinValueValidator(1)])
    price_base = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    description = models.TextField(blank=True)
    amenities = models.ManyToManyField(Amenity, related_name='rooms')
    is_available = models.BooleanField(default=True)
    image = models.ImageField(upload_to='room_images/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Room {self.room_number} - {self.get_room_type_display()}"

    class Meta:
        ordering = ['floor', 'room_number']


# =======================
# EXCHANGE RATES & PRICING
# =======================
class ExchangeRate(models.Model):
    """VND/USD Exchange rates managed by admin"""
    CURRENCY_CHOICES = [
        ('VND', 'Vietnamese Dong'),
        ('USD', 'US Dollar'),
    ]

    from_currency = models.CharField(max_length=3, default='USD')
    to_currency = models.CharField(max_length=3, default='VND')
    rate = models.DecimalField(max_digits=10, decimal_places=4, validators=[MinValueValidator(0)])
    last_updated = models.DateTimeField(auto_now=True)
    updated_by = models.ForeignKey('AdminUser', on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"{self.from_currency}/{self.to_currency}: {self.rate}"

    class Meta:
        unique_together = ['from_currency', 'to_currency']


class PricingRule(models.Model):
    """Seasonal pricing, discounts, and special rates"""
    RULE_TYPE_CHOICES = [
        ('base', 'Base Price'),
        ('seasonal', 'Seasonal Pricing'),
        ('discount', 'Discount'),
        ('promotion', 'Promotion'),
    ]

    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='pricing_rules')
    rule_type = models.CharField(max_length=20, choices=RULE_TYPE_CHOICES)
    name = models.CharField(max_length=200)
    start_date = models.DateField()
    end_date = models.DateField()
    price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    discount_percent = models.DecimalField(max_digits=5, decimal_places=2, validators=[MinValueValidator(0), MaxValueValidator(100)], null=True, blank=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.room} - {self.name}"

    class Meta:
        ordering = ['-start_date']


# =======================
# GUESTS & ACCOUNTS
# =======================
class Guest(models.Model):
    """Guest information"""
    LANGUAGE_CHOICES = [
        ('en', 'English'),
        ('vi', 'Vietnamese'),
    ]

    name = models.CharField(max_length=200)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    account_created = models.BooleanField(default=False)
    language_preference = models.CharField(max_length=2, choices=LANGUAGE_CHOICES, default='en')
    date_joined = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.email})"

    class Meta:
        ordering = ['-date_joined']


class NotificationPreference(models.Model):
    """Guest notification settings"""
    guest = models.OneToOneField(Guest, on_delete=models.CASCADE, related_name='notification_preference')
    email_notifications = models.BooleanField(default=True)
    sms_notifications = models.BooleanField(default=False)
    booking_confirmations = models.BooleanField(default=True)
    room_service_updates = models.BooleanField(default=True)
    promotions = models.BooleanField(default=False)

    def __str__(self):
        return f"Preferences for {self.guest.name}"


# =======================
# BOOKINGS
# =======================
class Booking(models.Model):
    """Room reservations"""
    BOOKING_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('checked_in', 'Checked In'),
        ('checked_out', 'Checked Out'),
        ('cancelled', 'Cancelled'),
    ]

    RENT_TYPE_CHOICES = [
        ('full_day', 'Full Day'),
        ('hourly', 'Hourly'),
    ]

    # Booking details
    confirmation_number = models.CharField(max_length=20, unique=True)
    guest = models.ForeignKey(Guest, on_delete=models.CASCADE, related_name='bookings')
    rooms = models.ManyToManyField(Room, related_name='bookings')
    room_count = models.IntegerField(default=1, validators=[MinValueValidator(1)])

    # Dates and times
    check_in_date = models.DateField()
    check_out_date = models.DateField()
    rent_type = models.CharField(max_length=20, choices=RENT_TYPE_CHOICES, default='full_day')
    check_in_time = models.TimeField(null=True, blank=True)  # For hourly bookings
    duration_hours = models.IntegerField(null=True, blank=True)  # For hourly bookings

    # Pricing
    room_price = models.DecimalField(max_digits=10, decimal_places=2)
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0, validators=[MinValueValidator(0)])
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')

    # Status
    status = models.CharField(max_length=20, choices=BOOKING_STATUS_CHOICES, default='pending')
    notes = models.TextField(blank=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Booking {self.confirmation_number} - {self.guest.name}"

    class Meta:
        ordering = ['-created_at']


# =======================
# ROOM SERVICE
# =======================
class RoomServiceRequest(models.Model):
    """Guest room service requests"""
    SERVICE_TYPE_CHOICES = [
        ('food_beverage', 'Food & Beverage'),
        ('cleaning', 'Cleaning & Housekeeping'),
        ('maintenance', 'Maintenance & Repairs'),
        ('inquiry', 'General Inquiry'),
        ('other', 'Other'),
    ]

    REQUEST_STATUS_CHOICES = [
        ('new', 'New'),
        ('accepted', 'Accepted'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='service_requests')
    service_type = models.CharField(max_length=20, choices=SERVICE_TYPE_CHOICES)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=REQUEST_STATUS_CHOICES, default='new')
    priority = models.CharField(max_length=10, choices=[('low', 'Low'), ('medium', 'Medium'), ('high', 'High')], default='medium')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"Room Service - {self.get_service_type_display()} (Booking {self.booking.confirmation_number})"

    class Meta:
        ordering = ['-created_at']


# =======================
# REVIEWS
# =======================
class Review(models.Model):
    """Guest reviews and ratings"""
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='reviews')
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='reviews')
    guest = models.ForeignKey(Guest, on_delete=models.CASCADE, related_name='reviews')
    rating = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    title = models.CharField(max_length=200)
    comment = models.TextField()
    is_approved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Review by {self.guest.name} for {self.room}"

    class Meta:
        ordering = ['-created_at']


# =======================
# ADMIN USERS
# =======================
class AdminUser(models.Model):
    """Admin/staff accounts with roles"""
    ROLE_CHOICES = [
        ('admin', 'Administrator'),
        ('manager', 'Manager'),
        ('staff', 'Staff'),
    ]

    user = models.OneToOneField('auth.User', on_delete=models.CASCADE, related_name='admin_profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='staff')
    phone = models.CharField(max_length=20, blank=True)
    department = models.CharField(max_length=100, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.username} ({self.get_role_display()})"

    class Meta:
        verbose_name_plural = "Admin Users"
