# Project Report: Real-Time Ferry Operations & Passenger Management System

**Platform:** Modernized Digital Service Portal for Toronto Parks, Forestry & Recreation (PF&R)  
**Document Type:** Internship Capstone Project Report (Demo Environment)

---

## 1. Introduction
Toronto’s Island ferry network and waterfront parklands serve hundreds of thousands of residents and visitors annually. This project presents a redesigned, accessible, and operationally integrated web application—the **Real-Time Ferry Operations & Passenger Management System**—engineered as a unified public citizen portal and internal municipal operations console.

## 2. Problem Statement
Legacy municipal transit and recreation portals frequently suffer from fragmented user journeys: static ferry timetables decoupled from live dock conditions, non-interactive route diagrams, manual ticketing queues without real-time capacity feedback, and disconnected administrative tools for dispatch staff. Visitors experience high bounce rates and uncertainty during peak summer sailings or weather advisories.

## 3. Project Objectives
1. Deliver a unified, WCAG-conscious public portal connecting Ferry Transit, Parks & Trails, Recreation Programs, Permits, Events, and Citizen Support.
2. Provide an interactive Toronto Harbour & Islands SVG route map with simulated live vessel telemetry requiring zero external map-tile APIs.
3. Implement capacity-enforced ferry booking and digital QR boarding passes with instant capacity restoration upon cancellation.
4. Provide role-based Staff Operations, Administration CRUD, and Senior Management Analytics dashboards backed by persistent `localStorage` state.
5. Enable zero-setup demonstration via one-click **Explore Demo** and **Reset Demo Data** capabilities.

## 4. Existing System Analysis
Traditional municipal information pages rely on static HTML tables, PDF schedules, and separate third-party ticketing redirects. Key gaps identified include:
- Lack of live boarding, delay, and cancellation propagation to public schedules.
- No integrated terminal accessibility metadata alongside route selection.
- Absence of instant role-segmented operational dashboards for harbour dispatchers.

## 5. Proposed System
The proposed platform unifies citizen-facing discovery and internal marine dispatch into a single reactive React + JavaScript (ES6+/JSX) Single Page Application (SPA). A centralized `AppContext` state engine synchronizes every schedule update, service alert, booking, and fleet change across both portals in real time.

## 6. Scope of the Project
- **Public Portal:** Home, Ferry & Transit (Schedules, Interactive Map, Routes, Fleet, Alerts), Booking & Digital Tickets, Parks & Trails, Recreation Programs, Permits, Events & News, Contact & Support, and Global Search.
- **Internal Portals:** Passenger Management Directory, Staff Operations Dispatch, System Administration CRUD, and Senior Management KPI Analytics.
- **Cross-Cutting:** English/French localization, text-size/high-contrast/reduced-motion accessibility settings, and offline-capable local demo persistence.

## 7. Target Users
- **Citizens & Tourists:** Plan island crossings, reserve tickets, explore parks, register for recreation, and view service alerts.
- **Operations Staff:** Monitor departures, update boarding/delay/cancellation states, and broadcast harbour advisories.
- **Administrators:** Manage user accounts, fleet vessels, routes, schedules, and public notices.
- **Senior Management:** Evaluate simulated KPIs, digital engagement, punctuality, and route demand trends.

## 8. Functional Requirements
- One-click demo initialization and reset.
- Multi-step ferry booking enforcing vessel capacity, preventing bookings on cancelled/departed sailings, and preventing duplicate active email bookings per sailing.
- Simulated real-time status engine ticking vessel positions and schedule updates on controlled intervals.
- Interactive SVG map of Jack Layton Ferry Terminal, Centre Island, Hanlan’s Point, and Ward’s Island.
- Role-based access guards across Staff, Admin, and Management routes.

## 9. Non-Functional Requirements
- **Performance:** Route-level lazy loading (`React.lazy`), clean timer cleanup, tabular numeric alignment.
- **Accessibility:** Semantic landmarks, keyboard navigation, visible focus rings, screen-reader labels, text-scaling (`14px–20px`), high-contrast mode, and reduced motion.
- **Responsiveness:** Tested across `1440px` desktop, `1024px` laptop, `768px` tablet, and `375px` mobile viewports.

## 10. Technology Stack
- **Frontend:** React 19, JavaScript (ES6+), JSX, Vite, Tailwind CSS v4, React Router DOM
- **Icons & Visualizations:** Lucide React, Recharts
- **State & Persistence:** React Context API + `localStorage` JSON seed engine
- **Build & Tooling:** `npm`, `vite build`

## 11. System Architecture
```
[ Public Citizen Portal ] <---> [ Centralized AppContext ] <---> [ Staff / Admin / Analytics ]
                                          |
                         [ Simulated Dispatch Interval Engine ]
                                          |
                          [ localStorage Persistence Layer ]
```

## 12. Database / Data Model
Normalized JavaScript data schemas define: `UserAccount`, `FerryTerminal`, `FerryVessel`, `FerryRoute`, `FerrySchedule`, `Booking`, `PassengerRecord`, `ServiceAlert`, `ParkItem`, `RecreationProgram`, `FacilityPermit`, `EventItem`, `ContactSubmission`, `ActivityLog`, and `AnalyticsSnapshot`.

## 13. Module Descriptions
- **Ferry & Transit Module:** KPI strip, sortable/filterable schedule table, local SVG harbour map, fleet cards, and published alerts feed.
- **Booking & Ticketing Module:** 4-stage booking stepper, strict seat validation, deterministic SVG QR ticket generator, print/download support, and cancellation restoration.
- **Staff Dispatch Module:** Inline schedule status editor, delay calculator, fleet readiness dropdowns, alert publisher, and activity log timeline.
- **Administration Module:** Full CRUD tabs for Users, Vessels, Routes, Schedules, and Content, plus Reset Demo Data.
- **Analytics Module:** Recharts visualizations for daily bookings, route distribution, status breakdown, seasonal traffic, and peak-hour capacity utilization.

## 14. Implementation Details
All data mutations flow through `AppContext` (`commitDb`), automatically updating `lastUpdated`, appending audit entries to `activityLogs`, and persisting atomically to `localStorage`.

## 15. Testing
Verified via `npm run build` (`vite build`) and workflow validation across: Explore Demo launch, capacity-enforced booking + cancellation seat restoration, staff schedule updates reflecting on the public portal, admin CRUD + reset, EN/FR translation switching, accessibility toggles, and responsive breakpoints.

## 16. Limitations
- Uses client-side `localStorage` and simulated role switching rather than production server-side authentication or live municipal telemetry feeds.
- Payments are simulated demo transactions only.

## 17. Future Enhancements
- Connect service layer to PostgreSQL / Supabase or municipal REST APIs with OAuth 2.0 / OIDC authentication.
- Integrate AIS marine transponder WebSocket feeds for live GPS vessel tracking.
- Add Apple/Google Wallet pass generation and SMS boarding notifications.

## 18. Conclusion
The platform demonstrates how municipal marine transit and parks services can be unified into an accessible, resilient, and operations-ready digital experience.
