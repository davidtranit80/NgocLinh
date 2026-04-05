"""
URL configuration for the API
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

# Create router and register viewsets
router = DefaultRouter()
router.register(r'hotels', views.HotelViewSet, basename='hotel')
router.register(r'amenities', views.AmenityViewSet, basename='amenity')
router.register(r'rooms', views.RoomViewSet, basename='room')
router.register(r'guests', views.GuestViewSet, basename='guest')
router.register(r'bookings', views.BookingViewSet, basename='booking')
router.register(r'reviews', views.ReviewViewSet, basename='review')
router.register(r'room-service', views.RoomServiceRequestViewSet, basename='room-service')
router.register(r'exchange-rates', views.ExchangeRateViewSet, basename='exchange-rate')
router.register(r'pricing-rules', views.PricingRuleViewSet, basename='pricing-rule')
router.register(r'notification-preferences', views.NotificationPreferenceViewSet, basename='notification-preference')

app_name = 'api'

urlpatterns = [
    path('', include(router.urls)),
    path('admin/login/', views.admin_login, name='admin-login'),
]

