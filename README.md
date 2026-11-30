<div align="center">

<img src="Visuals/banner.png" alt="BioSetu AI Banner" width="100%" />

<br/>

<h1>🌾 BioSetu AI</h1>
<h3><i>"UberPool for Tractors & Tempos" — Bridging Rural Farms to Clean Biogas & Circular Bio-Fertilizer</i> 🚜</h3>

<p>
  <a href="https://youtu.be/OEiPeiKgYkU"><img src="https://img.shields.io/badge/▶_Watch_Demo_Video-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="Watch Demo Video" /></a>
  <img src="https://img.shields.io/badge/Track-Green_%26_Blue_Economy-1F6E43?style=for-the-badge" alt="Green & Blue Economy" />
  <img src="https://img.shields.io/badge/Stage-Working_Full--Stack_MVP-0F172A?style=for-the-badge" alt="Working MVP" />
</p>

</div>

---

## 🚨 The Core Problem

India's **GOBARdhan** and Compressed Biogas (CBG) ecosystem faces a critical last-mile supply-chain bottleneck that hurts both rural farmers and clean-energy plants:

1. **🔥 Rural Biomass Waste & Open Burning:** Smallholder dairy and crop farmers generate ~0.5–1.5 tonnes of cattle dung and crop residue at a time. Because individual piles are too small for industrial plants to collect directly, millions of tonnes are dumped or burned in open fields—causing severe air pollution and zero farmer income.
2. **🚚 Prohibitive Logistics & Spoofed Claims for CBG Plants:** Dispatching a 3-tonne truck to pick up isolated half-tonne piles makes transport unprofitable, while remote photo submissions risk AI-generated or recycled images inflating payouts.
3. **🧪 Stranded Bio-Slurry & Unverified Green Spend:** Biogas units accumulate nutrient-rich fermented bio-slurry without a hyperlocal return loop to farms, while corporate CSR tree-plantation funds lack tamper-proof, multi-year survival tracking.

---

## 💡 The Solution: What BioSetu AI Does

BioSetu AI is an asset-light, B2B circular-economy marketplace and AI logistics engine connecting small farmers, local mini-truck drivers, and GOBARdhan biogas plants—without owning trucks or digesters.

### ⚙️ Phase 1 — Working MVP & Live Prototype (Built & Operational)
- **Role-Based Multi-Portal Web App (`Farmer` | `Driver` | `Admin / Plant`):** Unified mobile-first interface tailored for rural farmers (with Gujarati/English labels), fleet drivers, and biogas plant operators.
- **OpenCV Waste Scanner & Anti-Fake Photo Forensics:** Farmers capture a live camera feed or upload a waste photo. Our computer vision pipeline segments the pile, estimates tonnage and moisture percentage, calculates a guaranteed **₹1,000/tonne** payout, and blocks tampered or AI-generated images before listing.
- **Smart Multi-Farm Route Pooling (*"UberPool for Tractors & Tempos"*):** Our **K-Means + Haversine** clustering engine groups 3 to 4 neighboring farms within an **18–20 km radius** into a single full **3.0-tonne** load along the shortest multi-stop pickup sequence.
- **ISRO Bhuvan Satellite Fleet Telemetry & Ledger:** Real-time satellite map tracking active vehicles across rural corridors (e.g., *Anand–Vadodara*), paired with a permanent monthly revenue and cooperative disbursement ledger.
- **OTP-Verified Pickup & Instant UPI Split:** Drivers confirm on-site loading using the farmer's secure 4-digit OTP, triggering automated 3-way UPI settlement across farmers, drivers, and BioSetu AI—plus wholesale **bio-slurry organic fertilizer** backhaul on the return trip.

### 🌱 Phase 2 — High-Margin Expansion Layer (Post-Pilot Scale)
- **CSR-Paid Rural Tree Survival Ledger:** Enables corporates to sponsor village tree clusters at **₹250/tree/year**, paying local **Self-Help Group (SHG)** women **₹15–₹20/tree/month** via UPI for live, geo-fenced (`2m` GPS) and QR-tagged photo audits at Day 1, Month 3, Month 6, and Year 1.

---

## 🖥️ Live Platform Walkthrough (Real Prototype Screenshots)

