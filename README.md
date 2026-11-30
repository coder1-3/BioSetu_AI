# BioSetu AI (બાયોસેતુ) · Vadodara–Anand Agri-Circular Network
> **Phase 1 MVP · Automated Agri-Waste Pooling, Mini-Truck Route Dispatch & Bio-Fertilizer Circular Backhaul**

Welcome to the **BioSetu AI** repository. This document gives every team member and stakeholder an end-to-end understanding of what has been built, the underlying economic model, exact file paths, backend integration contracts, and a step-by-step 3-minute demo walkthrough.

---

## 1. Project Overview (BioSetu AI — Phase 1 MVP)

In the **Vadodara–Anand agricultural corridor of Gujarat** (covering clusters such as Anand, Borsad, Vasad, Karamsad, Padra, Petlad, Khambhat, and Umreth), smallholder farmers face severe crop-residue disposal issues and soil degradation from synthetic fertilizers. Biogas and bio-CNG plants (e.g. at Vitthal Udyognagar) require consistent feedstock but struggle with fragmented collection logistics.

### The Problem BioSetu AI Solves:
1. **Preventing Stubble & Biomass Burning:** Eliminates illegal field burning by giving farmers an instant, guaranteed cash incentive of **₹1,000 per Tonne** for crop residue and cow dung.
2. **Eliminating Empty Truck Runs ("Deadhead Miles"):** A standard commercial mini-truck (e.g., Tata Ace / Mahindra Bolero Maxi Truck) cannot travel profitably for a single 1.0T farm pickup. BioSetu pools **three ~1.0 Tonne farms within an 18–20 km cluster** into a single **3.0 Tonne truckload**.
3. **Closing the Loop via Bio-Slurry Backhaul:** On the return journey from the biogas plant back to the villages, the same truck transports subsidized, enriched fermented **bio-slurry organic fertilizer (₹120 / 25 kg bag)**, replacing expensive chemical urea/DAP.

### Phase 1 Fixed Unit Economics (Per 3.0T Pooled Trip):
Every single full truck dispatch is anchored to a transparent, verified 3-way cooperative split:

| Stakeholder | Financial Split | Purpose & Guarantee |
| :--- | :--- | :--- |
| **Biogas / Compost Plant** | **₹5,400** (Billing) | Fixed off-take price paid to BioSetu for 3.0 Tonnes of quality feedstock delivered to weighbridge. |
| **Farmers (3 Farms)** | **₹3,000** (₹1,000 / T) | Guaranteed cash payout credited directly via UPI upon driver 4-digit OTP verification. |
| **Driver + Loading Helper** | **₹1,650** / trip | Fixed haulage compensation (1 driver + 1 loading labor helper included; ₹550/T effective). |
| **BioSetu Net Margin** | **₹750** / trip | Platform operational profit & software coordination margin (**13.9% net margin**). |

```
                       ┌─────────────────────────┐
                       │  3 Farms (1.0 T each)   │
                       │  Total = 3.0 Tonnes     │
                       └────────────┬────────────┘
                                    │ Mini-Truck Pickup
                                    ▼
                       ┌─────────────────────────┐
                       │   Vitthal Udyognagar    │
                       │   Biogas/Compost Plant  │
                       └────────────┬────────────┘
                                    │
           ┌────────────────────────┼────────────────────────┐
           ▼                        ▼                        ▼
      3× Farmers            Driver + Helper             BioSetu Platform
 ₹1,000/T = ₹3,000         ₹1,650 / trip payout      ₹750 Net Margin (13.9%)
  (Instant UPI OTP)        (Includes Loading Labor)    (Sustainable Surplus)
           ▲
           │ Return Backhaul Delivery
           └─────────────────────────────────────────────────┘
                Fermented Bio-Slurry Bags (₹120 / 25kg)
```

---

## 2. Quickstart & Local Setup

