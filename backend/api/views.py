"""
Views and ViewSets for the Hotel Booking API
"""
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.utils import timezone
from django.db.models import Q
from datetime import datetime, timedelta

from .models import (
    Hotel, Room, Amenity, Guest, Booking, Review, RoomServiceRequest,
    ExchangeRate, PricingRule, NotificationPreference, AdminUser
)
from .serializers import (
    HotelSerializer, RoomSerializer, AmenitySerializer, GuestSerializer,
    BookingSerializer, BookingCreateSerializer, BookingUpdateSerializer,
    ReviewSerializer, RoomServiceRequestSerializer, ExchangeRateSerializer,
    PricingRuleSerializer, AdminUserSerializer, GuestDetailSerializer,
    NotificationPreferenceSerializer
)



# =======================
# PERMISSIONS
# =======================
class IsAdminUser(permissions.BasePermission):
    """Check if user is admin"""
    def has_permission(self, request, view):
        return request.user and request.user.is_staff


class IsOwnerOrAdmin(permissions.BasePermission):
    """Check if user owns the object or is admin"""
    def has_object_permission(self, request, view, obj):
        return obj.guest.email == request.query_params.get('email') or request.user.is_staff


# =======================
# BASIC VIEWSETS
# =======================
class HotelViewSet(viewsets.ReadOnlyModelViewSet):
    """Hotel information"""
    queryset = Hotel.objects.all()
    serializer_class = HotelSerializer


class AmenityViewSet(viewsets.ReadOnlyModelViewSet):
    """Room amenities"""
    queryset = Amenity.objects.all()
    serializer_class = AmenitySerializer


