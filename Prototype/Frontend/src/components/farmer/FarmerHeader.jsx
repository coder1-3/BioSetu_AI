import React from 'react';
import { useAppState, useAppDispatch } from '../../context/AppContext';
import { MapPinBadge, LogoutBadge, PackageBadge, HistoryBadge, TruckBadge } from '../ui/Icons';

export default function FarmerHeader() {
  const { currentFarmer, farmerSubTab, farms, slurryOrders } = useAppState();
  const dispatch = useAppDispatch();

  if (!currentFarmer) return null;

  const farmerFirstName = (currentFarmer.name || '').split(' ')[0].toLowerCase();
  const farmerFarms = (farms || []).filter(
    (f) =>
      f.farmerId === currentFarmer.id ||
      (f.farmer && f.farmer.toLowerCase().includes(farmerFirstName))
  );
  const activeOrdersCount = farmerFarms.length + (slurryOrders || []).length;

  return (
    <div className="space-y-4">
      {/* Farmer Profile & Switch Bar */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-forest text-white font-bold flex items-center justify-center text-lg flex-shrink-0">
            {currentFarmer.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-charcoal leading-tight">
                {currentFarmer.name}
              </h2>
              <span className="bg-green-100 text-forest text-xs font-semibold px-2 py-0.5 rounded-full">
                Verified Farmer
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
              <MapPinBadge className="w-3.5 h-3.5 text-stone-400 inline" />
              <span>Village: <strong className="text-charcoal font-medium">{currentFarmer.village}</strong> · {currentFarmer.mobile}</span>
            </p>
          </div>
        </div>

        <button
          onClick={() => dispatch({ type: 'LOGOUT' })}
          className="self-start sm:self-auto min-h-[40px] px-3.5 py-2 border border-stone-300 rounded-lg text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-50 transition-colors flex items-center gap-1.5"
          title="Switch to another farmer or log out"
        >
          <LogoutBadge className="w-3.5 h-3.5 text-stone-500" />
          <span>Switch / Log Out</span>
        </button>
      </div>

      {/* 3-Tab Sub-Navigation (Optimized for Mobile Touch) */}
      <div className="bg-stone-200/80 p-1 rounded-xl grid grid-cols-3 gap-1">
        <button
          onClick={() => dispatch({ type: 'SET_FARMER_SUB_TAB', payload: 'orders' })}
          className={`min-h-[44px] py-2 px-1.5 sm:px-4 rounded-lg font-bold text-xs sm:text-sm transition-all text-center flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 ${
            farmerSubTab === 'orders'
              ? 'bg-white text-forest shadow-xs'
              : 'text-stone-600 hover:text-charcoal hover:bg-white/40'
          }`}
        >
          <PackageBadge className={`w-4 h-4 flex-shrink-0 ${farmerSubTab === 'orders' ? 'text-forest' : 'text-stone-500'}`} />
          <span className="truncate">New Pickup</span>
        </button>

        <button
          onClick={() => dispatch({ type: 'SET_FARMER_SUB_TAB', payload: 'active_orders' })}
          className={`min-h-[44px] py-2 px-1.5 sm:px-4 rounded-lg font-bold text-xs sm:text-sm transition-all text-center flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 ${
            farmerSubTab === 'active_orders'
              ? 'bg-white text-forest shadow-xs'
              : 'text-stone-600 hover:text-charcoal hover:bg-white/40'
          }`}
        >
          <div className="flex items-center gap-1">
            <TruckBadge className={`w-4 h-4 flex-shrink-0 ${farmerSubTab === 'active_orders' ? 'text-forest' : 'text-stone-500'}`} />
            {activeOrdersCount > 0 && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  farmerSubTab === 'active_orders'
                    ? 'bg-forest text-white'
                    : 'bg-stone-300 text-stone-700'
                }`}
              >
                {activeOrdersCount}
              </span>
            )}
          </div>
          <span className="truncate">Active Orders</span>
        </button>

        <button
          onClick={() => dispatch({ type: 'SET_FARMER_SUB_TAB', payload: 'history' })}
          className={`min-h-[44px] py-2 px-1.5 sm:px-4 rounded-lg font-bold text-xs sm:text-sm transition-all text-center flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 ${
            farmerSubTab === 'history'
              ? 'bg-white text-forest shadow-xs'
              : 'text-stone-600 hover:text-charcoal hover:bg-white/40'
          }`}
        >
          <HistoryBadge className={`w-4 h-4 flex-shrink-0 ${farmerSubTab === 'history' ? 'text-forest' : 'text-stone-500'}`} />
          <span className="truncate">My History</span>
        </button>
      </div>
    </div>
  );
}