> 🎥 **Prefer watching it in action?** Watch our **[3-Minute Live Demo Video on YouTube](https://youtu.be/OEiPeiKgYkU)**.

### 1. Multi-Role Portal Entry (`Farmer`, `Driver` & `Admin / Plant`)
Vernacular-friendly portal login (`Mobile Number` + `Password`) with instant role switching across the **Vadodara–Anand GOBARdhan Cluster (18–20 km Radius)**:
<div align="center">
  <img src="Visuals/loginform.png" alt="BioSetu AI Multi-Role Login Portal" width="82%" />
</div>

### 2. Real-Time OpenCV Waste Scanner & Anti-Fake Check
Live bounding-box contour segmentation (`Cow Dung | 0.12 T | 47% Moist | QUALITY OK`) with camera-distance calibration, fraud protection, and instant payout preview before listing:
<div align="center">
  <img src="Visuals/opencvai.png" alt="OpenCV Waste Scanner and Anti-Fake Check" width="90%" />
</div>

### 3. Live Fleet Telemetry on ISRO Bhuvan Satellite Map
Multi-farm route pooling (`Farm A (Anand) → Farm B (Borsad) → Farm C (Padra) → Vitthal Udyognagar Biogas Plant`) rendered over **ISRO Bhuvan / ESRI Satellite** imagery with live vehicle GPS tracking:
<div align="center">
  <img src="Visuals/isrobhuvan.png" alt="Live Active Fleet and Route Telemetry on ISRO Bhuvan Satellite" width="90%" />
</div>

### 4. Automated Financial Ledger & Cooperative Disbursement Split
Transparent monthly audit trail tracking cumulative B2B revenue (`₹4,21,200`), diverted biomass (`234.0 T`), full pooled dispatches (`78 Trips`), and automated 3-way UPI split (**55.6% Farmers**, **30.5% Drivers**, **13.9% BioSetu Net**):
<div align="center">
  <img src="Visuals/revenueledger.png" alt="Monthly Revenue Archive" width="90%" />
</div>

---

## 🏗️ System Architecture & Circular Loop

<div align="center">
  <img src="Visuals/architecture_loop.png" alt="BioSetu AI Architecture and Circular Supply Chain" width="95%" />
</div>

### 🌍 Real-World 6-Stage Execution Workflow
| Stage | Operational Module | Key Mechanism & Impact |
| :--- | :--- | :--- |
| **Stage 1** | 🛰️ **Harvest Hotspot Detection** | Uses **ISRO VEDAS** satellite crop maps to pinpoint harvesting villages before stubble burning occurs; FPOs onboard farmers in regional languages. |
| **Stage 2** | 👁️ **OpenCV Waste & Moisture AI** | Segments pile area from smartphone photos to lock exact weight (tonnes), verifies image authenticity, and flags high-moisture piles for sun-drying. |
| **Stage 3** | 📍 **Smart Multi-Farm Pooling** | Groups 3 neighboring farms within 18–20 km until pooled supply reaches **3.0 tonnes**, sequencing stops for minimum fuel burn. |
| **Stage 4** | 🚛 **Rapido-Style Driver Dispatch** | Dispatches local registered mini-trucks/tractors with pre-bundled labor and turn-by-turn GPS navigation. |
| **Stage 5** | ⚖️ **OTP / Weighbridge & UPI Split** | On-site OTP handshake and factory weighbridge confirm delivery and trigger automated UPI payouts to farmers and driver. |
| **Stage 6** | ♻️ **Circular Bio-Slurry Return** | Truck backhauls wholesale fermented bio-slurry organic fertilizer to local farmers, lowering input costs and eliminating empty return miles. |

---

## 💰 Proven Unit Economics (Single Pooled Trip)

BioSetu AI achieves immediate unit-level profitability on every **18 km pooled trip** without owning physical vehicles or processing infrastructure:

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

## 🚀 Quick Start: Run the Server Locally

External reviewers and judges can run the entire **BioSetu AI** application on a **single server** in under 3 minutes.

### Prerequisites
- **Python 3.10+** (with `pip`)
- **Node.js 18+** & **npm** (to build the frontend bundle)
- **Git**

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/coder1-3/BioSetu_AI.git
cd BioSetu_AI
```

### 2️⃣ Build the Frontend Bundle (`Prototype/Frontend`)
```bash
cd Prototype/Frontend
npm install
npm run build
```

### 3️⃣ Install Backend Dependencies & Start the Single Server (`Prototype/Backend`)
```bash
cd ../Backend
python -m venv venv

# Activate virtual environment:
# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

> Open **`http://...`** in your browser to access the full **BioSetu AI** web app (**Farmer**, **Driver**, and **Admin / Plant** portals) from one unified server (Url will be visible on terminal).

---

## 👨‍💻 Engineering Team & Work Distribution

Built by a 4-member **1st Year B.Tech CSE (AI & ML)** engineering squad with clean modular interfaces:

<div align="center">
  <img src="Visuals/team_architecture.png" alt="4-Member Team Work Distribution and Integration" width="95%" />
</div>

| Role & Domain | Core Responsibilities | Tech Stack | Module Deliverable |
| :--- | :--- | :--- | :--- |
| **1. OpenCV & Computer Vision (Krish Bhuptani)** | Pile segmentation (contour/color detection), volume-to-tonnage estimation, HSV moisture scoring, anti-fake forensics, and calibration slider. | `Python`, `OpenCV (cv2)`, `NumPy`, `Pillow` | `estimate_waste(image)` → `{type, tonnes, moisture, payout}` |
| **2. Route Optimization & ISRO Maps (Rahul Jain)** | K-Means / Haversine clustering (18–20 km radius, 3.0T cap), shortest-path pickup sequencing, and ISRO Bhuvan WMS satellite map view. | `Python`, `Scikit-Learn`, `Leaflet.js`, `ISRO Bhuvan` | `optimize_route(farms)` → `{ordered_stops, total_km, map_view}` |
| **3. Core Backend & App Logic (Pranshu Prajapati)** | Farm listing state machine (`Pending → Accepted → Delivered`), OTP verification, automated 3-way UPI split ledger, and bio-slurry backhaul logic. | `Python`, `Django`, `Django REST Framework`, `SQLite` | REST APIs linking CV, Route Engine, and Frontend |
| **4. UI/UX Design & Frontend (Krishna Patel)** | Mobile-first responsive interface with live Role Switcher (`Farmer \| Driver \| Admin`), camera/upload scanner, fleet telemetry, and pitch deck. | `React 18`, `Vite`, `Tailwind CSS`, `Figma` | Interactive Multi-Role Web App & 3-Min Demo Flow |

---

<div align="center">
  <b>Built with 💚 for Sustainable Indian Agriculture • BioSetu AI (National Startup Awards 6.0)</b><br/>
  <a href="https://youtu.be/OEiPeiKgYkU">Watch 3-Min Demo</a>
</div>