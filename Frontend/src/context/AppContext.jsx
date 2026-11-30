import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { createTrip } from '../services/api';
import {
  MOCK_FARMS,
  DEMO_THIRD_FARM,
  DEMO_DRIVERS,
  DEFAULT_DEMO_TRIP,
  MOCK_PLANT_DAILY_OPS,
  MOCK_DATE_WISE_TRIPS,
  MOCK_ACTIVE_TRUCKS,
  MOCK_MONTHLY_ARCHIVE,
} from '../data/mockData';

// ----- contexts --------------------------------------------------------

const StateCtx = createContext(undefined);
const DispatchCtx = createContext(undefined);

const initialDriverHistories = DEMO_DRIVERS.reduce((acc, d) => {
  acc[d.id] = d;
  return acc;
}, {});

// Helper to load persisted data from localStorage (defaults to 2 pre-loaded farms: 2.0 T)
function getStoredState() {
  const freshDemoTrip = {
    ...DEFAULT_DEMO_TRIP,
    id: 'TRIP-3011',
    status: 'pending',
    driverId: null,
    driverName: null,
    farms: DEFAULT_DEMO_TRIP.farms.map((f) => ({
      ...f,
      status: 'pooled',
      verified: false,
      otp: '1234',
    })),
  };

  try {
    const raw = localStorage.getItem('biosetu_app_state');
    if (raw) {
      const parsed = JSON.parse(raw);
      let trip = parsed.currentTrip;
      // If trip is delivered or missing, start fresh with pending available trip
      if (!trip || trip.status === 'delivered') {
        trip = freshDemoTrip;
      } else if (trip.status === 'pending') {
        // Force all stops to start unverified
        trip = {
          ...trip,
          farms: (trip.farms || []).map((f) => ({
            ...f,
            status: 'pooled',
            verified: false,
            otp: f.otp || '1234',
          })),
        };
      }
      return {
        farms: parsed.farms && parsed.farms.length > 0 ? parsed.farms : MOCK_FARMS,
        currentTrip: trip,
        slurryOrders: parsed.slurryOrders || [],
        driverHistories: parsed.driverHistories || initialDriverHistories,
        plantDailyOps: parsed.plantDailyOps || MOCK_PLANT_DAILY_OPS,
        dateWiseTrips: parsed.dateWiseTrips || MOCK_DATE_WISE_TRIPS,
        activeTrucks: parsed.activeTrucks || MOCK_ACTIVE_TRUCKS,
        selectedTruckId: parsed.selectedTruckId || 'truck-1',
        activeMonth: parsed.activeMonth || '2026-11',
        monthlyArchive: parsed.monthlyArchive || MOCK_MONTHLY_ARCHIVE,
        demoLoaded: true,
      };
    }
  } catch (err) {
    console.warn('Could not read from localStorage:', err);
  }
  return {
    farms: MOCK_FARMS,
    currentTrip: freshDemoTrip,
    slurryOrders: [],
    driverHistories: initialDriverHistories,
    plantDailyOps: MOCK_PLANT_DAILY_OPS,
    dateWiseTrips: MOCK_DATE_WISE_TRIPS,
    activeTrucks: MOCK_ACTIVE_TRUCKS,
    selectedTruckId: 'truck-1',
    activeMonth: '2026-11',
    monthlyArchive: MOCK_MONTHLY_ARCHIVE,
    demoLoaded: true,
  };
}

const saved = getStoredState();

// ----- initial state ---------------------------------------------------

const initialState = {
  role: null,            // farmer | driver | admin | null (null = Unified Login Screen)
  currentUser: null,     // { id, role, name, ... } or null
  currentFarmer: null,   // currently logged-in farmer
  currentDriver: null,   // currently logged-in driver
  currentAdmin: null,    // currently logged-in admin
  farmerSubTab: 'orders', // orders | history
  driverSubTab: 'dispatch', // dispatch | history
  adminTab: 'map',        // map | current_month | archive
  farms: saved.farms,
  currentTrip: saved.currentTrip,
  farmerEstimate: null,  // last CV estimation result
  subsidyResult: null,   // last subsidy check result
  slurryOrders: saved.slurryOrders,
  driverHistories: saved.driverHistories,
  plantDailyOps: saved.plantDailyOps,
  dateWiseTrips: saved.dateWiseTrips,
  activeTrucks: saved.activeTrucks,
  selectedTruckId: saved.selectedTruckId,
  activeMonth: saved.activeMonth,
  monthlyArchive: saved.monthlyArchive,
  demoLoaded: saved.demoLoaded,
};

