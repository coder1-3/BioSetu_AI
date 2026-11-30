// ============================================================
// BioSetu AI — Mock Data & Constants
// Real locations in the Vadodara–Anand farming belt, Gujarat
// ============================================================

export const PLANT_LOCATION = {
  id: 'plant-1',
  name: 'BioSetu Biogas Plant',
  village: 'Vitthal Udyognagar',
  lat: 22.5564,
  lng: 72.9510,
  type: 'biogas-compost',
};

/** Pre-loaded for the demo — 2 farms, ~1.0 T each */
export const MOCK_FARMS = [
  {
    id: 'farm-a',
    farmerId: 'farmer-patel',
    name: 'Patel Farm',
    farmer: 'Rameshbhai Patel',
    village: 'Anand',
    lat: 22.5411,
    lng: 72.9050,
    wasteTonnes: 1.0,
    wasteType: 'Crop Residue',
    moisture: 'Good',
    payout: 1000,
    status: 'waiting', // waiting | pooled | pickedUp | delivered
    date: 'Today',
  },
  {
    id: 'farm-b',
    farmerId: 'farmer-solanki',
    name: 'Solanki Farm',
    farmer: 'Sureshbhai Solanki',
    village: 'Borsad',
    lat: 22.4080,
    lng: 72.8966,
    wasteTonnes: 1.0,
    wasteType: 'Cow Dung',
    moisture: 'Good',
    payout: 1000,
    status: 'waiting',
    date: 'Today',
  },
];

/** Added when the farmer uploads via the Upload card during the demo */
export const DEMO_THIRD_FARM = {
  id: 'farm-c',
  farmerId: 'farmer-patel',
  name: 'Patel Farm (Lot 2)',
  farmer: 'Rameshbhai Patel',
  village: 'Anand',
  lat: 22.5645,
  lng: 72.9289,
  wasteTonnes: 1.0,
  wasteType: 'Mixed Agri-Waste',
  moisture: 'Good',
  payout: 1000,
  status: 'waiting',
  date: 'Today',
};

/** Pre-configured 3.0T Pooled Trip starting in Pending / Available status */
export const DEFAULT_DEMO_TRIP = {
  id: 'TRIP-3011',
  status: 'pending', // 'pending' (available to accept) -> 'accepted' -> 'delivered'
  driverId: null,
  driverEarnings: 1650,
  totalLoad: 3.0,
  totalDistanceKm: 34.2,
  estimatedTimeMin: 48,
  farms: [
    {
      id: 'farm-a',
      farmerId: 'farmer-patel',
      name: 'Patel Farm',
      farmer: 'Rameshbhai Patel',
      village: 'Anand',
      lat: 22.5411,
      lng: 72.9050,
      wasteTonnes: 1.0,
      wasteType: 'Crop Residue',
      payout: 1000,
      status: 'pooled',
      verified: false,
      otp: '1234',
    },
    {
      id: 'farm-b',
      farmerId: 'farmer-solanki',
      name: 'Solanki Farm',
      farmer: 'Sureshbhai Solanki',
      village: 'Borsad',
      lat: 22.4080,
      lng: 72.8966,
      wasteTonnes: 1.0,
      wasteType: 'Cow Dung',
      payout: 1000,
      status: 'pooled',
      verified: false,
      otp: '1234',
    },
    {
      id: 'farm-c',
      farmerId: 'farmer-parmar',
      name: 'Parmar Farm',
      farmer: 'Maheshbhai Parmar',
      village: 'Padra',
      lat: 22.2400,
      lng: 73.0800,
      wasteTonnes: 1.0,
      wasteType: 'Mixed Agri-Waste',
      payout: 1000,
      status: 'pooled',
      verified: false,
      otp: '1234',
    },
  ],
  plant: {
    name: 'BioSetu Biogas Plant',
    village: 'Vitthal Udyognagar',
    lat: 22.5564,
    lng: 72.9510,
  },
  payoutBreakdown: {
    totalPayout: 5400,
    farmers: 3000,
    farmerCount: 3,
    perFarmer: 1000,
    driver: 1650,
    platform: 750,
  },
};

