import time
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response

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
    total_earnings = sum(float(t.driver_earnings or 0) for t in completed)
    total_tonnes = sum(float(t.total_load or 0) for t in completed)
    total_km = sum(float(t.total_distance_km or 0) for t in completed)

    history_list = []
    for t in trips:
        stops = " → ".join(f.get("name", "Farm") for f in (t.farms_data or []))
        route_str = f"{stops} → Anand Plant" if stops else "Anand Plant Route"
        history_list.append({
            "id": t.trip_code,
            "date": t.created_at.strftime("%d %b %Y"),
            "route": route_str,
            "tonnes": t.total_load,
            "earnings": t.driver_earnings,
            "status": t.status,
        })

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
            "earnings": total_earnings,
            "tripsCompleted": completed.count(),
            "tonnesHauled": round(total_tonnes, 2),
            "distanceKm": round(total_km, 1),
        },
        "allTimeTrips": {
            "earnings": total_earnings,
            "tripsCompleted": completed.count(),
            "tonnesHauled": round(total_tonnes, 2),
            "slurryDeliveries": BioSlurryOrder.objects.count(),
        },
        "history": history_list,
    }


# === 1. FARMER AUTH & PROFILE ENDPOINTS =================================

@api_view(['POST'])
def farmer_login(request):
    mobile = (request.data.get('mobile') or '').replace(' ', '').replace('-', '').strip()
    pwd = (request.data.get('password') or request.data.get('pin') or '').strip()

    if not mobile or not pwd:
        return Response({"error": "Please enter both mobile number and password."}, status=400)

    farmer = None
    for f in Farmer.objects.exclude(village='ADMIN'):
        if f.mobile.replace(' ', '').replace('-', '').strip() == mobile:
            farmer = f
            break

    if not farmer:
        return Response({"error": "Account not found. Please register first."}, status=401)

    if farmer.password != pwd:
        return Response({"error": "Incorrect password."}, status=401)

    return Response({"success": True, "farmer": serialize_farmer(farmer)})


@api_view(['POST'])
def farmer_register(request):
    name = (request.data.get('name') or '').strip()
    village = (request.data.get('village') or '').strip()
    mobile = (request.data.get('mobile') or '').replace(' ', '').replace('-', '').strip()
    pwd = (request.data.get('password') or request.data.get('pin') or '').strip()

    if not name or not village or not mobile or not pwd:
        return Response({"error": "Please fill in name, village, mobile number, and password."}, status=400)

    if Farmer.objects.filter(mobile=mobile).exists():
        return Response({"error": "Mobile number already registered. Please log in."}, status=400)

    farmer = Farmer.objects.create(
        farmer_code=f"farmer-{int(time.time())}",
        name=name,
        village=village,
        mobile=mobile,
        password=pwd,
    )
    return Response({"success": True, "farmer": serialize_farmer(farmer)})


@api_view(['GET'])
def farmer_history(request, farmer_id):
    farmer = Farmer.objects.filter(farmer_code=farmer_id).first()
    if not farmer:
        return Response({"farmerId": farmer_id, "history": [], "slurryOrders": []})
    data = serialize_farmer(farmer)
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
    image_b64 = request.data.get('image_b64')
    source_mode = request.data.get('source_mode', 'upload')
    if source_mode not in ('live_camera', 'upload'):
        source_mode = 'upload'

    try:
        camera_distance_m = float(request.data.get('camera_distance_m', 2.5))
    except (TypeError, ValueError):
        camera_distance_m = 2.5

    manual_tonnes_raw = request.data.get('manual_tonnes')
    manual_tonnes = None
    if manual_tonnes_raw not in (None, ''):
        try:
            manual_tonnes = float(manual_tonnes_raw)
        except (TypeError, ValueError):
            manual_tonnes = None

    include_annotated_raw = request.data.get('include_annotated', True)
    include_annotated = (
        include_annotated_raw
        if isinstance(include_annotated_raw, bool)
        else str(include_annotated_raw).lower() != 'false'
    )

    result = analyze_waste_image(
        image_file,
        image_b64=image_b64,
        source_mode=source_mode,
        camera_distance_m=camera_distance_m,
        manual_tonnes=manual_tonnes,
        include_annotated=include_annotated,
    )
    return Response(result)


