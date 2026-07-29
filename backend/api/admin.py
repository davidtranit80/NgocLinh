from django.contrib import admin

from .models import Booking, HotelInfo, Room


@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ['room_number', 'room_type', 'price_per_night', 'price_per_hour', 'is_active']
    list_filter = ['room_type', 'is_active']


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ['guest_name', 'room_type', 'stay_type', 'status', 'payment_status', 'created_at']
    list_filter = ['status', 'room_type', 'payment_status']


@admin.register(HotelInfo)
class HotelInfoAdmin(admin.ModelAdmin):
    list_display = ['name', 'phone', 'address']
