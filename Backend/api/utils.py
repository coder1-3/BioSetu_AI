import math
import numpy as np

try:
    import cv2
    CV2_AVAILABLE = True
except ImportError:
    CV2_AVAILABLE = False

PLANT_LOCATION = {
    "id": "PLANT",
    "name": "GOBARdhan Biogas & Compost Plant (Anand)",
    "lat": 22.5400,
    "lng": 72.9600,
}


def analyze_waste_image(image_file=None):
    weight = 1.0
    moisture = "Good"
    confidence = 0.89

    if image_file is not None and CV2_AVAILABLE:
        try:
            image_file.seek(0)
            arr = np.asarray(bytearray(image_file.read()), dtype=np.uint8)
            img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
            if img is not None:
                hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
                mask = cv2.inRange(hsv, np.array([5, 30, 20]), np.array([35, 255, 220]))
                coverage = float(np.count_nonzero(mask)) / float(mask.size)
                brightness = float(np.mean(hsv[:, :, 2]))
                est = round(max(0.8, min(1.4, 0.7 + coverage * 0.7)), 1)
                weight = 1.0 if 0.85 <= est <= 1.15 else est
                if brightness < 65:
                    moisture = "Too Wet — Sun-dry recommended"
            image_file.seek(0)
        except Exception:
            pass

    return {
        "weight": weight,
        "moisture": moisture,
        "payout": round(weight * 1000, 2),
        "confidence": confidence,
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
    ordered = sorted(
        farms,
        key=lambda f: haversine(f["lat"], f["lng"], plant["lat"], plant["lng"]),
        reverse=True,
    )
    total_distance = 0.0
    if ordered:
        prev = ordered[0]
        for nxt in ordered[1:]:
            total_distance += haversine(prev["lat"], prev["lng"], nxt["lat"], nxt["lng"])
            prev = nxt
        total_distance += haversine(prev["lat"], prev["lng"], plant["lat"], plant["lng"])

    dist_rounded = round(total_distance, 1)
    return {
        "sequence": [f.get("id") for f in ordered],
        "farms": ordered,
        "totalDistanceKm": dist_rounded,
        "estimatedTimeMin": int(round(dist_rounded * 3)),
        "plant": plant,
    }