// ----- Demo Farmers & Realistic Past Histories -----

export const DEMO_FARMERS = [
  {
    id: 'farmer-patel',
    name: 'Rameshbhai Patel',
    village: 'Anand',
    mobile: '98250 12345',
    password: 'farmer123',
    pin: 'farmer123',
    lat: 22.5645,
    lng: 72.9289,
    history: [
      {
        id: 'hist-p1',
        date: '18 Nov 2026',
        wasteType: 'Crop Residue',
        wasteTonnes: 1.5,
        payout: 1500,
        status: 'Paid via UPI',
      },
      {
        id: 'hist-p2',
        date: '24 Nov 2026',
        wasteType: 'Cow Dung',
        wasteTonnes: 2.0,
        payout: 2000,
        status: 'Paid via UPI',
      },
    ],
    slurryOrders: [
      {
        id: 'slr-p1',
        orderId: 'SLR-1732431000',
        date: '24 Nov 2026',
        bags: 8,
        totalPrice: 960,
        unitPrice: 120,
        deliveryStatus: 'Delivered',
        note: 'Delivered on return trip via truck GJ-06-AX-4412',
      },
      {
        id: 'slr-p2',
        orderId: 'SLR-1731912000',
        date: '18 Nov 2026',
        bags: 4,
        totalPrice: 480,
        unitPrice: 120,
        deliveryStatus: 'Delivered',
        note: 'Delivered on return trip via tractor GJ-23-BZ-8821',
      },
    ],
  },
  {
    id: 'farmer-solanki',
    name: 'Sureshbhai Solanki',
    village: 'Borsad',
    mobile: '98251 67890',
    password: 'farmer123',
    pin: 'farmer123',
    lat: 22.4080,
    lng: 72.8966,
    history: [
      {
        id: 'hist-s1',
        date: '12 Nov 2026',
        wasteType: 'Cow Dung',
        wasteTonnes: 1.0,
        payout: 1000,
        status: 'Paid via UPI',
      },
      {
        id: 'hist-s2',
        date: '21 Nov 2026',
        wasteType: 'Crop Residue',
        wasteTonnes: 1.2,
        payout: 1200,
        status: 'Paid via UPI',
      },
    ],
    slurryOrders: [
      {
        id: 'slr-s1',
        orderId: 'SLR-1732171000',
        date: '21 Nov 2026',
        bags: 6,
        totalPrice: 720,
        unitPrice: 120,
        deliveryStatus: 'Delivered',
        note: 'Delivered on return trip',
      },
    ],
  },
  {
    id: 'farmer-parmar',
    name: 'Maheshbhai Parmar',
    village: 'Vasad',
    mobile: '98252 54321',
    password: 'farmer123',
    pin: 'farmer123',
    lat: 22.4632,
    lng: 73.0728,
    history: [
      {
        id: 'hist-m1',
        date: '15 Nov 2026',
        wasteType: 'Mixed Agri-Waste',
        wasteTonnes: 1.8,
        payout: 1800,
        status: 'Paid via UPI',
      },
    ],
    slurryOrders: [
      {
        id: 'slr-m1',
        orderId: 'SLR-1731652000',
        date: '15 Nov 2026',
        bags: 10,
        totalPrice: 1200,
        unitPrice: 120,
        deliveryStatus: 'Delivered',
        note: 'Delivered on return trip',
      },
    ],
  },
];

// ----- Demo Drivers & Trip Histories -----