# =======================
# ROOM VIEWSET
# =======================
class RoomViewSet(viewsets.ModelViewSet):
    """Room management"""
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['room_number', 'room_type', 'description']
    ordering_fields = ['price_base', 'room_number']
    ordering = ['floor', 'room_number']

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.AllowAny()]
        return [IsAdminUser()]

    @action(detail=False, methods=['get'])
    def availability(self, request):
        """Check room availability"""
        check_in = request.query_params.get('check_in')
        check_out = request.query_params.get('check_out')
        room_type = request.query_params.get('room_type')

        if not check_in or not check_out:
            return Response(
                {'error': 'check_in and check_out parameters required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            check_in_date = datetime.strptime(check_in, '%Y-%m-%d').date()
            check_out_date = datetime.strptime(check_out, '%Y-%m-%d').date()
        except ValueError:
            return Response(
                {'error': 'Invalid date format. Use YYYY-MM-DD'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Find bookings in date range
        conflicting_bookings = Booking.objects.filter(
            Q(check_in_date__lt=check_out_date) & Q(check_out_date__gt=check_in_date),
            status__in=['confirmed', 'checked_in']
        )

        # Get available rooms
        unavailable_rooms = Room.objects.filter(
            bookings__in=conflicting_bookings
        ).distinct()

        queryset = Room.objects.exclude(id__in=unavailable_rooms).filter(is_available=True)

        if room_type:
            queryset = queryset.filter(room_type=room_type)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


# =======================
# GUEST VIEWSET
# =======================
class GuestViewSet(viewsets.ModelViewSet):
    """Guest management"""
    queryset = Guest.objects.all()
    serializer_class = GuestSerializer
    filter_backends = [SearchFilter]
    search_fields = ['name', 'email', 'phone']
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=['post'])
    def register(self, request):
        """Register or update guest"""
        email = request.data.get('email')
        name = request.data.get('name')
        phone = request.data.get('phone')
        language_preference = request.data.get('language_preference', 'en')

        if not email or not name or not phone:
            return Response(
                {'error': 'email, name, and phone are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        guest, created = Guest.objects.get_or_create(
            email=email,
            defaults={
                'name': name,
                'phone': phone,
                'language_preference': language_preference,
                'account_created': True
            }
        )

        if not created:
            guest.name = name
            guest.phone = phone
            guest.language_preference = language_preference
            guest.save()

        # Create notification preference if doesn't exist
        NotificationPreference.objects.get_or_create(guest=guest)

        serializer = GuestDetailSerializer(guest)
        return Response(serializer.data, status=status.HTTP_200_OK if not created else status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'])
    def profile(self, request):
        """Get guest profile by email"""
        email = request.query_params.get('email')
        if not email:
            return Response(
                {'error': 'email parameter required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            guest = Guest.objects.get(email=email)
            serializer = GuestDetailSerializer(guest)
            return Response(serializer.data)
        except Guest.DoesNotExist:
            return Response(
                {'error': 'Guest not found'},
                status=status.HTTP_404_NOT_FOUND
            )


# =======================
# BOOKING VIEWSET
# =======================
class BookingViewSet(viewsets.ModelViewSet):
    """Booking management"""
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['confirmation_number', 'guest__email', 'guest__name']
    ordering_fields = ['check_in_date', 'created_at']
    ordering = ['-created_at']
    permission_classes = [permissions.AllowAny]

    def get_serializer_class(self):
        if self.action == 'create':
            return BookingCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return BookingUpdateSerializer
        return BookingSerializer

    @action(detail=True, methods=['put'], permission_classes=[IsAdminUser])
    def update_status(self, request, pk=None):
        """Update booking status (admin only)"""
        booking = self.get_object()
        new_status = request.data.get('status')

        if new_status not in dict(Booking.BOOKING_STATUS_CHOICES):
            return Response(
                {'error': 'Invalid status'},
                status=status.HTTP_400_BAD_REQUEST
            )

        booking.status = new_status
        if new_status == 'checked_out':
            booking.completed_at = timezone.now()
        booking.save()

        return Response(BookingSerializer(booking).data)

    @action(detail=False, methods=['get'])
    def by_email(self, request):
        """Get bookings by guest email"""
        email = request.query_params.get('email')
        if not email:
            return Response(
                {'error': 'email parameter required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        bookings = Booking.objects.filter(guest__email=email)
        serializer = self.get_serializer(bookings, many=True)
        return Response(serializer.data)


# =======================
# REVIEW VIEWSET
# =======================
class ReviewViewSet(viewsets.ModelViewSet):
    """Review management"""
    queryset = Review.objects.filter(is_approved=True)
    serializer_class = ReviewSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['guest__name', 'title', 'comment']
    ordering_fields = ['rating', 'created_at']
    ordering = ['-created_at']

    def get_queryset(self):
        if self.request.user and self.request.user.is_staff:
            return Review.objects.all()
        return Review.objects.filter(is_approved=True)

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.AllowAny()]
        return [permissions.AllowAny()]

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def approve(self, request, pk=None):
        """Approve review (admin only)"""
        review = self.get_object()
        review.is_approved = True
        review.save()
        return Response(ReviewSerializer(review).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def reject(self, request, pk=None):
        """Reject/delete review (admin only)"""
        review = self.get_object()
        review.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# =======================
# ROOM SERVICE VIEWSET
# =======================
class RoomServiceRequestViewSet(viewsets.ModelViewSet):
    """Room service request management"""
    queryset = RoomServiceRequest.objects.all()
    serializer_class = RoomServiceRequestSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['booking__confirmation_number', 'booking__guest__name', 'service_type']
    ordering_fields = ['priority', 'created_at', 'status']
    ordering = ['-created_at']
    permission_classes = [permissions.AllowAny]

    @action(detail=True, methods=['put'], permission_classes=[IsAdminUser])
    def update_status(self, request, pk=None):
        """Update request status (admin only)"""
        request_obj = self.get_object()
        new_status = request.data.get('status')

        if new_status not in dict(RoomServiceRequest.REQUEST_STATUS_CHOICES):
            return Response(
                {'error': 'Invalid status'},
                status=status.HTTP_400_BAD_REQUEST
            )

        request_obj.status = new_status
        if new_status == 'completed':
            request_obj.completed_at = timezone.now()
        request_obj.save()

        return Response(RoomServiceRequestSerializer(request_obj).data)


# =======================
# EXCHANGE RATE VIEWSET
# =======================
class ExchangeRateViewSet(viewsets.ModelViewSet):
    """Exchange rate management"""
    queryset = ExchangeRate.objects.all()
    serializer_class = ExchangeRateSerializer

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.AllowAny()]
        return [IsAdminUser()]


# =======================
# PRICING RULE VIEWSET
# =======================
class PricingRuleViewSet(viewsets.ModelViewSet):
    """Pricing rule management"""
    queryset = PricingRule.objects.all()
    serializer_class = PricingRuleSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['room__room_number', 'name', 'rule_type']
    ordering_fields = ['start_date', 'end_date']
    ordering = ['-start_date']

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.AllowAny()]
        return [IsAdminUser()]

    @action(detail=False, methods=['get'])
    def active(self, request):
        """Get active pricing rules for today"""
        today = timezone.now().date()
        rules = PricingRule.objects.filter(
            start_date__lte=today,
            end_date__gte=today
        )
        serializer = self.get_serializer(rules, many=True)
        return Response(serializer.data)


# =======================
# NOTIFICATION PREFERENCE VIEWSET
# =======================
class NotificationPreferenceViewSet(viewsets.ModelViewSet):
    """Notification preference management"""
    queryset = NotificationPreference.objects.all()
    serializer_class = NotificationPreferenceSerializer

    @action(detail=False, methods=['get', 'put'])
    def by_email(self, request):
        """Get or update notification preferences by guest email"""
        email = request.query_params.get('email') or request.data.get('email')
        if not email:
            return Response(
                {'error': 'email parameter required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            guest = Guest.objects.get(email=email)
            pref, created = NotificationPreference.objects.get_or_create(guest=guest)

            if request.method == 'PUT':
                serializer = self.get_serializer(pref, data=request.data, partial=True)
                serializer.is_valid(raise_exception=True)
                serializer.save()

            serializer = self.get_serializer(pref)
            return Response(serializer.data)
        except Guest.DoesNotExist:
            return Response(
                {'error': 'Guest not found'},
                status=status.HTTP_404_NOT_FOUND
            )


# =======================
# ADMIN AUTHENTICATION
# =======================
@api_view(['POST'])
def admin_login(request):
    """
    Admin login endpoint
    POST: {email, password}
    Returns: {token, email, name, role}
    """
    email = request.data.get('email')
    password = request.data.get('password')

    if not email or not password:
        return Response(
            {'detail': 'Email and password required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        # Find admin user by email
        admin_user = AdminUser.objects.get(email=email)
        
        # Verify password
        if not admin_user.check_password(password):
            return Response(
                {'detail': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Generate JWT token
        refresh = RefreshToken()
        refresh['email'] = admin_user.email
        refresh['role'] = admin_user.role

        return Response({
            'token': str(refresh.access_token),
            'refresh': str(refresh),
            'email': admin_user.email,
            'name': admin_user.name,
            'role': admin_user.role,
        })
    except AdminUser.DoesNotExist:
        return Response(
            {'detail': 'Admin user not found'},
            status=status.HTTP_401_UNAUTHORIZED
        )

