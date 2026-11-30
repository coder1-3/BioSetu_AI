from rest_framework import serializers
from .models import UserProfile, WasteListing, Trip, BioSlurryOrder, SubsidyApplication


class UserProfileSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='user_code', read_only=True)

    class Meta:
        model = UserProfile
        fields = [
            'id', 'user_code', 'name', 'username', 'phone',
            'role', 'village', 'lat', 'lng', 'vehicle_number', 'cattle_count'
        ]


class WasteListingSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='listing_code', read_only=True)
    name = serializers.CharField(source='farm_name', read_only=True)
    farmer_name = serializers.SerializerMethodField()

    class Meta:
        model = WasteListing
        fields = [
            'id', 'listing_code', 'name', 'farm_name', 'farmer_name',
            'waste_type', 'tonnes', 'moisture_percent', 'moisture_status',
            'payout_amount', 'lat', 'lng', 'photo', 'status', 'created_at'
        ]

    def get_farmer_name(self, obj):
        return obj.farmer.name if obj.farmer else obj.farm_name


class TripSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='trip_code', read_only=True)
    driver_name = serializers.SerializerMethodField()
    farms = WasteListingSerializer(source='listings', many=True, read_only=True)

    class Meta:
        model = Trip
        fields = [
            'id', 'trip_code', 'driver_name', 'farms', 'total_tonnes',
            'total_distance_km', 'optimized_route', 'google_maps_url',
            'plant_name', 'plant_lat', 'plant_lng',
            'gross_b2b_value', 'farmer_payout_total', 'driver_payout', 'platform_margin',
            'checklist', 'status', 'created_at', 'delivered_at'
        ]

    def get_driver_name(self, obj):
        return obj.driver.name if obj.driver else 'Unassigned'


class BioSlurryOrderSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='order_code', read_only=True)

    class Meta:
        model = BioSlurryOrder
        fields = [
            'id', 'order_code', 'farmer_name', 'quantity_kg',
            'rate_per_kg', 'total_amount', 'delivery_village', 'status', 'created_at'
        ]


class SubsidyApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubsidyApplication
        fields = '__all__'