### Prerequisites
- **Node.js** (v18 or v20+ recommended)
- **npm** or **pnpm**

### Installation & Run Commands
```bash
# 1. Clone repository & open root folder
cd "BioSetu AI"

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev

# 4. Open in browser:
# http://localhost:5173
```

---

## 3. What Has Been Built in the Frontend (Member 4 — UI/UX & Frontend)

The application has been constructed with React 18, Tailwind CSS, Leaflet/React-Leaflet, and a centralized `AppContext`. It features an authentic **Gujarat rural-cooperative brand identity** (`#183D24` forest green, `#FAF8F5` warm ivory, `#F59E0B` harvest amber), full mobile-first responsiveness (360px–430px phones through desktop), and strict role-based views.

### A. Role-Based Authentication & Onboarding (`src/components/auth/UnifiedLogin.jsx`)
- **Three-Pillar Login Gateway:** Role switcher between `[Farmer]`, `[Driver]`, and `[Admin / Plant]`.
- **Farmer Portal:** Mobile number + password authentication, registration form with village selector, plus **1-tap Demo Farmer logins**.
- **Driver Portal:** Dual identifier login (**Mobile Number OR Vehicle Registration Plate** e.g., `GJ-06-AX-4412` + password), **1-tap Demo Driver logins**, and an auto-preload 3.0T trip testing toggle.
- **Driver Commercial Onboarding:** Full registration form including Driver Name, Mobile, Password, Operating Hub, Vehicle Type (Mini-Truck, Tractor-Trolley, LCV), Plate Number, Driving Licence Number, and **custom styled dropzones** for Vehicle RC and Licence document uploads (replacing browser default file inputs).
- **Admin / Plant Portal:** Secure login (`admin_anand` / `biosetu123`) with a 1-tap **Demo Admin Autofill** button.
- **Forgot Password Flow:** Built-in 2-step mobile OTP verification modal (`Demo OTP: 1234`) with mobile keyboard safety and scrollable viewport overlay.

### B. Farmer Workspace (`src/components/farmer/`)
- **Farmer Header & Sub-Navigation (`FarmerHeader.jsx`):** Displays logged-in farmer profile, village tag, verified badge, quick logout/switch button, and a thumb-friendly 3-tab switcher (`New Pickup`, `Active Orders`, `My History`).
- **Waste Upload & AI Estimation Card (`WasteUploadCard.jsx`):** Allows taking/uploading a photo of crop residue or cow dung with camera capture, running visual estimation, viewing weight (1.0 T), moisture status, guaranteed ₹1,000 payout, and clicking **✓ List This Waste for Pickup**.
- **3-Click Govt Subsidy Checker (`SubsidyChecker.jsx`):** Interactive wizard checking eligibility under **GOBARdhan** and **Swachh Bharat Mission (Gramin)** based on waste type, village, and tonnage.
- **Bio-Slurry Fertilizer Order Card (`BioSlurryOrder.jsx`):** Stepper to order fermented bio-slurry bags at the cooperative rate of ₹120/bag, scheduled automatically for returning truck backhaul.
- **Active Orders Tab (`ActiveOrders.jsx`):** Real-time tracking of pending waste pickups and slurry deliveries with dynamic pooling status badges and the farmer's **4-digit Pickup OTP (`1234`)**.
- **My History & Earnings (`FarmerHistory.jsx`):** 4 lifetime KPI summary cards (**Waste Contributed**, **Earnings Paid Out**, **Bio-Slurry Bags Purchased**, **Completed Pickups**) plus a detailed ledger of past UPI settlements.

### C. Driver Workspace (`src/components/driver/`)
- **2-Tab Sub-Navigation (`App.jsx`):** `[Active Trip Dispatch]` and `[My History & Earnings]`.
- **Active Trip Dispatch Cockpit (`TripDispatch.jsx`):**
  - Starts in **`Available for Dispatch · 3.0 T`** state with unassigned status.
  - Prominent earnings callout: **₹1,650 Guaranteed Payout** (driver + loading helper).
  - High-visibility action button: **`Accept Trip — ₹1,650 (Includes Helper) →`**.
  - Once accepted, displays **Trip Accepted · In Progress** and unlocks a direct **`Navigate Route (Google Maps)`** button.
