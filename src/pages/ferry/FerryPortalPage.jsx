import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpDown,
  Clock,
  Compass,
  Map as MapIcon,
  RefreshCw,
  Search,
  Ship,
  Ticket,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { StatusLabel } from '../../components/common/StatusLabel';
import { TorontoHarbourMap } from '../../components/maps/TorontoHarbourMap';
import { formatTextTimes12h, formatTime12h, formatTimestamp } from '../../utils/formatters';

export const FerryPortalPage = () => {
  const { db, triggerLiveTick, t } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialTab = searchParams.get('tab') || 'schedules';
  const initialRoute = searchParams.get('route') || 'all';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [searchTerm, setSearchTerm] = useState('');
  const [routeFilter, setRouteFilter] = useState(initialRoute);
  const [dateFilter, setDateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('departureTime');
  const [sortAsc, setSortAsc] = useState(true);
  const [detailSchedule, setDetailSchedule] = useState(null);
  const [alertCategoryFilter, setAlertCategoryFilter] = useState('all');

  const uniqueDates = useMemo(() => Array.from(new Set(db.schedules.map((s) => s.date))).sort(), [db.schedules]);

  const filteredSchedules = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return db.schedules
      .filter((s) => {
        if (routeFilter !== 'all' && s.routeId !== routeFilter) return false;
        if (dateFilter !== 'all' && s.date !== dateFilter) return false;
        if (statusFilter !== 'all' && s.status !== statusFilter) return false;
        if (
          q &&
          !s.ferryName.toLowerCase().includes(q) &&
          !s.destinationName.toLowerCase().includes(q) &&
          !s.originName.toLowerCase().includes(q) &&
          !s.departureTime.includes(q) &&
          !formatTime12h(s.departureTime).toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const factor = sortAsc ? 1 : -1;
        if (sortField === 'availableSeats') return (a.availableSeats - b.availableSeats) * factor;
        return a[sortField].localeCompare(b[sortField]) * factor;
      });
  }, [db.schedules, routeFilter, dateFilter, statusFilter, searchTerm, sortField, sortAsc]);

  const totalCapacity = db.ferries.reduce((acc, f) => acc + f.capacity, 0);
  const activeFerries = db.ferries.filter((f) => f.status === 'Active').length;
  const delayedSchedules = db.schedules.filter((s) => s.status === 'Delayed').length;
  const cancelledSchedules = db.schedules.filter((s) => s.status === 'Cancelled').length;
  const confirmedBookings = db.bookings.filter((b) => b.status === 'Confirmed').length;
  const publishedAlerts = db.alerts.filter((a) => a.status === 'Published');

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#164E73]">
              Simulated Marine Operations · {formatTimestamp(db.lastUpdated)}
            </div>
            <h1 className="mt-1 text-3xl font-bold text-[#12304A]">
              Ferry Operations, Routes &amp; Live Schedules
            </h1>
            <p className="mt-1 text-sm text-[#657483] max-w-2xl">
              Monitor simulated Toronto Island ferry departures, interactive harbour routes, vessel capacity, and real-time service advisories.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => triggerLiveTick(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#12304A] bg-white border border-slate-300 rounded-md hover:bg-slate-50"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{t.refreshStatus}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/book')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#13A89E] hover:bg-[#0f8b83] rounded-md"
            >
              <Ticket className="w-4 h-4" aria-hidden="true" />
              <span>{t.bookNow}</span>
            </button>
          </div>
        </div>

        {/* Ferry Summary KPI Strip */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Total Fleet</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#12304A]">{db.ferries.length}</div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Active Ferries</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#16865C]">{activeFerries}</div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Delayed Sailings</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#D99A28]">{delayedSchedules}</div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Cancelled</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#D94848]">{cancelledSchedules}</div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Fleet Capacity</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#12304A]">{totalCapacity}</div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Active Bookings</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-[#2684B8]">{confirmedBookings}</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          {[
            { id: 'schedules', label: 'Live Schedules', icon: Clock },
            { id: 'map', label: 'Interactive Route Map', icon: MapIcon },
            { id: 'routes', label: `Routes (${db.routes.length})`, icon: Compass },
            { id: 'fleet', label: `Fleet (${db.ferries.length})`, icon: Ship },
            { id: 'alerts', label: `Service Alerts (${publishedAlerts.length})`, icon: AlertTriangle },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  active ? 'bg-white text-[#12304A] shadow-sm' : 'text-[#657483] hover:text-[#12304A]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: SCHEDULES */}
        {activeTab === 'schedules' && (
          <div className="mt-6 civic-card bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-[#F5F7FA] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-[#657483] absolute left-3 top-2.5" aria-hidden="true" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search ferry, terminal, or time..."
                  aria-label="Search ferry schedules"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#2684B8]"
                />
              </div>

              <select
                value={routeFilter}
                onChange={(e) => setRouteFilter(e.target.value)}
                aria-label="Filter by route"
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="all">All Routes</option>
                {db.routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.code}: {r.destinationName}
                  </option>
                ))}
              </select>

              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by sailing date"
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="all">All Dates</option>
                {uniqueDates.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="all">All Statuses</option>
                {['On Time', 'Boarding', 'Departed', 'Delayed', 'Cancelled', 'Arrived'].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {filteredSchedules.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-semibold text-[#1B2935]">No ferry schedules match these filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setRouteFilter('all');
                    setDateFilter('all');
                    setStatusFilter('all');
                  }}
                  className="mt-3 px-4 py-1.5 text-xs font-semibold text-white bg-[#12304A] rounded"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-[#657483] border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => handleSort('departureTime')}
                          className="inline-flex items-center gap-1 font-semibold hover:text-[#12304A]"
                        >
                          <span>Dep / Arr</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-3 px-4 font-semibold">Date</th>
                      <th className="py-3 px-4 font-semibold">Route</th>
                      <th className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => handleSort('ferryName')}
                          className="inline-flex items-center gap-1 font-semibold hover:text-[#12304A]"
                        >
                          <span>Vessel</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleSort('availableSeats')}
                          className="inline-flex items-center gap-1 font-semibold hover:text-[#12304A]"
                        >
                          <span>Available / Cap</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredSchedules.map((sch) => (
                      <tr key={sch.id} className="hover:bg-[#F5F7FA]">
                        <td className="py-3 px-4 font-mono tabular-nums whitespace-nowrap">
                          <div className="font-semibold text-[#12304A]">
                            {formatTime12h(sch.departureTime)} → {formatTime12h(sch.arrivalTime)}
                          </div>
                          {sch.status === 'Delayed' && (
                            <div className="text-xs text-[#9A6700]">
                              Est: {formatTime12h(sch.estimatedDeparture)} (+{sch.delayMinutes}m)
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[#657483] whitespace-nowrap">{sch.date}</td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#1B2935]">{sch.originName}</div>
                          <div className="text-xs text-[#657483]">→ {sch.destinationName}</div>
                        </td>
                        <td className="py-3 px-4 text-[#1B2935] font-medium whitespace-nowrap">{sch.ferryName}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                          <span className="font-semibold text-[#12304A]">{sch.availableSeats}</span>
                          <span className="text-[#657483]"> / {sch.totalCapacity}</span>
                        </td>
                        <td className="py-3 px-4">
                          <StatusLabel status={sch.status} />
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => setDetailSchedule(sch)}
                            className="text-xs font-medium text-[#657483] hover:text-[#12304A] underline"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            disabled={sch.status === 'Cancelled' || sch.status === 'Departed' || sch.status === 'Arrived'}
                            onClick={() => navigate(`/book?schedule=${sch.id}`)}
                            className="px-2.5 py-1 text-xs font-semibold rounded bg-[#12304A] text-white hover:bg-[#164E73] disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Book
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: INTERACTIVE ROUTE MAP */}
        {activeTab === 'map' && (
          <div className="mt-6">
            <TorontoHarbourMap initialRouteId={routeFilter !== 'all' ? routeFilter : undefined} />
          </div>
        )}

        {/* TAB 3: ROUTES DIRECTORY */}
        {activeTab === 'routes' && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            {db.routes.map((route) => {
              const upcomingCount = db.schedules.filter(
                (s) => s.routeId === route.id && s.status !== 'Cancelled' && s.status !== 'Arrived'
              ).length;
              return (
                <div key={route.id} className="civic-card bg-white border border-slate-200 rounded-lg p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#2684B8]">{route.code}</span>
                    <StatusLabel status={route.status} />
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-[#12304A]">
                    {route.originName} → {route.destinationName}
                  </h3>
                  <div className="mt-4 grid grid-cols-3 gap-3 text-xs border-y border-slate-100 py-3">
                    <div>
                      <div className="text-[#657483]">Duration</div>
                      <div className="font-semibold font-mono text-[#1B2935] mt-0.5">{route.durationMinutes} min</div>
                    </div>
                    <div>
                      <div className="text-[#657483]">Distance</div>
                      <div className="font-semibold font-mono text-[#1B2935] mt-0.5">{route.distanceKm} km</div>
                    </div>
                    <div>
                      <div className="text-[#657483]">Adult Fare</div>
                      <div className="font-semibold font-mono text-[#1B2935] mt-0.5">${route.fareAdult.toFixed(2)}</div>
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-[#657483] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Operating hours: {formatTime12h(route.firstDeparture)} – {formatTime12h(route.lastDeparture)} ·{' '}
                      {upcomingCount} upcoming sailings
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setRouteFilter(route.id);
                          switchTab('schedules');
                        }}
                        className="font-semibold text-[#164E73] hover:underline"
                      >
                        View Timetable
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/book?route=${route.id}`)}
                        className="px-3 py-1.5 font-semibold text-white bg-[#12304A] rounded hover:bg-[#164E73]"
                      >
                        Book Route
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4: FLEET STATUS */}
        {activeTab === 'fleet' && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {db.ferries.map((ferry) => {
              const assigned = db.routes.find((r) => r.id === ferry.assignedRouteId);
              return (
                <div key={ferry.id} className="civic-card bg-white border border-slate-200 rounded-lg p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#657483]">{ferry.registration}</span>
                    <StatusLabel status={ferry.status} />
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-[#12304A]">{ferry.name}</h3>
                  <p className="mt-1 text-xs text-[#657483]">{ferry.notes}</p>
                  <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <div className="text-[#657483]">Capacity</div>
                      <div className="font-mono font-semibold text-[#1B2935]">{ferry.capacity} pax</div>
                    </div>
                    <div>
                      <div className="text-[#657483]">Bike Racks</div>
                      <div className="font-mono font-semibold text-[#1B2935]">{ferry.bikeCapacity}</div>
                    </div>
                    <div>
                      <div className="text-[#657483]">Built</div>
                      <div className="font-mono font-semibold text-[#1B2935]">{ferry.yearBuilt}</div>
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-[#164E73] font-medium">
                    Corridor: {assigned ? `${assigned.originName} → ${assigned.destinationName}` : 'Unassigned'}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 5: ALERTS */}
        {activeTab === 'alerts' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {['all', 'Service Delay', 'Service Cancellation', 'Weather Warning', 'Peak Hour Notice', 'General Announcement'].map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAlertCategoryFilter(cat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors ${
                        alertCategoryFilter === cat
                          ? 'bg-[#12304A] text-white border-[#12304A]'
                          : 'bg-white text-[#1B2935] border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {cat === 'all' ? 'All Categories' : cat}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {publishedAlerts
                .filter((a) => alertCategoryFilter === 'all' || a.category === alertCategoryFilter)
                .map((alert) => (
                  <div key={alert.id} className="civic-card bg-white border border-slate-200 rounded-lg p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#164E73]">{alert.category}</span>
                      <StatusLabel status={alert.severity} />
                    </div>
                    <h3 className="mt-2 text-base font-bold text-[#12304A]">{formatTextTimes12h(alert.title)}</h3>
                    <p className="mt-1.5 text-sm text-[#657483] leading-relaxed">{formatTextTimes12h(alert.description)}</p>
                    <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-[#657483] flex flex-wrap justify-between gap-2">
                      <span>Route: {alert.affectedRouteName}</span>
                      <span className="font-mono">
                        Published {alert.publishedDate} · Expires {alert.expirationDate}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Schedule Details Modal */}
      {detailSchedule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#12304A]/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="civic-card bg-white rounded-lg border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#2684B8]">{detailSchedule.id}</span>
              <StatusLabel status={detailSchedule.status} />
            </div>
            <h3 className="mt-2 text-lg font-bold text-[#12304A]">
              {detailSchedule.originName} → {detailSchedule.destinationName}
            </h3>
            <p className="mt-1 text-sm text-[#657483]">
              Vessel: <strong className="text-[#1B2935]">{detailSchedule.ferryName}</strong>
            </p>
            <div className="mt-4 space-y-2 text-sm border-y border-slate-100 py-3">
              <div className="flex justify-between">
                <span className="text-[#657483]">Date</span>
                <span className="font-mono">{detailSchedule.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#657483]">Scheduled Departure</span>
                <span className="font-mono font-semibold">{formatTime12h(detailSchedule.departureTime)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#657483]">Estimated Departure</span>
                <span className="font-mono font-semibold">{formatTime12h(detailSchedule.estimatedDeparture)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#657483]">Available Seats</span>
                <span className="font-mono font-semibold">
                  {detailSchedule.availableSeats} / {detailSchedule.totalCapacity}
                </span>
              </div>
            </div>
            <p className="mt-3 text-xs text-[#657483]">{formatTextTimes12h(detailSchedule.operationalNote)}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDetailSchedule(null)}
                className="px-4 py-2 text-xs font-medium border border-slate-300 rounded-md hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                disabled={
                  detailSchedule.status === 'Cancelled' ||
                  detailSchedule.status === 'Departed' ||
                  detailSchedule.status === 'Arrived'
                }
                onClick={() => {
                  const id = detailSchedule.id;
                  setDetailSchedule(null);
                  navigate(`/book?schedule=${id}`);
                }}
                className="px-4 py-2 text-xs font-semibold bg-[#12304A] text-white rounded-md hover:bg-[#164E73] disabled:opacity-40"
              >
                Book Sailing
              </button>
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
};
