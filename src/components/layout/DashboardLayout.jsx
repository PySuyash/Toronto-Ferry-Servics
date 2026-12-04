import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Accessibility,
  ArrowLeft,
  BarChart3,
  FileText,
  Globe,
  Menu,
  RefreshCw,
  Settings,
  Ship,
  Shield,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatTimestamp } from '../../utils/formatters';

export const DashboardLayout = ({ title, breadcrumb, children }) => {
  const {
    db,
    currentRole,
    language,
    setLanguage,
    t,
    liveSimulationEnabled,
    toggleLiveSimulation,
    triggerLiveTick,
    setRoleModalOpen,
    setA11yModalOpen,
  } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    {
      to: '/dashboard/staff',
      label: t.staffDashboard,
      icon: Ship,
      roles: ['staff', 'admin', 'management'],
    },
    {
      to: '/passengers',
      label: 'Passengers & Trips',
      icon: Users,
      roles: ['citizen', 'staff', 'admin', 'management'],
    },
    {
      to: '/dashboard/admin',
      label: t.adminDashboard,
      icon: Settings,
      roles: ['admin'],
    },
    {
      to: '/dashboard/analytics',
      label: t.analyticsDashboard,
      icon: BarChart3,
      roles: ['management', 'admin'],
    },
    {
      to: '/book',
      label: t.bookNow,
      icon: Ticket,
      roles: ['citizen', 'staff', 'admin', 'management'],
    },
    {
      to: '/docs',
      label: 'Reports & EDA',
      icon: FileText,
      roles: ['citizen', 'staff', 'admin', 'management'],
    },
  ];

  const visibleItems = navItems.filter((item) => item.roles.includes(currentRole));

  return (
    <div className="min-h-screen flex bg-[#F5F7FA] text-[#1B2935]">
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-[#12304A] text-white shrink-0 border-r border-[#164E73]">
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#164E73]">
          <Link to="/" className="text-base font-bold tracking-tight text-white font-display whitespace-nowrap">
            {t.brand}
          </Link>
        </div>

        <div className="px-4 py-4 border-b border-[#164E73]">
          <div className="text-xs text-slate-300">Active Role (Demo)</div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-white capitalize">{currentRole}</span>
            <button
              type="button"
              onClick={() => setRoleModalOpen(true)}
              className="text-xs font-medium text-[#13A89E] hover:text-white underline whitespace-nowrap"
            >
              Switch
            </button>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="Dashboard navigation">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#2684B8] text-white'
                      : 'text-slate-200 hover:bg-[#164E73] hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#164E73] space-y-2">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs font-medium text-slate-200 hover:text-white py-1.5"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to {t.publicPortal}</span>
          </Link>
          <p className="text-[11px] text-slate-400 leading-snug">
            Simulated municipal operations console. LocalStorage backed.
          </p>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-[#12304A] text-white flex flex-col h-full shadow-xl">
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#164E73]">
              <span className="font-bold text-sm font-display">{t.brand}</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="p-1.5 rounded text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium ${
                        isActive ? 'bg-[#2684B8] text-white' : 'text-slate-200 hover:bg-[#164E73]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-200 hover:bg-[#164E73] rounded-md mt-4"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.publicPortal}</span>
              </Link>
            </nav>
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="lg:hidden p-2 rounded-md border border-slate-200 text-[#12304A]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="text-xs text-[#657483] truncate">{breadcrumb}</div>
              <h1 className="text-base sm:text-lg font-bold text-[#12304A] truncate">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-2 text-xs text-[#657483] mr-2 font-mono tabular-nums">
              <span>Sync: {formatTimestamp(db.lastUpdated)}</span>
              <span>·</span>
              <button
                type="button"
                onClick={toggleLiveSimulation}
                className={`font-sans font-medium underline ${
                  liveSimulationEnabled ? 'text-[#16865C]' : 'text-[#657483]'
                }`}
              >
                Sim: {liveSimulationEnabled ? 'Auto' : 'Paused'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => triggerLiveTick(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#12304A] bg-white border border-slate-300 rounded-md hover:bg-[#F5F7FA] whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.refreshStatus}</span>
            </button>

            <button
              type="button"
              onClick={() => setA11yModalOpen(true)}
              aria-label="Accessibility settings"
              className="p-2 rounded-md border border-slate-200 text-[#12304A] hover:bg-[#F5F7FA]"
            >
              <Accessibility className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'fr' : 'en')}
              aria-label="Toggle language"
              className="px-2.5 py-1.5 text-xs font-semibold rounded-md border border-slate-200 text-[#12304A] hover:bg-[#F5F7FA]"
            >
              <Globe className="w-3.5 h-3.5 inline mr-1" />
              {language.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={() => setRoleModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md whitespace-nowrap"
            >
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="capitalize">{currentRole}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
