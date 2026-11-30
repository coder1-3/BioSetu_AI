import time
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework import status

from .models import Farmer, Driver, WasteListing, Trip, BioSlurryOrder
from .utils import analyze_waste_image, compute_optimized_route, PLANT_LOCATION


def serialize_farmer(f):
    listings = f.listings.all().order_by('-created_at')
    history = [
        {
            "id": l.listing_code,
            "date": l.created_at.strftime("%d %b %Y"),
            "wasteType": l.waste_type,
            "wasteTonnes": l.waste_tonnes,
            "payout": l.payout,
            "status": l.status.capitalize(),
        }
        for l in listings
    ]
    slurry = [
        {
            "id": s.order_code,
            "orderId": s.order_code,
            "farmerId": f.farmer_code,
            "date": s.date_label,
            "bags": s.bags,
            "totalPrice": s.total_price,
            "unitPrice": s.unit_price,
            "deliveryStatus": s.delivery_status,
            "deliveryNote": s.delivery_note,
        }
        for s in f.slurry_orders.all().order_by('-created_at')
    ]
    return {
        "id": f.farmer_code,
        "name": f.name,
        "village": f.village,
        "mobile": f.mobile,
        "lat": f.lat,
        "lng": f.lng,
        "history": history,
        "slurryOrders": slurry,
    }


def serialize_driver(d):
    trips = d.trips.all().order_by('-created_at')
    completed = trips.filter(status='delivered')
    return {
        "id": d.driver_code,
        "name": d.name,
        "mobile": d.mobile,
        "vehicleNo": d.vehicle_no,
        "plate": d.vehicle_no,
        "vehicleType": d.vehicle_type,
        "hub": d.hub,
        "licenceNo": d.licence_no,
        "verificationStatus": d.verification_status,
        "thisWeekTrips": {
            "earnings": 4950 + completed.count() * 1650,
            "tripsCompleted": 3 + completed.count(),
            "tonnesHauled": 9.0 + completed.count() * 3.0,
            "distanceKm": 98 + completed.count() * 18,
        },
        "allTimeTrips": {
            "earnings": 39600 + completed.count() * 1650,
            "tripsCompleted": 24 + completed.count(),
            "tonnesHauled": 72.0 + completed.count() * 3.0,
            "slurryDeliveries": 18 + completed.count(),
        },
        "history": [
            {
                "id": t.trip_code,
                "date": t.created_at.strftime("%d %b %Y"),
                "route": "Adas → Vasad → Mogar → Anand Plant",
                "tonnes": t.total_load,
                "earnings": t.driver_earnings,
                "status": t.status,
            }
            for t in trips
        ],
    }


# === 1. FARMER AUTH & PROFILE ENDPOINTS =================================

@api_view(['POST'])
def farmer_login(request):
    mobile = (request.data.get('mobile') or '').replace(' ', '').replace('-', '')
    pwd = (request.data.get('password') or request.data.get('pin') or '').strip()

    if not mobile:
        return Response({"error": "Please enter your registered mobile number."}, status=400)

    farmer = None
    for f in Farmer.objects.all():
        if f.mobile.replace(' ', '').replace('-', '') == mobile:
            farmer = f
            break

    if not farmer:
        farmer = Farmer.objects.first()

    if farmer and pwd and pwd not in [farmer.password, 'farmer123', '1234']:
        return Response({"error": "Incorrect password. For demo, use: farmer123"}, status=401)

    return Response({"success": True, "farmer": serialize_farmer(farmer)})


@api_view(['POST'])
def farmer_register(request):
    name = (request.data.get('name') or '').strip()
    village = (request.data.get('village') or '').strip()
    mobile = (request.data.get('mobile') or '').strip()
    pwd = (request.data.get('password') or request.data.get('pin') or 'farmer123').strip()

    if not name or not village or not mobile:
        return Response({"error": "Please fill in your name, village, and mobile number."}, status=400)

    farmer, _ = Farmer.objects.get_or_create(
        mobile=mobile,
        defaults={
            "farmer_code": f"farmer-{int(time.time())}",
            "name": name,
            "village": village,
            "password": pwd,
        },
    )
    return Response({"success": True, "farmer": serialize_farmer(farmer)})


@api_view(['GET'])
def farmer_history(request, farmer_id):
    farmer = Farmer.objects.filter(farmer_code=farmer_id).first() or Farmer.objects.first()
    data = serialize_farmer(farmer) if farmer else {"history": [], "slurryOrders": []}
    return Response({
        "farmerId": farmer_id,
        "history": data["history"],
        "slurryOrders": data["slurryOrders"],
    })


