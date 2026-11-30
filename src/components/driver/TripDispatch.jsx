import React, { useState } from 'react';
import { useAppState, useAppDispatch } from '../../context/AppContext';
import { acceptTrip as acceptTripApi } from '../../services/api';
import { FactoryBadge, NavigationBadge, TruckBadge, CheckBadge, SparkBadge } from '../ui/Icons';

export default function TripDispatch() {
  const { currentTrip, currentDriver } = useAppState();
  const dispatch = useAppDispatch();
  const [accepting, setAccepting] = useState(false);

  if (!currentTrip) return null;

  async function handleAccept() {
    setAccepting(true);
    try {
      await acceptTripApi(currentTrip.id);
      dispatch({
        type: 'ACCEPT_TRIP',
        payload: {
          driverId: currentDriver?.id,
          driverName: currentDriver?.name,
        },
      });
    } finally {
      setAccepting(false);
    }
  }

  const isPending = currentTrip.status === 'pending';
  const mapsUrl = buildGoogleMapsUrl(currentTrip);

  return (
    <div className={`bg-white rounded-2xl border-2 shadow-sm p-4 sm:p-6 transition-all max-w-full ${
      isPending ? 'border-amber-400/80 bg-amber-50/20' : 'border-forest'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
            isPending ? 'bg-amber-100 text-amber-800' : 'bg-forest/10 text-forest'
          }`}>
            <TruckBadge className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-charcoal leading-tight">
              {isPending ? 'Available Pooled Trip (3.0 T)' : 'Active Dispatch Cockpit'}
            </h2>
            <p className="text-[11px] sm:text-xs text-stone-500 mt-0.5">
              {isPending
                ? 'Trip pooled and ready for driver assignment'
                : `Assigned Driver: ${currentTrip.driverName || currentDriver?.name || 'Kiranbhai Rathod'}`}
            </p>
          </div>
        </div>
        <StatusBadge status={currentTrip.status} />
      </div>

      {/* Earnings callout */}
      <div className="bg-green-50/80 border border-green-200/80 rounded-xl p-3.5 sm:p-4 mb-4 text-center">
        <p className="text-3xl sm:text-4xl font-extrabold text-forest tracking-tight">
          ₹{(currentTrip.driverEarnings || 1650).toLocaleString('en-IN')}
        </p>
        <p className="text-xs font-semibold text-stone-600 mt-1">
          Trip Payout (Loading Helper included &bull; 1 Driver + 1 Helper)
        </p>
      </div>

      {/* Route summary table */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4 bg-stone-50 p-2.5 sm:p-3 rounded-xl border border-stone-100 text-xs">
        <div>
          <span className="text-stone-400 block font-medium">Pickups</span>
          <span className="font-bold text-charcoal text-sm">{currentTrip.farms?.length || 3} Farms</span>
        </div>
        <div>
          <span className="text-stone-400 block font-medium">Total Load</span>
          <span className="font-bold text-charcoal text-sm">{currentTrip.totalLoad || 3.0} T</span>
        </div>
        <div>
          <span className="text-stone-400 block font-medium">Distance</span>
          <span className="font-bold text-charcoal text-sm">~{currentTrip.totalDistanceKm || 34.2} km</span>
        </div>
        <div>
          <span className="text-stone-400 block font-medium">Est. Duration</span>
          <span className="font-bold text-charcoal text-sm">~{currentTrip.estimatedTimeMin || 48} min</span>
        </div>
      </div>

      {/* Route sequence */}
      <div className="bg-stone-50/70 rounded-xl p-3 sm:p-3.5 mb-4 sm:mb-5 border border-stone-200">
        <p className="text-[11px] text-stone-500 font-bold uppercase tracking-wider mb-2">
          Optimized Pickup Sequence
        </p>
        <div className="flex items-center flex-wrap gap-1.5 text-xs">
          {currentTrip.farms?.map((f, i) => (
            <React.Fragment key={f.id || i}>
              <span className="font-bold text-charcoal bg-white px-2 py-1 rounded-lg border border-stone-200 shadow-2xs">
                {String.fromCharCode(65 + i)}: {f.village}
              </span>
              <span className="text-stone-300 font-bold">→</span>
            </React.Fragment>
          ))}
          <span className="font-bold text-forest bg-green-100 px-2.5 py-1 rounded-lg border border-green-200 flex items-center gap-1">
            <FactoryBadge className="w-3.5 h-3.5 text-forest" />
            <span>Biogas Plant</span>
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="space-y-2">
        {isPending ? (
          <button
            onClick={handleAccept}
            disabled={accepting}
            className="w-full min-h-[50px] bg-forest text-white py-3.5 px-4 rounded-xl font-bold text-sm sm:text-base
                       hover:bg-forest-light transition-all active:scale-[0.99] shadow-sm flex items-center justify-center gap-2"
          >
            <SparkBadge className="w-5 h-5 text-amber-300 flex-shrink-0" />
            <span className="truncate">
              {accepting ? 'Assigning Trip…' : `Accept Trip — ₹${(currentTrip.driverEarnings || 1650).toLocaleString('en-IN')} (Includes Helper) →`}
            </span>
          </button>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-2 p-2.5 bg-green-50 text-forest rounded-xl border border-green-200 text-xs font-semibold">
              <CheckBadge className="w-4 h-4 text-forest flex-shrink-0" />
              <span>Trip Accepted &bull; Proceed with farm pickups using the checklist below.</span>
            </div>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full min-h-[48px] bg-blue-600
                         text-white py-3.5 px-4 rounded-xl font-bold text-sm sm:text-base
                         hover:bg-blue-700 transition-colors shadow-sm"
            >
              <NavigationBadge className="w-4 h-4 text-white flex-shrink-0" />
              <span>Navigate Route (Google Maps)</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---- helpers -------------------------------------------------------- */

function StatusBadge({ status }) {
  const styles = {
    pending: 'bg-amber-100 text-amber-800 border-amber-300',
    accepted: 'bg-green-100 text-forest border-green-300',
    delivered: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  };
  const labels = {
    pending: 'Available for Dispatch',
    accepted: 'Accepted &bull; In Progress',
    delivered: 'Delivered &amp; Paid',
  };
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-bold border ${styles[status] || 'bg-stone-100 text-stone-700'}`}
      dangerouslySetInnerHTML={{ __html: labels[status] || status }}
    />
  );
}

function buildGoogleMapsUrl(trip) {
  if (!trip?.farms || trip.farms.length === 0) return '#';
  const points = trip.farms.map((f) => `${f.lat},${f.lng}`);
  const plantLat = trip.plant?.lat || 22.5564;
  const plantLng = trip.plant?.lng || 72.9510;
  const dest = `${plantLat},${plantLng}`;
  const origin = points.shift();
  const waypoints = points.join('|');
  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}${
    waypoints ? `&waypoints=${waypoints}` : ''
  }&travelmode=driving`;
}
