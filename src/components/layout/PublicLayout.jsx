import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Accessibility,
  FileText,
  Globe,
  Menu,
  PlayCircle,
  Search,
  Shield,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const PublicLayout = ({ children }) => {
  const {
    demoMode,
    currentRole,
    language,
    setLanguage,
    t,
    enterDemoMode,
    setRoleModalOpen,
    setSearchModalOpen,
    setA11yModalOpen,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: t.navHome },
    { to: '/ferries', label: t.navFerries },
    { to: '/book', label: t.bookNow },
    { to: '/parks', label: t.navParks },
    { to: '/recreation', label: t.navRecreation },
    { to: '/permits', label: t.navPermits },
    { to: '/events', label: t.navEvents },
    { to: '/support', label: t.navSupport },
  ];

  const rolePortalPath =
    currentRole === 'staff'
      ? '/dashboard/staff'
      : currentRole === 'admin'
      ? '/dashboard/admin'
      : currentRole === 'management'
      ? '/dashboard/analytics'
      : '/passengers';

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#1B2935]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#12304A] focus:text-white focus:rounded"
      >
        Skip to main content
      </a>

      <div className="bg-[#12304A] text-white text-xs no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="truncate text-slate-200">
              Toronto Parks, Forestry &amp; Recreation · {t.simulatedNotice}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {demoMode && (
              <button
                type="button"
                onClick={() => setRoleModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 text-[#13A89E] hover:text-white font-semibold transition-colors whitespace-nowrap"
              >
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {t.demoModeActive}: {currentRole.toUpperCase()}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white transition-colors whitespace-nowrap"
              aria-label="Open global search"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Search (Ctrl+K)</span>
            </button>
            <button
              type="button"
              onClick={() => setA11yModalOpen(true)}
              className="inline-flex items-center gap-1 text-slate-200 hover:text-white transition-colors whitespace-nowrap"
              aria-label="Accessibility settings"
            >
              <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.accessibility}</span>
            </button>
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'fr' : 'en')}
              className="inline-flex items-center gap-1 text-slate-200 hover:text-white font-semibold transition-colors whitespace-nowrap"
              aria-label="Switch language between English and French"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{language === 'en' ? 'FR' : 'EN'}</span>
            </button>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Link
            to="/"
            className="text-base sm:text-lg font-bold tracking-tight text-[#12304A] whitespace-nowrap shrink-0 font-display"
          >
            {t.brand}
          </Link>

          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#657483]" aria-label="Primary navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'text-[#12304A] border-[#2684B8] font-semibold'
                      : 'text-[#657483] border-transparent hover:text-[#12304A] hover:border-slate-300'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {!demoMode ? (
              <button
                type="button"
                onClick={() => enterDemoMode(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#13A89E] hover:bg-[#0f8b83] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <PlayCircle className="w-4 h-4" aria-hidden="true" />
                <span>{t.exploreDemo}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate(rolePortalPath)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.dashboard}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setRoleModalOpen(true)}
              className="hidden sm:inline-flex px-3 py-2 text-xs font-medium text-[#12304A] bg-white border border-slate-300 hover:bg-[#F5F7FA] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {t.switchRole}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-md border border-slate-200 text-[#12304A] hover:bg-slate-50"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-md text-sm font-medium ${
                    isActive ? 'bg-[#12304A]/5 text-[#12304A] font-semibold' : 'text-[#657483] hover:bg-slate-50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2">
              <NavLink
                to="/passengers"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 text-xs font-medium text-[#12304A] border border-slate-200 rounded-md"
              >
                {t.myTrips}
              </NavLink>
              <NavLink
                to="/docs"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 text-xs font-medium text-[#12304A] border border-slate-200 rounded-md"
              >
                {t.navDocs}
              </NavLink>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setRoleModalOpen(true);
                }}
                className="px-3 py-2 text-xs font-medium text-[#12304A] border border-slate-200 rounded-md"
              >
                {t.switchRole}
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="bg-[#12304A] text-slate-200 mt-16 border-t border-[#164E73] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="text-base font-bold text-white font-display">{t.brand}</div>
            <p className="mt-2 text-xs text-slate-300 leading-relaxed max-w-md">
              Modernized Real-Time Ferry Operations &amp; Passenger Management System designed for Toronto Parks,
              Forestry &amp; Recreation. All schedules, fleet statuses, bookings, and analytics displayed in this
              application are simulated demonstration data for internship evaluation.
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-white mb-3">Citizen Services</div>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link to="/ferries" className="hover:text-white">
                  {t.navFerries}
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-white">
                  {t.bookNow}
                </Link>
              </li>
              <li>
                <Link to="/passengers" className="hover:text-white">
                  {t.myTrips}
                </Link>
              </li>
              <li>
                <Link to="/parks" className="hover:text-white">
                  {t.navParks}
                </Link>
              </li>
              <li>
                <Link to="/support" className="hover:text-white">
                  {t.navSupport}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <div className="text-xs font-semibold text-white mb-3">Operations &amp; Research</div>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link to="/dashboard/staff" className="hover:text-white">
                  {t.staffDashboard}
                </Link>
              </li>
              <li>
                <Link to="/dashboard/admin" className="hover:text-white">
                  {t.adminDashboard}
                </Link>
              </li>
              <li>
                <Link to="/dashboard/analytics" className="hover:text-white">
                  {t.analyticsDashboard}
                </Link>
              </li>
              <li>
                <Link to="/docs" className="inline-flex items-center gap-1.5 hover:text-white">
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Project Report &amp; EDA</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#164E73]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <span>© 2026 Toronto PF&amp;R Ferry Operations Demo Platform</span>
            <span>Simulated Local Storage Environment · Offline Capable</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
