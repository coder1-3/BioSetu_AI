import React, { useState } from 'react';
import { useAppState, useAppDispatch } from '../../context/AppContext';
import { orderBioSlurry } from '../../services/api';
import { PRICING } from '../../data/mockData';
import { PackageBadge, CheckBadge, TruckBadge } from '../ui/Icons';

export default function BioSlurryOrder() {
  const { slurryOrders, currentFarmer } = useAppState();
  const dispatch = useAppDispatch();
  const [bags, setBags] = useState(5);
  const [ordering, setOrdering] = useState(false);
  const [justOrdered, setJustOrdered] = useState(false);

  // Combine live state orders with any farmer-specific past orders
  const farmerOrders = [
    ...slurryOrders.filter((o) => !o.farmerId || o.farmerId === currentFarmer?.id),
    ...(currentFarmer?.slurryOrders || []),
  ];

  async function handleOrder() {
    setOrdering(true);
    setJustOrdered(false);
    try {
      const order = await orderBioSlurry({
        farmId: currentFarmer?.id || 'farmer-patel',
        farmerId: currentFarmer?.id || 'farmer-patel',
        bags,
      });
      dispatch({ type: 'ADD_SLURRY_ORDER', payload: order });
      setJustOrdered(true);
    } finally {
      setOrdering(false);
    }
  }

  const total = bags * PRICING.bioSlurryPerBag;

  return (
    <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-charcoal leading-none">
            Order Bio-Slurry Fertilizer
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Fermented organic bio-fertilizer delivered via return truck backhaul
          </p>
        </div>
        <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center text-forest flex-shrink-0">
          <PackageBadge className="w-4 h-4 text-forest" />
        </div>
      </div>

      {/* Just ordered confirmation banner */}
      {justOrdered && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-3.5 flex items-center gap-2.5 text-xs text-forest">
          <CheckBadge className="w-4 h-4 text-forest flex-shrink-0" />
          <span className="font-semibold">
            Order placed! {bags} bags ({bags * 25} kg) scheduled for delivery on the returning truck.
          </span>
        </div>
      )}

      {/* Product card */}
      <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl p-4 flex justify-between items-center">
        <div>
          <p className="font-bold text-charcoal text-sm">Fermented Bio-Slurry (25 kg Bag)</p>
          <p className="text-xs text-stone-500 mt-0.5">NPK-rich organic soil revitalizer</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-extrabold text-forest">
            ₹{PRICING.bioSlurryPerBag}
          </p>
          <p className="text-[10px] text-stone-400 font-medium">per 25 kg bag</p>
        </div>
      </div>

      {/* Quantity selector */}
      <div className="flex items-center justify-between gap-3 py-1 flex-wrap">
        <label className="text-sm font-bold text-charcoal">Quantity (Bags):</label>

        <div className="flex items-center gap-3">
          <div className="flex items-center border border-stone-300 rounded-xl overflow-hidden bg-white shadow-2xs">
            <button
              type="button"
              onClick={() => setBags(Math.max(1, bags - 1))}
              className="w-11 h-11 flex items-center justify-center text-lg font-bold text-stone-600 hover:bg-stone-50 active:bg-stone-100 transition-colors"
            >
              −
            </button>
            <span className="w-12 h-11 flex items-center justify-center text-base font-bold text-charcoal border-x border-stone-200">
              {bags}
            </span>
            <button
              type="button"
              onClick={() => setBags(bags + 1)}
              className="w-11 h-11 flex items-center justify-center text-lg font-bold text-stone-600 hover:bg-stone-50 active:bg-stone-100 transition-colors"
            >
              +
            </button>
          </div>

          <span className="text-xs text-stone-500">
            Total:{' '}
            <strong className="text-sm sm:text-base font-extrabold text-charcoal">
              ₹{total.toLocaleString('en-IN')}
            </strong>
          </span>
        </div>
      </div>

      <button
        onClick={handleOrder}
        disabled={ordering}
        className="w-full min-h-[48px] bg-forest text-white py-3.5 px-4 rounded-xl font-bold text-sm sm:text-base hover:bg-forest-light transition-all active:scale-[0.99] disabled:opacity-50 shadow-sm flex items-center justify-center gap-2"
      >
        <TruckBadge className="w-4 h-4 text-white flex-shrink-0" />
        <span className="truncate">
          {ordering
            ? 'Booking Return Trip…'
            : `Book ${bags} Bags on Return Truck (₹${total.toLocaleString('en-IN')})`}
        </span>
      </button>

      {/* Recent orders preview */}
      {farmerOrders.length > 0 && (
        <div className="pt-2 border-t border-stone-100 space-y-2">
          <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
            Your Bio-Slurry Orders ({farmerOrders.length})
          </p>
          <div className="space-y-1.5">
            {farmerOrders.slice(0, 2).map((order) => (
              <div
                key={order.id || order.orderId}
                className="flex justify-between items-center bg-stone-50 rounded-lg px-3 py-2 text-xs"
              >
                <span className="text-charcoal font-medium">
                  {order.bags} bags · ₹{order.totalPrice?.toLocaleString('en-IN')}
                  <span className="text-stone-400 font-normal ml-1.5">({order.date})</span>
                </span>
                <span className="text-forest font-bold text-[11px] bg-green-100/70 px-2 py-0.5 rounded">
                  {order.deliveryStatus}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