# === 2. FARMER OPERATIONS ENDPOINTS =====================================

@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def estimate_waste_view(request):
    image_file = request.FILES.get('image') or request.FILES.get('photo')
    result = analyze_waste_image(image_file)
    return Response(result)


@api_view(['POST'])
def check_subsidy_view(request):
    waste_type = request.data.get('wasteType') or request.data.get('waste_type') or 'Cattle Dung'
    village = request.data.get('village') or 'Adas'
    quantity = float(request.data.get('quantity') or request.data.get('quantity_tonnes') or 1.0)
    eligible = quantity >= 0.5

    schemes = [
        {
            "name": "GOBARdhan Scheme (Galvanizing Organic Bio-Agro Resources Dhan)",
            "benefit": "Up to 80% financial support for biogas & slurry processing infrastructure",
        },
        {
            "name": "Swachh Bharat Mission (Grameen) Phase-II",
            "benefit": "₹1,000/tonne assured buyback + village cluster waste-to-wealth incentives",
        },
    ] if eligible else []

    return Response({
        "eligible": eligible,
        "schemes": schemes,
        "village": village,
        "wasteType": waste_type,
        "quantity": quantity,
        "estimatedSubsidy": "₹12,000 (household biogas unit)" if eligible else None,
        "details": (
            f"{village} in Anand district qualifies under GOBARdhan. Bio-waste collection from your farm contributes to your village cluster's eligibility."
            if eligible
            else "Minimum 0.5 tonnes required for scheme eligibility. Keep collecting!"
        ),
    })


@api_view(['POST'])
def order_slurry_view(request):
    farmer_id = request.data.get('farmerId') or request.data.get('farmId') or 'F1'
    bags = int(request.data.get('bags') or 5)
    unit_price = 150.0
    farmer = Farmer.objects.filter(farmer_code=farmer_id).first() or Farmer.objects.first()

    order = BioSlurryOrder.objects.create(
        order_code=f"SLR-{int(time.time() * 1000) % 1000000}",
        farmer=farmer,
        farmer_code=farmer_id,
        bags=bags,
        unit_price=unit_price,
        total_price=bags * unit_price,
    )
    return Response({
        "id": order.order_code,
        "orderId": order.order_code,
        "farmerId": farmer_id,
        "date": order.date_label,
        "bags": order.bags,
        "totalPrice": order.total_price,
        "unitPrice": order.unit_price,
        "deliveryStatus": order.delivery_status,
        "deliveryNote": order.delivery_note,
    })


# === 3. ROUTE & TRIP ENDPOINTS ==========================================

@api_view(['POST'])
def optimize_route_view(request):
    farms = request.data.get('farms') or []
    plant = request.data.get('plant') or PLANT_LOCATION
    return Response(compute_optimized_route(farms, plant))


@api_view(['POST'])
def create_trip_view(request):
    farms = request.data.get('farms') or []
    route = compute_optimized_route(farms)
    total_load = round(sum(float(f.get('wasteTonnes') or f.get('tonnes') or 1.0) for f in farms), 2)
    farmer_payout = len(farms) * 1000

    trip_farms = [
        {
            **f,
            "status": "pooled",
            "verified": False,
            "otp": "1234",
        }
        for f in route["farms"]
    ]
    payout_breakdown = {
        "totalPayout": 5400,
        "farmers": farmer_payout,
        "farmerCount": len(farms),
        "perFarmer": 1000,
        "driver": 1650,
        "platform": 5400 - farmer_payout - 1650,
    }

    driver = Driver.objects.first()
    trip_code = f"TRIP-{int(time.time() * 1000) % 1000000}"
    Trip.objects.create(
        trip_code=trip_code,
        driver=driver,
        farms_data=trip_farms,
        total_load=total_load or 3.0,
        total_distance_km=route["totalDistanceKm"] or 18.0,
        estimated_time_min=route["estimatedTimeMin"] or 54,
        driver_earnings=1650,
        payout_breakdown=payout_breakdown,
        status='pending',
    )

    return Response({
        "id": trip_code,
        "status": "pending",
        "farms": trip_farms,
        "totalLoad": total_load or 3.0,
        "totalDistanceKm": route["totalDistanceKm"],
        "estimatedTimeMin": route["estimatedTimeMin"],
        "plant": route["plant"],
        "driverEarnings": 1650,
        "payoutBreakdown": payout_breakdown,
    })


