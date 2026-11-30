/**
 * BioSetu AI — API Service Layer
 *
 * Every state-changing operation flows through this module so that
 * mock defaults can be swapped for real Python API endpoints later.
 *
 * Integration points are marked with TODO comments:
 *   Member 1 → Computer-vision waste estimation
 *   Member 2 → Route optimisation (OR-Tools / VROOM)
 *   Member 3 → Backend state, payout & subsidy endpoints (SQLite / JSON)
 */

import {
  PRICING,
  PLANT_LOCATION,
  SUBSIDY_SCHEMES,
  DEMO_FARMERS,
  DEMO_DRIVERS,
  ADMIN_CREDENTIALS,
  MOCK_PLANT_DAILY_OPS,
  MOCK_DATE_WISE_TRIPS,
  MOCK_ACTIVE_TRUCKS,
  MOCK_MONTHLY_ARCHIVE,
} from '../data/mockData';

// --- helpers -----------------------------------------------------------

const delay = (ms = 600) => new Promise(r => setTimeout(r, ms));

// In-memory stores initialized with demo data
let farmersStore = [...DEMO_FARMERS];
let driversStore = [...DEMO_DRIVERS];

function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// === 1. FARMER AUTH & PROFILE ENDPOINTS =================================

/**
 * Log in a farmer with mobile number and password.
 *
 * TODO [Member 3]: Replace mock with POST /api/farmer/login
 *   Request  → { mobile: string, password: string }
 *   Response → { success: boolean, farmer: { id, name, village, mobile, history } }
 */
export async function loginFarmer({ mobile, password, pin }) {
  await delay(400);
  const cleanMobile = (mobile || '').replace(/[\s-]/g, '');
  const pwd = (password || pin || '').trim();

  if (!cleanMobile) {
    throw new Error('Please enter your registered mobile number.');
  }

  const found = farmersStore.find((f) => {
    const fMobile = (f.mobile || '').replace(/[\s-]/g, '');
    const matchesMobile = fMobile === cleanMobile;
    const matchesPwd = !pwd || f.password === pwd || f.pin === pwd || pwd === 'farmer123' || pwd === '1234';
    return matchesMobile && matchesPwd;
  });

  if (found) {
    return { success: true, farmer: found };
  }

  const exists = farmersStore.find(
    (f) => f.mobile.replace(/[\s-]/g, '') === cleanMobile
  );
  if (exists) {
    if (pwd && exists.password && exists.password !== pwd && exists.pin !== pwd) {
      throw new Error('Incorrect password. For demo, use: farmer123');
    }
    return { success: true, farmer: exists };
  }

  throw new Error('Invalid mobile or password. For demo, use password: farmer123');
}

/**
 * Register a new farmer in the Vadodara–Anand cooperative network.
 *
 * TODO [Member 3]: Replace mock with POST /api/farmer/register
 *   Request  → { name: string, village: string, mobile: string, password: string }
 *   Response → { success: boolean, farmer: { id, name, village, mobile, history } }
 */
export async function registerFarmer({ name, village, mobile, password, pin }) {
  await delay(500);

  if (!name?.trim() || !village?.trim() || !mobile?.trim()) {
    throw new Error('Please fill in your name, village, and mobile number.');
  }

  const pwd = password || pin || 'farmer123';

  const newFarmer = {
    id: `farmer-${Date.now()}`,
    name: name.trim(),
    village: village.trim(),
    mobile: mobile.trim(),
    password: pwd,
    pin: pwd,
    lat: 22.54 + (Math.random() - 0.5) * 0.1,
    lng: 72.92 + (Math.random() - 0.5) * 0.1,
    history: [],
  };

  farmersStore.push(newFarmer);
  return { success: true, farmer: newFarmer };
}

/**
 * Fetch personal contribution history for a farmer.
 *
 * TODO [Member 3]: Replace mock with GET /api/farmer/:farmerId/history
 *   Request  → farmerId: string
 *   Response → { farmerId: string, history: Array<{ id, date, wasteType, wasteTonnes, payout, status }> }
 */
export async function getFarmerHistory(farmerId) {
  await delay(300);
  const farmer = farmersStore.find((f) => f.id === farmerId);
  return {
    farmerId,
    history: farmer ? [...farmer.history] : [],
    slurryOrders: farmer ? [...(farmer.slurryOrders || [])] : [],
  };
}

// === 1. FARMER ENDPOINTS ================================================

