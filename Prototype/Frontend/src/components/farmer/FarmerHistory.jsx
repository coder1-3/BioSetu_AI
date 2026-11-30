import React, { useMemo } from 'react';
import { useAppState } from '../../context/AppContext';
import {
  LeafBadge,
  RupeeBadge,
  TruckBadge,
  HistoryBadge,
  CalendarBadge,
  ScaleBadge,
  ShieldCheckBadge,
  ClockBadge,
  PackageBadge,
} from '../ui/Icons';

export default function FarmerHistory() {
  const { currentFarmer, farms, slurryOrders } = useAppState();

  if (!currentFarmer) return null;

  // Derive live contributions matching this specific farmer ID from app state
  const liveContributions = useMemo(() => {
    return farms
      .filter((f) => f.farmerId === currentFarmer.id)
      .map((f) => {
        let status = 'Pending';
        if (f.status === 'delivered') {
          status = 'Paid via UPI';
        } else if (f.status === 'pooled' || f.status === 'pickedUp') {
          status = 'In Transit';
        } else {
          status = 'Pending';
        }

        return {
          id: f.id,
          date: f.date || 'Today',
          wasteType: f.wasteType || 'Crop Residue',
          wasteTonnes: f.wasteTonnes,
          payout: f.payout || f.wasteTonnes * 1000,
          status,
          isLiveSession: true,
        };
      });
  }, [farms, currentFarmer.id]);

  // Combine live session contributions (newest first) with past records
  const allHistory = useMemo(() => {
    return [...liveContributions, ...(currentFarmer.history || [])];
  }, [liveContributions, currentFarmer.history]);

  // Combine live bio-slurry orders with pre-populated farmer slurry orders
  const allSlurryOrders = useMemo(() => {
    const liveSessionOrders = slurryOrders.filter(
      (o) => !o.farmerId || o.farmerId === currentFarmer.id
    );
    return [...liveSessionOrders, ...(currentFarmer.slurryOrders || [])];
  }, [slurryOrders, currentFarmer]);

  // Compute Lifetime Totals
  const totalTonnes = useMemo(() => {
    return allHistory.reduce((sum, item) => sum + (Number(item.wasteTonnes) || 0), 0);
  }, [allHistory]);

  const totalEarningsPaid = useMemo(() => {
    return allHistory
      .filter((item) => item.status === 'Paid via UPI')
      .reduce((sum, item) => sum + (Number(item.payout) || 0), 0);
  }, [allHistory]);

  const completedTripsCount = useMemo(() => {
    return allHistory.filter((item) => item.status === 'Paid via UPI').length;
  }, [allHistory]);

  const pendingPayout = useMemo(() => {
    return allHistory
      .filter((item) => item.status !== 'Paid via UPI')
      .reduce((sum, item) => sum + (Number(item.payout) || 0), 0);
  }, [allHistory]);

  const totalSlurryBags = useMemo(() => {
    return allSlurryOrders.reduce((sum, item) => sum + (Number(item.bags) || 0), 0);
  }, [allSlurryOrders]);

  const totalSlurryInvested = useMemo(() => {
    return allSlurryOrders.reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0);
  }, [allSlurryOrders]);

  return (
    <div className="space-y-6">
      {/* 4 Lifetime Summary Cards (Touch-Friendly Responsive Grid) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {/* Total Waste Contributed */}
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-3 sm:p-4">
          <div className="flex items-center justify-between text-stone-500 mb-1">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">
              Waste Contributed
            </span>
            <div className="w-6 h-6 rounded-md bg-stone-100 flex items-center justify-center text-forest flex-shrink-0">
              <LeafBadge className="w-3.5 h-3.5 text-forest" />
            </div>
          </div>
          <p className="text-lg sm:text-2xl font-extrabold text-charcoal">
            {totalTonnes.toFixed(1)}{' '}
            <span className="text-xs font-semibold text-stone-500">Tonnes</span>
          </p>
          <p className="text-[10px] sm:text-[11px] text-stone-400 mt-0.5 truncate">
            Circular biomass collected
          </p>
        </div>

        {/* Total Earnings Paid */}
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-3 sm:p-4">
          <div className="flex items-center justify-between text-stone-500 mb-1">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">
              Earnings Paid Out
            </span>
            <div className="w-6 h-6 rounded-md bg-green-50 flex items-center justify-center text-forest flex-shrink-0">
              <RupeeBadge className="w-3.5 h-3.5 text-forest" />
            </div>
          </div>
          <p className="text-lg sm:text-2xl font-extrabold text-forest">
            ₹{totalEarningsPaid.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] sm:text-[11px] text-stone-400 mt-0.5 truncate">
            Direct UPI to bank
          </p>
        </div>

        {/* Bio-Slurry Bags Purchased */}
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-3 sm:p-4">
          <div className="flex items-center justify-between text-stone-500 mb-1">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">
              Bio-Slurry Bags
            </span>
            <div className="w-6 h-6 rounded-md bg-emerald-50 flex items-center justify-center text-emerald-800 flex-shrink-0">
              <PackageBadge className="w-3.5 h-3.5 text-emerald-800" />
            </div>
          </div>
          <p className="text-lg sm:text-2xl font-extrabold text-charcoal">
            {totalSlurryBags}{' '}
            <span className="text-xs font-semibold text-stone-500">Bags</span>
          </p>
          <p className="text-[10px] sm:text-[11px] text-emerald-700 font-medium mt-0.5 truncate">
            ₹{totalSlurryInvested.toLocaleString('en-IN')} returned organic value
          </p>
        </div>

        {/* Completed Pickups */}
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-3 sm:p-4">
          <div className="flex items-center justify-between text-stone-500 mb-1">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">
              Completed Trips
            </span>
            <div className="w-6 h-6 rounded-md bg-stone-100 flex items-center justify-center text-stone-700 flex-shrink-0">
              <TruckBadge className="w-3.5 h-3.5 text-stone-700" />
            </div>
          </div>
          <p className="text-lg sm:text-2xl font-extrabold text-charcoal">
            {completedTripsCount}{' '}
            <span className="text-xs font-semibold text-stone-500">Pickups</span>
          </p>
          {pendingPayout > 0 ? (
            <p className="text-[10px] sm:text-[11px] text-amber-700 font-semibold mt-0.5 truncate">
              +₹{pendingPayout.toLocaleString('en-IN')} pending
            </p>
          ) : (
            <p className="text-[10px] sm:text-[11px] text-forest font-medium mt-0.5 truncate">
              All settled via UPI
            </p>
          )}
        </div>
      </div>

      {/* 1. Waste Collections & Guaranteed Payouts Section */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-charcoal leading-tight">
              Waste Pickups &amp; Guaranteed Payouts (કચરા સંગ્રહ)
            </h3>
            <p className="text-xs text-stone-500">
              ₹1,000 / Tonne guaranteed cooperative rate for {currentFarmer.name}
            </p>
          </div>
          <span className="text-xs text-stone-500 font-semibold bg-stone-100 px-2.5 py-1 rounded-full">
            {allHistory.length} Record{allHistory.length !== 1 && 's'}
          </span>
        </div>

        {allHistory.length === 0 ? (
          <div className="text-center py-8 bg-stone-50 rounded-xl border border-dashed border-stone-200">
            <div className="w-10 h-10 rounded-full bg-stone-200/70 flex items-center justify-center text-stone-400 mx-auto mb-2">
              <HistoryBadge className="w-5 h-5 text-stone-400" />
            </div>
            <p className="text-sm font-semibold text-charcoal">No waste listings yet</p>
            <p className="text-xs text-stone-500 mt-1">
              Switch to "New Pickup &amp; Orders" tab to upload your first waste photo!
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {allHistory.map((item) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  item.isLiveSession
                    ? 'border-forest/40 bg-green-50/20'
                    : 'border-stone-200 hover:border-stone-300 bg-white'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-charcoal text-sm sm:text-base">
                        {item.wasteType}
                      </span>
                      {item.isLiveSession && (
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-forest/10 text-forest px-1.5 py-0.5 rounded">
                          Current Session
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-stone-500 flex-wrap">
                      <span className="flex items-center gap-1">
                        <CalendarBadge className="w-3.5 h-3.5 text-stone-400" />
                        <span>{item.date}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <ScaleBadge className="w-3.5 h-3.5 text-stone-400" />
                        <span>{item.wasteTonnes} Tonne{item.wasteTonnes !== 1 && 's'}</span>
                      </span>
                      <span>•</span>
                      <span>₹1,000 / T</span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-stone-100">
                    <span className="text-base sm:text-lg font-extrabold text-charcoal">
                      ₹{item.payout.toLocaleString('en-IN')}
                    </span>
                    <div className="mt-0.5">
                      <StatusBadge status={item.status} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Bio-Slurry Fertilizer Backhaul Orders Section */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-charcoal leading-tight">
              Bio-Slurry Return Deliveries (ખાતર વળતર ઓર્ડર)
            </h3>
            <p className="text-xs text-stone-500">
              Fermented organic fertilizer delivered directly via returning truck backhaul
            </p>
          </div>
          <span className="text-xs text-forest font-bold bg-green-50 border border-green-200 px-2.5 py-1 rounded-full">
            {allSlurryOrders.length} Order{allSlurryOrders.length !== 1 && 's'}
          </span>
        </div>

        {allSlurryOrders.length === 0 ? (
          <div className="text-center py-8 bg-stone-50 rounded-xl border border-dashed border-stone-200">
            <div className="w-10 h-10 rounded-full bg-stone-200/70 flex items-center justify-center text-stone-400 mx-auto mb-2">
              <PackageBadge className="w-5 h-5 text-stone-400" />
            </div>
            <p className="text-sm font-semibold text-charcoal">No bio-slurry orders placed yet</p>
            <p className="text-xs text-stone-500 mt-1">
              Order discounted fermented fertilizer on the "New Pickup &amp; Orders" tab!
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {allSlurryOrders.map((order) => {
              const isDelivered = order.deliveryStatus === 'Delivered';
              return (
                <div
                  key={order.id || order.orderId}
                  className="p-3.5 rounded-xl border border-stone-200 hover:border-stone-300 bg-white"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-charcoal text-sm sm:text-base">
                          {order.bags} Bags Bio-Slurry ({order.bags * 25} kg)
                        </span>
                        <span className="text-[10px] text-stone-400 font-mono">
                          #{order.orderId || order.id}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-stone-500 flex-wrap">
                        <span className="flex items-center gap-1">
                          <CalendarBadge className="w-3.5 h-3.5 text-stone-400" />
                          <span>{order.date}</span>
                        </span>
                        <span>•</span>
                        <span>₹{order.unitPrice || 120} / 25 kg bag</span>
                        {order.note && (
                          <>
                            <span>•</span>
                            <span className="text-stone-400 italic">{order.note}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-stone-100">
                      <span className="text-base sm:text-lg font-extrabold text-charcoal">
                        ₹{order.totalPrice?.toLocaleString('en-IN')}
                      </span>
                      <div className="mt-0.5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            isDelivered
                              ? 'bg-green-100 text-forest border-green-200'
                              : 'bg-amber-100 text-amber-800 border-amber-200'
                          }`}
                        >
                          {isDelivered ? (
                            <ShieldCheckBadge className="w-3.5 h-3.5 text-forest" />
                          ) : (
                            <TruckBadge className="w-3.5 h-3.5 text-amber-800" />
                          )}
                          <span>{order.deliveryStatus}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="pt-2 flex items-center justify-between text-xs text-stone-400">
          <span>Closed-loop circular delivery direct to farm gate</span>
          <span>Quality certified: GOBARdhan Biogas Standards</span>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  if (status === 'Paid via UPI') {
    return (
      <span className="inline-flex items-center gap-1.5 bg-green-100 text-forest px-2.5 py-1 rounded-full text-xs font-bold border border-green-200">
        <ShieldCheckBadge className="w-3.5 h-3.5 text-forest" />
        <span>Paid via UPI</span>
      </span>
    );
  }
  if (status === 'In Transit') {
    return (
      <span className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full text-xs font-bold border border-blue-200">
        <TruckBadge className="w-3.5 h-3.5 text-blue-700" />
        <span>In Transit</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full text-xs font-bold border border-amber-200">
      <ClockBadge className="w-3.5 h-3.5 text-amber-800" />
      <span>Pending Pickup</span>
    </span>
  );
}
