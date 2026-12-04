import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Compass,
  FileCheck2,
  MapPin,
  PhoneCall,
  PlayCircle,
  RefreshCw,
  Ship,
  Ticket,
  TreePine,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { StatusLabel } from '../../components/common/StatusLabel';
import { formatTextTimes12h, formatTime12h, formatTimestamp } from '../../utils/formatters';

export const HomePage = () => {
  const { db, demoMode, enterDemoMode, triggerLiveTick, t } = useApp();
  const navigate = useNavigate();

  const activeRoutesCount = db.routes.filter((r) => r.status !== 'Suspended').length;
  const operatingFerriesCount = db.ferries.filter((f) => f.status === 'Active').length;
  const publishedAlerts = db.alerts.filter((a) => a.status === 'Published');
  const upcomingSchedules = db.schedules
    .filter((s) => s.status !== 'Arrived' && s.status !== 'Cancelled')
    .slice(0, 5);
  const delayedCount = db.schedules.filter((s) => s.status === 'Delayed').length;
  const featuredParks = db.parks.filter((p) => p.isFeatured).slice(0, 4);
  const latestEvents = db.events.filter((e) => e.isPublished).slice(0, 4);

  const quickAccess = [
    {
      title: 'Ferry Schedules',
      desc: 'Live simulated harbour timetable, delays, and gate info.',
      to: '/ferries?tab=schedules',
      icon: Ship,
    },
    {
      title: 'Book Ferry Tickets',
      desc: 'Reserve seats with live capacity checks and digital QR passes.',
      to: '/book',
      icon: Ticket,
    },
    {
      title: 'Parks & Trails',
      desc: 'Explore Toronto Island beaches, trails, and accessible facilities.',
      to: '/parks',
      icon: TreePine,
    },
    {
      title: 'Recreation Programs',
      desc: 'Register for kayaking, guided cycles, and youth ecology.',
      to: '/recreation',
      icon: Compass,
    },
    {
      title: 'Permits & Bookings',
      desc: 'Apply for pavilion permits, courts, and park reservations.',
      to: '/permits',
      icon: FileCheck2,
    },
    {
      title: 'Events & News',
      desc: 'Seasonal community programs, notices, and service updates.',
      to: '/events',
      icon: Calendar,
    },
  ];

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="text-xs font-semibold text-[#164E73] tracking-wide">
              Toronto Parks, Forestry &amp; Recreation · Marine &amp; Island Services
            </div>
            <h1 className="mt-3 text-3xl sm:text-5xl font-bold text-[#12304A] tracking-tight leading-[1.12] [text-wrap:balance]">
              {t.heroTitle}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#657483] leading-relaxed max-w-xl">
              {t.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => enterDemoMode(true)}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#13A89E] hover:bg-[#0f8b83] rounded-md transition-colors whitespace-nowrap"
              >
                <PlayCircle className="w-4 h-4" aria-hidden="true" />
                <span>{demoMode ? 'Switch Demo Role' : t.exploreDemo}</span>
              </button>

              <Link
                to="/ferries"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md transition-colors whitespace-nowrap"
              >
                <span>{t.ctaExploreFerries}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                to="/parks"
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-[#12304A] bg-[#F5F7FA] hover:bg-slate-200 border border-slate-300 rounded-md transition-colors whitespace-nowrap"
              >
                <span>{t.ctaExploreParks}</span>
              </Link>
            </div>

            <p className="mt-4 text-xs text-[#657483]">
              Preloaded offline demo environment with simulated ferry schedules, interactive harbour map, and role dashboards.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-64 sm:h-80 lg:h-full min-h-[290px] rounded-lg overflow-hidden border border-slate-200 bg-[#164E73]">
              <img
                src="/src/assets/images/toronto_ferry_hero_1796371968259.jpg"
                alt="Municipal passenger ferry crossing Toronto Harbour toward Toronto Islands with downtown skyline"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#12304A]/85 via-[#12304A]/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-slate-200">Jack Layton Ferry Terminal ↔ Toronto Islands</div>
                  <div className="text-base font-bold font-display">4 Municipal Harbour Corridors</div>
                </div>
                <Link
                  to="/book"
                  className="px-3.5 py-2 text-xs font-semibold bg-white text-[#12304A] rounded hover:bg-slate-100 transition-colors whitespace-nowrap"
                >
                  {t.ctaBookTickets}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Ferry Status Overview Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-5 relative z-10">
        <div className="civic-card bg-white border border-slate-200 rounded-lg shadow-sm p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#12304A]">
              <span>Simulated Live Harbour Status</span>
              <span className="text-[#657483] font-normal">·</span>
              <span className="font-mono text-[#657483] font-normal">
                {t.lastUpdated}: {formatTimestamp(db.lastUpdated)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => triggerLiveTick(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#164E73] hover:text-[#12304A]"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.refreshStatus}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div>
              <div className="text-xs text-[#657483]">{t.activeRoutes}</div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#12304A]">
                {activeRoutesCount} / {db.routes.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#657483]">{t.operatingFerries}</div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#12304A]">
                {operatingFerriesCount} / {db.ferries.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#657483]">{t.nextDepartures}</div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#12304A]">
                {upcomingSchedules[0]?.departureTime ? formatTime12h(upcomingSchedules[0].departureTime) : '—'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#657483]">{t.serviceStatus}</div>
              <div className="mt-1.5">
                <StatusLabel status={delayedCount > 0 ? 'Delayed' : 'On Time'} />
              </div>
            </div>
            <div>
              <div className="text-xs text-[#657483]">{t.activeAlerts}</div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#D99A28]">
                {publishedAlerts.length}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#12304A]">Citizen &amp; Visitor Services</h2>
            <p className="mt-1 text-sm text-[#657483]">
              Direct access to ferry schedules, ticketing, island parks, recreation, and permits.
            </p>
          </div>
          <Link to="/passengers" className="text-sm font-semibold text-[#164E73] hover:underline inline-flex items-center gap-1">
            <span>{t.myTrips}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickAccess.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.to}
                to={card.to}
                className="civic-card group bg-white border border-slate-200 rounded-lg p-5 hover:border-[#2684B8] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-md bg-[#F5F7FA] border border-slate-200 flex items-center justify-center text-[#12304A] group-hover:bg-[#12304A] group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#12304A]">{card.title}</h3>
                  <p className="mt-1.5 text-sm text-[#657483] leading-relaxed">{card.desc}</p>
                </div>
                <div className="mt-4 text-xs font-semibold text-[#164E73] inline-flex items-center gap-1">
                  <span>Open Service</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Upcoming Departures & Important Service Alerts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 civic-card bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#12304A]">Upcoming Ferry Departures</h2>
              <p className="text-xs text-[#657483]">Next simulated sailings from harbour terminals</p>
            </div>
            <Link to="/ferries" className="text-xs font-semibold text-[#164E73] hover:underline">
              Full Timetable →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F7FA] text-xs text-[#657483] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Time</th>
                  <th className="py-2.5 px-4 font-semibold">Route &amp; Vessel</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Seats</th>
                  <th className="py-2.5 px-4 font-semibold">Status</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {upcomingSchedules.map((sch) => (
                  <tr key={sch.id} className="hover:bg-[#F5F7FA]/70">
                    <td className="py-3 px-4 font-mono font-semibold text-[#12304A] tabular-nums whitespace-nowrap">
                      {formatTime12h(sch.departureTime)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#1B2935]">{sch.destinationName}</div>
                      <div className="text-xs text-[#657483]">{sch.ferryName}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#1B2935]">
                      {sch.availableSeats}
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel status={sch.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => navigate(`/book?schedule=${sch.id}`)}
                        className="text-xs font-semibold text-[#164E73] hover:text-[#12304A] hover:underline whitespace-nowrap"
                      >
                        Book
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 civic-card bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#D99A28]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#12304A]">Active Service Alerts</h2>
            </div>
            <Link to="/ferries?tab=alerts" className="text-xs font-semibold text-[#164E73] hover:underline">
              All Alerts →
            </Link>
          </div>
          <div className="divide-y divide-slate-100 flex-1">
            {publishedAlerts.slice(0, 4).map((alert) => (
              <div key={alert.id} className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#657483]">
                    {alert.category} · {alert.affectedRouteName}
                  </span>
                  <StatusLabel status={alert.severity} />
                </div>
                <h3 className="mt-1.5 text-sm font-semibold text-[#1B2935]">{formatTextTimes12h(alert.title)}</h3>
                <p className="mt-1 text-xs text-[#657483] leading-relaxed">{formatTextTimes12h(alert.description)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Parks & Popular Island Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#12304A]">Popular Island Destinations &amp; Parks</h2>
            <p className="mt-1 text-sm text-[#657483]">
              Accessible waterfront parklands connected directly via Jack Layton Ferry Terminal.
            </p>
          </div>
          <Link to="/parks" className="text-sm font-semibold text-[#164E73] hover:underline inline-flex items-center gap-1">
            <span>View All {db.parks.length} Parks</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredParks.map((park) => (
            <Link
              key={park.id}
              to={`/parks?park=${park.id}`}
              className="civic-card bg-white border border-slate-200 rounded-lg overflow-hidden hover:border-[#2684B8] transition-colors flex flex-col"
            >
              <div className="h-44 bg-[#164E73]/10 overflow-hidden">
                {park.imageUrl ? (
                  <img
                    src={park.imageUrl}
                    alt={park.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#F5F7FA] text-[#12304A]">
                    <TreePine className="w-8 h-8" aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-[#657483] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#13A89E] shrink-0" aria-hidden="true" />
                    <span className="truncate">{park.nearestTerminal}</span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-[#12304A] leading-snug">{park.name}</h3>
                  <p className="mt-1.5 text-xs text-[#657483] line-clamp-2">{park.description}</p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs font-medium text-[#164E73]">
                  {formatTextTimes12h(park.openingHours)}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest News & Support Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 civic-card bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#12304A]">Latest Municipal Notices &amp; Events</h2>
            <Link to="/events" className="text-xs font-semibold text-[#164E73] hover:underline">
              View Calendar →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {latestEvents.map((ev) => (
              <div key={ev.id} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-[#657483]">
                    {ev.category} · {ev.date} · {ev.location}
                  </div>
                  <h3 className="mt-0.5 text-sm font-semibold text-[#1B2935]">{ev.title}</h3>
                  <p className="mt-0.5 text-xs text-[#657483]">{ev.summary}</p>
                </div>
                <Link
                  to="/events"
                  className="text-xs font-semibold text-[#164E73] hover:underline whitespace-nowrap shrink-0"
                >
                  Read Details
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 civic-card bg-[#12304A] text-white rounded-lg p-6 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-md bg-white/10 flex items-center justify-center mb-4">
              <PhoneCall className="w-5 h-5 text-[#13A89E]" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-bold">Need Assistance or Role Demo Access?</h2>
            <p className="mt-2 text-xs text-slate-300 leading-relaxed">
              Explore Staff Dispatch, Administration CRUD, or Senior Management KPI dashboards directly without credentials, or reach our Citizen Support desk.
            </p>
          </div>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => enterDemoMode(true)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#13A89E] hover:bg-[#0f8b83] text-white rounded-md transition-colors"
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Open Role Switcher (Demo)</span>
            </button>
            <Link
              to="/support"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors"
            >
              <span>Contact &amp; Ferry FAQs</span>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
