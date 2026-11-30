window.ROUTE_DATA = {
  "status": "ready",
  "plant": {
    "name": "Anand Biogas Plant",
    "lat": 22.548,
    "lng": 72.921
  },
  "ready_trucks": [
    {
      "truck_id": "Truck 1",
      "cluster_id": 0,
      "total_tonnes": 3.0,
      "straight_line_km": 17.26,
      "ordered_stops": [
        {
          "id": "F2",
          "name": "Vasad Farm (Sureshbhai)",
          "lat": 22.462,
          "lng": 73.058,
          "tonnes": 1.0
        },
        {
          "id": "F1",
          "name": "Adas Farm (Rameshbhai)",
          "lat": 22.485,
          "lng": 73.025,
          "tonnes": 1.0
        },
        {
          "id": "F3",
          "name": "Mogar Farm (Maheshbhai)",
          "lat": 22.518,
          "lng": 72.992,
          "tonnes": 1.0
        }
      ],
      "google_maps_url": "https://www.google.com/maps/dir/?api=1&origin=22.462,73.058&destination=22.548,72.921&waypoints=22.485,73.025%7C22.518,72.992&travelmode=driving"
    },
    {
      "truck_id": "Truck 2",
      "cluster_id": 1,
      "total_tonnes": 3.0,
      "straight_line_km": 9.71,
      "ordered_stops": [
        {
          "id": "F6",
          "name": "Vadtal Farm (Jigneshbhai)",
          "lat": 22.596,
          "lng": 72.872,
          "tonnes": 1.0
        },
        {
          "id": "F4",
          "name": "Bakrol Farm (Kiranbhai)",
          "lat": 22.565,
          "lng": 72.905,
          "tonnes": 1.0
        },
        {
          "id": "F5",
          "name": "Karamsad Farm (Patel Farm)",
          "lat": 22.551,
          "lng": 72.893,
          "tonnes": 1.0
        }
      ],
      "google_maps_url": "https://www.google.com/maps/dir/?api=1&origin=22.596,72.872&destination=22.548,72.921&waypoints=22.565,72.905%7C22.551,72.893&travelmode=driving"
    }
  ],
  "waiting_farms": [],
  "excluded_farms": [
    {
      "id": "F7",
      "name": "Padra Farm (Too Far)",
      "lat": 22.24,
      "lng": 73.085,
      "tonnes": 1.0,
      "reason": "38.2 km (> 20.0 km limit)"
    }
  ]
};