- **Per-Farm Pickup & OTP Verification (`PickupChecklist.jsx`):**
  - Driver cannot simply check off a stop; clicking a farm opens an inline **4-Digit Pickup & Payout OTP** prompt.
  - Features empty input with a subtle **`Demo OTP: 1234 (Tap to Fill)`** helper badge.
  - Verifying the code locks in the **`Verified & Paid (₹1,000)`** status and advances the progress bar.
  - Once all 3 stops are verified, unlocks the prominent **`Confirm Delivered at Plant`** button.
- **Driver History & Earnings (`DriverHistory.jsx`):**
  - **This Week:** Summary of week's earnings, trips completed, tonnes hauled, and distance (km).
  - **All-Time Cumulative:** Lifetime earnings, total pooled trips, tonnes collected, and bio-slurry backhaul trips.
  - **Completed Trip Ledger:** Date-wise trip log with route stops, tonnage, backhaul notes, and UPI payout status.

### D. Admin / Plant Workspace (`src/components/admin/`)
- **3 Clean Workspace Tabs (`App.jsx`):** `[Telemetry & Map]`, `[Current Month]`, and `[Revenue Archive]`.
- **Interactive Fleet Telemetry Map (`RouteMapView.jsx`):**
  - Built with Leaflet/React-Leaflet, centering on the Anand–Vadodara corridor (Lat `22.49`, Lng `72.93`).
  - **Tile Layer Switcher:** Toggle between OpenStreetMap street view and **ISRO Bhuvan Satellite Imagery** (with ESRI World Imagery fallback).
  - Custom SVG DivIcon truck markers (`GJ-06-AX-4412`, `GJ-23-BZ-8821`) showing live load, speed, destination, and driver phone.
  - Farm pickup sequence pins and route corridor polyline leading into Vitthal Udyognagar Biogas Plant.
  - Interactive vehicle selector cards below the map to highlight and fly to a specific truck.
- **Dynamic Trip Status Stepper (`TripStatus.jsx`):** Dynamically reflects the inspected truck's exact stage (`Pending Pool` → `Accepted by Driver` → `In Progress (Farm OTPs)` → `Delivered at Plant`).
- **₹5,400 Payout Split Breakdown (`PayoutBreakdown.jsx`):** Visual proportion bar and audited breakdown of Farmers (₹3,000 / 55.6%), Driver + Helper (₹1,650 / 30.5%), and BioSetu Margin (₹750 / 13.9%).
- **Current Month Day-Wise Tracker (`DailyRevenueTable.jsx`):** Running daily weighbridge tonnage, trips, gross revenue, farmer/driver payouts, and BioSetu net margin, plus a **Simulate Month-End Close** trigger.
- **Monthly Revenue Archive (`MonthlyArchiveView.jsx`):** Permanent ledger of closed months with rollover and demo restoration.

---

## 4. Backend & Module Integration Map (Where Teammates Connect Their Code)

All external communication in the frontend is decoupled through **`src/services/api.js`**. Each method contains explicit `TODO [Member X]` comments documenting the expected HTTP verb, route, request payload, and response format.

```
src/services/api.js ─────────────► Real Backend APIs / Python Microservices
      ▲
      │ (Mock delay + in-memory store currently active)
      │
src/context/AppContext.jsx ──────► React UI State
```

### Integration Matrix:

