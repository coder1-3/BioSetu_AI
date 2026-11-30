import base64
import math
import numpy as np

from .route_optimizer import (
    optimize_route as _friend_optimize_route,
    haversine_km,
    route_distance,
    build_google_maps_url,
)

try:
    import cv2
    CV2_AVAILABLE = True
except ImportError:
    CV2_AVAILABLE = False

from .waste_cv import estimate_waste as _cv_estimate_waste

PLANT_LOCATION = {
    "id": "PLANT",
    "name": "GOBARdhan Biogas & Compost Plant (Anand)",
    "lat": 22.5400,
    "lng": 72.9600,
}


def analyze_waste_image(
    image_file=None,
    *,
    image_b64: str | None = None,
    source_mode: str = "upload",
    camera_distance_m: float = 2.5,
    manual_tonnes: float | None = None,
    include_annotated: bool = True,
):
    """Run Member 1's OpenCV waste estimation, moisture check, and anti-fake forensics."""
    raw_bytes = None
    if image_file is not None:
        image_file.seek(0)
        raw_bytes = image_file.read()
        image_file.seek(0)
    elif image_b64:
        b64_data = image_b64.split(",", 1)[1] if "," in image_b64 else image_b64
        raw_bytes = base64.b64decode(b64_data)

    if raw_bytes is None or not CV2_AVAILABLE:
        weight = round(float(manual_tonnes), 2) if manual_tonnes is not None else 1.0
        return {
            "weight": weight,
            "tonnes": weight,
            "type": "Cow Dung",
            "moisture": "Good",
            "moisture_pct": 38.0,
            "payout": round(weight * 1000, 2),
            "confidence": 0.89,
            "waste_detected": True,
            "fraud_flagged": False,
            "sun_dry_flagged": False,
        }

    cv_res = _cv_estimate_waste(
        raw_bytes,
        manual_tonnes=manual_tonnes,
        include_annotated_b64=include_annotated,
        source_mode=source_mode,
        camera_distance_m=camera_distance_m,
    )

    if cv_res.get("fraud_flagged"):
        moisture_label = "Blocked — Fake/AI Photo"
    elif not cv_res.get("waste_detected"):
        moisture_label = "No Pile Detected"
    elif cv_res.get("sun_dry_flagged"):
        moisture_label = f"Too Wet ({cv_res['moisture']}%) — Sun-dry recommended"
    else:
        moisture_label = "Good"

    return {
        "weight": cv_res["tonnes"],
        "tonnes": cv_res["tonnes"],
        "cv_estimated_tonnes": cv_res["cv_estimated_tonnes"],
        "volume_m3": cv_res["volume_m3"],
        "type": cv_res["type"],
        "moisture": moisture_label,
        "moisture_pct": cv_res["moisture"],
        "payout": cv_res["payout"],
        "projected_payout": cv_res["projected_payout"],
        "payout_locked": cv_res["payout_locked"],
        "confidence": round(float(cv_res["authenticity"]["confidence"]) / 100.0, 2),
        "waste_detected": cv_res["waste_detected"],
        "sun_dry_flagged": cv_res["sun_dry_flagged"],
        "fraud_flagged": cv_res["fraud_flagged"],
        "authenticity": cv_res["authenticity"],
        "bbox": cv_res["bbox"],
        "frame_size": cv_res["frame_size"],
        "annotated_image": cv_res.get("annotated_image"),
    }


def haversine(lat1, lng1, lat2, lng2):
    R = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lng = math.radians(lng2 - lng1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d_lng / 2) ** 2
    )
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def compute_optimized_route(farms, plant=None):
    plant = plant or PLANT_LOCATION

    # Normalize payload keys so your friend's untouched model always receives 'tonnes'
    formatted_farms = []
    for idx, f in enumerate(farms or []):
        tonnes = float(f.get("tonnes") or f.get("wasteTonnes") or 1.0)
        formatted_farms.append({
            **f,
            "id": f.get("id") or f.get("listing_code") or f"F{idx + 1}",
            "lat": float(f["lat"]),
            "lng": float(f["lng"]),
            "tonnes": tonnes,
        })

    result = _friend_optimize_route(formatted_farms, plant)
    ready_trucks = result.get("ready_trucks", [])

    if ready_trucks:
        truck = ready_trucks[0]
        ordered = truck["ordered_stops"]
        dist_rounded = round(float(truck["straight_line_km"]), 1)
        maps_url = truck["google_maps_url"]
    else:
        # Fallback if total load is under 3.0 T during single-farm preview
        pool = result.get("waiting_farms") or formatted_farms
        ordered = sorted(
            pool,
            key=lambda f: haversine_km(f["lat"], f["lng"], plant["lat"], plant["lng"]),
            reverse=True,
        )
        dist_rounded = round(route_distance(ordered, plant), 1)
        maps_url = build_google_maps_url(ordered, plant)

    return {
        "sequence": [f.get("id") for f in ordered],
        "farms": ordered,
        "totalDistanceKm": dist_rounded,
        "estimatedTimeMin": int(round(dist_rounded * 3)),
        "plant": plant,
        "googleMapsUrl": maps_url,
        "optimizerStatus": result.get("status", "ready"),
        "readyTrucks": ready_trucks,
        "waitingFarms": result.get("waiting_farms", []),
        "excludedFarms": result.get("excluded_farms", []),
    }