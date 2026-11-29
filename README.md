<div align="center">

<img src="Visuals/banner.png" alt="BioSetu AI Banner" width="100%" />

<br/>

[![Competition](https://img.shields.io/badge/National_Startup_Awards-6.0_(NSA_6.0)-059669?style=for-the-badge&logo=trophy&logoColor=white)](https://www.startupindia.gov.in/)
[![Domain](https://img.shields.io/badge/AgriTech_%26_Circular_Economy-GOBARdhan-16A34A?style=for-the-badge&logo=leaf&logoColor=white)](#)
[![Tech Stack](https://img.shields.io/badge/Python_|_OpenCV_|_ISRO_Bhuvan-2563EB?style=for-the-badge&logo=python&logoColor=white)](#)
[![Unit Economics](https://img.shields.io/badge/Net_Margin-₹750_/_Trip_(13.9%25)-D97706?style=for-the-badge)](#)

<h3>🌾 <i>"UberPool for Tractors & Tempos" — Turning Farm Waste & Cattle Dung into Profitable Circular Bio-Fertilizer</i> 🚜</h3>

[Explore Architecture](#-system-architecture--circular-loop) • [Unit Economics](#-proven-unit-economics-single-pooled-trip) • [3-Minute Live Demo](#-prototype-workflow-3-minute-jury-demo) • [Team Blueprint](#-engineering-team--work-distribution)

</div>

---

## 🚨 The Core Problem

India's rural agricultural belt faces three interlocking bottlenecks that destroy farmer income and stall clean energy adoption:

1. **🔥 The Rural Waste Bottleneck:** Smallholder farmers burn or dump millions of tonnes of crop residue and cattle dung because individual farm piles (~1 tonne) are too small for large factories to collect directly, while half-empty truck freight erodes all profit.
2. **🧪 Stranded Biogas Byproducts:** **GOBARdhan** biogas units generate tonnes of nutrient-rich fermented bio-slurry daily, yet lack a structured hyperlocal distribution channel to sell it back to nearby farms.
3. **🌳 Unverified Corporate Green Spending:** Corporate CSR teams spend crores on rural tree plantation drives without tamper-proof, multi-year survival verification or local accountability.

---

## 💡 The Solution: Two Phased Layers (Zero Feature Bloat)

BioSetu AI operates an asset-light, B2B marketplace and hyperlocal logistics engine without owning trucks or processing plants.

### ⚙️ Phase 1 — Core Revenue Engine (MVP & Live Prototype)
* 📸 **AI Photo-to-Tonnage Estimator (Tech Moat):** Farmers snap a smartphone photo of their crop-waste pile or dung heap. Lightweight **OpenCV** computer vision detects pile contours, estimates volume/tonnage, and analyzes moisture levels—preventing factory rejections before dispatch.
* 🗺️ **Multi-Farm Route Pooling (*"UberPool for Tractors & Tempos"*):** Instead of dispatching an unprofitable half-empty tempo to one farm, our **Haversine + Shortest-Path** algorithm batches **3 to 4 neighboring farms within an 18–20 km radius** into a single full **3.0-tonne** load.
* 🛵 **On-Demand Driver App (Rapido Model):** Local Tata Ace (*Chhota Hathi*), tractor-trolley, and mini-truck drivers accept pooled pickup trips on mobile with **loading/unloading labor pre-bundled** into the fare.
* 🔄 **Direct B2B Offtake & Bio-Slurry Backhaul Loop:** Waste is delivered directly to registered compost plants and GOBARdhan biogas units, while fermented bio-slurry fertilizer is loaded onto the returning truck at wholesale rates—eliminating empty return miles.
* 🏛️ **3-Click Govt Subsidy Calculator:** Built-in vernacular eligibility tool connecting farmers and Gram Panchayats to **GOBARdhan** and **Swachh Bharat Mission** schemes.

### 🌱 Phase 2 — High-Margin Expansion Layer (Post-Pilot Scale)
* 🛡️ **CSR-Paid Rural Tree Survival Ledger:** Corporates sponsor tree clusters at **₹250/tree/year** toward mandatory 2% CSR mandates. Village **Self-Help Group (SHG)** women earn **₹15–₹20/tree/month** via UPI by capturing live, in-app photos (gallery uploads disabled) verified with **2-meter GPS geo-fencing** and waterproof QR tags at Day 1, Month 3, Month 6, and Year 1.

---

## 🏗️ System Architecture & Circular Loop

<div align="center">
  <img src="Visuals/architecture_loop.png" alt="BioSetu AI Architecture and Circular Supply Chain" width="95%" />
</div>

### 🌍 Real-World 6-Stage Execution Workflow
| Stage | Operational Module | Key Mechanism & Impact |
| :--- | :--- | :--- |
| **Stage 1** | 🛰️ **Harvest Hotspot Detection** | Queries free **ISRO VEDAS** satellite crop maps to identify villages harvesting crops this week before stubble burning occurs; FPOs onboard farmers in Gujarati/Hindi. |
| **Stage 2** | 👁️ **OpenCV Waste & Moisture AI** | Segments pile area from smartphone photos to lock exact weight (tonnes) and flags high-moisture piles for sun-drying prior to pickup. |
| **Stage 3** | 📍 **Smart Multi-Farm Pooling** | Groups 3 neighboring farms within 18–20 km until pooled supply reaches **3.0 tonnes**, sequencing stops for minimum fuel burn. |
| **Stage 4** | 🚛 **Rapido-Style Driver Dispatch** | Dispatches local registered drivers with pre-bundled labor; driver scans farmer QR codes at each stop using turn-by-turn GPS. |
| **Stage 5** | ⚖️ **Weighbridge & Instant UPI Split** | Factory weighbridge confirms 3.0T delivery and triggers automated UPI settlement across farmers, driver, and BioSetu AI. |
| **Stage 6** | ♻️ **Circular Bio-Slurry Return** | Truck backhauls wholesale fermented bio-slurry organic fertilizer to local farmers, cutting input costs and maximizing vehicle utilization. |

---

## 💰 Proven Unit Economics (Single Pooled Trip)

BioSetu AI achieves immediate unit-level profitability on every **18 km pooled trip** without owning physical fleet or processing infrastructure:

<div align="center">
  <img src="Visuals/unit_economics.png" alt="BioSetu AI Unit Economics Chart" width="85%" />
</div>

| Transaction Component | Operational Calculation (18 km Pooled Route) | Amount (INR) |
| :--- | :--- | :---: |
| **📦 Pooled Waste Volume** | 3 neighboring farms × 1.0 tonne agri-waste each | **3.0 Tonnes** |
| **🏭 Gross Order Value (B2B Buyer)** | Compost / GOBARdhan biogas plant pays ₹1,800/tonne delivered | **₹5,400** |
| **👨‍🌾 Farmer Payout (Supply Side)** | 3 farmers paid ₹1,000/tonne instantaneously at farm gate | `- ₹3,000` |
| **🚚 Logistics & Labor Payout** | Mini-truck / tractor driver + loading helper (18 km route) | `- ₹1,650` |
| **📈 BioSetu Net Platform Margin** | **Blended marketplace + logistics take-rate (~13.9% per trip)** | **`₹750 / trip`** |

---

## ⚡ Prototype Workflow (3-Minute Jury Demo)

Our Phase 1 MVP demonstrates the complete end-to-end transaction cycle in under 3 minutes using pre-seeded farm nodes in the **Vadodara–Anand agricultural belt** (2 farms @ 1.0T each = 2.0T waiting, so a single live upload triggers a full 3.0T dispatch):

1. **📱 Farmer View (`OpenCV + Subsidy Check`):** Upload a photo of a cow-dung or crop-waste pile. OpenCV draws bounding contours, outputs `1.0 Tonne` & moisture status, locks a `₹1,000` payout, and checks GOBARdhan subsidy eligibility in 3 clicks.
2. **🛰️ Admin / Map View (`Route Pooling + ISRO Bhuvan`):** Reaching `3.0 Tonnes` across 3 farms within 18 km automatically triggers shortest-path sequencing (`Farm A → Farm B → Farm C → Biogas Plant`) overlaid on **OpenStreetMap + ISRO Bhuvan WMS** satellite imagery.
3. **🚜 Driver View (`Rapido-Style Dispatch`):** Accept the `₹1,650` pooled trip (including helper), launch one-tap Google Maps navigation, and check off farm pickups.
4. **💸 Plant Delivery & Backhaul (`Auto Split + Bio-Slurry`):** Confirming delivery at the plant automatically splits the `₹5,400` B2B payment (`₹3,000` farmers, `₹1,650` driver, `₹750` BioSetu margin) and unlocks wholesale bio-slurry ordering for the return trip.

---

## 👨‍💻 Engineering Team & Work Distribution

Built by a 4-member **1st Year B.Tech CSE (AI & ML)** engineering squad with clean modular interfaces:

<div align="center">
  <img src="Visuals/team_architecture.png" alt="4-Member Team Work Distribution and Integration" width="95%" />
</div>

| Role & Domain | Core Responsibilities | Tech Stack | Module Deliverable |
| :--- | :--- | :--- | :--- |
| **1. OpenCV & Computer Vision** | Pile segmentation (contour/color detection), volume-to-tonnage estimation, HSV moisture scoring, and demo calibration slider. | `Python`, `OpenCV (cv2)`, `NumPy` | `estimate_waste(image)` → `{type, tonnes, moisture, payout}` |
| **2. Route Optimization & ISRO Maps** | Haversine distance clustering (18–20 km radius, 3.0T cap), shortest-path pickup sequencing, and ISRO Bhuvan WMS map toggle. | `Python (math/itertools)`, `Leaflet.js`, `ISRO Bhuvan` | `optimize_route(farms)` → `{ordered_stops, total_km, map_view}` |
| **3. Core Backend & App Logic** | Farm listing state machine (`Pending → Accepted → Delivered`), 3-click subsidy calculator, automated UPI split math, and bio-slurry backhaul logic. | `Python (FastAPI / Flask)`, `SQLite / JSON` | REST APIs linking CV, Route Engine, and Frontend |
| **4. UI/UX Design & Frontend** | Mobile-first interface with live Role Switcher (`[Farmer] \| [Driver] \| [Plant]`), camera upload flow, Rapido-style driver trip card, and pitch deck. | `Figma`, `HTML/CSS/Tailwind` or `Streamlit` | Interactive Multi-Role Web App & 3-Min Demo Flow |

---
<div align="center">
  <b>Built with 💚 for Sustainable Indian Agriculture • BioSetu AI (NSA 6.0)</b>
</div>