// ----- reducer ---------------------------------------------------------

function reducer(state, action) {
  switch (action.type) {
    case 'LOGIN_SUCCESS': {
      const { role, user } = action.payload;
      return {
        ...state,
        role,
        currentUser: user,
        currentFarmer: role === 'farmer' ? user : state.currentFarmer,
        currentDriver: role === 'driver' ? user : state.currentDriver,
        currentAdmin: role === 'admin' ? user : state.currentAdmin,
        driverSubTab: 'dispatch',
        adminTab: 'map',
      };
    }

    case 'LOGOUT':
      return {
        ...state,
        role: null,
        currentUser: null,
        currentFarmer: null,
        currentDriver: null,
        currentAdmin: null,
        farmerSubTab: 'orders',
        driverSubTab: 'dispatch',
        adminTab: 'map',
      };

    case 'SET_ROLE':
      return { ...state, role: action.payload };

    case 'SET_FARMER':
      return {
        ...state,
        role: 'farmer',
        currentUser: action.payload,
        currentFarmer: action.payload,
      };

    case 'SET_FARMER_SUB_TAB':
      return { ...state, farmerSubTab: action.payload };

    case 'SET_DRIVER_SUB_TAB':
      return { ...state, driverSubTab: action.payload };

    case 'SET_ADMIN_TAB':
      return { ...state, adminTab: action.payload };

    case 'SET_SELECTED_TRUCK':
      return { ...state, selectedTruckId: action.payload };

    case 'CLOSE_CURRENT_MONTH': {
      const ops = state.plantDailyOps || [];
      const totalTrips = ops.reduce((s, d) => s + d.tripsCount, 0);
      const totalTonnes = ops.reduce((s, d) => s + d.loadTonnes, 0);
      const grossRevenue = ops.reduce((s, d) => s + d.grossRevenue, 0);
      const bioSetuNet = ops.reduce((s, d) => s + d.bioSetuNet, 0);
      const driversPayout = ops.reduce((s, d) => s + d.driversPayout, 0);
      const farmersPayout = ops.reduce((s, d) => s + d.farmersPayout, 0);

      const isNov = state.activeMonth === '2026-11';
      const label = isNov ? 'November 2026' : `Month ${state.activeMonth}`;
      const nextMonth = isNov ? '2026-12' : `2027-01`;

      const newArchiveRecord = {
        monthId: state.activeMonth,
        monthLabel: label,
        status: 'Finalized & Closed',
        closedAt: '30 Nov 2026, 11:59 PM (Closed)',
        totalTrips,
        totalTonnes: Number(totalTonnes.toFixed(1)),
        grossRevenue,
        bioSetuNet,
        driversPayout,
        farmersPayout,
        avgDailyLoad: `${(totalTonnes / Math.max(ops.length, 1)).toFixed(1)} T/day`,
        topCluster: 'Anand, Karamsad & Padra',
      };

      return {
        ...state,
        activeMonth: nextMonth,
        monthlyArchive: [newArchiveRecord, ...(state.monthlyArchive || [])],
        plantDailyOps: [], // Reset current month day-wise log to 0 for the new month!
      };
    }

    case 'RESTORE_NOVEMBER_DEMO':
      return {
        ...state,
        activeMonth: '2026-11',
        monthlyArchive: MOCK_MONTHLY_ARCHIVE,
        plantDailyOps: MOCK_PLANT_DAILY_OPS,
      };

    case 'LOAD_DEMO':
      return { ...state, farms: action.payload, demoLoaded: true };

    case 'PRELOAD_DRIVER_TRIP': {
      const freshTrip = {
        ...DEFAULT_DEMO_TRIP,
        id: 'TRIP-3011',
        status: 'pending',
        driverId: null,
        driverName: null,
        farms: DEFAULT_DEMO_TRIP.farms.map((f) => ({
          ...f,
          status: 'pooled',
          verified: false,
          otp: '1234',
        })),
      };
      return {
        ...state,
        farms: freshTrip.farms.map((f) => ({ ...f, status: 'pooled', verified: false })),
        currentTrip: freshTrip,
        demoLoaded: true,
      };
    }

    case 'ADD_FARM':
      return { ...state, farms: [...state.farms, action.payload] };

    case 'SET_ESTIMATE':
      return { ...state, farmerEstimate: action.payload };

    case 'CLEAR_ESTIMATE':
      return { ...state, farmerEstimate: null };

    case 'SET_SUBSIDY_RESULT':
      return { ...state, subsidyResult: action.payload };

    case 'CLEAR_SUBSIDY':
      return { ...state, subsidyResult: null };

    case 'ADD_SLURRY_ORDER':
      return { ...state, slurryOrders: [...state.slurryOrders, action.payload] };

    case 'CREATE_TRIP':
      return {
        ...state,
        currentTrip: action.payload,
        farms: state.farms.map((f) =>
          action.payload.farms.some((tf) => tf.id === f.id)
            ? { ...f, status: 'pooled' }
            : f,
        ),
      };

    case 'ACCEPT_TRIP': {
      const driverId = action.payload?.driverId || state.currentDriver?.id || 'driver-kiran';
      const driverName = action.payload?.driverName || state.currentDriver?.name || 'Kiranbhai Rathod';
      return {
        ...state,
        currentTrip: {
          ...state.currentTrip,
          status: 'accepted',
          driverId,
          driverName,
          farms: (state.currentTrip?.farms || []).map((f) => ({
            ...f,
            status: 'pooled',
            verified: false,
          })),
        },
      };
    }

    case 'UPDATE_PICKUP':
      return {
        ...state,
        farms: state.farms.map((f) =>
          f.id === action.payload ? { ...f, status: 'pickedUp', verified: true } : f,
        ),
        currentTrip: {
          ...state.currentTrip,
          farms: (state.currentTrip?.farms || []).map((f) =>
            f.id === action.payload ? { ...f, status: 'pickedUp', verified: true } : f,
          ),
        },
      };

    case 'CONFIRM_DELIVERY': {
      const trip = state.currentTrip;
      const driverId = state.currentDriver?.id || 'driver-kiran';
      const todayStr = '2026-11-30';
      const todayFormatted = '30 Nov 2026';

      // 1. Update Driver History
      const driver = state.driverHistories?.[driverId] || DEMO_DRIVERS.find(d => d.id === driverId) || DEMO_DRIVERS[0];
      const newTripEntry = {
        id: trip?.id || `TRIP-${Date.now().toString().slice(-4)}`,
        date: todayFormatted,
        route: trip?.farms ? trip.farms.map(f => f.village).join(' → ') + ' → Plant' : 'Karamsad → Padra → Anand → Plant',
        loadTonnes: trip?.totalTonnes || 3.0,
        distanceKm: trip?.totalDistanceKm || 34,
        backhaul: '8 Bags Bio-Slurry Delivered',
        payout: 1650,
        upiStatus: 'Paid via UPI (Txn #' + Math.floor(100000 + Math.random() * 900000) + ')',
      };

      const updatedDriverHistory = {
        ...driver,
        thisWeekTrips: {
          earnings: (driver.thisWeekTrips?.earnings || 0) + 1650,
          tripsCompleted: (driver.thisWeekTrips?.tripsCompleted || 0) + 1,
          tonnesHauled: Number(((driver.thisWeekTrips?.tonnesHauled || 0) + (trip?.totalTonnes || 3.0)).toFixed(1)),
          distanceKm: (driver.thisWeekTrips?.distanceKm || 0) + (trip?.totalDistanceKm || 34),
        },
        allTimeTrips: {
          earnings: (driver.allTimeTrips?.earnings || 0) + 1650,
          tripsCompleted: (driver.allTimeTrips?.tripsCompleted || 0) + 1,
          tonnesHauled: Number(((driver.allTimeTrips?.tonnesHauled || 0) + (trip?.totalTonnes || 3.0)).toFixed(1)),
          slurryDeliveries: (driver.allTimeTrips?.slurryDeliveries || 0) + 1,
        },
        history: [newTripEntry, ...(driver.history || [])],
      };

      // 2. Update Plant Daily Operations
      const existingTodayIndex = state.plantDailyOps.findIndex(d => d.date === todayStr);
      let newDailyOps = [...state.plantDailyOps];
      if (existingTodayIndex >= 0) {
        const cur = newDailyOps[existingTodayIndex];
        newDailyOps[existingTodayIndex] = {
          ...cur,
          loadTonnes: Number((cur.loadTonnes + (trip?.totalTonnes || 3.0)).toFixed(1)),
          tripsCount: cur.tripsCount + 1,
          grossRevenue: cur.grossRevenue + 5400,
          farmersPayout: cur.farmersPayout + 3000,
          driversPayout: cur.driversPayout + 1650,
          bioSetuNet: cur.bioSetuNet + 750,
        };
      } else {
        newDailyOps.unshift({
          date: todayStr,
          dayLabel: 'Today (30 Nov)',
          loadTonnes: trip?.totalTonnes || 3.0,
          tripsCount: 1,
          grossRevenue: 5400,
          farmersPayout: 3000,
          driversPayout: 1650,
          bioSetuNet: 750,
        });
      }

      // 3. Update Date-Wise Trips Catalogue
      const todayTrips = state.dateWiseTrips[todayStr] || [];
      const newDetailedTrip = {
        tripId: trip?.id || 'TRIP-3011',
        time: '11:45 AM',
        truckPlate: state.currentDriver?.plate || 'GJ-06-AX-4412',
        driverName: state.currentDriver?.name || 'Kiranbhai Rathod',
        route: trip?.farms ? trip.farms.map(f => f.village).join(' → ') + ' → Biogas Plant' : 'Karamsad → Padra → Anand → Biogas Plant',
        totalLoad: `${trip?.totalTonnes || 3.0} T`,
        revenue: 5400,
        farmersPayout: 3000,
        driverPayout: 1650,
        platformMargin: 750,
        slurryBackhaul: '8 Bags Bio-Slurry to Karamsad & Anand',
        stops: trip?.farms?.map((f, i) => ({
          farm: f.name || `Farm ${String.fromCharCode(65 + i)}`,
          farmer: f.farmerName || 'Farmer',
          village: f.village || 'Anand',
          tonnes: f.wasteTonnes || 1.0,
          otpVerified: true,
          payout: 1000,
          time: '11:15 AM',
        })) || [
          { farm: 'Farm A', farmer: 'Rameshbhai Patel', village: 'Karamsad', tonnes: 1.0, otpVerified: true, payout: 1000, time: '10:45 AM' },
          { farm: 'Farm B', farmer: 'Sureshbhai Solanki', village: 'Padra', tonnes: 1.0, otpVerified: true, payout: 1000, time: '11:10 AM' },
          { farm: 'Farm C', farmer: 'Maheshbhai Parmar', village: 'Anand', tonnes: 1.0, otpVerified: true, payout: 1000, time: '11:35 AM' },
        ],
      };

      const newDateWiseTrips = {
        ...state.dateWiseTrips,
        [todayStr]: [newDetailedTrip, ...todayTrips],
      };

      // 4. Update Active Trucks Telemetry
      const updatedTrucks = state.activeTrucks.map(t => {
        if (t.driverId === driverId || t.id === state.selectedTruckId || t.id === 'truck-1') {
          return {
            ...t,
            status: 'Delivered',
            tripStage: 'delivered',
            currentLoad: '0.0 / 3.0 Tonnes (Empty)',
            nextDestination: 'Biogas Plant → Depo Bay',
            routeProgress: 'Trip Completed (100%)',
          };
        }
        return t;
      });

      return {
        ...state,
        currentTrip: { ...state.currentTrip, status: 'delivered' },
        farms: state.farms.map((f) =>
          f.status === 'pooled' || f.status === 'pickedUp'
            ? { ...f, status: 'delivered' }
            : f,
        ),
        driverHistories: {
          ...state.driverHistories,
          [driverId]: updatedDriverHistory,
        },
        plantDailyOps: newDailyOps,
        dateWiseTrips: newDateWiseTrips,
        activeTrucks: updatedTrucks,
      };
    }

    case 'RESET_ALL':
      try {
        localStorage.removeItem('biosetu_app_state');
      } catch (err) {}
      return {
        ...initialState,
        farms: MOCK_FARMS.map((f) => ({ ...f, status: 'waiting' })),
        currentTrip: {
          ...DEFAULT_DEMO_TRIP,
          id: 'TRIP-3011',
          status: 'pending',
          driverId: null,
          driverName: null,
          farms: DEFAULT_DEMO_TRIP.farms.map((f) => ({
            ...f,
            status: 'pooled',
            verified: false,
            otp: '1234',
          })),
        },
        slurryOrders: [],
        driverHistories: initialDriverHistories,
        plantDailyOps: MOCK_PLANT_DAILY_OPS,
        dateWiseTrips: MOCK_DATE_WISE_TRIPS,
        activeTrucks: MOCK_ACTIVE_TRUCKS.map((t) => ({ ...t, status: 'In Transit', tripStage: 'in_progress' })),
        selectedTruckId: 'truck-1',
        activeMonth: '2026-11',
        monthlyArchive: MOCK_MONTHLY_ARCHIVE,
        demoLoaded: true,
      };

    default:
      return state;
  }
}