| Team Member | Domain / Module | File Location | Target Function / Hook | Expected Request / Response |
| :--- | :--- | :--- | :--- | :--- |
| **Member 1** | OpenCV & Computer Vision | `src/services/api.js`<br>`src/components/farmer/WasteUploadCard.jsx` | `estimateWaste(imageFile)` | **POST `/api/estimate-waste`**<br>• Request: `FormData { image: File }`<br>• Response: `{ weight: 1.0, confidence: 0.94, moisture: 'Good', payout: 1000 }` |
| **Member 2** | Route Optimization & OR-Tools | `src/services/api.js`<br>`src/components/admin/RouteMapView.jsx` | `optimizeRoute(farms, plant)` | **POST `/api/optimize-route`**<br>• Request: `{ farm_locations: [{id, lat, lng}], plant: {lat, lng} }`<br>• Response: `{ sequence: [farmIds], farms: [orderedFarms], totalDistanceKm: 34.2, estimatedTimeMin: 48, plant }` |
| **Member 2** | ISRO Bhuvan Satellite WMS | `src/components/admin/RouteMapView.jsx` | `LAYERS.satellite` | **Bhuvan WMS Tile URL**<br>`https://bhuvan-vec1.nrsc.gov.in/bhuvan/gwc/service/wms` or ESRI World Imagery proxy |
| **Member 3** | Farmer Auth & Registration | `src/services/api.js` | `loginFarmer(...)`<br>`registerFarmer(...)` | **POST `/api/farmer/login`**, **POST `/api/farmer/register`**<br>• Request: `{ name, village, mobile, password }`<br>• Response: `{ success: true, farmer: { id, name, village, mobile } }` |
| **Member 3** | Driver Auth & Onboarding | `src/services/api.js` | `loginDriver(...)`<br>`registerDriver(...)` | **POST `/api/driver/login`**, **POST `/api/driver/register`**<br>• Request: `{ identifier: mobile OR plate, password, vehicleType, hub, licenceNo, rcFileName, licenceFileName }` |
| **Member 3** | Password Reset | `src/services/api.js` | `requestPasswordReset(...)`<br>`confirmPasswordReset(...)` | **POST `/api/auth/forgot-password`**, **POST `/api/auth/reset-password`**<br>• Request: `{ mobile, otp, newPassword, role }` |
| **Member 3** | 3.0T Trip Pooling | `src/services/api.js`<br>`src/context/AppContext.jsx` | `createTrip(farms)` | **POST `/api/create-trip`**<br>Triggered when waiting farms in an 18–20 km cluster reach ≥ 3.0T. Creates trip in `status: 'pending'`. |
| **Member 3** | Driver Trip Accept | `src/services/api.js` | `acceptTrip(tripId)` | **POST `/api/trips/:tripId/accept`**<br>Assigns trip to driver; status becomes `accepted`. |
| **Member 3** | Farm Stop OTP Verification | `src/services/api.js`<br>`src/components/driver/PickupChecklist.jsx` | `verifyPickupOtp(tripId, farmId, otp)` | **POST `/api/trips/:tripId/pickup/:farmId/verify-otp`**<br>• Request: `{ otp: '1234' }`<br>• Response: `{ success: true, payoutLocked: 1000 }` |
| **Member 3** | Plant Delivery Confirmation | `src/services/api.js`<br>`src/context/AppContext.jsx` | `confirmDelivery(tripId)` | **POST `/api/trips/:tripId/deliver`**<br>Records weighbridge arrival, updates Driver History, adds to Plant Daily Ops, updates ₹5,400 split. |
| **Member 3** | Bio-Slurry Return Orders | `src/services/api.js`<br>`src/components/farmer/BioSlurryOrder.jsx` | `orderBioSlurry({ farmId, bags })` | **POST `/api/order-slurry`**<br>• Request: `{ farmId, bags }`<br>• Response: `{ orderId, bags, totalPrice: bags * 120, status: 'Scheduled for Return Trip' }` |
| **Member 3** | Plant Operations & Archive | `src/services/api.js` | `getPlantDailyOperations()`<br>`getMonthlyArchive()` | **GET `/api/plant/daily-operations`**, **GET `/api/plant/monthly-archive`** |

