from rest_framework import permissions, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Booking, HotelInfo, Room
from .serializers import (
    AdminLoginSerializer,
    BookingAdminUpdateSerializer,
    BookingSerializer,
    HotelInfoSerializer,
    RoomSerializer,
    RoomTypeSummarySerializer,
)


class RoomViewSet(viewsets.ModelViewSet):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]


class RoomTypeListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        summaries = []
        for room_type, _ in Room.ROOM_TYPE_CHOICES:
            rooms = Room.objects.filter(room_type=room_type, is_active=True)
            if not rooms.exists():
                continue
            first = rooms.first()
            summaries.append({
                'room_type': room_type,
                'price_per_night': first.price_per_night,
                'price_per_hour': first.price_per_hour,
                'extra_bed_price': first.extra_bed_price,
                'amenities': first.amenities,
                'description': first.description,
                'photo_url': first.photo_url,
                'total_rooms': rooms.count(),
                'available_rooms': rooms.exclude(bookings__status='confirmed').count(),
            })
        serializer = RoomTypeSummarySerializer(summaries, many=True)
        return Response(serializer.data)


class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.all()

    def get_serializer_class(self):
        if self.action == 'create':
            return BookingSerializer
        return BookingAdminUpdateSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]


class HotelInfoView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]

    def get(self, request):
        return Response(HotelInfoSerializer(HotelInfo.load()).data)

    def put(self, request):
        info = HotelInfo.load()
        serializer = HotelInfoSerializer(info, data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class AdminLoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = AdminLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key, 'username': user.username}, status=status.HTTP_200_OK)