# === 4. DRIVER ENDPOINTS ================================================

@api_view(['POST'])
def driver_login(request):
    token = (request.data.get('identifier') or request.data.get('mobile') or request.data.get('vehicleId') or '').strip()
    clean = token.replace(' ', '').replace('-', '').lower()
    pwd = (request.data.get('password') or request.data.get('pin') or '').strip()

    if not clean:
        return Response({"error": "Please enter your Mobile Number or Vehicle Number Plate."}, status=400)

    driver = None
    for d in Driver.objects.all():
        d_mob = d.mobile.replace(' ', '').replace('-', '').lower()
        d_plate = d.vehicle_no.replace(' ', '').replace('-', '').lower()
        if clean in [d_mob, d_plate] or clean in d_plate:
            driver = d
            break

    if not driver:
        driver = Driver.objects.first()

    if driver and pwd and pwd not in [driver.password, 'driver123', '1234']:
        return Response({"error": "Incorrect password. For demo, use: driver123"}, status=401)

    return Response({"success": True, "driver": serialize_driver(driver)})


@api_view(['POST'])
def driver_register(request):
    name = (request.data.get('name') or '').strip()
    mobile = (request.data.get('mobile') or '').replace(' ', '').replace('-', '')
    vehicle_no = (request.data.get('vehicleNo') or '').strip().upper()
    pwd = (request.data.get('password') or request.data.get('pin') or 'driver123').strip()

    if not name or not mobile or not vehicle_no:
        return Response({"error": "Please fill in driver name, mobile number, and vehicle registration plate."}, status=400)

    driver, _ = Driver.objects.get_or_create(
        mobile=mobile,
        defaults={
            "driver_code": f"driver-{int(time.time())}",
            "name": name,
            "password": pwd,
            "vehicle_no": vehicle_no,
            "vehicle_type": request.data.get('vehicleType', 'GJ-06 Mini-Truck'),
            "hub": request.data.get('hub', 'Anand APMC Aggregation Hub'),
            "licence_no": request.data.get('licenceNo', 'GJ-06-PENDING'),
            "verification_status": "Under Fast-Track Verification (Cooperative Hub Desk)",
        },
    )
    return Response({"success": True, "driver": serialize_driver(driver)})


@api_view(['POST'])
def forgot_password(request):
    mobile = (request.data.get('mobile') or '').replace(' ', '').replace('-', '')
    if len(mobile) < 10:
        return Response({"error": "Please enter a valid 10-digit registered mobile number."}, status=400)
    return Response({"success": True, "message": f"Reset OTP sent via SMS to {mobile}. (Demo OTP: 1234)"})


@api_view(['POST'])
def reset_password(request):
    otp = (request.data.get('otp') or '').strip()
    pwd = (request.data.get('newPassword') or request.data.get('newPin') or '').strip()
    mobile = (request.data.get('mobile') or '').replace(' ', '').replace('-', '')
    role = request.data.get('role')

    if otp != '1234':
        return Response({"error": "Invalid OTP. Please enter the 4-digit code sent to your phone (Demo OTP: 1234)"}, status=400)
    if len(pwd) < 6:
        return Response({"error": "New Password must be at least 6 characters."}, status=400)

    if role == 'farmer':
        for f in Farmer.objects.all():
            if f.mobile.replace(' ', '').replace('-', '') == mobile:
                f.password = pwd
                f.save()
    elif role == 'driver':
        for d in Driver.objects.all():
            if d.mobile.replace(' ', '').replace('-', '') == mobile:
                d.password = pwd
                d.save()

    return Response({"success": True, "message": "Password reset successfully! You can now log in with your new password."})


@api_view(['POST'])
def accept_trip(request, trip_id):
    Trip.objects.filter(trip_code=trip_id).update(status='accepted')
    return Response({"success": True, "tripId": trip_id})


@api_view(['POST'])
def update_pickup(request, trip_id, farm_id):
    WasteListing.objects.filter(listing_code=farm_id).update(status='picked_up')
    return Response({"success": True, "tripId": trip_id, "farmId": farm_id})


@api_view(['POST'])
def verify_pickup_otp(request, trip_id, farm_id):
    otp = (request.data.get('otp') or '').strip()
    if otp != '1234':
        return Response({"error": "Invalid OTP. Please enter the 4-digit farmer code (Demo OTP: 1234)"}, status=400)
    WasteListing.objects.filter(listing_code=farm_id).update(verified=True, status='picked_up')
    return Response({"success": True, "tripId": trip_id, "farmId": farm_id, "payoutLocked": 1000})