---

## 5. Repository File Map

```
BioSetu AI/
├── index.html                           # Root HTML with mobile viewport configuration
├── package.json                         # Dependencies (React 18, Tailwind, Leaflet)
├── tailwind.config.js                   # Cooperative color palette (forest, paper, amber)
├── vite.config.js                       # Vite bundler settings
├── README.md                            # Comprehensive project guide (this file)
└── src/
    ├── main.jsx                         # App entrypoint
    ├── App.jsx                          # Main routing, role views & driver/admin tabs
    ├── index.css                        # Tailwind base styles, overflow prevention & tap targets
    ├── context/
    │   └── AppContext.jsx               # Global state manager, reducer & localStorage sync
    ├── data/
    │   └── mockData.js                  # Preloaded farms, drivers, plant location & pricing
    ├── services/
    │   └── api.js                       # API abstraction layer & teammate TODO integration hooks
    └── components/
        ├── TopBar.jsx                   # Cooperative header, live user tag & logout action
        ├── auth/
        │   └── UnifiedLogin.jsx         # 3-role auth, driver onboarding & forgot password modal
        ├── farmer/
        │   ├── FarmerHeader.jsx         # Profile header & 3-tab sub-navigation
        │   ├── WasteUploadCard.jsx      # Photo upload, CV inference mock & list trigger
        │   ├── SubsidyChecker.jsx       # 3-click GOBARdhan/SBM eligibility wizard
        │   ├── BioSlurryOrder.jsx       # ₹120/bag bio-fertilizer return order stepper
        │   ├── ActiveOrders.jsx         # Real-time pickup tracking & 4-digit OTP card
        │   └── FarmerHistory.jsx        # Lifetime earnings, tonnes & slurry order records
        ├── driver/
        │   ├── TripDispatch.jsx         # Available pooled trip card & Accept Trip button
        │   ├── PickupChecklist.jsx      # Per-farm 4-digit OTP verification & delivery unlock
        │   └── DriverHistory.jsx        # This Week, All-Time stats & completed trip ledger
        ├── admin/
        │   ├── RouteMapView.jsx         # Leaflet map, ISRO satellite layer & live fleet markers
        │   ├── TripStatus.jsx           # Dynamic stepper synced to selected vehicle
        │   ├── PayoutBreakdown.jsx      # ₹5,400 3-way cooperative financial split
        │   ├── DailyRevenueTable.jsx    # Day-by-day operations & month-end close simulation
        │   ├── MonthlyArchiveView.jsx   # Sealed monthly archive records & demo reset
        │   └── DateWiseLookup.jsx       # Historical date trip inspector
        └── ui/
            └── Icons.jsx                # Custom illustrated SVG badges (no raw emojis)
```

---

## 6. 3-Minute Demo Walkthrough & Test Credentials

You can demonstrate the entire BioSetu AI circular loop end-to-end in under 3 minutes using the built-in demo credentials:

### Test Credentials:

| Role | Name & Identifier | Demo Password | 1-Tap Autofill Available? |
| :--- | :--- | :--- | :--- |
| **Farmer 1** | Rameshbhai Patel (`98250 12345`) · Anand | `farmer123` | **Yes** (1-Tap button on Farmer login) |
| **Farmer 2** | Sureshbhai Solanki (`98251 23456`) · Borsad | `farmer123` | **Yes** (1-Tap button on Farmer login) |
| **Farmer 3** | Maheshbhai Parmar (`98252 34567`) · Vasad | `farmer123` | **Yes** (1-Tap button on Farmer login) |
| **Driver 1** | Kiranbhai Rathod (`98980 11223` or `GJ-06-AX-4412`) | `driver123` | **Yes** (1-Tap button on Driver login) |
| **Driver 2** | Prakashbhai Parmar (`98981 22334` or `GJ-23-BZ-8821`) | `driver123` | **Yes** (1-Tap button on Driver login) |
| **Admin / Plant** | Admin ID: `admin_anand` | `biosetu123` | **Yes** (1-Tap "Demo Admin Autofill" button) |
| **Farm Pickup OTP** | All stops in the demo | `1234` | **Yes** (Tap "Demo OTP: 1234 (Tap to Fill)") |
| **Password Reset OTP** | Forgot password modal | `1234` | **Yes** (Tap "Tap to fill 1234") |