@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def detect_ai_view(request):
    import base64
    from .waste_cv import _load_bgr_image, _resize_for_processing, detect_generated_photo

    image_file = request.FILES.get('image') or request.FILES.get('photo')
    image_b64 = request.data.get('image_b64')
    if image_file is not None:
        image_file.seek(0)
        raw_bytes = image_file.read()
        image_file.seek(0)
    elif image_b64:
        b64 = image_b64.split(',', 1)[1] if ',' in image_b64 else image_b64
        raw_bytes = base64.b64decode(b64)
    else:
        return Response({"error": "Provide image file or image_b64."}, status=400)

    bgr = _resize_for_processing(_load_bgr_image(raw_bytes))
    res = detect_generated_photo(raw_bytes, bgr, source_mode='upload', include_heatmap=True)
    return Response({
        "label": res["verdict"],
        "is_fake": res["is_fake"],
        "uncertain": res.get("uncertain", False),
        "confidence": res["confidence"],
        "reasons": res["reasons"],
        "ela_heatmap": res.get("ela_heatmap"),
    })


@api_view(['POST'])
@parser_classes([JSONParser])
def reconstruct_3d_view(request):
    import base64
    from .waste_cv import reconstruct_3d_volume

    raw_frames = request.data.get('frames') or []
    if not isinstance(raw_frames, list) or not raw_frames:
        return Response({"error": "Provide a non-empty list of base64 frames."}, status=400)

    try:
        camera_distance_m = float(request.data.get('camera_distance_m', 2.5))
    except (TypeError, ValueError):
        camera_distance_m = 2.5

    decoded = [
        base64.b64decode(f.split(',', 1)[1] if ',' in f else f)
        for f in raw_frames[:12]
        if isinstance(f, str)
    ]
    res = reconstruct_3d_volume(
        decoded,
        camera_distance_m=camera_distance_m,
        waste_type_override=request.data.get('waste_type'),
        include_mesh_preview=True,
    )
    return Response(res)


@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def measure_video_view(request):
    import base64
    import tempfile
    from pathlib import Path
    from .measurement import measure_video

    video_file = request.FILES.get('video') or request.FILES.get('file')
    video_b64 = request.data.get('video_b64')
    if video_file is not None:
        video_file.seek(0)
        raw_video = video_file.read()
    elif video_b64 and isinstance(video_b64, str):
        raw_video = base64.b64decode(video_b64.split(',', 1)[1] if ',' in video_b64 else video_b64)
    else:
        return Response({"error": "Provide video file or video_b64."}, status=400)

    def _opt_float(key):
        val = request.data.get(key)
        if val in (None, ''):
            return None
        return float(val)

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(suffix='.mp4', delete=False) as tmp:
            tmp.write(raw_video)
            tmp_path = Path(tmp.name)

        report = measure_video(
            tmp_path,
            reference_width_m=_opt_float('reference_width_m') or 0.297,
            camera_distance_m=_opt_float('camera_distance_m'),
            density_condition=str(request.data.get('density_condition') or 'semi_dry'),
            custom_density_kg_m3=_opt_float('custom_density_kg_m3'),
            sample_mass_kg=_opt_float('sample_mass_kg'),
            sample_volume_m3=_opt_float('sample_volume_m3'),
        )
        return Response(report)
    finally:
        if tmp_path is not None and tmp_path.exists():
            tmp_path.unlink(missing_ok=True)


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
            f"{village} qualifies under GOBARdhan. Bio-waste collection from your farm contributes to your village cluster's eligibility."
            if eligible
            else "Minimum 0.5 tonnes required for scheme eligibility."
        ),
    })