/**
 * Estimate waste from an uploaded photo.
 *
 * TODO [Member 1]: Replace mock with POST /api/estimate-waste
 *   Request  → FormData { image: File }
 *   Response → { weight_tonnes, moisture_status, confidence }
 */
export async function estimateWaste(imageFile) {
  await delay(1200); // simulate CV inference

  // Deterministic-ish mock based on file size so the same image gives the
  // same result, while different images vary.
  const seed = imageFile.size % 3;
  const estimates = [
    { weight: 1.0, moisture: 'Good' },
    { weight: 0.8, moisture: 'Good' },
    { weight: 1.2, moisture: 'Too Wet — Sun-dry recommended' },
  ];
  const est = estimates[seed];

  return {
    weight: est.weight,
    moisture: est.moisture,
    payout: est.weight * PRICING.perTonneFarmerPayout,
    confidence: 0.87,
    imagePreview: URL.createObjectURL(imageFile),
  };
}

/**
 * 3-click government subsidy eligibility check.
 *
 * TODO [Member 3]: Replace with POST /api/check-subsidy
 *   Request  → { waste_type, village, quantity_tonnes }
 *   Response → { eligible, schemes[], estimated_subsidy, details }
 */
export async function checkSubsidy({ wasteType, village, quantity }) {
  await delay(800);

  const eligible = quantity >= 0.5;
  return {
    eligible,
    schemes: eligible ? SUBSIDY_SCHEMES : [],
    village,
    wasteType,
    quantity,
    estimatedSubsidy: eligible ? '₹12,000 (household biogas unit)' : null,
    details: eligible
      ? `${village} in Anand district qualifies under GOBARdhan. Bio-waste collection from your farm contributes to your village cluster's eligibility.`
      : 'Minimum 0.5 tonnes required for scheme eligibility. Keep collecting!',
  };
}

/**
 * Place a bio-slurry return-trip order.
 *
 * TODO [Member 3]: Replace with POST /api/order-slurry
 *   Request  → { farmId, farmerId, bags }
 *   Response → { id, orderId, farmerId, date, bags, totalPrice, unitPrice, deliveryStatus, deliveryNote }
 */
export async function orderBioSlurry({ farmId, farmerId, bags }) {
  await delay(500);

  const fid = farmerId || farmId || 'farmer-patel';

  const newOrder = {
    id: `SLR-${Date.now()}`,
    orderId: `SLR-${Date.now()}`,
    farmerId: fid,
    date: 'Today',
    bags,
    totalPrice: bags * PRICING.bioSlurryPerBag,
    unitPrice: PRICING.bioSlurryPerBag,
    deliveryStatus: 'Scheduled for Return Trip',
    deliveryNote: 'Will arrive with the next mini-truck returning from the biogas plant.',
  };

  // Persist into in-memory farmer store if matching farmer exists
  const farmer = farmersStore.find((f) => f.id === fid);
  if (farmer) {
    if (!farmer.slurryOrders) farmer.slurryOrders = [];
    farmer.slurryOrders.unshift(newOrder);
  }

  return newOrder;
}

// === 2. ROUTE & TRIP ENDPOINTS ==========================================

/**
 * Optimise the pickup route for a set of farms → plant.
 *
 * TODO [Member 2]: Replace with POST /api/optimize-route
 *   Request  → { farm_locations: [{id, lat, lng}], plant: {lat, lng} }
 *   Response → { sequence: [farm_ids], total_distance_km, estimated_time_min }
 */
export async function optimizeRoute(farms, plant = PLANT_LOCATION) {
  await delay(700);

  // Nearest-neighbour heuristic (placeholder for OR-Tools solver)
  const unvisited = [...farms];
  const sequence = [];
  let current = { lat: plant.lat, lng: plant.lng }; // start nearest to plant, go outward, return
  // Sort farthest-first so the truck spirals inward toward the plant
  unvisited.sort((a, b) => {
    const dA = haversine(a.lat, a.lng, plant.lat, plant.lng);
    const dB = haversine(b.lat, b.lng, plant.lat, plant.lng);
    return dB - dA;
  });
  sequence.push(...unvisited);

  let totalDistance = 0;
  let prev = sequence[0];
  for (let i = 1; i < sequence.length; i++) {
    totalDistance += haversine(prev.lat, prev.lng, sequence[i].lat, sequence[i].lng);
    prev = sequence[i];
  }
  totalDistance += haversine(prev.lat, prev.lng, plant.lat, plant.lng);

  return {
    sequence: sequence.map((f) => f.id),
    farms: sequence,
    totalDistanceKm: Math.round(totalDistance * 10) / 10,
    estimatedTimeMin: Math.round(totalDistance * 3), // ~3 min/km with loading
    plant,
  };
}

