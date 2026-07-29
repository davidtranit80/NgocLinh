from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import AdminLoginView, BookingViewSet, HotelInfoView, RoomTypeListView, RoomViewSet

router = DefaultRouter()
router.register('rooms', RoomViewSet, basename='room')
router.register('bookings', BookingViewSet, basename='booking')

urlpatterns = [
    path('room-types/', RoomTypeListView.as_view(), name='room-types'),
    path('hotel-info/', HotelInfoView.as_view(), name='hotel-info'),
    path('auth/login/', AdminLoginView.as_view(), name='admin-login'),
    path('', include(router.urls)),
]
