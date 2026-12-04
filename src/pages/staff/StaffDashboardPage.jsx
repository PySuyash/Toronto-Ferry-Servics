import React, { useState } from 'react';
import { Bell, Clock, ShieldAlert, Ship, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { StatusLabel } from '../../components/common/StatusLabel';
import { addMinutesToTime, formatTextTimes12h, formatTime12h, formatTimestamp } from '../../utils/formatters';

export const StaffDashboardPage = () => {
  const { db, currentRole, setRole, updateSchedule, createAlert, updateFerry } = useApp();

  const [editingSch, setEditingSch] = useState(null);
  const [schStatus, setSchStatus] = useState('On Time');
  const [schDeparture, setSchDeparture] = useState('');
  const [schDelay, setSchDelay] = useState(0);
  const [schNote, setSchNote] = useState('');

  const [alertTitle, setAlertTitle] = useState('');
  const [alertDesc, setAlertDesc] = useState('');
  const [alertCat, setAlertCat] = useState('Service Delay');
  const [alertSev, setAlertSev] = useState('Moderate');
  const [alertRouteId, setAlertRouteId] = useState('all');

  const canAccess = currentRole === 'staff' || currentRole === 'admin' || currentRole === 'management';

  if (!canAccess) {
    return (
      <DashboardLayout title="Staff Operations Dashboard" breadcrumb="Operations / Access Control">
        <div className="civic-card bg-white border border-slate-200 rounded-lg p-8 max-w-lg mx-auto text-center mt-8">
          <ShieldAlert className="w-10 h-10 text-[#D99A28] mx-auto" />
          <h2 className="mt-3 text-lg font-bold text-[#12304A]">Operations Staff Role Required</h2>
          <p className="mt-2 text-sm text-[#657483]">
            Your active demo role is <strong>{currentRole}</strong>. Switch to Operations Staff to manage live sailings, vessel statuses, and service alerts.
          </p>
          <button
            type="button"
            onClick={() => setRole('staff')}
            className="mt-5 px-5 py-2.5 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
          >
            Enter Demo as Operations Staff
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const activeFerries = db.ferries.filter((f) => f.status === 'Active').length;
  const scheduledDepartures = db.schedules.length;
  const delayedCount = db.schedules.filter((s) => s.status === 'Delayed').length;
  const cancelledCount = db.schedules.filter((s) => s.status === 'Cancelled').length;
  const totalPassengersBooked = db.bookings
    .filter((b) => b.status === 'Confirmed')
    .reduce((acc, b) => acc + b.passengerCount, 0);
  const availableCapacity = db.schedules
    .filter((s) => s.status !== 'Cancelled' && s.status !== 'Arrived')
    .reduce((acc, s) => acc + s.availableSeats, 0);

  const openScheduleEditor = (sch) => {
    setEditingSch(sch);
    setSchStatus(sch.status);
    setSchDeparture(sch.departureTime);
    setSchDelay(sch.delayMinutes);
    setSchNote(sch.operationalNote);
  };

  const handleSaveSchedule = (e) => {
    e.preventDefault();
    if (!editingSch) return;
    const est = schStatus === 'Delayed' ? addMinutesToTime(schDeparture, schDelay) : schDeparture;
    updateSchedule(editingSch.id, {
      status: schStatus,
      departureTime: schDeparture,
      delayMinutes: schStatus === 'Delayed' ? schDelay : 0,
      estimatedDeparture: est,
      operationalNote: schNote,
    });
    setEditingSch(null);
  };

  const handlePublishAlert = (e) => {
    e.preventDefault();
    if (!alertTitle.trim() || !alertDesc.trim()) return;
    const routeObj = db.routes.find((r) => r.id === alertRouteId);
    const today = new Date().toISOString().split('T')[0];
    const exp = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0];
    createAlert({
      title: alertTitle,
      description: alertDesc,
      category: alertCat,
      severity: alertSev,
      affectedRouteId: alertRouteId,
      affectedRouteName: routeObj ? `${routeObj.originName} → ${routeObj.destinationName}` : 'All Harbour Routes',
      publishedDate: today,
      expirationDate: exp,
      status: 'Published',
    });
    setAlertTitle('');
    setAlertDesc('');
  };

  return (
    <DashboardLayout title="Staff Operations Dispatch" breadcrumb="Operations / Live Harbour Dispatch">
      <div className="space-y-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Active Ferries</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#16865C]">{activeFerries}</div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Scheduled Sailings</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#12304A]">{scheduledDepartures}</div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Delayed Services</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#D99A28]">{delayedCount}</div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Cancelled Services</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#D94848]">{cancelledCount}</div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Confirmed Riders</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#2684B8]">{totalPassengersBooked}</div>
          </div>
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-[#657483]">Open Capacity</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#12304A]">{availableCapacity}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Live Schedule Dispatch Console */}
          <div className="lg:col-span-8 civic-card bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 bg-[#F5F7FA] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#164E73]" />
                <h2 className="text-base font-bold text-[#12304A]">Live Departure &amp; Status Control</h2>
              </div>
              <span className="text-xs text-[#657483]">Updates reflect immediately on Public Portal</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-xs text-[#657483] border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">Time</th>
                    <th className="py-2.5 px-4 font-semibold">Route &amp; Vessel</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Seats</th>
                    <th className="py-2.5 px-4 font-semibold">Status</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {db.schedules.slice(0, 12).map((sch) => (
                    <tr key={sch.id} className="hover:bg-[#F5F7FA]">
                      <td className="py-2.5 px-4 font-mono whitespace-nowrap">
                        <div className="font-semibold text-[#12304A]">{formatTime12h(sch.departureTime)}</div>
                        <div className="text-[11px] text-[#657483]">{sch.date}</div>
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-medium text-[#1B2935]">{sch.destinationName}</div>
                        <div className="text-xs text-[#657483]">{sch.ferryName}</div>
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono">
                        {sch.availableSeats}/{sch.totalCapacity}
                      </td>
                      <td className="py-2.5 px-4">
                        <StatusLabel status={sch.status} />
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openScheduleEditor(sch)}
                          className="px-2.5 py-1 text-xs font-semibold text-[#12304A] bg-white border border-slate-300 rounded hover:bg-slate-50"
                        >
                          Update Status
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Publish Operational Service Alert + Fleet Controls */}
          <div className="lg:col-span-4 space-y-6">
            <form
              onSubmit={handlePublishAlert}
              className="civic-card bg-white border border-slate-200 rounded-lg p-5 space-y-3"
            >
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#D99A28]" />
                <h2 className="text-base font-bold text-[#12304A]">Publish Service Alert</h2>
              </div>
              <div className="text-xs space-y-2.5">
                <div>
                  <label className="block font-semibold text-[#12304A] mb-1">Alert Title *</label>
                  <input
                    type="text"
                    required
                    value={alertTitle}
                    onChange={(e) => setAlertTitle(e.target.value)}
                    placeholder="e.g., 15-Min Delay on Centre Island"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-[#12304A] mb-1">Category</label>
                    <select
                      value={alertCat}
                      onChange={(e) => setAlertCat(e.target.value)}
                      className="w-full px-2 py-2 border border-slate-300 rounded-md bg-white"
                    >
                      <option value="Service Delay">Service Delay</option>
                      <option value="Service Cancellation">Service Cancellation</option>
                      <option value="Weather Warning">Weather Warning</option>
                      <option value="Peak Hour Notice">Peak Hour Notice</option>
                      <option value="Route Change">Route Change</option>
                      <option value="General Announcement">General</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#12304A] mb-1">Severity</label>
                    <select
                      value={alertSev}
                      onChange={(e) => setAlertSev(e.target.value)}
                      className="w-full px-2 py-2 border border-slate-300 rounded-md bg-white"
                    >
                      <option value="Low">Low</option>
                      <option value="Moderate">Moderate</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-[#12304A] mb-1">Affected Route</label>
                  <select
                    value={alertRouteId}
                    onChange={(e) => setAlertRouteId(e.target.value)}
                    className="w-full px-2 py-2 border border-slate-300 rounded-md bg-white"
                  >
                    <option value="all">All Harbour Routes</option>
                    {db.routes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.code} · {r.destinationName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#12304A] mb-1">Operational Message *</label>
                  <textarea
                    rows={3}
                    required
                    value={alertDesc}
                    onChange={(e) => setAlertDesc(e.target.value)}
                    placeholder="Provide clear passenger guidance..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
              >
                Publish Alert to Public Portal
              </button>
            </form>

            {/* Fleet Quick Status */}
            <div className="civic-card bg-white border border-slate-200 rounded-lg p-5">
              <div className="flex items-center gap-2 mb-3">
                <Ship className="w-4 h-4 text-[#13A89E]" />
                <h2 className="text-base font-bold text-[#12304A]">Fleet Readiness</h2>
              </div>
              <div className="space-y-2.5 text-xs">
                {db.ferries.map((ferry) => (
                  <div key={ferry.id} className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 last:border-0 last:pb-0">
                    <div>
                      <div className="font-semibold text-[#1B2935]">{ferry.name}</div>
                      <div className="text-[#657483] font-mono">{ferry.capacity} cap</div>
                    </div>
                    <select
                      aria-label={`Status for ${ferry.name}`}
                      value={ferry.status}
                      onChange={(e) => updateFerry(ferry.id, { status: e.target.value })}
                      className="px-2 py-1 border border-slate-300 rounded bg-white text-xs"
                    >
                      <option value="Active">Active</option>
                      <option value="Docked">Docked</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: Recent Bookings & Activity Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-[#2684B8]" />
              <h2 className="text-base font-bold text-[#12304A]">Latest Passenger Bookings</h2>
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              {db.bookings.slice(0, 5).map((b) => (
                <div key={b.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[#1B2935]">
                      {b.passengerName} · <span className="font-mono text-[#164E73]">{b.referenceCode}</span>
                    </div>
                    <div className="text-[#657483]">
                      {b.routeName} · {formatTime12h(b.departureTime)} ({b.passengerCount} pax)
                    </div>
                  </div>
                  <StatusLabel status={b.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="civic-card bg-white border border-slate-200 rounded-lg p-5">
            <h2 className="text-base font-bold text-[#12304A] mb-3">Operational Activity Timeline</h2>
            <div className="space-y-3 text-xs max-h-64 overflow-y-auto pr-1">
              {db.activityLogs.slice(0, 10).map((log) => (
                <div key={log.id} className="pb-2.5 border-b border-slate-100 last:border-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#12304A]">{log.action}</span>
                    <span className="font-mono text-[#657483]">{formatTimestamp(log.timestamp)}</span>
                  </div>
                  <div className="text-[#1B2935] mt-0.5">
                    {formatTextTimes12h(log.target)} — <span className="text-[#657483]">{formatTextTimes12h(log.details)}</span>
                  </div>
                  <div className="text-[11px] text-[#657483] mt-0.5">
                    By {log.actorName} ({log.actorRole})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Schedule Modal */}
      {editingSch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12304A]/50 p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleSaveSchedule}
            className="civic-card bg-white rounded-lg border border-slate-200 max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <h3 className="text-lg font-bold text-[#12304A]">Update Sailing {editingSch.id}</h3>
            <p className="text-xs text-[#657483]">
              {editingSch.ferryName} · {editingSch.originName} → {editingSch.destinationName}
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Service Status</label>
                <select
                  value={schStatus}
                  onChange={(e) => setSchStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                >
                  {['On Time', 'Boarding', 'Departed', 'Delayed', 'Cancelled', 'Arrived'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#12304A] mb-1">
                    Departure Time ({formatTime12h(schDeparture)})
                  </label>
                  <input
                    type="time"
                    value={schDeparture}
                    onChange={(e) => setSchDeparture(e.target.value)}
                    className="w-full px-3 py-2 font-mono border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#12304A] mb-1">Delay (Minutes)</label>
                  <input
                    type="number"
                    min={0}
                    max={180}
                    disabled={schStatus !== 'Delayed'}
                    value={schDelay}
                    onChange={(e) => setSchDelay(Number(e.target.value))}
                    className="w-full px-3 py-2 font-mono border border-slate-300 rounded-md disabled:bg-slate-100"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Operational Note</label>
                <textarea
                  rows={2}
                  value={schNote}
                  onChange={(e) => setSchNote(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
            </div>
            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingSch(null)}
                className="px-4 py-2 text-xs font-medium border border-slate-300 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#12304A] text-white rounded-md hover:bg-[#164E73]"
              >
                Apply Update
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
};
