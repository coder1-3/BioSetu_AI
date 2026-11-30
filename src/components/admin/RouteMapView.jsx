import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useAppState, useAppDispatch } from '../../context/AppContext';
import { PLANT_LOCATION } from '../../data/mockData';
import { FactoryBadge, TruckBadge } from '../ui/Icons';

// ----- Fix default Leaflet marker icons for bundled builds -------------

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const FARM_ICON = new L.Icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const PLANT_ICON = new L.Icon({
  iconUrl:
    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const createTruckDivIcon = (plate, status) => {
  const isDelivered = status === 'Delivered';
  const badgeColor = isDelivered ? '#059669' : '#B45309';

  const html = `
    <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer;">
      <div style="background-color: ${badgeColor}; color: white; padding: 2px 7px; border-radius: 9999px; font-size: 10px; font-family: monospace; font-weight: 700; border: 1.5px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.25); display: flex; align-items: center; gap: 4px; white-space: nowrap;">
        <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #FAF8F5;"></span>
        ${plate}
      </div>
      <div style="width: 30px; height: 30px; background: white; border: 2.5px solid ${badgeColor}; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-top: 2px; box-shadow: 0 3px 8px rgba(0,0,0,0.25);">
        <svg style="width: 17px; height: 17px; fill: none; stroke: ${badgeColor}; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;" viewBox="0 0 24 24">
          <rect x="1" y="3" width="15" height="13"></rect>
          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
          <circle cx="5.5" cy="18.5" r="2.5"></circle>
          <circle cx="18.5" cy="18.5" r="2.5"></circle>
        </svg>
      </div>
    </div>
  `;

  return L.divIcon({
    className: 'custom-truck-marker',
    html,
    iconSize: [90, 54],
    iconAnchor: [45, 52],
    popupAnchor: [0, -52],
  });
};

// Helper component to center map on truck select
function MapViewCenter({ targetCoord }) {
  const map = useMap();
  React.useEffect(() => {
    if (targetCoord) {
      map.flyTo(targetCoord, 13, { duration: 0.8 });
    }
  }, [targetCoord, map]);
  return null;
}

// ----- Tile layers (OSM + ISRO Bhuvan / ESRI fallback) -----------------

const LAYERS = {
  street: {
    label: 'Street Map',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  satellite: {
    label: 'ISRO Bhuvan Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; ISRO Bhuvan / ESRI World Imagery',
  },
};

// ----- Component -------------------------------------------------------

export default function RouteMapView() {
  const { farms, currentTrip, activeTrucks, selectedTruckId } = useAppState();
  const dispatch = useAppDispatch();
  const [layerKey, setLayerKey] = useState('street');
  const [mapCenterTarget, setMapCenterTarget] = useState(null);

  const displayFarms = currentTrip ? currentTrip.farms : farms;

  // Build polyline positions: farms (in route order) → plant
  const routePositions = useMemo(() => {
    if (displayFarms.length === 0) return [];
    return [
      ...displayFarms.map((f) => [f.lat, f.lng]),
      [PLANT_LOCATION.lat, PLANT_LOCATION.lng],
    ];
  }, [displayFarms]);

  const defaultCenter = [22.49, 72.93];
  const layer = LAYERS[layerKey];

  const handleSelectTruck = (truck) => {
    dispatch({ type: 'SET_SELECTED_TRUCK', payload: truck.id });
    setMapCenterTarget([truck.lat, truck.lng]);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        {/* Header bar */}
        <div className="p-4 flex items-center justify-between flex-wrap gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-stone-900">
                Live Active Fleet &amp; Route Telemetry
              </h2>
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                Live GPS Active
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Monitoring active agri-waste collections across Anand–Vadodara corridor &bull; {activeTrucks?.length || 2} vehicles online
            </p>
          </div>

          {/* Layer toggle */}
          <div className="flex border border-stone-300 rounded-lg overflow-hidden text-xs font-medium">
            {Object.entries(LAYERS).map(([key, l]) => (
              <button
                key={key}
                onClick={() => setLayerKey(key)}
                className={`px-3 py-1.5 transition-colors whitespace-nowrap ${
                  layerKey === key
                    ? 'bg-forest text-white'
                    : 'bg-white text-stone-600 hover:bg-stone-50'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Leaflet Map with Truck DivIcons */}
        <div className="h-64 sm:h-80 md:h-96 relative max-w-full">
          <MapContainer
            center={defaultCenter}
            zoom={11}
            scrollWheelZoom
            style={{ height: '100%', width: '100%' }}
          >
            <MapViewCenter targetCoord={mapCenterTarget} />

            <TileLayer
              key={layerKey}
              url={layer.url}
              attribution={layer.attribution}
            />

            {/* Farm markers */}
            {displayFarms.map((farm, i) => (
              <Marker
                key={farm.id}
                position={[farm.lat, farm.lng]}
                icon={FARM_ICON}
              >
                <Popup>
                  <div className="text-xs p-1">
                    <strong className="text-forest text-sm">
                      Farm {String.fromCharCode(65 + i)}: {farm.village}
                    </strong>
                    <div className="mt-1 text-stone-700">
                      <div>Farmer: <strong>{farm.farmerName || 'Registered Farmer'}</strong></div>
                      <div>Load: <strong>{farm.wasteTonnes} Tonnes</strong> ({farm.wasteType || 'Biomass'})</div>
                      <div>Status: <span className="font-semibold text-emerald-700">{farm.status}</span></div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Plant marker */}
            <Marker
              position={[PLANT_LOCATION.lat, PLANT_LOCATION.lng]}
              icon={PLANT_ICON}
            >
              <Popup>
                <div className="text-xs p-1">
                  <strong className="text-red-700 text-sm">{PLANT_LOCATION.name}</strong>
                  <div className="mt-1 text-stone-700">
                    <div>{PLANT_LOCATION.village}</div>
                    <div className="text-[11px] text-stone-500 mt-1">
                      Biogas Processing & Bio-Slurry Enrichment Facility
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>

            {/* Live Truck Markers */}
            {activeTrucks?.map((truck) => (
              <Marker
                key={truck.id}
                position={[truck.lat, truck.lng]}
                icon={createTruckDivIcon(truck.plate, truck.status)}
                eventHandlers={{
                  click: () => handleSelectTruck(truck),
                }}
              >
                <Popup>
                  <div className="text-xs p-1.5 max-w-[220px]">
                    <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-1 mb-1.5">
                      <strong className="font-mono text-sm text-stone-900">{truck.plate}</strong>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          truck.status === 'Delivered'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {truck.status}
                      </span>
                    </div>

                    <div className="space-y-1 text-stone-700">
                      <div>
                        Driver: <strong>{truck.driverName}</strong>
                      </div>
                      <div className="text-stone-500 text-[11px]">
                        Phone: {truck.driverPhone} &bull; {truck.vehicleType}
                      </div>
                      <div className="bg-stone-100 p-1.5 rounded mt-1">
                        <div className="text-[11px] text-stone-500">Current Payload:</div>
                        <div className="font-bold text-forest">{truck.currentLoad}</div>
                      </div>
                      <div className="text-[11px]">
                        <span className="text-stone-500">Next Destination:</span><br />
                        <span className="font-medium text-stone-800">{truck.nextDestination}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-stone-500 pt-1 border-t border-stone-100">
                        <span>Speed: {truck.speedKmH} km/h</span>
                        <span className="font-semibold text-stone-700">{truck.routeProgress || 'In Transit'}</span>
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Route polyline */}
            {routePositions.length > 1 && (
              <Polyline
                positions={routePositions}
                pathOptions={{
                  color: '#1E4D2B',
                  weight: 3.5,
                  dashArray: '8 4',
                }}
              />
            )}
          </MapContainer>
        </div>

        {/* Route sequence bar */}
        {displayFarms.length > 0 && (
          <div className="px-4 py-3 bg-stone-50 border-t border-stone-200">
            <div className="flex items-center flex-wrap gap-1 text-xs">
              <span className="font-bold text-stone-500 mr-1 uppercase tracking-wider text-[11px]">Trip Corridor:</span>
              {displayFarms.map((f, i) => (
                <React.Fragment key={f.id}>
                  <span
                    className={`px-2 py-0.5 rounded font-medium ${
                      f.status === 'pickedUp' || f.status === 'delivered'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-stone-200 text-stone-800'
                    }`}
                  >
                    Farm {String.fromCharCode(65 + i)} ({f.village})
                  </span>
                  <span className="text-stone-300">&rarr;</span>
                </React.Fragment>
              ))}
              <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-medium inline-flex items-center gap-1 border border-red-200">
                <FactoryBadge className="w-3 h-3 text-red-700" />
                <span>Vitthal Udyognagar Biogas Plant</span>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ACTIVE TRUCK TELEMETRY CARDS (Clickable Fleet Overview) */}
      <div className="bg-white rounded-xl border border-stone-200 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700 flex items-center gap-2">
            <TruckBadge className="w-4 h-4 text-forest" />
            Live Fleet Status &amp; Telemetry
          </h3>
          <span className="text-xs text-stone-500 font-medium">
            Tap a vehicle to sync Trip Status stepper &amp; map focus
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeTrucks?.map((truck) => {
            const isSelected = selectedTruckId === truck.id;
            return (
              <div
                key={truck.id}
                onClick={() => handleSelectTruck(truck)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                  isSelected
                    ? 'border-forest bg-forest/5 ring-2 ring-forest shadow-xs'
                    : 'border-stone-200 hover:border-stone-300 bg-stone-50/50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-stone-900 bg-white px-2 py-0.5 rounded border border-stone-300 shadow-2xs">
                        {truck.plate}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          truck.status === 'Delivered'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {truck.status}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] uppercase font-bold text-forest bg-emerald-100 px-1.5 py-0.2 rounded border border-emerald-300">
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-stone-800 mt-1">
                      {truck.driverName} &bull; <span className="text-stone-500">{truck.driverPhone}</span>
                    </p>
                    <p className="text-[11px] text-stone-500">{truck.vehicleType}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-forest">{truck.currentLoad}</span>
                    <p className="text-[10px] text-stone-500 mt-0.5">{truck.speedKmH} km/h &bull; {truck.routeProgress || 'In Transit'}</p>
                  </div>
                </div>

                <div className="mt-2.5 pt-2 border-t border-stone-200/80 text-xs text-stone-600 flex items-center justify-between">
                  <span className="truncate pr-2">
                    <strong className="text-stone-500 font-normal">Next:</strong> {truck.nextDestination}
                  </span>
                  <span className="text-forest text-[11px] font-semibold whitespace-nowrap">
                    {isSelected ? 'Focused on Map' : 'Select Vehicle →'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
