import React, { useState } from 'react';
import { useAppState } from '../../context/AppContext';
import {
  TruckBadge,
  RupeeBadge,
  CheckBadge,
  FactoryBadge,
  ShieldCheckBadge,
  FarmerBadge,
  LeafBadge,
} from '../ui/Icons';

export default function DateWiseLookup() {
  const { dateWiseTrips, plantDailyOps } = useAppState();

  // Default to today
  const [selectedDate, setSelectedDate] = useState('2026-11-30');

  // Pre-configured quick date selection pills
  const QUICK_DATES = [
    { label: 'Today (30 Nov)', value: '2026-11-30' },
    { label: 'Yesterday (29 Nov)', value: '2026-11-29' },
    { label: '28 Nov', value: '2026-11-28' },
    { label: '27 Nov', value: '2026-11-27' },
    { label: '26 Nov', value: '2026-11-26' },
  ];

  const trips = dateWiseTrips?.[selectedDate] || [];

  // Find daily metrics for selected date
  const dayMetric = plantDailyOps?.find((d) => d.date === selectedDate);

  const totalLoad = trips.reduce((sum, t) => {
    const num = parseFloat(t.totalLoad) || 0;
    return sum + num;
  }, 0);

  const totalGross = trips.reduce((sum, t) => sum + (t.revenue || 5400), 0);
  const totalFarmers = trips.reduce((sum, t) => sum + (t.farmersPayout || 3000), 0);
  const totalDrivers = trips.reduce((sum, t) => sum + (t.driverPayout || 1650), 0);
  const totalMargin = trips.reduce((sum, t) => sum + (t.platformMargin || 750), 0);

  return (
    <div className="space-y-6">
      {/* STYLED DATE SELECTOR BAR */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-stone-900 text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-forest"></span>
              Date-Wise Historical Trip &amp; Payout Audit
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Inspect farm-by-farm OTP confirmations, weighbridge records, and backhaul deliveries
            </p>
          </div>

          {/* Styled Date Input */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-medium text-stone-500">Select Date:</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-stone-50 border border-stone-300 rounded-xl px-3 py-1.5 text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest"
            />
          </div>
        </div>

        {/* Quick Date Select Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-stone-100">
          <span className="text-xs text-stone-500 font-medium mr-1">Quick Select:</span>
          {QUICK_DATES.map((pill) => {
            const isSelected = selectedDate === pill.value;
            return (
              <button
                key={pill.value}
                onClick={() => setSelectedDate(pill.value)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-forest text-white shadow-xs'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200 border border-stone-200'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SELECTED DATE KPI BANNER */}
      <div className="bg-stone-50 rounded-2xl border border-stone-200 p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Selected Ledger Date</span>
              <span className="px-2 py-0.5 rounded font-mono text-xs font-bold bg-white border border-stone-300 text-stone-900">
                {selectedDate}
              </span>
            </div>
            <p className="text-lg font-bold text-stone-900 mt-1">
              {trips.length} Completed Pooled Dispatch{trips.length !== 1 && 'es'}
            </p>
            <p className="text-xs text-stone-500">
              Total Biomass Collected: <strong className="text-forest">{totalLoad.toFixed(1)} Tonnes</strong>
            </p>
          </div>

          {trips.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-right">
              <div className="bg-white p-2.5 rounded-xl border border-stone-200 text-left sm:text-right">
                <span className="text-[10px] text-stone-500 block uppercase font-medium">B2B Revenue</span>
                <span className="text-sm font-black text-stone-900">₹{totalGross.toLocaleString('en-IN')}</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-stone-200 text-left sm:text-right">
                <span className="text-[10px] text-stone-500 block uppercase font-medium">Farmers</span>
                <span className="text-sm font-bold text-emerald-800">₹{totalFarmers.toLocaleString('en-IN')}</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-stone-200 text-left sm:text-right">
                <span className="text-[10px] text-stone-500 block uppercase font-medium">Drivers</span>
                <span className="text-sm font-bold text-amber-800">₹{totalDrivers.toLocaleString('en-IN')}</span>
              </div>
              <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-left sm:text-right">
                <span className="text-[10px] text-emerald-800 block uppercase font-medium">BioSetu Net</span>
                <span className="text-sm font-black text-forest">+₹{totalMargin.toLocaleString('en-IN')}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* DETAILED TRIPS LIST FOR SELECTED DATE */}
      {trips.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center mx-auto text-stone-400 mb-3">
            <TruckBadge className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-stone-800">No Dispatches on {selectedDate}</h4>
          <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
            There were no pooled collections recorded on this date. Select another date above or dispatch an active trip today.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {trips.map((trip, idx) => (
            <div
              key={trip.tripId || idx}
              className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden"
            >
              {/* Trip Header Banner */}
              <div className="p-4 bg-stone-50/80 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-forest text-white font-mono text-xs font-bold">
                    {trip.tripId}
                  </span>
                  <span className="font-mono text-xs font-bold text-stone-800 bg-white border border-stone-200 px-2 py-0.5 rounded">
                    {trip.truckPlate}
                  </span>
                  <span className="text-xs text-stone-400">&bull;</span>
                  <span className="text-xs text-stone-600 font-medium">Driver: {trip.driverName}</span>
                  <span className="text-xs text-stone-400">&bull;</span>
                  <span className="text-xs text-stone-500">{trip.time}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-stone-600">
                    Total Load: <strong className="text-forest">{trip.totalLoad}</strong>
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Weighbridge Verified
                  </span>
                </div>
              </div>

              {/* Route & Backhaul Summary */}
              <div className="p-4 border-b border-stone-100 space-y-2">
                <p className="text-xs text-stone-700">
                  <strong className="text-stone-500 uppercase tracking-wider text-[10px]">Collection Route:</strong> {trip.route}
                </p>
                <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50/70 border border-amber-200/80 px-2.5 py-1.5 rounded-lg w-fit">
                  <FactoryBadge className="w-3.5 h-3.5 text-amber-700" />
                  <span>Circular Backhaul: <strong>{trip.slurryBackhaul}</strong></span>
                </div>
              </div>

              {/* Individual Farm Stops Breakdown */}
              <div className="p-4">
                <h5 className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2.5 flex items-center gap-1.5">
                  <FarmerBadge className="w-3.5 h-3.5 text-forest" />
                  Farm Stops &amp; OTP Payout Verification
                </h5>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {trip.stops?.map((stop, sIdx) => (
                    <div
                      key={sIdx}
                      className="p-3 rounded-xl border border-stone-200 bg-stone-50/40 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900">{stop.farm}</span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-0.5">
                          <CheckBadge className="w-3 h-3 text-emerald-600" />
                          OTP Verified
                        </span>
                      </div>
                      <p className="text-stone-700 font-medium">
                        {stop.farmer} &bull; <span className="text-stone-500">{stop.village}</span>
                      </p>
                      <div className="flex items-center justify-between pt-1 border-t border-stone-200/70">
                        <span className="text-forest font-semibold">{stop.tonnes} Tonne</span>
                        <span className="font-bold text-stone-900">₹{stop.payout.toLocaleString('en-IN')} Payout</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trip Profit Split Footer */}
              <div className="px-4 py-2.5 bg-stone-50/90 border-t border-stone-100 flex flex-wrap items-center justify-between text-xs text-stone-600 gap-2">
                <div className="flex items-center gap-3">
                  <span>Gross: <strong>₹{trip.revenue.toLocaleString('en-IN')}</strong></span>
                  <span>Farmers: <strong className="text-emerald-800">₹{trip.farmersPayout.toLocaleString('en-IN')}</strong></span>
                  <span>Driver: <strong className="text-amber-800">₹{trip.driverPayout.toLocaleString('en-IN')}</strong></span>
                </div>
                <div className="font-bold text-forest">
                  BioSetu Platform Net: +₹{trip.platformMargin.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
