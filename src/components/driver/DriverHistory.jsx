import React from 'react';
import { useAppState } from '../../context/AppContext';
import { DEMO_DRIVERS } from '../../data/mockData';
import {
  TruckBadge,
  RupeeBadge,
  CheckBadge,
  ShieldCheckBadge,
  LeafBadge,
  FactoryBadge,
} from '../ui/Icons';

export default function DriverHistory() {
  const { currentDriver, driverHistories } = useAppState();

  const driverId = currentDriver?.id || 'driver-kiran';
  const driverData =
    driverHistories?.[driverId] ||
    DEMO_DRIVERS.find((d) => d.id === driverId) ||
    DEMO_DRIVERS[0] ||
    {};

  // Normalize thisWeekTrips whether it's stored as an Array or an Object
  const rawThisWeek = driverData?.thisWeekTrips;
  const rawAllTime = driverData?.allTimeTrips;
  const rawHistory = driverData?.history;

  let thisWeek = {
    earnings: 4950,
    tripsCompleted: 3,
    tonnesHauled: 9.0,
    distanceKm: 98,
  };

  if (Array.isArray(rawThisWeek)) {
    thisWeek = {
      earnings: rawThisWeek.reduce((s, t) => s + (t.driverPayout || t.payout || 1650), 0) || 1650,
      tripsCompleted: rawThisWeek.length || 1,
      tonnesHauled: Number((rawThisWeek.reduce((s, t) => s + (t.loadTonnes || 3.0), 0) || 3.0).toFixed(1)),
      distanceKm: Math.round(rawThisWeek.reduce((s, t) => s + (t.distanceKm || 22), 0) || 22),
    };
  } else if (rawThisWeek && typeof rawThisWeek === 'object') {
    thisWeek = {
      earnings: rawThisWeek.earnings ?? 4950,
      tripsCompleted: rawThisWeek.tripsCompleted ?? 3,
      tonnesHauled: rawThisWeek.tonnesHauled ?? 9.0,
      distanceKm: rawThisWeek.distanceKm ?? 98,
    };
  }

  // Normalize allTimeTrips whether it's stored as an Array or an Object
  let allTime = {
    earnings: 39600,
    tripsCompleted: 24,
    tonnesHauled: 72.0,
    slurryDeliveries: 18,
  };

  if (Array.isArray(rawAllTime)) {
    allTime = {
      earnings: rawAllTime.reduce((s, t) => s + (t.driverPayout || t.payout || 1650), 0) || 6600,
      tripsCompleted: rawAllTime.length || 4,
      tonnesHauled: Number((rawAllTime.reduce((s, t) => s + (t.loadTonnes || 3.0), 0) || 12.0).toFixed(1)),
      slurryDeliveries: rawAllTime.filter((t) => (t.backhaul || '').toLowerCase().includes('slurry')).length || 3,
    };
  } else if (rawAllTime && typeof rawAllTime === 'object') {
    allTime = {
      earnings: rawAllTime.earnings ?? 39600,
      tripsCompleted: rawAllTime.tripsCompleted ?? 24,
      tonnesHauled: rawAllTime.tonnesHauled ?? 72.0,
      slurryDeliveries: rawAllTime.slurryDeliveries ?? 18,
    };
  }

  // Normalize trips list
  let trips = [];
  if (Array.isArray(rawHistory) && rawHistory.length > 0) {
    trips = rawHistory;
  } else if (Array.isArray(rawAllTime) && rawAllTime.length > 0) {
    trips = rawAllTime;
  } else if (Array.isArray(rawThisWeek) && rawThisWeek.length > 0) {
    trips = rawThisWeek;
  }

  const driverName = driverData?.name || currentDriver?.name || 'Kiranbhai Rathod';
  const driverPlate = driverData?.plate || driverData?.vehicleNo || currentDriver?.vehicleNo || currentDriver?.plate || 'GJ-06-AX-4412';
  const vehicleType = driverData?.vehicleType || currentDriver?.vehicleType || 'Mini-Truck';
  const hubName = driverData?.hub || currentDriver?.hub || 'Anand APMC Aggregation Hub';

  return (
    <div className="space-y-6">
      {/* Driver Header Profile Card */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-sm max-w-full">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-forest/10 border border-forest/20 flex items-center justify-center text-forest flex-shrink-0">
              <TruckBadge className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-stone-900 leading-tight">
                  {driverName}
                </h2>
                <span className="px-2 py-0.5 text-xs font-semibold rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Active Dispatcher
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                Vehicle: <strong className="text-stone-800 font-mono">{driverPlate}</strong> ({vehicleType}) &bull; Hub: <span className="text-stone-700">{hubName}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-left sm:text-right self-start sm:self-auto">
            <div>
              <p className="text-[11px] font-medium text-stone-500 uppercase tracking-wider">Fixed Trip Rate</p>
              <p className="text-base font-bold text-forest">₹1,650 / pooled trip</p>
              <p className="text-[10px] text-stone-500">Includes driver + helper payout</p>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 1: THIS WEEK'S EARNINGS & HAULS */}
      <div>
        <div className="flex items-center justify-between mb-2.5 sm:mb-3 flex-wrap gap-2">
          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-stone-600 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-600 flex-shrink-0"></span>
            <span>This Week's Activity &amp; Payouts (Current Cycle)</span>
          </h3>
          <span className="text-xs font-medium text-stone-500 bg-stone-100 px-2.5 py-1 rounded-full border border-stone-200">
            24 Nov – 30 Nov 2026
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 sm:p-4">
            <div className="flex items-center justify-between text-emerald-900">
              <span className="text-[11px] sm:text-xs font-semibold">This Week Earnings</span>
              <RupeeBadge className="w-4 h-4 text-emerald-700 flex-shrink-0" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-emerald-900 mt-1 sm:mt-2">
              ₹{Number(thisWeek?.earnings || 0).toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] sm:text-[11px] text-emerald-700 mt-1 flex items-center gap-1 font-medium truncate">
              <CheckBadge className="w-3.5 h-3.5 text-emerald-600 inline flex-shrink-0" /> Direct Bank Transfer
            </p>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-3 sm:p-4 shadow-sm">
            <div className="flex items-center justify-between text-stone-600">
              <span className="text-[11px] sm:text-xs font-semibold">Trips Completed</span>
              <TruckBadge className="w-4 h-4 text-stone-500 flex-shrink-0" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-stone-900 mt-1 sm:mt-2">
              {thisWeek?.tripsCompleted || 0}
            </p>
            <p className="text-[10px] sm:text-[11px] text-stone-500 mt-0.5 truncate">3.0 Tonne truckloads</p>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-3 sm:p-4 shadow-sm">
            <div className="flex items-center justify-between text-stone-600">
              <span className="text-[11px] sm:text-xs font-semibold">Biomass Hauled</span>
              <LeafBadge className="w-4 h-4 text-forest flex-shrink-0" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-forest mt-1 sm:mt-2">
              {thisWeek?.tonnesHauled || 0} <span className="text-xs sm:text-sm font-bold text-stone-500">T</span>
            </p>
            <p className="text-[10px] sm:text-[11px] text-stone-500 mt-0.5 truncate">Clean agri-residue</p>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-3 sm:p-4 shadow-sm">
            <div className="flex items-center justify-between text-stone-600">
              <span className="text-[11px] sm:text-xs font-semibold">Distance Covered</span>
              <span className="text-xs font-bold text-amber-700">km</span>
            </div>
            <p className="text-xl sm:text-2xl font-black text-stone-900 mt-1 sm:mt-2">
              {thisWeek?.distanceKm || 0} <span className="text-xs sm:text-sm font-bold text-stone-500">km</span>
            </p>
            <p className="text-[10px] sm:text-[11px] text-stone-500 mt-0.5 truncate">Vadodara–Anand corridor</p>
          </div>
        </div>
      </div>

      {/* SECTION 2: ALL-TIME LIFETIME TOTALS */}
      <div>
        <div className="flex items-center justify-between mb-2.5 sm:mb-3 flex-wrap gap-2">
          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-stone-600 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-forest flex-shrink-0"></span>
            <span>All-Time Cumulative Driver Record</span>
          </h3>
          <span className="text-xs text-stone-500">Verified by BioSetu Plant</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="bg-white border border-stone-200 rounded-xl p-3 sm:p-4 shadow-sm">
            <span className="text-[11px] sm:text-xs font-semibold text-stone-600">All-Time Earnings</span>
            <p className="text-lg sm:text-xl font-black text-stone-900 mt-1">
              ₹{Number(allTime?.earnings || 0).toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] sm:text-[11px] text-stone-500 mt-0.5 truncate">₹1,650 per dispatch</p>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-3 sm:p-4 shadow-sm">
            <span className="text-[11px] sm:text-xs font-semibold text-stone-600">Total Pooled Trips</span>
            <p className="text-lg sm:text-xl font-black text-stone-900 mt-1">
              {allTime?.tripsCompleted || 0}
            </p>
            <p className="text-[10px] sm:text-[11px] text-stone-500 mt-0.5 truncate">100% verified via OTP</p>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-3 sm:p-4 shadow-sm">
            <span className="text-[11px] sm:text-xs font-semibold text-stone-600">Total Tonnes Collected</span>
            <p className="text-lg sm:text-xl font-black text-forest mt-1">
              {allTime?.tonnesHauled || 0} T
            </p>
            <p className="text-[10px] sm:text-[11px] text-stone-500 mt-0.5 truncate">Diverted from burning</p>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-3 sm:p-4 shadow-sm">
            <span className="text-[11px] sm:text-xs font-semibold text-stone-600">Slurry Backhaul Trips</span>
            <p className="text-lg sm:text-xl font-black text-amber-700 mt-1">
              {allTime?.slurryDeliveries || 0}
            </p>
            <p className="text-[10px] sm:text-[11px] text-stone-500 mt-0.5 truncate">Return fertilizer trips</p>
          </div>
        </div>
      </div>

      {/* SECTION 3: DATE-WISE COMPLETED TRIP LEDGER */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-stone-200 bg-stone-50/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="font-bold text-stone-900 flex items-center gap-2">
              <TruckBadge className="w-4 h-4 text-forest" />
              Completed Trip Ledger & Payout Log
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Every trip includes multi-farm OTP collection and plant scale verification
            </p>
          </div>
          <span className="text-xs font-semibold text-stone-600 bg-white border border-stone-200 px-2.5 py-1 rounded-lg self-start sm:self-auto">
            {trips.length} Recorded Trips
          </span>
        </div>

        {trips.length === 0 ? (
          <div className="p-8 text-center text-stone-500 text-sm">
            No completed trips yet. Trips completed in Active Trip Dispatch will show up here.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {trips.map((t, idx) => {
              const tripId = t.tripId || t.id || `TRIP-${idx + 1}`;
              const payout = t.driverPayout || t.payout || 1650;
              const route = t.route || t.routeSummary || 'Anand → Padra → Plant';
              const loadTonnes = t.loadTonnes || 3.0;
              const distanceKm = t.distanceKm || 25;
              const backhaul = t.backhaul || t.backhaulSlurry || 'Bio-Slurry Return Delivered';
              const upiStatus = t.status || t.upiStatus || 'Paid via UPI';

              return (
                <div
                  key={tripId}
                  className="p-4 hover:bg-stone-50/60 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-stone-100 border border-stone-200 text-stone-700 font-mono text-xs font-bold">
                        {tripId}
                      </span>
                      <span className="text-xs font-semibold text-stone-900">{t.date || 'Recent Trip'}</span>
                      <span className="text-xs text-stone-400">&bull;</span>
                      <span className="text-xs text-stone-600 font-medium">
                        Load: <strong className="text-forest">{loadTonnes} Tonnes</strong>
                      </span>
                      <span className="text-xs text-stone-400">&bull;</span>
                      <span className="text-xs text-stone-500">{distanceKm} km</span>
                    </div>

                    <p className="text-xs text-stone-700 font-medium">
                      <span className="text-stone-400 font-normal">Route:</span> {route}
                    </p>

                    <div className="flex items-center gap-2 text-[11px] text-amber-800 bg-amber-50/80 border border-amber-200/60 px-2.5 py-1 rounded-lg w-fit">
                      <FactoryBadge className="w-3.5 h-3.5 text-amber-700" />
                      <span>Backhaul: <strong>{backhaul}</strong></span>
                    </div>
                  </div>

                  <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 pt-2 md:pt-0 border-stone-100">
                    <div className="text-left md:text-right">
                      <p className="text-xs text-stone-500 font-medium">Driver + Helper</p>
                      <p className="text-lg font-black text-forest">₹{Number(payout).toLocaleString('en-IN')}</p>
                    </div>
                    <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 mt-1">
                      <CheckBadge className="w-3 h-3 text-emerald-600" />
                      <span>{upiStatus}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
