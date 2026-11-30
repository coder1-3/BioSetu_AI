from django.core.management.base import BaseCommand
from api.models import Farmer, Driver, WasteListing, Trip, BioSlurryOrder
from api.utils import compute_optimized_route


class Command(BaseCommand):
    help = 'Seeds F1 Adas, F2 Vasad, F3 Mogar farms, demo farmer/driver accounts, and initial trip.'

    def handle(self, *args, **kwargs):
        Trip.objects.all().delete()
        WasteListing.objects.all().delete()
        BioSlurryOrder.objects.all().delete()
        Driver.objects.all().delete()
        Farmer.objects.all().delete()

        farmer = Farmer.objects.create(
            farmer_code='F1',
            name='Rameshbhai Patel',
            village='Adas, Anand',
            mobile='9825011223',
            password='farmer123',
            lat=22.4850,
            lng=73.0250,
        )
        driver = Driver.objects.create(
            driver_code='driver-1',
            name='Vikrambhai Solanki',
            mobile='9879044556',
            password='driver123',
            vehicle_no='GJ-06-AT-4812',
            vehicle_type='GJ-06 Mini-Truck (Tata Ace)',
            hub='Anand APMC Aggregation Hub',
        )

        seed_farms = [
            {"id": "F1", "name": "Adas Farm (Rameshbhai)", "lat": 22.4850, "lng": 73.0250, "tonnes": 1.0},
            {"id": "F2", "name": "Vasad Farm (Sureshbhai)", "lat": 22.4620, "lng": 73.0580, "tonnes": 1.0},
            {"id": "F3", "name": "Mogar Farm (Maheshbhai)", "lat": 22.5180, "lng": 72.9920, "tonnes": 1.0},
        ]

        for f in seed_farms:
            WasteListing.objects.create(
                listing_code=f["id"],
                name=f["name"],
                farmer=farmer,
                waste_tonnes=f["tonnes"],
                moisture="Good",
                payout=1000.0,
                lat=f["lat"],
                lng=f["lng"],
                status="pooled",
                otp="1234",
            )

        route = compute_optimized_route(seed_farms)
        Trip.objects.create(
            trip_code="TRP-101",
            driver=driver,
            farms_data=route["farms"],
            total_load=3.0,
            total_distance_km=route["totalDistanceKm"] or 18.0,
            estimated_time_min=route["estimatedTimeMin"] or 54,
            driver_earnings=1650.0,
            payout_breakdown={
                "totalPayout": 5400,
                "farmers": 3000,
                "farmerCount": 3,
                "perFarmer": 1000,
                "driver": 1650,
                "platform": 750,
            },
            status="pending",
        )

        BioSlurryOrder.objects.create(
            order_code="SLR-101",
            farmer=farmer,
            farmer_code="F1",
            bags=5,
            unit_price=150.0,
            total_price=750.0,
        )

        self.stdout.write(self.style.SUCCESS("Seeded F1 Adas, F2 Vasad, F3 Mogar + demo logins successfully!"))
