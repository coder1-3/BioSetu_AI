import json
import math
import webbrowser
from itertools import combinations, permutations

import numpy as np
from sklearn.cluster import KMeans

EARTH_RADIUS_KM = 6371.0


def haversine_km(lat1, lng1, lat2, lng2):
    """Straight-line distance in kilometers between two GPS points."""
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lng2 - lng1)

    a = (
        math.sin(d_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return EARTH_RADIUS_KM * c


def route_distance(order, plant):
    """Total km for Farm 1 -> Farm 2 -> ... -> Last Farm -> Biogas Plant."""
    total_km = 0.0
    for i in range(len(order) - 1):
        total_km += haversine_km(
            order[i]["lat"], order[i]["lng"],
            order[i + 1]["lat"], order[i + 1]["lng"],
        )
    total_km += haversine_km(
        order[-1]["lat"], order[-1]["lng"],
        plant["lat"], plant["lng"],
    )
    return total_km


def build_google_maps_url(ordered_stops, plant, start_from_driver_gps=False):
    """Build a free multi-stop Google Maps directions link (no API key needed)."""
    destination = f"{plant['lat']},{plant['lng']}"

    if start_from_driver_gps:
        # Mobile driver mode: starts from the driver's live phone GPS
        waypoints = "%7C".join(f"{s['lat']},{s['lng']}" for s in ordered_stops)
        return (
            f"https://www.google.com/maps/dir/?api=1"
            f"&destination={destination}&waypoints={waypoints}"
            f"&travelmode=driving&dir_action=navigate"
        )

    # Demo / route preview mode: starts at Farm 1 -> middle farms -> Plant
    origin = f"{ordered_stops[0]['lat']},{ordered_stops[0]['lng']}"
    middle_stops = ordered_stops[1:]
    if middle_stops:
        waypoints = "%7C".join(f"{s['lat']},{s['lng']}" for s in middle_stops)
        return (
            f"https://www.google.com/maps/dir/?api=1"
            f"&origin={origin}&destination={destination}"
            f"&waypoints={waypoints}&travelmode=driving"
        )

    return (
        f"https://www.google.com/maps/dir/?api=1"
        f"&origin={origin}&destination={destination}&travelmode=driving"
    )


def solve_best_order_in_cluster(cluster_farms, plant, target_tonnes=3.0, max_stops=3):
    """
    Inside one K-Means cluster, find the shortest pickup sequence of up to `max_stops`
    farms that reaches `target_tonnes`. Returns (best_order, best_km, leftover_farms).
    """
    best_order = None
    best_distance = float("inf")

    # Try exact truck-sized subsets first (e.g., 3 farms for 3.0 tonnes)
    subset_size = min(max_stops, len(cluster_farms))
    for group in combinations(cluster_farms, subset_size):
        if sum(f["tonnes"] for f in group) < target_tonnes:
            continue
        for perm in permutations(group):
            dist = route_distance(perm, plant)
            if dist < best_distance:
                best_distance = dist
                best_order = list(perm)

    if not best_order:
        return None, None, cluster_farms

    used_ids = {f["id"] for f in best_order}
    leftovers = [f for f in cluster_farms if f["id"] not in used_ids]
    return best_order, best_distance, leftovers


def optimize_route(
    farms,
    plant,
    max_radius_km=20.0,
    target_tonnes=3.0,
    max_stops_per_truck=3,
    start_from_driver_gps=False,
):
    """
    1. Filter farms within `max_radius_km` of the plant.
    2. Use K-Means clustering to divide nearby farms into geographic truck zones.
    3. Optimize pickup order inside each cluster and generate Google Maps links.
    """
    nearby_farms = []
    excluded_farms = []

    for f in farms:
        dist_to_plant = haversine_km(f["lat"], f["lng"], plant["lat"], plant["lng"])
        if dist_to_plant <= max_radius_km:
            nearby_farms.append(f)
        else:
            excluded_farms.append({**f, "reason": f"{round(dist_to_plant, 1)} km (> {max_radius_km} km limit)"})

    total_nearby_tonnes = sum(f["tonnes"] for f in nearby_farms)
    if total_nearby_tonnes < target_tonnes:
        return {
            "status": "waiting",
            "message": f"Only {round(total_nearby_tonnes, 2)} T available; need {target_tonnes} T.",
            "plant": plant,
            "ready_trucks": [],
            "waiting_farms": nearby_farms,
            "excluded_farms": excluded_farms,
        }

    # Number of trucks K-Means should form based on total available waste
    num_clusters = max(1, min(len(nearby_farms), int(total_nearby_tonnes // target_tonnes)))

    coords = np.array([[f["lat"], f["lng"]] for f in nearby_farms])
    kmeans = KMeans(n_clusters=num_clusters, random_state=42, n_init=10)
    labels = kmeans.fit_predict(coords)

    # Group farms by their K-Means cluster label
    clusters = {i: [] for i in range(num_clusters)}
    for farm, label in zip(nearby_farms, labels):
        clusters[int(label)].append(farm)

    ready_trucks = []
    waiting_farms = []
    truck_num = 1

    for cluster_id, cluster_farms in clusters.items():
        best_order, best_km, leftovers = solve_best_order_in_cluster(
            cluster_farms, plant, target_tonnes=target_tonnes, max_stops=max_stops_per_truck
        )
        waiting_farms.extend(leftovers)

        if best_order:
            ready_trucks.append({
                "truck_id": f"Truck {truck_num}",
                "cluster_id": cluster_id,
                "total_tonnes": round(sum(f["tonnes"] for f in best_order), 2),
                "straight_line_km": round(best_km, 2),
                "ordered_stops": best_order,
                "google_maps_url": build_google_maps_url(
                    best_order, plant, start_from_driver_gps=start_from_driver_gps
                ),
            })
            truck_num += 1

    return {
        "status": "ready" if ready_trucks else "waiting",
        "plant": plant,
        "ready_trucks": ready_trucks,
        "waiting_farms": waiting_farms,
        "excluded_farms": excluded_farms,
    }


def export_for_map_and_backend(result):
    """Save JSON for Member 3's backend and JS for direct local preview in map.html."""
    with open("route_output.json", "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2)

    with open("route_data.js", "w", encoding="utf-8") as f:
        f.write("window.ROUTE_DATA = " + json.dumps(result, indent=2) + ";\n")


# --- Run locally to test K-Means + Route Optimization (Vadodara-Anand belt) ---
if __name__ == "__main__":
    biogas_plant = {"name": "Anand Biogas Plant", "lat": 22.5480, "lng": 72.9210}

    sample_farms = [
        # Cluster A (Southeast toward Vasad) -> 3.0 tonnes
        {"id": "F1", "name": "Adas Farm (Rameshbhai)", "lat": 22.4850, "lng": 73.0250, "tonnes": 1.0},
        {"id": "F2", "name": "Vasad Farm (Sureshbhai)", "lat": 22.4620, "lng": 73.0580, "tonnes": 1.0},
        {"id": "F3", "name": "Mogar Farm (Maheshbhai)", "lat": 22.5180, "lng": 72.9920, "tonnes": 1.0},
        # Cluster B (Northwest toward Karamsad/Vadtal) -> 3.0 tonnes
        {"id": "F4", "name": "Bakrol Farm (Kiranbhai)", "lat": 22.5650, "lng": 72.9050, "tonnes": 1.0},
        {"id": "F5", "name": "Karamsad Farm (Patel Farm)", "lat": 22.5510, "lng": 72.8930, "tonnes": 1.0},
        {"id": "F6", "name": "Vadtal Farm (Jigneshbhai)", "lat": 22.5960, "lng": 72.8720, "tonnes": 1.0},
        # Outlier (>20 km away) -> automatically excluded
        {"id": "F7", "name": "Padra Farm (Too Far)", "lat": 22.2400, "lng": 73.0850, "tonnes": 1.0},
    ]

    result = optimize_route(sample_farms, biogas_plant, start_from_driver_gps=False)
    export_for_map_and_backend(result)

    print(f"=== BIOSETU AI ROUTE OPTIMIZER (Status: {result['status'].upper()}) ===")
    for truck in result["ready_trucks"]:
        stop_names = " -> ".join(s["name"] for s in truck["ordered_stops"])
        print(f"\n[{truck['truck_id']} | K-Means Cluster {truck['cluster_id']}]")
        print(f"  Weight: {truck['total_tonnes']} T | Straight-line: {truck['straight_line_km']} km")
        print(f"  Order:  {stop_names} -> {result['plant']['name']}")
        print(f"  Google Maps Link:\n  {truck['google_maps_url']}")

    if result["excluded_farms"]:
        print("\nExcluded (>20 km limit):")
        for ef in result["excluded_farms"]:
            print(f"  - {ef['name']}: {ef['reason']}")

    print("\nSaved route_output.json and route_data.js! Open map.html to view real roads.")

    # Optional: open Truck 1 directly in your default web browser
    if result["ready_trucks"]:
        ans = input("\nOpen Truck 1 Google Maps link in browser now? (y/n): ").strip().lower()
        if ans == "y":
            webbrowser.open(result["ready_trucks"][0]["google_maps_url"])
