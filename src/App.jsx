/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ToastContainer } from './components/common/ToastContainer';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { RoleSwitcherModal } from './components/common/RoleSwitcherModal';
import { AccessibilityModal } from './components/common/AccessibilityModal';

const HomePage = lazy(() => import('./pages/public/HomePage').then((m) => ({ default: m.HomePage })));
const FerryPortalPage = lazy(() =>
  import('./pages/ferry/FerryPortalPage').then((m) => ({ default: m.FerryPortalPage }))
);
const BookingPage = lazy(() =>
  import('./pages/booking/BookingPage').then((m) => ({ default: m.BookingPage }))
);
const PassengerPortalPage = lazy(() =>
  import('./pages/passenger/PassengerPortalPage').then((m) => ({ default: m.PassengerPortalPage }))
);
const ParksPage = lazy(() => import('./pages/parks/ParksPage').then((m) => ({ default: m.ParksPage })));
const RecreationPage = lazy(() =>
  import('./pages/recreation/RecreationPage').then((m) => ({ default: m.RecreationPage }))
);
const PermitsPage = lazy(() =>
  import('./pages/permits/PermitsPage').then((m) => ({ default: m.PermitsPage }))
);
const EventsPage = lazy(() => import('./pages/events/EventsPage').then((m) => ({ default: m.EventsPage })));
const SupportPage = lazy(() =>
  import('./pages/support/SupportPage').then((m) => ({ default: m.SupportPage }))
);
const DocumentationPage = lazy(() =>
  import('./pages/support/DocumentationPage').then((m) => ({ default: m.DocumentationPage }))
);
const StaffDashboardPage = lazy(() =>
  import('./pages/staff/StaffDashboardPage').then((m) => ({ default: m.StaffDashboardPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AnalyticsDashboardPage = lazy(() =>
  import('./pages/analytics/AnalyticsDashboardPage').then((m) => ({ default: m.AnalyticsDashboardPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] text-sm font-medium text-[#12304A]">
      Loading Toronto PF&amp;R Portal...
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/ferries" element={<FerryPortalPage />} />
            <Route path="/book" element={<BookingPage />} />
            <Route path="/passengers" element={<PassengerPortalPage />} />
            <Route path="/parks" element={<ParksPage />} />
            <Route path="/recreation" element={<RecreationPage />} />
            <Route path="/permits" element={<PermitsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/docs" element={<DocumentationPage />} />
            <Route path="/dashboard/staff" element={<StaffDashboardPage />} />
            <Route path="/dashboard/admin" element={<AdminDashboardPage />} />
            <Route path="/dashboard/analytics" element={<AnalyticsDashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <GlobalSearchModal />
        <RoleSwitcherModal />
        <AccessibilityModal />
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}