export const DEMO_DRIVERS = [
  {
    id: 'driver-kiran',
    name: 'Kiranbhai Rathod',
    mobile: '98980 11223',
    password: 'driver123',
    pin: 'driver123',
    vehicleNo: 'GJ-06-AX-4412',
    vehicleType: 'GJ-06 Mini-Truck',
    hub: 'Vadodara Hub',
    thisWeekTrips: [
      {
        id: 'trip-k1',
        tripId: 'TRIP-1732782000',
        date: '28 Nov 2026',
        route: 'Karamsad → Borsad → Vitthal Udyognagar',
        loadTonnes: 3.0,
        distanceKm: 22.4,
        backhaul: '6 Bags Bio-Slurry Backhauled',
        driverPayout: 1650,
        status: 'Paid via UPI',
      },
    ],
    allTimeTrips: [
      {
        id: 'trip-k1',
        tripId: 'TRIP-1732782000',
        date: '28 Nov 2026',
        route: 'Karamsad → Borsad → Vitthal Udyognagar',
        loadTonnes: 3.0,
        distanceKm: 22.4,
        backhaul: '6 Bags Bio-Slurry Backhauled',
        driverPayout: 1650,
        status: 'Paid via UPI',
      },
      {
        id: 'trip-k2',
        tripId: 'TRIP-1732609000',
        date: '26 Nov 2026',
        route: 'Padra → Vasad → Vitthal Udyognagar',
        loadTonnes: 3.0,
        distanceKm: 26.1,
        backhaul: '8 Bags Bio-Slurry Backhauled',
        driverPayout: 1650,
        status: 'Paid via UPI',
      },
      {
        id: 'trip-k3',
        tripId: 'TRIP-1732436000',
        date: '24 Nov 2026',
        route: 'Anklav → Borsad → Vitthal Udyognagar',
        loadTonnes: 3.0,
        distanceKm: 21.0,
        backhaul: 'Direct Return (No Slurry)',
        driverPayout: 1650,
        status: 'Paid via UPI',
      },
      {
        id: 'trip-k4',
        tripId: 'TRIP-1732177000',
        date: '21 Nov 2026',
        route: 'Petlad → Karamsad → Vitthal Udyognagar',
        loadTonnes: 3.0,
        distanceKm: 24.5,
        backhaul: '10 Bags Bio-Slurry Backhauled',
        driverPayout: 1650,
        status: 'Paid via UPI',
      },
      {
        id: 'trip-k5',
        tripId: 'TRIP-1731918000',
        date: '18 Nov 2026',
        route: 'Umreth → Anand → Vitthal Udyognagar',
        loadTonnes: 3.0,
        distanceKm: 28.0,
        backhaul: '4 Bags Bio-Slurry Backhauled',
        driverPayout: 1650,
        status: 'Paid via UPI',
      },
    ],
  },
  {
    id: 'driver-prakash',
    name: 'Prakashbhai Parmar',
    mobile: '98981 33445',
    password: 'driver123',
    pin: 'driver123',
    vehicleNo: 'GJ-23-BZ-8821',
    vehicleType: 'GJ-23 Tractor-Trolley',
    hub: 'Anand Hub',
    thisWeekTrips: [
      {
        id: 'trip-p1',
        tripId: 'TRIP-1732868000',
        date: '29 Nov 2026',
        route: 'Anand → Vasad → Vitthal Udyognagar',
        loadTonnes: 3.0,
        distanceKm: 19.8,
        backhaul: '12 Bags Bio-Slurry Backhauled',
        driverPayout: 1650,
        status: 'Paid via UPI',
      },
    ],
    allTimeTrips: [
      {
        id: 'trip-p1',
        tripId: 'TRIP-1732868000',
        date: '29 Nov 2026',
        route: 'Anand → Vasad → Vitthal Udyognagar',
        loadTonnes: 3.0,
        distanceKm: 19.8,
        backhaul: '12 Bags Bio-Slurry Backhauled',
        driverPayout: 1650,
        status: 'Paid via UPI',
      },
      {
        id: 'trip-p2',
        tripId: 'TRIP-1732523000',
        date: '25 Nov 2026',
        route: 'Sojitra → Petlad → Vitthal Udyognagar',
        loadTonnes: 3.0,
        distanceKm: 23.2,
        backhaul: '8 Bags Bio-Slurry Backhauled',
        driverPayout: 1650,
        status: 'Paid via UPI',
      },
      {
        id: 'trip-p3',
        tripId: 'TRIP-1732264000',
        date: '22 Nov 2026',
        route: 'Borsad → Anklav → Vitthal Udyognagar',
        loadTonnes: 3.0,
        distanceKm: 25.0,
        backhaul: 'Direct Return',
        driverPayout: 1650,
        status: 'Paid via UPI',
      },
    ],
  },
];

// ----- Plant Operations & Daily Revenue History -----

