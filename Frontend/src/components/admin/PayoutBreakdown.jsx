import React from 'react';
import { useAppState } from '../../context/AppContext';
import { PRICING } from '../../data/mockData';

export default function PayoutBreakdown() {
  const { currentTrip, activeTrucks, selectedTruckId } = useAppState();

  const selectedTruck =
    activeTrucks?.find((t) => t.id === selectedTruckId) ||
    activeTrucks?.[0] || {
      plate: 'GJ-06-AX-4412',
      driverName: 'Kiranbhai Rathod',
    };

  const b = currentTrip?.payoutBreakdown ?? {
    totalPayout: PRICING.totalFactoryPayout,
    farmers: 3 * PRICING.perTonneFarmerPayout,
    farmerCount: 3,
    perFarmer: PRICING.perTonneFarmerPayout,
    driver: PRICING.driverTripEarnings,
    platform: PRICING.platformProfit,
  };

  const pct = (v) => Math.round((v / b.totalPayout) * 100);

  return (
    <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-5 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-stone-100 pb-2.5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-charcoal">
            ₹{b.totalPayout.toLocaleString('en-IN')} Payout Split
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Inspecting: <strong className="text-stone-800">{selectedTruck.driverName}</strong> ({selectedTruck.plate})
          </p>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-stone-100 border border-stone-200 text-stone-700 self-start sm:self-auto">
          3.0 T Batch Full Load
        </span>
      </div>

      {/* Breakdown rows */}
      <div className="space-y-2">
        <PayoutRow
          label="Farmers (Pooled)"
          detail={`${b.farmerCount} farmers × ₹${b.perFarmer.toLocaleString('en-IN')}/T`}
          amount={b.farmers}
        />
        <PayoutRow
          label="Driver + Helper"
          detail={`Trip payout (${selectedTruck.driverName} + helper)`}
          amount={b.driver}
        />
        <PayoutRow
          label="BioSetu Net Margin"
          detail="Guaranteed platform margin"
          amount={b.platform}
          highlight
        />
      </div>

      {/* Visual proportion bar */}
      <div className="pt-2">
        <div className="flex rounded-full overflow-hidden h-2.5">
          <div
            className="bg-amber-600"
            style={{ width: `${pct(b.farmers)}%` }}
            title="Farmers (55.6%)"
          />
          <div
            className="bg-blue-600"
            style={{ width: `${pct(b.driver)}%` }}
            title="Driver + Helper (30.5%)"
          />
          <div
            className="bg-forest"
            style={{ width: `${pct(b.platform)}%` }}
            title="BioSetu Net (13.9%)"
          />
        </div>
        <div className="flex justify-between text-[11px] text-stone-500 mt-1.5 font-medium">
          <span className="text-amber-700">Farmers {pct(b.farmers)}%</span>
          <span className="text-blue-700">Driver {pct(b.driver)}%</span>
          <span className="text-forest font-bold">BioSetu {pct(b.platform)}%</span>
        </div>
      </div>
    </div>
  );
}

function PayoutRow({ label, detail, amount, highlight }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-stone-100 last:border-0">
      <div>
        <p className={`text-xs font-bold ${highlight ? 'text-forest' : 'text-stone-800'}`}>
          {label}
        </p>
        <p className="text-[11px] text-stone-500">{detail}</p>
      </div>
      <span className={`text-base font-black ${highlight ? 'text-forest' : 'text-stone-900'}`}>
        ₹{amount.toLocaleString('en-IN')}
      </span>
    </div>
  );
}