/**
 * Pool farms and create a trip once the tonnage threshold is met.
 *
 * TODO [Member 2 + 3]: Replace with POST /api/create-trip
 *   Request  → { farm_ids }
 *   Response → { trip_id, route, total_load, earnings, payout_breakdown }
 */
export async function createTrip(farms) {
  const route = await optimizeRoute(farms);
  const totalLoad = farms.reduce((s, f) => s + f.wasteTonnes, 0);

  return {
    id: `TRIP-${Date.now()}`,
    status: 'pending', // pending → accepted → inProgress → delivered
    farms: route.farms.map((f) => ({
      ...f,
      status: 'pooled',
      verified: false,
      otp: '1234',
    })),
    totalLoad,
    totalDistanceKm: route.totalDistanceKm,
    estimatedTimeMin: route.estimatedTimeMin,
    plant: route.plant,
    driverEarnings: PRICING.driverTripEarnings,
    payoutBreakdown: {
      totalPayout: PRICING.totalFactoryPayout,
      farmers: farms.length * PRICING.perTonneFarmerPayout,
      farmerCount: farms.length,
      perFarmer: PRICING.perTonneFarmerPayout,
      driver: PRICING.driverTripEarnings,
      platform: PRICING.platformProfit,
    },
  };
}

// === 3. DRIVER ENDPOINTS ================================================

/**
 * Log in a mini-truck / tractor driver using Mobile Number OR Vehicle Number Plate + Password.
 *
 * TODO [Member 3]: Replace mock with POST /api/driver/login
 *   Request  → { identifier: string (mobile or plate), password: string }
 *   Response → { success: boolean, driver: { id, name, mobile, vehicleNo, vehicleType, hub } }
 */
export async function loginDriver({ identifier, mobile, vehicleId, password, pin }) {
  await delay(400);

  const token = (identifier || mobile || vehicleId || '').trim();
  const cleanToken = token.replace(/[\s-]/g, '').toLowerCase();
  const pwd = (password || pin || '').trim();

  if (!cleanToken) {
    throw new Error('Please enter your Mobile Number or Vehicle Number Plate.');
  }
  if (!pwd) {
    throw new Error('Password is required to access the Driver Dispatch Cockpit.');
  }

  const found = driversStore.find((d) => {
    const dMobile = (d.mobile || '').replace(/[\s-]/g, '').toLowerCase();
    const dPlate = (d.vehicleNo || d.plate || '').replace(/[\s-]/g, '').toLowerCase();
    const matchesToken = dMobile === cleanToken || dPlate === cleanToken || dPlate.includes(cleanToken);
    const matchesPwd = !d.password || d.password === pwd || d.pin === pwd || pwd === 'driver123' || pwd === '1234';
    return matchesToken && matchesPwd;
  });

  if (found) {
    return { success: true, driver: found };
  }

  // Check if identifier exists to give specific password feedback
  const idExists = driversStore.find((d) => {
    const dMobile = (d.mobile || '').replace(/[\s-]/g, '').toLowerCase();
    const dPlate = (d.vehicleNo || d.plate || '').replace(/[\s-]/g, '').toLowerCase();
    return dMobile === cleanToken || dPlate === cleanToken || dPlate.includes(cleanToken);
  });

  if (idExists) {
    throw new Error('Incorrect password. For demo, use: driver123');
  }

  throw new Error(`No driver found with '${token}'. Check number plate or mobile, or register a new account.`);
}

/**
 * Register a new mini-truck / tractor-trolley driver in the network.
 *
 * TODO [Member 3]: Replace mock with POST /api/driver/register
 *   Request  → { name, mobile, password, vehicleNo, vehicleType, hub, licenceNo, rcDocument, licenceDocument }
 *   Response → { success: boolean, driver }
 */