export const MOCK_PLANT_DAILY_OPS = [
  {
    date: '2026-11-29',
    dateLabel: '29 Nov 2026',
    tripsCount: 2,
    totalTonnes: 6.0,
    grossRevenue: 10800,
    farmersPayout: 6000,
    driversPayout: 3300,
    bioSetuNet: 1500,
    slurryBackhauledBags: 18,
  },
  {
    date: '2026-11-28',
    dateLabel: '28 Nov 2026',
    tripsCount: 3,
    totalTonnes: 9.0,
    grossRevenue: 16200,
    farmersPayout: 9000,
    driversPayout: 4950,
    bioSetuNet: 2250,
    slurryBackhauledBags: 24,
  },
  {
    date: '2026-11-27',
    dateLabel: '27 Nov 2026',
    tripsCount: 2,
    totalTonnes: 6.0,
    grossRevenue: 10800,
    farmersPayout: 6000,
    driversPayout: 3300,
    bioSetuNet: 1500,
    slurryBackhauledBags: 14,
  },
  {
    date: '2026-11-26',
    dateLabel: '26 Nov 2026',
    tripsCount: 2,
    totalTonnes: 6.0,
    grossRevenue: 10800,
    farmersPayout: 6000,
    driversPayout: 3300,
    bioSetuNet: 1500,
    slurryBackhauledBags: 16,
  },
  {
    date: '2026-11-25',
    dateLabel: '25 Nov 2026',
    tripsCount: 3,
    totalTonnes: 9.0,
    grossRevenue: 16200,
    farmersPayout: 9000,
    driversPayout: 4950,
    bioSetuNet: 2250,
    slurryBackhauledBags: 22,
  },
];

// ----- Detailed Date-Wise Trip Lookup Catalog -----