---

### Step-by-Step 3-Minute Demo Script:

#### Minute 1: Farmer Lists Waste & Orders Bio-Slurry
1. Start at the **Unified Login Portal** (`http://localhost:5173`).
2. Select **[Farmer]** tab and tap **Rameshbhai Patel – Anand** to log in instantly.
3. On the **New Pickup Request** tab:
   - Tap **Upload / Take Waste Photo** (or select any mock image).
   - In 1.2s, the CV estimator analyzes the biomass: **1.0 Tonne**, Moisture: **Good**, Payout: **₹1,000**.
   - Tap **✓ List This Waste for Pickup**.
4. Scroll down to **Order Bio-Slurry Fertilizer**:
   - Tap `+` to select **5 Bags** (₹600 total).
   - Tap **Book 5 Bags on Return Truck**.
5. Switch to **Active Orders** sub-tab:
   - Observe the live listing #BST-LOT2 in **Driver Assigned · In Transit** status with the farmer's **4-digit Pickup OTP: `1234`**.
6. Tap **Log Out** in the top navigation bar.

#### Minute 2: Driver Accepts Trip & Collects Waste via OTP
1. On the Login screen, select **[Driver]** tab.
2. Tap **Kiranbhai Rathod – GJ-06 Mini-Truck** (ensure the auto-preload checkbox is checked) and log in.
3. On the **Active Trip Dispatch** cockpit:
   - Notice the amber card: **Available Pooled Trip (3.0 T)** showing 3 pickups (Anand, Borsad, Padra) and **₹1,650 Guaranteed Payout**.
   - Tap **`Accept Trip — ₹1,650 (Includes Helper) →`**.
4. The cockpit transitions to **Accepted · In Progress** and reveals the **Pickup & OTP Checklist**:
   - For **Farm A (Anand)**: Tap **Enter Pickup OTP →**, tap **Demo OTP: 1234 (Tap to Fill)**, then tap **✓ Confirm Pickup & Lock ₹1,000**.
   - Repeat for **Farm B (Borsad)** and **Farm C (Padra)** with OTP `1234`.
5. With all 3 stops verified (`3/3 Verified`), tap **Confirm Delivered at Plant**.
6. Switch to **My History & Earnings** sub-tab to view Kiranbhai's updated **This Week** earnings (+₹1,650) and newly recorded trip in the ledger.
7. Tap **Log Out**.

#### Minute 3: Plant Operations, Map Telemetry & Payout Audit
1. Select **[Admin / Plant]** tab and tap **Demo Admin Autofill & Instant Login**.
2. **Telemetry & Map Tab:**
   - View the live GPS fleet corridor on the Leaflet map connecting Anand, Borsad, Padra, and Vitthal Udyognagar.
   - Switch map layer to **ISRO Bhuvan Satellite** to show agricultural imagery.
   - Tap the truck marker for `GJ-06-AX-4412` to inspect real-time payload, speed, and driver contact.
3. Observe the synced **Trip Status Stepper** (`Delivered at Plant`) and the audited **₹5,400 Payout Split Breakdown** (Farmers: ₹3,000, Driver: ₹1,650, Platform Net: ₹750).
4. Switch to **Current Month** tab to inspect the day-by-day operations log and weighbridge records.

---

*BioSetu AI — Empowering Gujarat Farmers, Drivers & Biogas Cooperatives.*