// ----- provider --------------------------------------------------------

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Auto-pool: when waiting farms hit ≥ 3.0 T, create the trip automatically
  useEffect(() => {
    const waiting = state.farms.filter((f) => f.status === 'waiting');
    const totalT = waiting.reduce((s, f) => s + f.wasteTonnes, 0);

    if (totalT >= 3.0 && (!state.currentTrip || state.currentTrip.status === 'delivered')) {
      createTrip(waiting).then((trip) => {
        dispatch({ type: 'CREATE_TRIP', payload: trip });
      });
    }
  }, [state.farms, state.currentTrip]);

  // Sync shared operational state to localStorage so role switching persists data
  useEffect(() => {
    try {
      const payload = {
        farms: state.farms,
        currentTrip: state.currentTrip,
        slurryOrders: state.slurryOrders,
        driverHistories: state.driverHistories,
        plantDailyOps: state.plantDailyOps,
        dateWiseTrips: state.dateWiseTrips,
        activeTrucks: state.activeTrucks,
        selectedTruckId: state.selectedTruckId,
        activeMonth: state.activeMonth,
        monthlyArchive: state.monthlyArchive,
        demoLoaded: state.demoLoaded,
      };
      localStorage.setItem('biosetu_app_state', JSON.stringify(payload));
    } catch (e) {
      // Ignore quota/private browsing issues
    }
  }, [
    state.farms,
    state.currentTrip,
    state.slurryOrders,
    state.driverHistories,
    state.plantDailyOps,
    state.dateWiseTrips,
    state.activeTrucks,
    state.selectedTruckId,
    state.activeMonth,
    state.monthlyArchive,
    state.demoLoaded,
  ]);

  return (
    <StateCtx.Provider value={state}>
      <DispatchCtx.Provider value={dispatch}>{children}</DispatchCtx.Provider>
    </StateCtx.Provider>
  );
}

// ----- hooks -----------------------------------------------------------

export function useAppState() {
  const ctx = useContext(StateCtx);
  if (ctx === undefined)
    throw new Error('useAppState must be used within <AppProvider>');
  return ctx;
}

export function useAppDispatch() {
  const ctx = useContext(DispatchCtx);
  if (ctx === undefined)
    throw new Error('useAppDispatch must be used within <AppProvider>');
  return ctx;
}
