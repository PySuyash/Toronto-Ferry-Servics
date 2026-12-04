import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Info, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { formatTime12h } from '../../utils/formatters';

const STATUS_COLORS = {
  'On Time': '#16865C',
  Boarding: '#2684B8',
  Departed: '#13A89E',
  Arrived: '#12304A',
  Delayed: '#D99A28',
  Cancelled: '#D94848',
};

export const AnalyticsDashboardPage = () => {
  const { db, currentRole, setRole } = useApp();
  const [dateRange, setDateRange] = useState('14D');
  const [routeFilter, setRouteFilter] = useState('all');

  const canAccess = currentRole === 'management' || currentRole === 'admin';

  const dailySeries = useMemo(() => {
    const base = db.analytics.dailyBookings;
    const sliced = dateRange === '7D' ? base.slice(-7) : base;
    const scale = routeFilter === 'all' ? 1 : routeFilter === 'route-centre' ? 0.56 : routeFilter === 'route-hanlans' ? 0.25 : 0.19;
    return sliced.map((d) => ({
      ...d,
      bookings: Math.round(d.bookings * scale),
      passengers: Math.round(d.passengers * scale),
    }));
  }, [db.analytics.dailyBookings, dateRange, routeFilter]);

  const routeDistribution = useMemo(() => {
    return db.routes.map((r) => {
      const bookingsForRoute = db.bookings.filter((b) => b.routeId === r.id && b.status !== 'Cancelled');
      const pax = bookingsForRoute.reduce((acc, b) => acc + b.passengerCount, 0);
      const baseVolume =
        r.id === 'route-centre' ? 4820 : r.id === 'route-hanlans' ? 2340 : r.id === 'route-wards' ? 1680 : 620;
      return {
        name: r.code,
        fullRoute: `${r.originName} → ${r.destinationName}`,
        passengers: baseVolume + pax * 12,
        bookings: bookingsForRoute.length + Math.round(baseVolume / 22),
      };
    });
  }, [db.routes, db.bookings]);

  const statusDistribution = useMemo(() => {
    const counts = new Map();
    db.schedules.forEach((s) => {
      counts.set(s.status, (counts.get(s.status) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [db.schedules]);

  if (!canAccess) {
    return (
      <DashboardLayout title="Executive Analytics & KPIs" breadcrumb="Management / Access Control">
        <div className="civic-card bg-white border border-slate-200 rounded-lg p-8 max-w-lg mx-auto text-center mt-8">
          <ShieldAlert className="w-10 h-10 text-[#D99A28] mx-auto" />
          <h2 className="mt-3 text-lg font-bold text-[#12304A]">Senior Management Role Required</h2>
          <p className="mt-2 text-sm text-[#657483]">
            Switch to the Senior Management (or Administrator) demo role to inspect municipal KPIs, website engagement metrics, and operational demand charts.
          </p>
          <button
            type="button"
            onClick={() => setRole('management')}
            className="mt-5 px-5 py-2.5 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
          >
            Enter Demo as Senior Management
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const totalConfirmedBookings = db.bookings.filter((b) => b.status !== 'Cancelled').length;
  const totalPassengerVolume = dailySeries.reduce((acc, d) => acc + d.passengers, 0);
  const onTimeCount = db.schedules.filter((s) => s.status !== 'Delayed' && s.status !== 'Cancelled').length;
  const punctualityPct = db.schedules.length > 0 ? Math.round((onTimeCount / db.schedules.length) * 100) : 100;
  const totalCap = db.schedules.reduce((acc, s) => acc + s.totalCapacity, 0);
  const usedCap = db.schedules.reduce((acc, s) => acc + (s.totalCapacity - s.availableSeats), 0);
  const utilizationPct = totalCap > 0 ? Math.round((usedCap / totalCap) * 100) : 0;

  return (
    <DashboardLayout title="Senior Management Analytics & KPIs" breadcrumb="Management / Executive Insights">
      <div className="space-y-6">
        {/* Simulation Disclaimer & Filters */}
        <div className="civic-card bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-2.5 text-xs text-[#1B2935] max-w-2xl">
            <Info className="w-4 h-4 text-[#2684B8] mt-0.5 shrink-0" />
            <span>
              <strong>Simulated Demo Analytics:</strong> Metrics, traffic series, and digital engagement KPIs shown here are generated from seeded internship demo data and do not represent official City of Toronto PF&amp;R website statistics.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              {['7D', '14D', 'SEASON'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setDateRange(r)}
                  className={`px-3 py-1 text-xs font-semibold rounded ${
                    dateRange === r ? 'bg-[#12304A] text-white' : 'text-[#657483]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <select
              value={routeFilter}
              onChange={(e) => setRouteFilter(e.target.value)}
              aria-label="Filter analytics by route"
              className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
            >
              <option value="all">All Harbour Routes</option>
              {db.routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.code}: {r.destinationName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 9 Required KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Website Bounce Rate</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#16865C]">
              {db.analytics.engagement.bounceRate}%
            </div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Avg Session Duration</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#12304A]">
              {Math.floor(db.analytics.engagement.avgSessionDurationSec / 60)}m{' '}
              {db.analytics.engagement.avgSessionDurationSec % 60}s
            </div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Mobile Usage Share</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#2684B8]">
              {db.analytics.engagement.mobileUsagePct}%
            </div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Ferry Page Visits</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#12304A]">
              {db.analytics.engagement.ferryPageVisits.toLocaleString()}
            </div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Search Success Rate</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#13A89E]">
              {db.analytics.engagement.searchSuccessRate}%
            </div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Active Demo Bookings</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#12304A]">{totalConfirmedBookings}</div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Window Passenger Vol.</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#2684B8]">
              {totalPassengerVolume.toLocaleString()}
            </div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Service Punctuality</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#16865C]">{punctualityPct}%</div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Route Capacity Util.</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#12304A]">{utilizationPct}%</div>
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 1. Daily Passenger Bookings Line Chart */}
          <div className="lg:col-span-7 civic-card bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-4 h-4 text-[#2684B8]" />
              <h2 className="text-base font-bold text-[#12304A]">
                Daily Passenger Bookings &amp; Volume ({dateRange})
              </h2>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#657483' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#657483' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    type="monotone"
                    dataKey="passengers"
                    name="Passengers"
                    stroke="#12304A"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="bookings"
                    name="Bookings"
                    stroke="#13A89E"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 3. Ferry Service Status Pie Chart */}
          <div className="lg:col-span-5 civic-card bg-white border border-slate-200 rounded-lg p-5">
            <h2 className="text-base font-bold text-[#12304A] mb-4">Ferry Schedule Status Breakdown</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {statusDistribution.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#2684B8'} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 2. Passenger Distribution by Route */}
          <div className="lg:col-span-5 civic-card bg-white border border-slate-200 rounded-lg p-5">
            <h2 className="text-base font-bold text-[#12304A] mb-4">Passenger Distribution by Route</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={routeDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#657483' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#657483' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="passengers" name="Simulated Riders" fill="#2684B8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 4. Monthly Passenger Traffic Chart */}
          <div className="lg:col-span-7 civic-card bg-white border border-slate-200 rounded-lg p-5">
            <h2 className="text-base font-bold text-[#12304A] mb-4">Seasonal Monthly Passenger Traffic by Corridor</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={db.analytics.monthlyTraffic}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#657483' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#657483' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="centre" name="Centre Island" stackId="a" fill="#12304A" />
                  <Bar dataKey="hanlans" name="Hanlan's Point" stackId="a" fill="#2684B8" />
                  <Bar dataKey="wards" name="Ward's Island" stackId="a" fill="#13A89E" />
                  <Bar dataKey="shuttle" name="Inter-Dock" stackId="a" fill="#D99A28" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Chart 5: Booking Trends & Peak-Hour Demand vs Capacity */}
        <div className="civic-card bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="text-base font-bold text-[#12304A] mb-1">
            Peak-Hour Demand vs Fleet Capacity Utilization
          </h2>
          <p className="text-xs text-[#657483] mb-4">
            Identifies midday boarding congestion windows (11:00 AM – 3:00 PM) where digital QR pre-booking improves throughput.
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={db.analytics.peakHours}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="hour" tickFormatter={(val) => formatTime12h(val)} tick={{ fontSize: 11, fill: '#657483' }} />
                <YAxis tick={{ fontSize: 11, fill: '#657483' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="capacity"
                  name="Hourly Fleet Capacity"
                  stroke="#657483"
                  fill="#E2E8F0"
                />
                <Area
                  type="monotone"
                  dataKey="demand"
                  name="Peak Passenger Demand"
                  stroke="#13A89E"
                  fill="#13A89E"
                  fillOpacity={0.35}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
