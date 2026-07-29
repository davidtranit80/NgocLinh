from django.contrib.auth import authenticate
from rest_framework import serializers

from .models import Booking, HotelInfo, Room


class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = [
            'id', 'room_number', 'room_type', 'price_per_night', 'price_per_hour',
            'extra_bed_price', 'amenities', 'description', 'photo_url', 'is_active',
        ]


class RoomTypeSummarySerializer(serializers.Serializer):
    room_type = serializers.CharField()
    price_per_night = serializers.DecimalField(max_digits=10, decimal_places=0)
    price_per_hour = serializers.DecimalField(max_digits=10, decimal_places=0)
    extra_bed_price = serializers.DecimalField(max_digits=10, decimal_places=0, allow_null=True)
    amenities = serializers.CharField()
    description = serializers.CharField()
    photo_url = serializers.CharField()
    total_rooms = serializers.IntegerField()
    available_rooms = serializers.IntegerField()


class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = [
            'id', 'guest_name', 'guest_phone', 'guest_email', 'room_type', 'stay_type',
            'start_datetime', 'end_datetime', 'extra_bed', 'guest_count', 'status',
            'assigned_room', 'payment_status', 'notes', 'created_at', 'updated_at',
        ]
        read_only_fields = ['status', 'assigned_room', 'payment_status', 'created_at', 'updated_at']


class BookingAdminUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = [
            'id', 'guest_name', 'guest_phone', 'guest_email', 'room_type', 'stay_type',
            'start_datetime', 'end_datetime', 'extra_bed', 'guest_count', 'status',
            'assigned_room', 'payment_status', 'notes', 'created_at', 'updated_at',
        ]
        read_only_fields = ['created_at', 'updated_at']


class HotelInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = HotelInfo
        fields = ['name', 'address', 'phone', 'email', 'description', 'checkin_time', 'checkout_time']


class AdminLoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(username=attrs['username'], password=attrs['password'])
        if not user or not user.is_staff:
            raise serializers.ValidationError('Invalid credentials.')
        attrs['user'] = user
        return attrs