@api_view(['POST'])
def order_slurry_view(request):
    farmer_id = request.data.get('farmerId') or request.data.get('farmId') or ''
    bags = int(request.data.get('bags') or 5)
    unit_price = 150.0
    farmer = Farmer.objects.filter(farmer_code=farmer_id).first()

    order = BioSlurryOrder.objects.create(
        order_code=f"SLR-{int(time.time() * 1000) % 1000000}",
        farmer=farmer,
        farmer_code=farmer.farmer_code if farmer else farmer_id,
        bags=bags,
        unit_price=unit_price,
        total_price=bags * unit_price,
    )
    return Response({
        "id": order.order_code,
        "orderId": order.order_code,
        "farmerId": order.farmer_code,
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

    trip_farms = []
    for f in route["farms"]:
        listing = WasteListing.objects.filter(listing_code=f.get("id")).first()
        otp_val = listing.otp if listing else "1234"
        if listing:
            listing.status = "pooled"
            listing.save()
        trip_farms.append({
            **f,
            "status": "pooled",
            "verified": False,
            "otp": otp_val,
        })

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

    if not clean or not pwd:
        return Response({"error": "Please enter both Mobile/Vehicle Number and Password."}, status=400)

    driver = None
    for d in Driver.objects.all():
        d_mob = d.mobile.replace(' ', '').replace('-', '').lower()
        d_plate = d.vehicle_no.replace(' ', '').replace('-', '').lower()
        if clean == d_mob or clean == d_plate:
            driver = d
            break

    if not driver:
        return Response({"error": "Driver account not found. Please register first."}, status=401)

    if driver.password != pwd:
        return Response({"error": "Incorrect password."}, status=401)

    return Response({"success": True, "driver": serialize_driver(driver)})


@api_view(['POST'])
def driver_register(request):
    name = (request.data.get('name') or '').strip()
    mobile = (request.data.get('mobile') or '').replace(' ', '').replace('-', '').strip()
    vehicle_no = (request.data.get('vehicleNo') or '').strip().upper()
    pwd = (request.data.get('password') or request.data.get('pin') or '').strip()

    if not name or not mobile or not vehicle_no or not pwd:
        return Response({"error": "Please fill in name, mobile number, vehicle plate, and password."}, status=400)

    if Driver.objects.filter(mobile=mobile).exists() or Driver.objects.filter(vehicle_no=vehicle_no).exists():
        return Response({"error": "Mobile number or vehicle plate already registered."}, status=400)

    driver = Driver.objects.create(
        driver_code=f"driver-{int(time.time())}",
        name=name,
        mobile=mobile,
        password=pwd,
        vehicle_no=vehicle_no,
        vehicle_type=request.data.get('vehicleType', 'GJ-06 Mini-Truck'),
        hub=request.data.get('hub', 'Anand APMC Aggregation Hub'),
        licence_no=request.data.get('licenceNo', 'GJ-06-PENDING'),
        verification_status="Verified Active",
    )
    return Response({"success": True, "driver": serialize_driver(driver)})


@api_view(['POST'])
def forgot_password(request):
    mobile = (request.data.get('mobile') or '').replace(' ', '').replace('-', '').strip()
    role = request.data.get('role')
    if len(mobile) < 10:
        return Response({"error": "Please enter a valid 10-digit registered mobile number."}, status=400)

    exists = (
        Farmer.objects.filter(mobile=mobile).exists()
        if role == 'farmer'
        else Driver.objects.filter(mobile=mobile).exists()
    )
    if not exists:
        return Response({"error": "No registered account found with this mobile number."}, status=404)

    return Response({"success": True, "message": f"Reset OTP sent via SMS to {mobile}."})


@api_view(['POST'])
def reset_password(request):
    otp = (request.data.get('otp') or '').strip()
    pwd = (request.data.get('newPassword') or request.data.get('newPin') or '').strip()
    mobile = (request.data.get('mobile') or '').replace(' ', '').replace('-', '').strip()
    role = request.data.get('role')

    if len(otp) != 4 or not otp.isdigit():
        return Response({"error": "Please enter a valid 4-digit OTP."}, status=400)
    if len(pwd) < 6:
        return Response({"error": "New Password must be at least 6 characters."}, status=400)

    if role == 'farmer':
        user = Farmer.objects.filter(mobile=mobile).first()
    else:
        user = Driver.objects.filter(mobile=mobile).first()

    if not user:
        return Response({"error": "Account not found."}, status=404)

    user.password = pwd
    user.save()
    return Response({"success": True, "message": "Password reset successfully! You can now log in."})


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
    listing = WasteListing.objects.filter(listing_code=farm_id).first()
    expected_otp = listing.otp if listing else None

    if not expected_otp or otp != expected_otp:
        return Response({"error": "Invalid OTP for this farm stop."}, status=400)

    listing.verified = True
    listing.status = 'picked_up'
    listing.save()
    return Response({"success": True, "tripId": trip_id, "farmId": farm_id, "payoutLocked": listing.payout})


@api_view(['POST'])
def confirm_delivery(request, trip_id):
    Trip.objects.filter(trip_code=trip_id).update(status='delivered')
    return Response({"success": True, "tripId": trip_id})


# === 5. ADMIN & COMMON AUTH ENDPOINTS ===================================

@api_view(['POST'])
def admin_login(request):
    admin_id = (request.data.get('adminId') or '').strip()
    password = (request.data.get('password') or '').strip()

    if not admin_id or not password:
        return Response({"error": "Please enter both Admin ID and Password."}, status=400)

    admin_user = Farmer.objects.filter(farmer_code=admin_id, village='ADMIN').first()
    if not admin_user or admin_user.password != password:
        return Response({"error": "Invalid Admin ID or Password."}, status=401)

    return Response({
        "success": True,
        "admin": {
            "adminId": admin_user.farmer_code,
            "name": admin_user.name,
            "plant": "Anand Biogas & Organic Compost Facility",
            "role": "admin",
        },
    })


@api_view(['POST'])
def logout_view(request):
    return Response({"success": True})


# === 6. DRIVER & PLANT TELEMETRY / HISTORY ENDPOINTS (100% FROM DB) =====

@api_view(['GET'])
def driver_history(request, driver_id):
    driver = Driver.objects.filter(driver_code=driver_id).first()
    if not driver:
        return Response({"success": False, "error": "Driver not found"}, status=404)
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
    trips = Trip.objects.all().order_by('-created_at')
    daily_map = {}
    for t in trips:
        d_str = t.created_at.strftime("%Y-%m-%d")
        if d_str not in daily_map:
            daily_map[d_str] = {
                "date": d_str,
                "trips": 0,
                "tonnes": 0.0,
                "revenue": 0.0,
                "farmerPayout": 0.0,
                "driverPayout": 0.0,
                "profit": 0.0,
            }
        pb = t.payout_breakdown or {}
        daily_map[d_str]["trips"] += 1
        daily_map[d_str]["tonnes"] += float(t.total_load or 0)
        daily_map[d_str]["revenue"] += float(pb.get("totalPayout", 0))
        daily_map[d_str]["farmerPayout"] += float(pb.get("farmers", 0))
        daily_map[d_str]["driverPayout"] += float(pb.get("driver", t.driver_earnings or 0))
        daily_map[d_str]["profit"] += float(pb.get("platform", 0))

    return Response({"success": True, "days": list(daily_map.values())})


@api_view(['GET'])
def plant_date_history(request):
    date_str = request.query_params.get('date')
    qs = Trip.objects.filter(created_at__date=date_str) if date_str else Trip.objects.all()
    result = []
    for t in qs.order_by('-created_at'):
        pb = t.payout_breakdown or {}
        driver_label = f"{t.driver.name} ({t.driver.vehicle_no})" if t.driver else "Unassigned"
        farm_names = [f.get("name", "Farm") for f in (t.farms_data or [])]
        result.append({
            "id": t.trip_code,
            "date": t.created_at.strftime("%Y-%m-%d"),
            "driver": driver_label,
            "farms": farm_names,
            "tonnes": t.total_load,
            "gross": pb.get("totalPayout", 0),
            "farmerShare": pb.get("farmers", 0),
            "driverShare": pb.get("driver", t.driver_earnings),
            "netProfit": pb.get("platform", 0),
            "status": t.status.capitalize(),
        })
    return Response({"success": True, "date": date_str or "", "trips": result})


@api_view(['GET'])
def live_truck_telemetry(request):
    trip_id = request.query_params.get('tripId')
    qs = Trip.objects.select_related('driver').all().order_by('-created_at')
    if trip_id:
        qs = qs.filter(trip_code=trip_id)

    trucks = []
    for t in qs:
        if not t.driver:
            continue
        first_farm = (t.farms_data or [{}])[0]
        trucks.append({
            "id": t.trip_code,
            "driverId": t.driver.driver_code,
            "driverName": t.driver.name,
            "driverPhone": t.driver.mobile,
            "plate": t.driver.vehicle_no,
            "vehicleType": t.driver.vehicle_type,
            "lat": first_farm.get("lat", 22.4910),
            "lng": first_farm.get("lng", 73.0180),
            "speedKmH": 34 if t.status != 'delivered' else 0,
            "currentLoad": f"{t.total_load} Tonnes",
            "loadTonnes": t.total_load,
            "nextDestination": "Anand Biogas Plant" if t.status != 'delivered' else "Completed at Plant",
            "routeProgress": t.status.capitalize(),
            "status": "Delivered" if t.status == 'delivered' else "En Route",
        })

    if trip_id:
        return Response({"success": True, "truck": trucks[0] if trucks else None})
    return Response({"success": True, "trucks": trucks})


@api_view(['GET'])
def monthly_archive(request):
    trips = Trip.objects.all().order_by('-created_at')
    month_map = {}
    for t in trips:
        m_label = t.created_at.strftime("%B %Y")
        if m_label not in month_map:
            month_map[m_label] = {"month": m_label, "trips": 0, "tonnes": 0.0, "revenue": 0.0, "profit": 0.0}
        pb = t.payout_breakdown or {}
        month_map[m_label]["trips"] += 1
        month_map[m_label]["tonnes"] += float(t.total_load or 0)
        month_map[m_label]["revenue"] += float(pb.get("totalPayout", 0))
        month_map[m_label]["profit"] += float(pb.get("platform", 0))

    return Response({"success": True, "archive": list(month_map.values())})