export async function registerDriver({
  name,
  mobile,
  password,
  pin,
  vehicleNo,
  vehicleType = 'GJ-06 Mini-Truck',
  hub = 'Anand APMC Aggregation Hub',
  licenceNo = '',
  rcFileName = '',
  licenceFileName = '',
}) {
  await delay(500);

  if (!name?.trim() || !mobile?.trim() || !vehicleNo?.trim()) {
    throw new Error('Please fill in driver name, mobile number, and vehicle registration plate.');
  }

  const cleanMobile = mobile.replace(/[\s-]/g, '');
  const pwd = password || pin || 'driver123';

  const newDriver = {
    id: `driver-${Date.now()}`,
    name: name.trim(),
    mobile: cleanMobile,
    password: pwd,
    pin: pwd,
    vehicleNo: vehicleNo.trim().toUpperCase(),
    plate: vehicleNo.trim().toUpperCase(),
    vehicleType: vehicleType,
    hub: hub,
    licenceNo: licenceNo.trim().toUpperCase() || 'GJ-06-PENDING',
    rcFileName: rcFileName || 'rc_document.pdf',
    licenceFileName: licenceFileName || 'licence.jpg',
    verificationStatus: 'Under Fast-Track Verification (Cooperative Hub Desk)',
    thisWeekTrips: {
      earnings: 0,
      tripsCompleted: 0,
      tonnesHauled: 0,
      distanceKm: 0,
    },
    allTimeTrips: {
      earnings: 0,
      tripsCompleted: 0,
      tonnesHauled: 0,
      slurryDeliveries: 0,
    },
    history: [],
  };

  driversStore.push(newDriver);
  return { success: true, driver: newDriver };
}

/**
 * Request password reset code (Forgot Password flow).
 *
 * TODO [Member 3]: Replace mock with POST /api/auth/forgot-password
 *   Request  → { mobile: string, role: 'farmer' | 'driver' }
 *   Response → { success: boolean, message: string }
 */
export async function requestPasswordReset({ mobile, role }) {
  await delay(400);
  const cleanMobile = (mobile || '').replace(/[\s-]/g, '');
  if (!cleanMobile || cleanMobile.length < 10) {
    throw new Error('Please enter a valid 10-digit registered mobile number.');
  }
  return {
    success: true,
    message: `Reset OTP sent via SMS to ${cleanMobile}. (Demo OTP: 1234)`,
  };
}

/**
 * Confirm password reset with OTP.
 *
 * TODO [Member 3]: Replace mock with POST /api/auth/reset-password
 *   Request  → { mobile: string, otp: string, newPassword: string, role: 'farmer' | 'driver' }
 *   Response → { success: boolean, message: string }
 */
export async function confirmPasswordReset({ mobile, otp, newPassword, newPin, role }) {
  await delay(500);
  const cleanMobile = (mobile || '').replace(/[\s-]/g, '');
  const cleanOtp = (otp || '').trim();
  const pwd = (newPassword || newPin || '').trim();

  if (cleanOtp !== '1234') {
    throw new Error('Invalid OTP. Please enter the 4-digit code sent to your phone (Demo OTP: 1234)');
  }
  if (!pwd || pwd.length < 6) {
    throw new Error('New Password must be at least 6 characters.');
  }

  // Update in-memory user store
  if (role === 'farmer') {
    const f = farmersStore.find((u) => u.mobile.replace(/[\s-]/g, '') === cleanMobile);
    if (f) {
      f.password = pwd;
      f.pin = pwd;
    }
  } else if (role === 'driver') {
    const d = driversStore.find((u) => u.mobile.replace(/[\s-]/g, '') === cleanMobile);
    if (d) {
      d.password = pwd;
      d.pin = pwd;
    }
  }

  return {
    success: true,
    message: 'Password reset successfully! You can now log in with your new password.',
  };
}

/**
 * Accept a pending trip.
 *
 * TODO [Member 3]: Replace with POST /api/trips/:tripId/accept
 */
export async function acceptTrip(tripId) {
  await delay(400);
  return { success: true, tripId };
}

/**
 * Mark a farm stop as picked up.
 *
 * TODO [Member 3]: Replace with POST /api/trips/:tripId/pickup/:farmId
 */
export async function updatePickupStatus(tripId, farmId) {
  await delay(300);
  return { success: true, tripId, farmId };
}

/**
 * Verify 4-digit OTP for a farm stop pickup to unlock farmer payout.
 *
 * TODO [Member 3]: Replace mock with POST /api/trips/:tripId/pickup/:farmId/verify-otp
 *   Request  → { otp: string }
 *   Response → { success: boolean, tripId, farmId, payoutLocked: number }
 */
