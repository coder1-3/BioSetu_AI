import React from 'react';
import { useAppState, useAppDispatch } from '../../context/AppContext';
import {
  PackageBadge,
  TruckBadge,
  RupeeBadge,
  CheckBadge,
  ShieldCheckBadge,
  LeafBadge,
  FactoryBadge,
  LockBadge,
} from '../ui/Icons';

export default function ActiveOrders() {
  const { currentFarmer, farms, currentTrip, slurryOrders } = useAppState();
  const dispatch = useAppDispatch();

  const farmerId = currentFarmer?.id || 'farmer-patel';
  const farmerFirstName = (currentFarmer?.name || 'Rameshbhai').split(' ')[0].toLowerCase();

  // Find all waste orders belonging to this farmer
  const farmerFarms = farms.filter((f) => {
    if (f.farmerId && f.farmerId === farmerId) return true;
    if (f.farmer && f.farmer.toLowerCase().includes(farmerFirstName)) return true;
    return false;
  });

  // Find all bio-slurry orders belonging to this farmer
  const farmerSlurry = (slurryOrders || []).filter((s) => {
    if (s.farmerId && s.farmerId === farmerId) return true;
    return true; // show for demo farmer if none matched
  });

  const totalActiveCount = farmerFarms.length + farmerSlurry.length;

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Live Dispatch &amp; Return Tracking
            </span>
          </div>
          <h2 className="text-xl font-black text-stone-900 mt-1">
            Active Orders &amp; Pickups
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Real-time status of your agricultural waste pickups and enriched bio-slurry deliveries
          </p>
        </div>

        <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-forest/10 text-forest border border-forest/20 self-start sm:self-auto">
          {totalActiveCount} Active Record{totalActiveCount !== 1 && 's'}
        </span>
      </div>

      {totalActiveCount === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center mx-auto text-stone-400">
            <PackageBadge className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-stone-800">No Active Orders</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            You don't have any pending waste pickups or slurry return deliveries right now.
          </p>
          <button
            onClick={() => dispatch({ type: 'SET_FARMER_SUB_TAB', payload: 'orders' })}
            className="mt-2 px-4 py-2 bg-forest text-white rounded-xl text-xs font-bold hover:bg-forest-light transition-all shadow-sm"
          >
            + Request New Waste Pickup
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* 1. WASTE PICKUP ORDERS */}
          {farmerFarms.map((farm, idx) => {
            const isDelivered = farm.status === 'delivered';
            const isPickedUp = farm.status === 'pickedUp';
            const isPooled = farm.status === 'pooled' || currentTrip?.status === 'accepted';
            const isWaiting = farm.status === 'waiting';

            let statusLabel = 'Pooling / Waiting for 3.0T';
            let statusColor = 'bg-amber-100 text-amber-900 border-amber-300';
            let statusDesc = 'Aggregating with neighboring farms in your village cluster to reach the 3.0T truckload threshold.';

            if (isDelivered) {
              statusLabel = 'Delivered at Biogas Plant';
              statusColor = 'bg-emerald-100 text-emerald-900 border-emerald-300';
              statusDesc = 'Weighed and unloaded at Vitthal Udyognagar Biogas Plant. ₹1,000 payout credited via UPI.';
            } else if (isPickedUp) {
              statusLabel = 'Picked Up · Payout Locked';
              statusColor = 'bg-blue-100 text-blue-900 border-blue-300';
              statusDesc = 'OTP verified by driver. Waste is loaded on truck; ₹1,000 payout authorized.';
            } else if (isPooled) {
              statusLabel = 'Driver Assigned · In Transit';
              statusColor = 'bg-emerald-50 text-emerald-800 border-emerald-300';
              statusDesc = 'Truck pool complete (3.0 T). Mini-truck dispatched for cluster pickup.';
            }

            return (
              <div
                key={farm.id || idx}
                className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden"
              >
                {/* Order Top Banner */}
                <div className="p-4 sm:p-5 bg-stone-50/80 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-forest/10 border border-forest/20 flex items-center justify-center text-forest flex-shrink-0">
                      <LeafBadge className="w-5 h-5 text-forest" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-stone-200 text-stone-800">
                          #BST-{farm.id.replace('farm-', '').toUpperCase()}
                        </span>
                        <h3 className="text-base font-bold text-stone-900">
                          {farm.wasteType || 'Agri-Biomass'} Pickup
                        </h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusColor}`}>
                          {statusLabel}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Location: <strong className="text-stone-800">{farm.village}</strong> &bull; Scheduled Date: {farm.date || 'Today'}
                      </p>
                    </div>
                  </div>

                  <div className="text-left sm:text-right bg-white sm:bg-transparent px-3 py-1.5 sm:p-0 rounded-xl border sm:border-0 border-stone-200">
                    <span className="text-[10px] uppercase font-bold text-stone-400 block">Locked Farmer Payout</span>
                    <span className="text-lg font-black text-forest">₹{farm.payout || 1000}</span>
                  </div>
                </div>

                {/* Order Details & OTP Box */}
                <div className="p-4 sm:p-5 space-y-4">
                  {/* Weight & Moisture Stats */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
                      <span className="text-stone-500 text-[11px] block font-medium">Estimated Weight</span>
                      <p className="text-base font-bold text-forest mt-0.5">{farm.wasteTonnes} Tonne</p>
                    </div>

                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
                      <span className="text-stone-500 text-[11px] block font-medium">Residue Quality</span>
                      <p className="text-base font-bold text-stone-800 mt-0.5">{farm.moisture || 'Good (Dry)'}</p>
                    </div>

                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 col-span-2 sm:col-span-1">
                      <span className="text-stone-500 text-[11px] block font-medium">Settlement Method</span>
                      <p className="text-base font-bold text-emerald-800 mt-0.5 flex items-center gap-1">
                        <CheckBadge className="w-3.5 h-3.5 text-emerald-600 inline" /> Direct UPI (Instant)
                      </p>
                    </div>
                  </div>

                  {/* Status Note */}
                  <p className="text-xs text-stone-600 bg-stone-50/70 p-3 rounded-xl border border-stone-200">
                    <strong className="text-stone-800 font-semibold">Status Update:</strong> {statusDesc}
                  </p>

                  {/* 4-Digit Pickup OTP Box (Vital for driver verification) */}
                  {!isDelivered && (
                    <div className="bg-emerald-50/80 border border-emerald-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-forest text-white flex items-center justify-center flex-shrink-0">
                          <LockBadge className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-emerald-950">
                            Your 4-Digit Pickup OTP:
                          </p>
                          <p className="text-[11px] text-emerald-800 mt-0.5">
                            Show or speak this code to the truck driver upon arrival to authorize pickup &amp; lock your ₹1,000 payout.
                          </p>
                        </div>
                      </div>

                      <div className="bg-white px-4 py-2 rounded-xl border-2 border-dashed border-forest text-center self-start sm:self-auto">
                        <span className="font-mono text-xl font-black text-forest tracking-widest">
                          1234
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* 2. BIO-SLURRY RETURN ORDERS */}
          {farmerSlurry.map((order, sIdx) => {
            const isSlurryDelivered = order.deliveryStatus?.toLowerCase().includes('delivered') || currentTrip?.status === 'delivered';

            return (
              <div
                key={order.id || order.orderId || sIdx}
                className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden"
              >
                <div className="p-4 sm:p-5 bg-amber-50/60 border-b border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-800 flex-shrink-0">
                      <FactoryBadge className="w-5 h-5 text-amber-800" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white text-stone-800 border border-stone-200">
                          {order.id || order.orderId || 'SLR-ORDER'}
                        </span>
                        <h3 className="text-base font-bold text-stone-900">
                          Enriched Bio-Slurry Fertilizer
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            isSlurryDelivered
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                              : 'bg-amber-100 text-amber-900 border-amber-300'
                          }`}
                        >
                          {isSlurryDelivered ? 'Delivered to Farm' : 'Scheduled for Return Trip'}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Backhaul Delivery &bull; Arrives with the returning collection truck
                      </p>
                    </div>
                  </div>

                  <div className="text-left sm:text-right bg-white px-3 py-1.5 rounded-xl border border-stone-200 self-start sm:self-auto">
                    <span className="text-[10px] uppercase font-bold text-stone-400 block">Total Price (₹120/bag)</span>
                    <span className="text-base font-black text-amber-900">₹{order.totalPrice || order.bags * 120}</span>
                  </div>
                </div>

                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-700">
                  <div>
                    <p className="font-bold text-stone-900">
                      Quantity: {order.bags} Bags (25 kg each = {order.bags * 25} kg total)
                    </p>
                    <p className="text-stone-500 mt-0.5">
                      Subsidized rate: ₹120 per 25 kg bag (saves ₹180 vs commercial DAP/urea).
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-stone-100 text-stone-700">
                    <TruckBadge className="w-3.5 h-3.5 text-forest" />
                    <span>Circular Backhaul Return</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