export const MOCK_DATE_WISE_TRIPS = {
  '2026-11-29': [
    {
      tripId: 'TRIP-1732868000',
      time: '14:30',
      truckPlate: 'GJ-23-BZ-8821',
      vehicleType: 'GJ-23 Tractor-Trolley',
      driverName: 'Prakashbhai Parmar',
      driverPhone: '98981 33445',
      routeSummary: 'Anand → Vasad → Vitthal Udyognagar',
      totalTonnes: 3.0,
      grossPayout: 5400,
      driverPayout: 1650,
      farmersPayout: 3000,
      bioSetuNet: 750,
      backhaulSlurry: '12 Bags Bio-Slurry',
      status: 'Delivered',
      farmStops: [
        { farmName: 'Shah Farm', village: 'Anand', farmer: 'Bhavnaben Shah', tonnes: 1.0, wasteType: 'Mixed Agri-Waste', otpVerified: true, payout: 1000 },
        { farmName: 'Parmar Farm', village: 'Vasad', farmer: 'Maheshbhai Parmar', tonnes: 1.0, wasteType: 'Cow Dung', otpVerified: true, payout: 1000 },
        { farmName: 'Vaghela Farm', village: 'Vasad', farmer: 'Pravinbhai Vaghela', tonnes: 1.0, wasteType: 'Crop Residue', otpVerified: true, payout: 1000 },
      ],
    },
    {
      tripId: 'TRIP-1732851000',
      time: '10:15',
      truckPlate: 'GJ-06-AX-4412',
      vehicleType: 'GJ-06 Mini-Truck',
      driverName: 'Kiranbhai Rathod',
      driverPhone: '98980 11223',
      routeSummary: 'Padra → Karamsad → Vitthal Udyognagar',
      totalTonnes: 3.0,
      grossPayout: 5400,
      driverPayout: 1650,
      farmersPayout: 3000,
      bioSetuNet: 750,
      backhaulSlurry: '6 Bags Bio-Slurry',
      status: 'Delivered',
      farmStops: [
        { farmName: 'Gohil Farm', village: 'Padra', farmer: 'Jayeshbhai Gohil', tonnes: 1.2, wasteType: 'Crop Residue', otpVerified: true, payout: 1200 },
        { farmName: 'Baria Farm', village: 'Padra', farmer: 'Hiteshbhai Baria', tonnes: 0.8, wasteType: 'Cow Dung', otpVerified: true, payout: 800 },
        { farmName: 'Patel Farm', village: 'Karamsad', farmer: 'Rameshbhai Patel', tonnes: 1.0, wasteType: 'Crop Residue', otpVerified: true, payout: 1000 },
      ],
    },
  ],
  '2026-11-28': [
    {
      tripId: 'TRIP-1732782000',
      time: '16:00',
      truckPlate: 'GJ-06-AX-4412',
      vehicleType: 'GJ-06 Mini-Truck',
      driverName: 'Kiranbhai Rathod',
      driverPhone: '98980 11223',
      routeSummary: 'Karamsad → Borsad → Vitthal Udyognagar',
      totalTonnes: 3.0,
      grossPayout: 5400,
      driverPayout: 1650,
      farmersPayout: 3000,
      bioSetuNet: 750,
      backhaulSlurry: '6 Bags Bio-Slurry',
      status: 'Delivered',
      farmStops: [
        { farmName: 'Patel Farm', village: 'Karamsad', farmer: 'Rameshbhai Patel', tonnes: 1.0, wasteType: 'Crop Residue', otpVerified: true, payout: 1000 },
        { farmName: 'Solanki Farm', village: 'Borsad', farmer: 'Sureshbhai Solanki', tonnes: 1.0, wasteType: 'Cow Dung', otpVerified: true, payout: 1000 },
        { farmName: 'Thakor Farm', village: 'Borsad', farmer: 'Dineshbhai Thakor', tonnes: 1.0, wasteType: 'Crop Residue', otpVerified: true, payout: 1000 },
      ],
    },
    {
      tripId: 'TRIP-1732765000',
      time: '11:45',
      truckPlate: 'GJ-23-BZ-8821',
      vehicleType: 'GJ-23 Tractor-Trolley',
      driverName: 'Prakashbhai Parmar',
      driverPhone: '98981 33445',
      routeSummary: 'Anklav → Petlad → Vitthal Udyognagar',
      totalTonnes: 3.0,
      grossPayout: 5400,
      driverPayout: 1650,
      farmersPayout: 3000,
      bioSetuNet: 750,
      backhaulSlurry: '10 Bags Bio-Slurry',
      status: 'Delivered',
      farmStops: [
        { farmName: 'Chauhan Farm', village: 'Anklav', farmer: 'Vijaybhai Chauhan', tonnes: 1.5, wasteType: 'Crop Residue', otpVerified: true, payout: 1500 },
        { farmName: 'Solanki Farm', village: 'Petlad', farmer: 'Nareshbhai Solanki', tonnes: 1.5, wasteType: 'Cow Dung', otpVerified: true, payout: 1500 },
      ],
    },
  ],
  '2026-11-27': [
    {
      tripId: 'TRIP-1732695000',
      time: '15:20',
      truckPlate: 'GJ-06-AX-4412',
      vehicleType: 'GJ-06 Mini-Truck',
      driverName: 'Kiranbhai Rathod',
      driverPhone: '98980 11223',
      routeSummary: 'Umreth → Anand → Vitthal Udyognagar',
      totalTonnes: 3.0,
      grossPayout: 5400,
      driverPayout: 1650,
      farmersPayout: 3000,
      bioSetuNet: 750,
      backhaulSlurry: '8 Bags Bio-Slurry',
      status: 'Delivered',
      farmStops: [
        { farmName: 'Rathod Farm', village: 'Umreth', farmer: 'Kamleshbhai Rathod', tonnes: 1.5, wasteType: 'Crop Residue', otpVerified: true, payout: 1500 },
        { farmName: 'Shah Farm', village: 'Anand', farmer: 'Bhavnaben Shah', tonnes: 1.5, wasteType: 'Mixed Agri-Waste', otpVerified: true, payout: 1500 },
      ],
    },
  ],
};

// ----- Live Active Truck Fleet Telemetry -----