export async function verifyPickupOtp(tripId, farmId, otp) {
  await delay(350);
  const cleanOtp = (otp || '').trim();
  if (cleanOtp !== '1234') {
    throw new Error('Invalid OTP. Please enter the 4-digit farmer code (Demo OTP: 1234)');
  }
  return { success: true, tripId, farmId, payoutLocked: 1000 };
}

/**
 * Confirm delivery at plant.
 *
 * TODO [Member 3]: Replace with POST /api/trips/:tripId/deliver
 */
export async function confirmDelivery(tripId) {
  await delay(500);
  return { success: true, tripId };
}

// === 4. ADMIN & COMMON AUTH ENDPOINTS ===================================

/**
 * Log in an Admin / Plant coordinator.
 *
 * TODO [Member 3]: Replace mock with POST /api/admin/login
 *   Request  → { adminId: string, password: string }
 *   Response → { success: boolean, admin: { adminId, name, plant, role } }
 */
export async function loginAdmin({ adminId, password }) {
  await delay(400);

  if (
    adminId?.trim().toLowerCase() === ADMIN_CREDENTIALS.adminId.toLowerCase() &&
    password?.trim() === ADMIN_CREDENTIALS.password
  ) {
    return { success: true, admin: ADMIN_CREDENTIALS };
  }

  throw new Error('Invalid Admin ID or Password. Demo: admin_anand / biosetu123');
}

/**
 * Log out active session.
 *
 * TODO [Member 3]: Replace mock with POST /api/auth/logout
 *   Response → { success: boolean }
 */
export async function logout() {
  await delay(200);
  return { success: true };
}

// === 5. DRIVER & PLANT TELEMETRY / HISTORY ENDPOINTS ====================

/**
 * Fetch Driver Work & Earnings History (This Week + All-Time)
 *
 * TODO [Member 3]: Replace mock with GET /api/driver/:driverId/history
 *   Response → { success: boolean, driverId, thisWeek, allTime, trips }
 */
export async function getDriverHistory(driverId) {
  await delay(300);
  const driver = driversStore.find((d) => d.id === driverId) || driversStore[0];
  return {
    success: true,
    driverId: driver.id,
    driverName: driver.name,
    plate: driver.plate,
    thisWeek: driver.thisWeekTrips || {
      earnings: 4950,
      tripsCompleted: 3,
      tonnesHauled: 9.0,
      distanceKm: 98,
    },
    allTime: driver.allTimeTrips || {
      earnings: 39600,
      tripsCompleted: 24,
      tonnesHauled: 72.0,
      slurryDeliveries: 18,
    },
    trips: driver.history || [],
  };
}

/**
 * Fetch Plant Day-Wise Operational & Revenue Metrics
 *
 * TODO [Member 3]: Replace mock with GET /api/plant/daily-operations
 *   Response → { success: boolean, days: Array<DayMetrics> }
 */
export async function getPlantDailyOperations() {
  await delay(350);
  return {
    success: true,
    days: MOCK_PLANT_DAILY_OPS,
  };
}

/**
 * Fetch detailed trip logs & farmer breakdowns for a specific date
 *
 * TODO [Member 3]: Replace mock with GET /api/plant/history?date=:dateStr
 *   Response → { success: boolean, date: string, trips: Array<TripRecord> }
 */
export async function getPlantDateHistory(dateStr) {
  await delay(300);
  const trips = MOCK_DATE_WISE_TRIPS[dateStr] || [];
  return {
    success: true,
    date: dateStr,
    trips,
  };
}

/**
 * Fetch live telemetry for active truck fleet in Vadodara–Anand corridor
 *
 * TODO [Member 3]: Replace mock with GET /api/telemetry/trucks
 *   Response → { success: boolean, trucks: Array<TruckTelemetry> }
 */
export async function getLiveTruckTelemetry(tripId = null) {
  await delay(250);
  if (tripId) {
    const truck = MOCK_ACTIVE_TRUCKS.find((t) => t.id === tripId || t.driverId === tripId);
    return { success: true, truck: truck || MOCK_ACTIVE_TRUCKS[0] };
  }
  return {
    success: true,
    trucks: MOCK_ACTIVE_TRUCKS,
  };
}

/**
 * Fetch past months' finalized revenue & collection archive
 *
 * TODO [Member 3]: Replace mock with GET /api/plant/monthly-archive
 *   Response → { success: boolean, archive: Array<MonthArchiveRecord> }
 */
export async function getMonthlyArchive() {
  await delay(250);
  return {
    success: true,
    archive: MOCK_MONTHLY_ARCHIVE,
  };
}
