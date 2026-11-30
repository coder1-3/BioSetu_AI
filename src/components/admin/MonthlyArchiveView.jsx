import React from 'react';
import { useAppState } from '../../context/AppContext';
import {
  FactoryBadge,
  RupeeBadge,
  TruckBadge,
  LeafBadge,
  CheckBadge,
  ShieldCheckBadge,
} from '../ui/Icons';

export default function MonthlyArchiveView() {
  const { monthlyArchive } = useAppState();

  const archive = monthlyArchive || [];

  const cumulativeGross = archive.reduce((s, m) => s + (m.grossRevenue || 0), 0);
  const cumulativeNet = archive.reduce((s, m) => s + (m.bioSetuNet || 0), 0);
  const cumulativeTonnes = archive.reduce((s, m) => s + (m.totalTonnes || 0), 0);
  const cumulativeTrips = archive.reduce((s, m) => s + (m.totalTrips || 0), 0);

  return (
    <div className="space-y-6">
      {/* Archive Header & Lifetime Cumulative KPIs */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-forest"></span>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Permanent Financial Records
              </span>
            </div>
            <h2 className="text-xl font-black text-stone-900 mt-1">
              Monthly Revenue Archive
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Historical ledger of finalized monthly collection cycles and cooperative disbursements
            </p>
          </div>

          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 border border-stone-200 self-start sm:self-auto">
            {archive.length} Sealed Monthly Cycles
          </span>
        </div>

        {/* 4 Cumulative Lifetime Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="bg-stone-50/70 rounded-xl border border-stone-200 p-3 sm:p-3.5">
            <span className="text-[10px] sm:text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
              Cumulative B2B Revenue
            </span>
            <p className="text-xl sm:text-2xl font-black text-stone-900 mt-1">
              ₹{cumulativeGross.toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-stone-400 mt-0.5 block truncate">Delivered to plants</span>
          </div>

          <div className="bg-emerald-50/70 rounded-xl border border-emerald-200 p-3 sm:p-3.5">
            <span className="text-[10px] sm:text-[11px] font-bold text-emerald-900 uppercase tracking-wider block">
              BioSetu Retained Margin
            </span>
            <p className="text-xl sm:text-2xl font-black text-emerald-900 mt-1">
              ₹{cumulativeNet.toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-emerald-700 mt-0.5 block font-medium truncate">13.9% net margin</span>
          </div>

          <div className="bg-stone-50/70 rounded-xl border border-stone-200 p-3 sm:p-3.5">
            <span className="text-[10px] sm:text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
              Historical Waste Diverted
            </span>
            <p className="text-xl sm:text-2xl font-black text-forest mt-1">
              {cumulativeTonnes.toFixed(1)} <span className="text-xs sm:text-sm font-bold text-stone-500">T</span>
            </p>
            <span className="text-[10px] text-stone-400 mt-0.5 block truncate">Zero stubble burning</span>
          </div>

          <div className="bg-stone-50/70 rounded-xl border border-stone-200 p-3 sm:p-3.5">
            <span className="text-[10px] sm:text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
              Full Pooled Dispatches
            </span>
            <p className="text-xl sm:text-2xl font-black text-stone-900 mt-1">
              {cumulativeTrips} <span className="text-xs sm:text-sm font-bold text-stone-500">Trips</span>
            </p>
            <span className="text-[10px] text-stone-400 mt-0.5 block truncate">100% verified via OTP</span>
          </div>
        </div>
      </div>

      {/* LIST OF FINALIZED MONTHLY CYCLES */}
      <div className="space-y-4">
        {archive.map((month) => (
          <div
            key={month.monthId}
            className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden"
          >
            {/* Month Header Banner */}
            <div className="p-4 sm:p-5 bg-stone-50/80 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-forest/10 border border-forest/20 flex items-center justify-center text-forest flex-shrink-0">
                  <FactoryBadge className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-bold text-stone-900">
                      {month.monthLabel}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                      <CheckBadge className="w-3 h-3 text-emerald-600" />
                      {month.status}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Closed on: <span className="font-mono text-stone-700">{month.closedAt}</span> &bull; Top Hub: <strong className="text-stone-800">{month.topCluster}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-start sm:self-auto bg-white px-3 py-1.5 rounded-xl border border-stone-200">
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-stone-400 block">Gross Billing</span>
                  <span className="text-base font-black text-stone-900">₹{month.grossRevenue.toLocaleString('en-IN')}</span>
                </div>
                <div className="h-6 w-px bg-stone-200"></div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-emerald-800 block">BioSetu Net</span>
                  <span className="text-base font-black text-forest">+₹{month.bioSetuNet.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Operational & Payout Breakdown */}
            <div className="p-4 sm:p-5 space-y-4">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-stone-50/60 rounded-xl border border-stone-200">
                  <span className="text-stone-500 text-[11px] block font-medium">Completed Dispatches</span>
                  <p className="text-base font-bold text-stone-900 mt-1">{month.totalTrips} Trips</p>
                </div>

                <div className="p-3 bg-stone-50/60 rounded-xl border border-stone-200">
                  <span className="text-stone-500 text-[11px] block font-medium">Total Hauled Biomass</span>
                  <p className="text-base font-bold text-forest mt-1">{month.totalTonnes} Tonnes</p>
                </div>

                <div className="p-3 bg-stone-50/60 rounded-xl border border-stone-200">
                  <span className="text-stone-500 text-[11px] block font-medium">Daily Avg Collection</span>
                  <p className="text-base font-bold text-stone-900 mt-1">{month.avgDailyLoad}</p>
                </div>

                <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200">
                  <span className="text-emerald-900 text-[11px] block font-medium">Farmers Paid (₹1,000/T)</span>
                  <p className="text-base font-bold text-emerald-900 mt-1">₹{month.farmersPayout.toLocaleString('en-IN')}</p>
                </div>
              </div>

              {/* 3-Way Disbursement Bar */}
              <div className="bg-stone-50/80 p-3.5 rounded-xl border border-stone-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs text-stone-600 font-medium">
                  <span>Cooperative Disbursement Split</span>
                  <span className="text-[11px] text-stone-500">100% Settled via Direct Bank Transfer &amp; UPI</span>
                </div>

                <div className="flex rounded-full overflow-hidden h-2.5">
                  <div
                    className="bg-amber-600"
                    style={{ width: `${Math.round((month.farmersPayout / month.grossRevenue) * 100)}%` }}
                    title="Farmers"
                  />
                  <div
                    className="bg-blue-600"
                    style={{ width: `${Math.round((month.driversPayout / month.grossRevenue) * 100)}%` }}
                    title="Drivers"
                  />
                  <div
                    className="bg-forest"
                    style={{ width: `${Math.round((month.bioSetuNet / month.grossRevenue) * 100)}%` }}
                    title="BioSetu"
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-stone-500 pt-0.5">
                  <span>
                    Farmers: <strong className="text-amber-800">₹{month.farmersPayout.toLocaleString('en-IN')}</strong> (55.6%)
                  </span>
                  <span>
                    Drivers: <strong className="text-blue-800">₹{month.driversPayout.toLocaleString('en-IN')}</strong> (30.5%)
                  </span>
                  <span>
                    BioSetu Net: <strong className="text-forest font-bold">+₹{month.bioSetuNet.toLocaleString('en-IN')}</strong> (13.9%)
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
