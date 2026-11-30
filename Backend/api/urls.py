from django.urls import path
from . import views

urlpatterns = [
    # Farmer Auth & History
    path('farmer/login', views.farmer_login),
    path('farmer/register', views.farmer_register),
    path('farmer/<str:farmer_id>/history', views.farmer_history),

    # Farmer Operations
    path('estimate-waste', views.estimate_waste_view),
    path('detect-ai', views.detect_ai_view),
    path('reconstruct-3d', views.reconstruct_3d_view),
    path('measure-video', views.measure_video_view),
    path('check-subsidy', views.check_subsidy_view),
    path('order-slurry', views.order_slurry_view),

    # Route & Trip Pooling
    path('optimize-route', views.optimize_route_view),
    path('create-trip', views.create_trip_view),

    # Driver Auth & Trip Lifecycle
    path('driver/login', views.driver_login),
    path('driver/register', views.driver_register),
    path('driver/<str:driver_id>/history', views.driver_history),
    path('trips/<str:trip_id>/accept', views.accept_trip),
    path('trips/<str:trip_id>/pickup/<str:farm_id>', views.update_pickup),
    path('trips/<str:trip_id>/pickup/<str:farm_id>/verify-otp', views.verify_pickup_otp),
    path('trips/<str:trip_id>/deliver', views.confirm_delivery),

    # Common Auth & Admin
    path('auth/forgot-password', views.forgot_password),
    path('auth/reset-password', views.reset_password),
    path('auth/logout', views.logout_view),
    path('admin/login', views.admin_login),

    # Plant Operations & Telemetry
    path('plant/daily-operations', views.plant_daily_operations),
    path('plant/history', views.plant_date_history),
    path('plant/monthly-archive', views.monthly_archive),
    path('telemetry/trucks', views.live_truck_telemetry),
]
