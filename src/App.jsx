import React from 'react';
import { useAppState, useAppDispatch } from './context/AppContext';
import TopBar from './components/TopBar';
import UnifiedLogin from './components/auth/UnifiedLogin';
import FarmerHeader from './components/farmer/FarmerHeader';
import FarmerHistory from './components/farmer/FarmerHistory';
import ActiveOrders from './components/farmer/ActiveOrders';
import WasteUploadCard from './components/farmer/WasteUploadCard';
import SubsidyChecker from './components/farmer/SubsidyChecker';
import BioSlurryOrder from './components/farmer/BioSlurryOrder';
import TripDispatch from './components/driver/TripDispatch';
import PickupChecklist from './components/driver/PickupChecklist';
import DriverHistory from './components/driver/DriverHistory';
import RouteMapView from './components/admin/RouteMapView';
import TripStatus from './components/admin/TripStatus';
import PayoutBreakdown from './components/admin/PayoutBreakdown';
import DailyRevenueTable from './components/admin/DailyRevenueTable';
import MonthlyArchiveView from './components/admin/MonthlyArchiveView';
import { TruckBadge, SparkBadge, RupeeBadge, FactoryBadge } from './components/ui/Icons';

export default function App() {
  const { role, currentUser } = useAppState();

  const isAuth = Boolean(role && currentUser);

  return (
    <div className="min-h-screen bg-paper flex flex-col overflow-x-clip max-w-full">
      <TopBar />

      <main
        className={`flex-1 mx-auto w-full px-3 sm:px-6 py-4 sm:py-6 max-w-full ${
          !isAuth
            ? 'max-w-2xl'
            : role === 'admin'
            ? 'max-w-5xl space-y-4 sm:space-y-6'
            : 'max-w-2xl space-y-4 sm:space-y-6'
        }`}
      >
        {!isAuth && <UnifiedLogin />}
        {isAuth && role === 'farmer' && <FarmerView />}
        {isAuth && role === 'driver' && <DriverView />}
        {isAuth && role === 'admin' && <AdminView />}
      </main>
    </div>
  );
}

/* ---- per-role layouts ------------------------------------------------- */

function FarmerView() {
  const { farmerSubTab } = useAppState();

  return (
    <div className="space-y-4 sm:space-y-6 max-w-full">
      <FarmerHeader />

      {farmerSubTab === 'active_orders' ? (
        <ActiveOrders />
      ) : farmerSubTab === 'history' ? (
        <FarmerHistory />
      ) : (
        <>
          <WasteUploadCard />
          <SubsidyChecker />
          <BioSlurryOrder />
        </>
      )}
    </div>
  );
}

function DriverView() {
  const { currentTrip, driverSubTab } = useAppState();
  const dispatch = useAppDispatch();

  return (
    <div className="space-y-4 sm:space-y-6 max-w-full">
      {/* Driver Workspace Sub-Nav */}
      <div className="bg-white rounded-2xl border border-stone-200 p-1.5 sm:p-2 shadow-xs max-w-full">
        <div className="flex bg-stone-100 p-1 rounded-xl gap-1 w-full">
          <button
            onClick={() => dispatch({ type: 'SET_DRIVER_SUB_TAB', payload: 'dispatch' })}
            className={`flex-1 min-h-[44px] py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
              driverSubTab === 'dispatch'
                ? 'bg-forest text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <TruckBadge className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Active Trip Dispatch</span>
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_DRIVER_SUB_TAB', payload: 'history' })}
            className={`flex-1 min-h-[44px] py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
              driverSubTab === 'history'
                ? 'bg-forest text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <RupeeBadge className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">My History &amp; Earnings</span>
          </button>
        </div>
      </div>

      {driverSubTab === 'history' ? (
        <DriverHistory />
      ) : !currentTrip ? (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-8 text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-forest/10 flex items-center justify-center text-forest mx-auto mb-4">
            <TruckBadge className="w-8 h-8 text-forest" />
          </div>
          <h2 className="text-xl font-bold text-charcoal">No Active Dispatches Yet</h2>
          <p className="mt-2 text-sm text-stone-500 max-w-md mx-auto">
            Waiting for local farms in the Anand–Vadodara belt to pool waste up to the 3.0 Tonne truck capacity.
          </p>
          <button
            onClick={() => dispatch({ type: 'PRELOAD_DRIVER_TRIP' })}
            className="mt-6 bg-forest text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-forest-light transition-all shadow-sm inline-flex items-center gap-1.5"
          >
            <SparkBadge className="w-4 h-4 text-white" />
            <span>Pre-load 3.0T Pooled Trip for Testing</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <TripDispatch />
          {currentTrip.status !== 'pending' && <PickupChecklist />}
        </div>
      )}
    </div>
  );
}

function AdminView() {
  const { adminTab } = useAppState();
  const dispatch = useAppDispatch();

  // Handle default or legacy tab keys gracefully
  const currentTab =
    adminTab === 'current_month' || adminTab === 'daily'
      ? 'current_month'
      : adminTab === 'archive' || adminTab === 'history'
      ? 'archive'
      : 'map';

  return (
    <div className="space-y-6">
      {/* Admin Workspace Navigation Tabs (3 Clean Tabs) */}
      <div className="bg-white rounded-2xl border border-stone-200 p-2 shadow-xs">
        <div className="flex flex-wrap sm:flex-nowrap bg-stone-100 p-1 rounded-xl gap-1">
          <button
            onClick={() => dispatch({ type: 'SET_ADMIN_TAB', payload: 'map' })}
            className={`flex-1 py-2 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
              currentTab === 'map'
                ? 'bg-forest text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <TruckBadge className="w-4 h-4" />
            <span>Live Fleet &amp; Map</span>
          </button>

          <button
            onClick={() => dispatch({ type: 'SET_ADMIN_TAB', payload: 'current_month' })}
            className={`flex-1 py-2 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
              currentTab === 'current_month'
                ? 'bg-forest text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <FactoryBadge className="w-4 h-4" />
            <span>Current Month (Day-Wise)</span>
          </button>

          <button
            onClick={() => dispatch({ type: 'SET_ADMIN_TAB', payload: 'archive' })}
            className={`flex-1 py-2 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
              currentTab === 'archive'
                ? 'bg-forest text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <RupeeBadge className="w-4 h-4" />
            <span>Monthly Revenue Archive</span>
          </button>
        </div>
      </div>

      {/* Tab Panels */}
      {currentTab === 'map' && (
        <div className="space-y-6">
          <RouteMapView />
          <div className="grid gap-6 sm:grid-cols-2">
            <TripStatus />
            <PayoutBreakdown />
          </div>
        </div>
      )}

      {currentTab === 'current_month' && <DailyRevenueTable />}

      {currentTab === 'archive' && <MonthlyArchiveView />}
    </div>
  );
}
