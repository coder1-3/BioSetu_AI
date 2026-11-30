import React, { useState } from 'react';
import { useAppState, useAppDispatch } from '../../context/AppContext';
import {
  RupeeBadge,
  TruckBadge,
  LeafBadge,
  FactoryBadge,
  CheckBadge,
  SparkBadge,
} from '../ui/Icons';

export default function DailyRevenueTable() {
  const { plantDailyOps, activeMonth } = useAppState();
  const dispatch = useAppDispatch();
  const [showSimulateConfirm, setShowSimulateConfirm] = useState(false);

  const days = plantDailyOps || [];
  const monthName = activeMonth === '2026-11' ? 'November 2026' : activeMonth === '2026-12' ? 'December 2026' : `Month ${activeMonth}`;

  // Running cumulative totals for the active month
  const totalGross = days.reduce((sum, d) => sum + d.grossRevenue, 0);
  const totalNet = days.reduce((sum, d) => sum + d.bioSetuNet, 0);
  const totalTonnes = days.reduce((sum, d) => sum + d.loadTonnes, 0);
  const totalTrips = days.reduce((sum, d) => sum + d.tripsCount, 0);
  const totalFarmers = days.reduce((sum, d) => sum + d.farmersPayout, 0);
  const totalDrivers = days.reduce((sum, d) => sum + d.driversPayout, 0);

  const handleSimulateClose = () => {
    dispatch({ type: 'CLOSE_CURRENT_MONTH' });
    setShowSimulateConfirm(false);
  };

  const handleRestoreDemo = () => {
    dispatch({ type: 'RESTORE_NOVEMBER_DEMO' });
  };

  return (
    <div className="space-y-6">
      {/* Month Header & Month-End Close Simulation Trigger */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Active Billing &amp; Collection Cycle
            </span>
            <span className="px-2 py-0.5 rounded text-xs font-black bg-forest text-white">
              {monthName}
            </span>
          </div>
          <h2 className="text-xl font-black text-stone-900 mt-1">
            Current Month (Day-Wise Summary)
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Running day-by-day weighbridge hauls, gross B2B billings, and 3-way cooperative payouts
          </p>
        </div>

        {/* Action buttons: Simulate Close + Restore Demo */}
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          {activeMonth !== '2026-11' && (
            <button
              onClick={handleRestoreDemo}
              className="px-3 py-1.5 rounded-xl border border-stone-300 text-stone-700 bg-stone-50 hover:bg-stone-100 text-xs font-bold transition-all"
            >
              Restore Nov Demo
            </button>
          )}

          {!showSimulateConfirm ? (
            <button
              onClick={() => setShowSimulateConfirm(true)}
              className="px-3.5 py-1.5 rounded-xl border border-amber-300 text-amber-900 bg-amber-50 hover:bg-amber-100 text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs"
              title="Demonstrate automatic archiving into Monthly Archive and resetting counters to 0"
            >
              <SparkBadge className="w-3.5 h-3.5 text-amber-700" />
              <span>Simulate Month-End Close</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 bg-amber-50 p-1.5 rounded-xl border border-amber-300">
              <span className="text-[11px] font-semibold text-amber-900 px-1">
                Close {monthName} &amp; Archive?
              </span>
              <button
                onClick={handleSimulateClose}
                className="px-2.5 py-1 rounded-lg bg-forest text-white text-xs font-bold hover:bg-forest-light"
              >
                Confirm
              </button>
              <button
                onClick={() => setShowSimulateConfirm(false)}
                className="px-2 py-1 rounded-lg text-stone-600 hover:text-stone-900 text-xs font-medium"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* RUNNING MONTH RUNNING TOTALS (6 Key Metrics) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div className="bg-white rounded-xl border border-stone-200 p-3.5 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">Total Load Picked</span>
          <p className="text-xl font-black text-forest mt-1">
            {totalTonnes.toFixed(1)} <span className="text-xs font-bold text-stone-500">T</span>
          </p>
          <span className="text-[10px] text-stone-400 mt-0.5 block">Diverted waste</span>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-3.5 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">Total Trips</span>
          <p className="text-xl font-black text-stone-900 mt-1">
            {totalTrips}
          </p>
          <span className="text-[10px] text-stone-400 mt-0.5 block">3.0T full dispatches</span>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-3.5 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">Gross Revenue</span>
          <p className="text-xl font-black text-stone-900 mt-1">
            ₹{totalGross.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-stone-400 mt-0.5 block">Factory billing</span>
        </div>

        <div className="bg-emerald-50/70 rounded-xl border border-emerald-200 p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-900 block">BioSetu Net</span>
          <p className="text-xl font-black text-emerald-900 mt-1">
            ₹{totalNet.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-emerald-700 mt-0.5 block">₹750 / trip margin</span>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-3.5 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">Drivers Payout</span>
          <p className="text-xl font-black text-amber-800 mt-1">
            ₹{totalDrivers.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-stone-400 mt-0.5 block">₹1,650 / trip</span>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-3.5 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">Farmers Payout</span>
          <p className="text-xl font-black text-stone-900 mt-1">
            ₹{totalFarmers.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-stone-400 mt-0.5 block">₹1,000 / Tonne</span>
        </div>
      </div>

      {/* DAY-BY-DAY LOG FOR EACH DATE IN THE CURRENT MONTH */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-stone-200 bg-stone-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-stone-900 flex items-center gap-2">
              <FactoryBadge className="w-4 h-4 text-forest" />
              Day-by-Day Operations Log ({monthName})
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Live weighbridge and OTP payout logs recorded on each calendar day
            </p>
          </div>
          <span className="text-xs font-semibold text-stone-600 bg-white border border-stone-200 px-2.5 py-1 rounded-lg self-start sm:self-auto">
            {days.length} Days Recorded
          </span>
        </div>

        {days.length === 0 ? (
          <div className="p-12 text-center text-stone-500 space-y-2">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckBadge className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-stone-800">
              {monthName} has started cleanly!
            </h4>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              The previous month has been successfully sealed into the <strong>Monthly Revenue Archive</strong>. Current month counters are reset to 0. New trips dispatched and delivered will record here.
            </p>
            <div className="pt-2">
              <button
                onClick={handleRestoreDemo}
                className="text-xs font-bold text-forest hover:underline"
              >
                &larr; Switch back to November 2026 Active Demo
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-100/70 text-stone-600 text-[11px] uppercase tracking-wider border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-4">Date / Day</th>
                    <th className="py-3 px-3 text-center">Trips</th>
                    <th className="py-3 px-3 text-right">Biomass Load</th>
                    <th className="py-3 px-4 text-right">Gross Revenue</th>
                    <th className="py-3 px-3 text-right">Farmers Payout</th>
                    <th className="py-3 px-3 text-right">Driver Payout</th>
                    <th className="py-3 px-4 text-right font-bold text-emerald-900">BioSetu Net</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {days.map((row) => (
                    <tr key={row.date} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-stone-900">{row.dayLabel || row.date}</span>
                        <span className="block text-[11px] font-mono text-stone-400">{row.date}</span>
                      </td>
                      <td className="py-3.5 px-3 text-center font-bold text-stone-800">
                        <span className="px-2 py-0.5 rounded bg-stone-100 border border-stone-200 text-xs">
                          {row.tripsCount}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right font-medium">
                        <span className="text-forest font-bold">{row.loadTonnes}</span> <span className="text-xs text-stone-500">T</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-black text-stone-900">
                        ₹{row.grossRevenue.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-3 text-right font-medium text-emerald-800">
                        ₹{row.farmersPayout.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-3 text-right font-medium text-amber-800">
                        ₹{row.driversPayout.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-right font-black text-forest">
                        +₹{row.bioSetuNet.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-stone-50 border-t-2 border-stone-200 text-xs font-bold text-stone-900">
                  <tr>
                    <td className="py-3 px-4">Month Total ({monthName})</td>
                    <td className="py-3 px-3 text-center">{totalTrips}</td>
                    <td className="py-3 px-3 text-right text-forest">{totalTonnes.toFixed(1)} T</td>
                    <td className="py-3 px-4 text-right">₹{totalGross.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-right text-emerald-800">₹{totalFarmers.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-right text-amber-800">₹{totalDrivers.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 text-right text-forest font-black">₹{totalNet.toLocaleString('en-IN')}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-stone-100">
              {days.map((row) => (
                <div key={row.date} className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-stone-900 text-sm">{row.dayLabel || row.date}</span>
                      <span className="text-xs text-stone-400 font-mono block">{row.date}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-base font-black text-stone-900">₹{row.grossRevenue.toLocaleString('en-IN')}</span>
                      <span className="text-[11px] text-stone-500 block">Gross Revenue</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs bg-stone-50 p-2 rounded-lg border border-stone-200">
                    <span>Trips: <strong>{row.tripsCount}</strong></span>
                    <span>Load: <strong className="text-forest">{row.loadTonnes} Tonnes</strong></span>
                    <span>Net Margin: <strong className="text-emerald-800">+₹{row.bioSetuNet}</strong></span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-stone-600 px-1">
                    <span>Farmers: ₹{row.farmersPayout.toLocaleString('en-IN')}</span>
                    <span>Driver: ₹{row.driversPayout.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
