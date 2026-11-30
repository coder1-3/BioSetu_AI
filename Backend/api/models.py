from django.db import models
from django.utils import timezone


class Farmer(models.Model):
    farmer_code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=120)
    village = models.CharField(max_length=120, default='Adas, Anand')
    mobile = models.CharField(max_length=25, unique=True)
    password = models.CharField(max_length=128, default='farmer123')
    lat = models.FloatField(default=22.4850)
    lng = models.FloatField(default=73.0250)

    def __str__(self):
        return f"{self.name} ({self.village})"


class Driver(models.Model):
    driver_code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=120)
    mobile = models.CharField(max_length=25, unique=True)
    password = models.CharField(max_length=128, default='driver123')
    vehicle_no = models.CharField(max_length=40, unique=True)
    vehicle_type = models.CharField(max_length=80, default='GJ-06 Mini-Truck')
    hub = models.CharField(max_length=120, default='Anand APMC Aggregation Hub')
    licence_no = models.CharField(max_length=60, default='GJ-06-2021004589')
    verification_status = models.CharField(max_length=120, default='Verified Active')

    def __str__(self):
        return f"{self.name} ({self.vehicle_no})"


class WasteListing(models.Model):
    listing_code = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=150)
    farmer = models.ForeignKey(Farmer, on_delete=models.SET_NULL, null=True, blank=True, related_name='listings')
    waste_type = models.CharField(max_length=80, default='Cattle Dung & Crop Residue')
    waste_tonnes = models.FloatField(default=1.0)
    moisture = models.CharField(max_length=60, default='Good')
    payout = models.FloatField(default=1000.0)
    lat = models.FloatField()
    lng = models.FloatField()
    status = models.CharField(max_length=30, default='pending')  # pending, pooled, picked_up, delivered
    otp = models.CharField(max_length=10, default='1234')
    verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"{self.listing_code} - {self.name} ({self.waste_tonnes}T)"


class Trip(models.Model):
    trip_code = models.CharField(max_length=40, unique=True)
    driver = models.ForeignKey(Driver, on_delete=models.SET_NULL, null=True, blank=True, related_name='trips')
    farms_data = models.JSONField(default=list)
    total_load = models.FloatField(default=3.0)
    total_distance_km = models.FloatField(default=18.0)
    estimated_time_min = models.IntegerField(default=54)
    driver_earnings = models.FloatField(default=1650.0)
    payout_breakdown = models.JSONField(default=dict)
    status = models.CharField(max_length=30, default='pending')  # pending -> accepted -> inProgress -> delivered
    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"{self.trip_code} [{self.status}]"


class BioSlurryOrder(models.Model):
    order_code = models.CharField(max_length=40, unique=True)
    farmer = models.ForeignKey(Farmer, on_delete=models.SET_NULL, null=True, blank=True, related_name='slurry_orders')
    farmer_code = models.CharField(max_length=50, default='F1')
    date_label = models.CharField(max_length=40, default='Today')
    bags = models.IntegerField(default=5)
    unit_price = models.FloatField(default=150.0)
    total_price = models.FloatField(default=750.0)
    delivery_status = models.CharField(max_length=80, default='Scheduled for Return Trip')
    delivery_note = models.CharField(
        max_length=255,
        default='Will arrive with the next mini-truck returning from the biogas plant.',
    )
    created_at = models.DateTimeField(default=timezone.now)
