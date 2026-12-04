# Research Paper: Exploratory Data Analysis (EDA), Operational Insights & Recommendations for Toronto PF&R

> **Important Disclosure:** All figures, distributions, engagement KPIs, and operational trends analyzed in this document are derived exclusively from the **simulated demonstration dataset** created for this internship project. They do not represent official City of Toronto or Parks, Forestry & Recreation (PF&R) operational statistics.

---

## 1. Research Objective
To evaluate passenger demand patterns, corridor utilization, schedule delay drivers, and digital self-service engagement within the simulated Toronto Island Ferry & Parks platform, and translate those findings into actionable UX and operational recommendations.

## 2. Data Source & Methodology
- **Dataset:** Centralized seeded JSON dataset (`seedData.ts`) comprising 4 harbour routes, 6 municipal ferries, 18 daily/next-day schedules, 20 passenger/booking records, 8 service alerts, 14-day booking time series, 6-month seasonal corridor traffic, and 8 hourly demand-vs-capacity intervals.
- **Methodology:** Quantitative aggregation across route capacity, booked party sizes, status distributions, and simulated web engagement metrics (`bounceRate`, `avgSessionDurationSec`, `mobileUsagePct`, `searchSuccessRate`).

## 3. Exploratory Data Analysis (Simulated Demo Dataset)

### 3.1 Route-Wise Passenger Demand
Within the simulated seasonal dataset:
- **Centre Island (`R-CNTR`)** accounts for **~51%** of total island ferry traffic, driven by family parklands, gardens, and frequent 30-minute crossings aboard 900-seat vessels (*MV Sam McBride* and *MV Thomas Rennie*).
- **Hanlan's Point (`R-HANL`)** represents **~24%** of volume, concentrated around weekend beach and trail visits.
- **Ward's Island (`R-WARD`)** accounts for **~18%**, displaying steadier commuter/resident baseline demand on *MV Ongiara* (220 capacity).
- **Inter-Dock Shuttle (`R-ISHD`)** carries **~7%** of total riders as a secondary scenic and intra-island connector.

### 3.2 Peak-Hour Demand vs. Fleet Capacity
Simulated hourly demand peaks sharply between **11:00 and 15:00**, reaching **1,520 riders/hour** against **1,800 seats/hour** of scheduled capacity (**84.4% utilization**). Early morning (07:00) and late evening (21:00) sailings operate below 37% utilization.

### 3.3 Service Delay & Cancellation Distribution
Across the 18 seeded schedules:
- **On Time / Boarding / Departed / Arrived:** 88.9% (16/18 sailings)
- **Delayed:** 5.6% (1/18 — Western Gap commercial barge traffic causing a +12 min delay on Hanlan’s Point)
- **Cancelled:** 5.6% (1/18 — scheduled propulsion inspection on *MV Maple City*, with automatic passenger guidance to the 14:15 sailing)

### 3.4 Passenger Booking Party Composition
Analysis of the 20 seeded bookings indicates an average party size of **2.55 passengers per booking**, with a mix of solo commuters, couples, family groups (adults + youth/seniors), and school/recreation groups requiring stroller, bicycle, or wheelchair ramp coordination.

### 3.5 Digital Engagement (Simulated)
- **Mobile Usage Share:** 68.2% — emphasizing the need for mobile-first digital QR passes and concise 1-tap schedule filtering.
- **Website Bounce Rate:** 28.4% (simulated improved benchmark when live schedules and quick-book CTAs are placed above the fold).
- **Search Success Rate:** 91.6% via unified global search across routes, parks, and alerts.

## 4. Key Insights
1. **Midday Gate Congestion:** Because 11:00–15:00 utilization exceeds 80%, dock bottlenecks stem primarily from ticket-booth queuing rather than vessel seat shortages on 900-passenger ferries.
2. **Corridor Asymmetry:** *Ward's Island* operates smaller 220-seat vessels; even moderate group bookings (10–20 riders) consume a noticeably higher percentage of remaining seats compared to Centre Island.
3. **Alert Visibility Impact:** Pairing schedule status updates directly with route-level operational notes reduces visitor confusion during Western Gap delays or vessel swaps.

## 5. Recommendations for Toronto PF&R
1. **Dedicated Express QR Lanes (Gate B):** Encourage mobile pre-booking (68.2% mobile audience) with scannable QR passes to shift boarding throughput away from physical booths during 11:00–15:00 peaks.
2. **Dynamic Capacity Threshold Alerts:** Trigger automated staff notifications when smaller vessels (*MV Ongiara*, 220 cap) cross 75% booked capacity so overflow sailings or inter-dock shuttles can be staged proactively.
3. **Accessible Terminal Wayfinding:** Surface step-free ramp, stroller, and bicycle staging instructions inline during Step 3 of the booking flow rather than burying them in separate PDFs.
4. **Unified Bilingual & High-Contrast Portal:** Maintain synchronized English/French labels and client-side text-scaling/contrast controls across both public timetables and kiosk displays.