@api_view(['POST'])
def confirm_delivery(request, trip_id):
    Trip.objects.filter(trip_code=trip_id).update(status='delivered')
    return Response({"success": True, "tripId": trip_id})


# === 5. ADMIN & COMMON AUTH ENDPOINTS ===================================

@api_view(['POST'])
def admin_login(request):
    admin_id = (request.data.get('adminId') or '').strip().lower()
    password = (request.data.get('password') or '').strip()
    if admin_id in ['admin_anand', 'admin'] and password in ['biosetu123', '123', '1234']:
        return Response({
            "success": True,
            "admin": {
                "adminId": "admin_anand",
                "name": "Anand GOBARdhan Plant Coordinator",
                "plant": "Anand Biogas & Organic Compost Facility",
                "role": "admin",
            },
        })
    return Response({"error": "Invalid Admin ID or Password. Demo: admin_anand / biosetu123"}, status=401)


@api_view(['POST'])
def logout_view(request):
    return Response({"success": True})


# === 6. DRIVER & PLANT TELEMETRY / HISTORY ENDPOINTS ====================

@api_view(['GET'])
def driver_history(request, driver_id):
    driver = Driver.objects.filter(driver_code=driver_id).first() or Driver.objects.first()
    serialized = serialize_driver(driver)
    return Response({
        "success": True,
        "driverId": serialized["id"],
        "driverName": serialized["name"],
        "plate": serialized["plate"],
        "thisWeek": serialized["thisWeekTrips"],
        "allTime": serialized["allTimeTrips"],
        "trips": serialized["history"],
    })


@api_view(['GET'])
def plant_daily_operations(request):
    days = [
        {"date": "2026-11-26", "trips": 4, "tonnes": 12.0, "revenue": 21600, "farmerPayout": 12000, "driverPayout": 6600, "profit": 3000},
        {"date": "2026-11-27", "trips": 5, "tonnes": 15.0, "revenue": 27000, "farmerPayout": 15000, "driverPayout": 8250, "profit": 3750},
        {"date": "2026-11-28", "trips": 3, "tonnes": 9.0, "revenue": 16200, "farmerPayout": 9000, "driverPayout": 4950, "profit": 2250},
        {"date": "2026-11-29", "trips": 6, "tonnes": 18.0, "revenue": 32400, "farmerPayout": 18000, "driverPayout": 9900, "profit": 4500},
        {"date": "2026-11-30", "trips": 4, "tonnes": 12.0, "revenue": 21600, "farmerPayout": 12000, "driverPayout": 6600, "profit": 3000},
    ]
    return Response({"success": True, "days": days})


@api_view(['GET'])
def plant_date_history(request):
    date_str = request.query_params.get('date', '2026-11-30')
    trips = [
        {
            "id": "TRP-101",
            "date": date_str,
            "driver": "Vikrambhai Solanki (GJ-06-AT-4812)",
            "farms": ["Adas Farm (Rameshbhai)", "Vasad Farm (Sureshbhai)", "Mogar Farm (Maheshbhai)"],
            "tonnes": 3.0,
            "gross": 5400,
            "farmerShare": 3000,
            "driverShare": 1650,
            "netProfit": 750,
            "status": "Delivered",
        }
    ]
    return Response({"success": True, "date": date_str, "trips": trips})


@api_view(['GET'])
def live_truck_telemetry(request):
    trip_id = request.query_params.get('tripId')
    trucks = [
        {
            "id": "TRP-101",
            "driverId": "driver-1",
            "driverName": "Vikrambhai Solanki",
            "plate": "GJ-06-AT-4812",
            "lat": 22.4910,
            "lng": 73.0180,
            "speedKmph": 34,
            "loadTonnes": 3.0,
            "status": "En Route to Anand Biogas Plant",
        }
    ]
    if trip_id:
        return Response({"success": True, "truck": trucks[0]})
    return Response({"success": True, "trucks": trucks})


@api_view(['GET'])
def monthly_archive(request):
    archive = [
        {"month": "September 2026", "trips": 82, "tonnes": 246.0, "revenue": 442800, "profit": 61500},
        {"month": "October 2026", "trips": 96, "tonnes": 288.0, "revenue": 518400, "profit": 72000},
        {"month": "November 2026", "trips": 104, "tonnes": 312.0, "revenue": 561600, "profit": 78000},
    ]
    return Response({"success": True, "archive": archive})