export const MOCK_ACTIVE_TRUCKS = [
  {
    id: 'truck-1',
    plate: 'GJ-06-AX-4412',
    driverName: 'Kiranbhai Rathod',
    driverPhone: '98980 11223',
    vehicleType: 'GJ-06 Mini-Truck',
    lat: 22.5250,
    lng: 72.9320,
    currentLoad: '2.0 / 3.0 Tonnes',
    nextDestination: 'Farm C (Anand) → Biogas Plant',
    status: 'In Transit',
    tripStage: 'in_progress', // pending | accepted | in_progress | delivered
    speedKmH: 32,
    routeProgress: 'Stop 2 of 3 (66%)',
    driverId: 'driver-kiran',
  },
  {
    id: 'truck-2',
    plate: 'GJ-23-BZ-8821',
    driverName: 'Prakashbhai Parmar',
    driverPhone: '98981 33445',
    vehicleType: 'GJ-23 Tractor-Trolley',
    lat: 22.4410,
    lng: 72.9150,
    currentLoad: '1.5 / 3.0 Tonnes',
    nextDestination: 'Borsad Cluster → Biogas Plant',
    status: 'In Transit',
    tripStage: 'in_progress', // pending | accepted | in_progress | delivered
    speedKmH: 24,
    routeProgress: 'Stop 1 of 2 (50%)',
    driverId: 'driver-prakash',
  },
];

// ----- Monthly Revenue & Operations Historical Archive -----

export const MOCK_MONTHLY_ARCHIVE = [
  {
    monthId: '2026-10',
    monthLabel: 'October 2026',
    status: 'Finalized & Closed',
    closedAt: '31 Oct 2026, 11:59 PM',
    totalTrips: 42,
    totalTonnes: 126.0,
    grossRevenue: 226800, // 42 * 5400
    bioSetuNet: 31500,     // 42 * 750
    driversPayout: 69300,  // 42 * 1650
    farmersPayout: 126000, // 42 * 3000
    avgDailyLoad: '4.1 T/day',
    topCluster: 'Anand & Karamsad',
  },
  {
    monthId: '2026-09',
    monthLabel: 'September 2026',
    status: 'Finalized & Closed',
    closedAt: '30 Sep 2026, 11:59 PM',
    totalTrips: 36,
    totalTonnes: 108.0,
    grossRevenue: 194400, // 36 * 5400
    bioSetuNet: 27000,     // 36 * 750
    driversPayout: 59400,  // 36 * 1650
    farmersPayout: 108000, // 36 * 3000
    avgDailyLoad: '3.6 T/day',
    topCluster: 'Borsad & Vasad',
  },
];

// ----- Demo Admin Credentials -----

export const ADMIN_CREDENTIALS = {
  adminId: 'admin_anand',
  password: 'biosetu123',
  name: 'Anand Bio-Energy Coordinator',
  plant: 'BioSetu Biogas Plant, Vitthal Udyognagar',
  role: 'admin',
};

// ----- Pricing / Payout constants -----

export const PRICING = {
  perTonneFarmerPayout: 1000,   // ₹1,000 per tonne to farmer
  driverTripEarnings: 1650,     // ₹1,650 (includes helper)
  totalFactoryPayout: 5400,     // ₹5,400 from factory
  platformProfit: 750,          // ₹750 BioSetu net
  bioSlurryPerBag: 120,         // ₹120 per 25 kg bag
};

// ----- Reference lists for the Subsidy Checker -----

export const VILLAGES = [
  'Karamsad', 'Borsad', 'Anand', 'Vasad', 'Padra', 'Anklav',
  'Umreth', 'Petlad', 'Sojitra', 'Khambhat', 'Tarapur',
];

export const WASTE_TYPES = [
  'Crop Residue (Straw / Stubble)',
  'Cow Dung',
  'Mixed Agri-Waste',
  'Sugarcane Bagasse',
];

export const SUBSIDY_SCHEMES = [
  {
    id: 'gobardhan',
    name: 'GOBARdhan',
    ministry: 'Ministry of Jal Shakti',
    maxSubsidy: '₹50 lakh (plant-level setup)',
  },
  {
    id: 'swachh-bharat',
    name: 'Swachh Bharat Mission (Gramin)',
    ministry: 'Ministry of Jal Shakti',
    maxSubsidy: '₹12,000 (household biogas unit)',
  },
];
