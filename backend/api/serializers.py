"""
Serializers for the Hotel Booking API
"""
from rest_framework import serializers
from .models import (
    Hotel, Room, Amenity, Guest, Booking, Review, RoomServiceRequest,
    ExchangeRate, PricingRule, NotificationPreference, AdminUser
)


# =======================
# BASIC SERIALIZERS
# =======================
class AmenitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Amenity
        fields = ['id', 'name', 'description', 'icon']


class HotelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hotel
        fields = ['id', 'name', 'description', 'address', 'city', 'phone', 'email', 'check_in_time', 'check_out_time']


# =======================
# ROOM SERIALIZERS
# =======================
class RoomSerializer(serializers.ModelSerializer):
    amenities = AmenitySerializer(many=True, read_only=True)
    amenity_ids = serializers.PrimaryKeyRelatedField(
        queryset=Amenity.objects.all(), many=True, write_only=True, source='amenities'
    )

    class Meta:
        model = Room
        fields = [
            'id', 'room_number', 'room_type', 'floor', 'capacity', 'price_base',
            'description', 'amenities', 'amenity_ids', 'is_available', 'image',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


# =======================
# GUEST SERIALIZERS
# =======================
class GuestSerializer(serializers.ModelSerializer):
    class Meta:
        model = Guest
        fields = [
            'id', 'name', 'email', 'phone', 'account_created',
            'language_preference', 'date_joined', 'updated_at'
        ]
        read_only_fields = ['date_joined', 'updated_at']


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationPreference
        fields = [
            'id', 'email_notifications', 'sms_notifications',
            'booking_confirmations', 'room_service_updates', 'promotions'
        ]


class GuestDetailSerializer(GuestSerializer):
    notification_preference = NotificationPreferenceSerializer(read_only=True)

    class Meta:
        model = Guest
        fields = [
            'id', 'name', 'email', 'phone', 'account_created',
            'language_preference', 'date_joined', 'updated_at', 'notification_preference'
        ]


# =======================
# PRICING & EXCHANGE RATE SERIALIZERS
# =======================
class ExchangeRateSerializer(serializers.ModelSerializer):
    updated_by_name = serializers.CharField(source='updated_by.user.get_full_name', read_only=True)

    class Meta:
        model = ExchangeRate
        fields = ['id', 'from_currency', 'to_currency', 'rate', 'last_updated', 'updated_by', 'updated_by_name']
        read_only_fields = ['last_updated']


class PricingRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = PricingRule
        fields = [
            'id', 'room', 'rule_type', 'name', 'start_date', 'end_date',
            'price', 'discount_percent', 'description', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


# =======================
# BOOKING SERIALIZERS
# =======================
class BookingCreateSerializer(serializers.ModelSerializer):
    guest_email = serializers.EmailField(write_only=True)
    guest_name = serializers.CharField(write_only=True, max_length=200)
    guest_phone = serializers.CharField(write_only=True, max_length=20)
    room_type = serializers.CharField(write_only=True)
    language_preference = serializers.CharField(write_only=True, default='en')

    class Meta:
        model = Booking
        fields = [
            'guest_name', 'guest_email', 'guest_phone', 'language_preference',
            'room_type', 'room_count', 'check_in_date', 'check_out_date',
            'rent_type', 'check_in_time', 'duration_hours', 'notes'
        ]

    def create(self, validated_data):
        from django.utils.crypto import get_random_string
        
        # Extract guest data
        guest_email = validated_data.pop('guest_email')
        guest_name = validated_data.pop('guest_name')
        guest_phone = validated_data.pop('guest_phone')
        language_preference = validated_data.pop('language_preference', 'en')
        room_type = validated_data.pop('room_type')

        # Create or get guest
        guest, created = Guest.objects.get_or_create(
            email=guest_email,
            defaults={
                'name': guest_name,
                'phone': guest_phone,
                'language_preference': language_preference
            }
        )

        # Create notification preference if guest is new
        if created:
            NotificationPreference.objects.create(guest=guest)

        # Create booking
        confirmation_number = f"BK{get_random_string(10, allowed_chars='0123456789')}"
        booking = Booking.objects.create(
            confirmation_number=confirmation_number,
            guest=guest,
            room_type=room_type,  # Store for reference
            **validated_data
        )

        # Get rooms matching the type
        rooms = Room.objects.filter(room_type=room_type)[:validated_data['room_count']]
        booking.rooms.set(rooms)

        return booking


class BookingSerializer(serializers.ModelSerializer):
    guest = GuestSerializer(read_only=True)
    rooms = RoomSerializer(many=True, read_only=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'confirmation_number', 'guest', 'rooms', 'room_count',
            'check_in_date', 'check_out_date', 'rent_type', 'check_in_time',
            'duration_hours', 'room_price', 'discount_amount', 'total_price',
            'currency', 'status', 'notes', 'created_at', 'updated_at'
        ]
        read_only_fields = ['confirmation_number', 'created_at', 'updated_at']


class BookingUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = [
            'guest', 'room_count', 'check_in_date', 'check_out_date',
            'rent_type', 'check_in_time', 'duration_hours', 'room_price',
            'discount_amount', 'total_price', 'currency', 'status', 'notes'
        ]


# =======================
# REVIEW SERIALIZERS
# =======================
class ReviewSerializer(serializers.ModelSerializer):
    guest_name = serializers.CharField(source='guest.name', read_only=True)
    room_display = serializers.CharField(source='room.__str__', read_only=True)

    class Meta:
        model = Review
        fields = [
            'id', 'booking', 'room', 'room_display', 'guest_name',
            'rating', 'title', 'comment', 'is_approved', 'created_at'
        ]
        read_only_fields = ['guest_name', 'created_at']


# =======================
# ROOM SERVICE SERIALIZERS
# =======================
class RoomServiceRequestSerializer(serializers.ModelSerializer):
    booking_confirmation = serializers.CharField(source='booking.confirmation_number', read_only=True)
    guest_name = serializers.CharField(source='booking.guest.name', read_only=True)
    guest_phone = serializers.CharField(source='booking.guest.phone', read_only=True)

    class Meta:
        model = RoomServiceRequest
        fields = [
            'id', 'booking', 'booking_confirmation', 'guest_name', 'guest_phone',
            'service_type', 'description', 'status', 'priority',
            'created_at', 'updated_at', 'completed_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


# =======================
# ADMIN SERIALIZERS
# =======================
class AdminUserSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    full_name = serializers.CharField(source='user.get_full_name', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = AdminUser
        fields = [
            'id', 'username', 'full_name', 'email', 'role', 'phone',
            'department', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
