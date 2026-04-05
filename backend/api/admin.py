"""
Admin configuration for the Hotel Booking API
"""
from django.contrib import admin
from .models import (
    Hotel, Room, Amenity, Guest, Booking, Review, RoomServiceRequest,
    ExchangeRate, PricingRule, NotificationPreference, AdminUser
)


@admin.register(Hotel)
class HotelAdmin(admin.ModelAdmin):
    list_display = ['name', 'city', 'phone', 'email']
    search_fields = ['name', 'city']


@admin.register(Amenity)
class AmenityAdmin(admin.ModelAdmin):
    list_display = ['name', 'description']
    search_fields = ['name']


@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ['room_number', 'room_type', 'floor', 'capacity', 'price_base', 'is_available']
    list_filter = ['room_type', 'floor', 'is_available']
    search_fields = ['room_number']
    filter_horizontal = ['amenities']


@admin.register(Guest)
class GuestAdmin(admin.ModelAdmin):
    list_display = ['name', 'email', 'phone', 'account_created', 'date_joined']
    list_filter = ['account_created', 'date_joined']
    search_fields = ['name', 'email', 'phone']
    readonly_fields = ['date_joined', 'updated_at']


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ['confirmation_number', 'guest', 'check_in_date', 'check_out_date', 'status', 'total_price']
    list_filter = ['status', 'rent_type', 'created_at']
    search_fields = ['confirmation_number', 'guest__email', 'guest__name']
    readonly_fields = ['confirmation_number', 'created_at', 'updated_at']
    filter_horizontal = ['rooms']


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['guest', 'room', 'rating', 'is_approved', 'created_at']
    list_filter = ['rating', 'is_approved', 'created_at']
    search_fields = ['guest__name', 'title', 'comment']
    readonly_fields = ['created_at', 'updated_at']
    actions = ['approve_reviews', 'reject_reviews']

    def approve_reviews(self, request, queryset):
        queryset.update(is_approved=True)

    def reject_reviews(self, request, queryset):
        queryset.delete()


@admin.register(RoomServiceRequest)
class RoomServiceRequestAdmin(admin.ModelAdmin):
    list_display = ['booking', 'service_type', 'status', 'priority', 'created_at']
    list_filter = ['status', 'priority', 'service_type', 'created_at']
    search_fields = ['booking__confirmation_number', 'booking__guest__name']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(ExchangeRate)
class ExchangeRateAdmin(admin.ModelAdmin):
    list_display = ['from_currency', 'to_currency', 'rate', 'last_updated', 'updated_by']
    list_filter = ['last_updated']
    search_fields = ['from_currency', 'to_currency']
    readonly_fields = ['last_updated']


@admin.register(PricingRule)
class PricingRuleAdmin(admin.ModelAdmin):
    list_display = ['room', 'rule_type', 'name', 'start_date', 'end_date', 'price', 'discount_percent']
    list_filter = ['rule_type', 'start_date', 'end_date']
    search_fields = ['room__room_number', 'name']


@admin.register(NotificationPreference)
class NotificationPreferenceAdmin(admin.ModelAdmin):
    list_display = ['guest', 'email_notifications', 'sms_notifications', 'booking_confirmations']
    list_filter = ['email_notifications', 'sms_notifications']
    search_fields = ['guest__name', 'guest__email']


@admin.register(AdminUser)
class AdminUserAdmin(admin.ModelAdmin):
    list_display = ['user', 'role', 'department', 'is_active']
    list_filter = ['role', 'is_active']
    search_fields = ['user__username', 'user__email', 'department']
