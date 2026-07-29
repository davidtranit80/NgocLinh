from django.db import models


class Room(models.Model):
    ROOM_TYPE_CHOICES = [
        ('double', 'Double'),
        ('single', 'Single'),
    ]

    room_number = models.CharField(max_length=20, unique=True)
    room_type = models.CharField(max_length=10, choices=ROOM_TYPE_CHOICES)
    price_per_night = models.DecimalField(max_digits=10, decimal_places=0)
    price_per_hour = models.DecimalField(max_digits=10, decimal_places=0)
    extra_bed_price = models.DecimalField(max_digits=10, decimal_places=0, null=True, blank=True)
    amenities = models.TextField(blank=True)
    description = models.TextField(blank=True)
    photo_url = models.CharField(max_length=500, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['room_type', 'room_number']

    def __str__(self):
        return f'{self.room_number} ({self.get_room_type_display()})'


class HotelInfo(models.Model):
    name = models.CharField(max_length=200)
    address = models.CharField(max_length=300)
    phone = models.CharField(max_length=30)
    email = models.EmailField(blank=True)
    description = models.TextField(blank=True)
    checkin_time = models.TimeField(default='14:00')
    checkout_time = models.TimeField(default='12:00')

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        pass

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1, defaults={
            'name': 'Ngoc Linh Hotel',
            'address': '332/42 Đ. Phan Văn Trị, Bình Lợi Trung, Hồ Chí Minh 70000, Vietnam',
            'phone': '+84 903 380 858',
            'description': 'Urban boutique hotel close to restaurants, offices, and the airport.',
        })
        return obj


class Booking(models.Model):
    STAY_TYPE_CHOICES = [
        ('overnight', 'Overnight'),
        ('hourly', 'Hourly'),
    ]
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
        ('completed', 'Completed'),
    ]
    PAYMENT_STATUS_CHOICES = [
        ('unpaid', 'Unpaid'),
        ('paid', 'Paid'),
    ]

    guest_name = models.CharField(max_length=200)
    guest_phone = models.CharField(max_length=30)
    guest_email = models.EmailField(blank=True)
    room_type = models.CharField(max_length=10, choices=Room.ROOM_TYPE_CHOICES)
    stay_type = models.CharField(max_length=10, choices=STAY_TYPE_CHOICES)
    start_datetime = models.DateTimeField()
    end_datetime = models.DateTimeField()
    extra_bed = models.BooleanField(default=False)
    guest_count = models.PositiveSmallIntegerField(default=1)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    assigned_room = models.ForeignKey(
        Room, null=True, blank=True, on_delete=models.SET_NULL, related_name='bookings'
    )
    payment_status = models.CharField(max_length=10, choices=PAYMENT_STATUS_CHOICES, default='unpaid')
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.guest_name} - {self.room_type} ({self.status})'
