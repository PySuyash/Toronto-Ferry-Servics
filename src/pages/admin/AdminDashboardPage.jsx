import React, { useState } from 'react';
import { Plus, RotateCcw, ShieldAlert, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { StatusLabel } from '../../components/common/StatusLabel';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { addMinutesToTime, formatTextTimes12h, formatTime12h, isValidEmail } from '../../utils/formatters';

export const AdminDashboardPage = () => {
  const {
    db,
    currentRole,
    setRole,
    resetDemoData,
    addUser,
    updateUser,
    deleteUser,
    createFerry,
    updateFerry,
    createRoute,
    updateRoute,
    deleteRoute,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    updateAlert,
    deleteAlert,
    deleteExpiredAlerts,
    toggleParkFeatured,
    createEvent,
    deleteEvent,
  } = useApp();

  const [tab, setTab] = useState('users');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  // User form state
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState('staff');
  const [newUserDept, setNewUserDept] = useState('Harbour Operations');

  // Ferry form state
  const [newFerryName, setNewFerryName] = useState('');
  const [newFerryReg, setNewFerryReg] = useState('');
  const [newFerryCap, setNewFerryCap] = useState(400);
  const [newFerryRoute, setNewFerryRoute] = useState(db.routes[0]?.id || 'route-centre');

  // Route form state
  const [newRouteCode, setNewRouteCode] = useState('');
  const [newRouteOriginId, setNewRouteOriginId] = useState('term-jlft');
  const [newRouteDestId, setNewRouteDestId] = useState('term-centre');
  const [newRouteDuration, setNewRouteDuration] = useState(15);

  // Schedule form state
  const [newSchRouteId, setNewSchRouteId] = useState(db.routes[0]?.id || 'route-centre');
  const [newSchFerryId, setNewSchFerryId] = useState(db.ferries[0]?.id || 'ferry-mcbride');
  const [newSchDate, setNewSchDate] = useState(new Date().toISOString().split('T')[0]);
  const [newSchTime, setNewSchTime] = useState('14:00');

  // Event form state
  const [newEvtTitle, setNewEvtTitle] = useState('');
  const [newEvtLoc, setNewEvtLoc] = useState('Centre Island Dock');

  if (currentRole !== 'admin') {
    return (
      <DashboardLayout title="Administration Portal" breadcrumb="Admin / Access Control">
        <div className="civic-card bg-white border border-slate-200 rounded-lg p-8 max-w-lg mx-auto text-center mt-8">
          <ShieldAlert className="w-10 h-10 text-[#D99A28] mx-auto" />
          <h2 className="mt-3 text-lg font-bold text-[#12304A]">Administrator Role Required</h2>
          <p className="mt-2 text-sm text-[#657483]">
            Your active demo role is <strong>{currentRole}</strong>. Switch to Administrator to access User, Fleet, Route, Schedule, and Content CRUD modules.
          </p>
          <button
            type="button"
            onClick={() => setRole('admin')}
            className="mt-5 px-5 py-2.5 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
          >
            Enter Demo as Administrator
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newUserName.trim() || !isValidEmail(newUserEmail)) return;
    addUser({
      name: newUserName,
      email: newUserEmail,
      role: newUserRole,
      department: newUserDept,
      active: true,
    });
    setNewUserName('');
    setNewUserEmail('');
  };

  const handleAddFerry = (e) => {
    e.preventDefault();
    if (!newFerryName.trim() || !newFerryReg.trim()) return;
    createFerry({
      name: newFerryName,
      registration: newFerryReg,
      capacity: newFerryCap,
      status: 'Active',
      assignedRouteId: newFerryRoute,
      yearBuilt: 2025,
      accessibleDecks: true,
      bikeCapacity: 40,
      progressPercent: 15,
      notes: 'Added via Administration Console.',
    });
    setNewFerryName('');
    setNewFerryReg('');
  };

  const handleAddRoute = (e) => {
    e.preventDefault();
    if (!newRouteCode.trim() || newRouteOriginId === newRouteDestId) return;
    const orig = db.terminals.find((t) => t.id === newRouteOriginId);
    const dest = db.terminals.find((t) => t.id === newRouteDestId);
    if (!orig || !dest) return;
    createRoute({
      code: newRouteCode.toUpperCase(),
      originId: orig.id,
      destinationId: dest.id,
      originName: orig.name,
      destinationName: dest.name,
      durationMinutes: newRouteDuration,
      distanceKm: 2.2,
      status: 'Active',
      fareAdult: 9.11,
      fareYouthSenior: 5.86,
      assignedFerryIds: ['ferry-mcbride'],
      firstDeparture: '07:00',
      lastDeparture: '22:30',
      frequencyMinutes: 45,
    });
    setNewRouteCode('');
  };

  const handleAddSchedule = (e) => {
    e.preventDefault();
    const route = db.routes.find((r) => r.id === newSchRouteId);
    const ferry = db.ferries.find((f) => f.id === newSchFerryId);
    if (!route || !ferry) return;
    createSchedule({
      routeId: route.id,
      ferryId: ferry.id,
      ferryName: ferry.name,
      originName: route.originName,
      destinationName: route.destinationName,
      departureTime: newSchTime,
      arrivalTime: addMinutesToTime(newSchTime, route.durationMinutes),
      date: newSchDate,
      totalCapacity: ferry.capacity,
      availableSeats: ferry.capacity,
      status: 'On Time',
      delayMinutes: 0,
      estimatedDeparture: newSchTime,
      operationalNote: 'Scheduled via Admin Console.',
    });
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!newEvtTitle.trim()) return;
    createEvent({
      title: newEvtTitle,
      category: 'Public Notice',
      date: new Date().toISOString().split('T')[0],
      time: '10:00 AM – 4:00 PM',
      location: newEvtLoc,
      summary: 'Published via PF&R Administration Console.',
      details: 'Community announcement created in demonstration administration portal.',
      isPublished: true,
    });
    setNewEvtTitle('');
  };

  return (
    <DashboardLayout title="System Administration & CRUD Console" breadcrumb="Admin / System Management">
      <div className="space-y-6">
        {/* Top Overview + Reset Demo */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 flex-1">
            <div className="civic-card bg-white border border-slate-200 rounded-lg p-3.5">
              <div className="text-xs text-[#657483]">Users</div>
              <div className="text-xl font-bold font-mono text-[#12304A]">{db.users.length}</div>
            </div>
            <div className="civic-card bg-white border border-slate-200 rounded-lg p-3.5">
              <div className="text-xs text-[#657483]">Passengers</div>
              <div className="text-xl font-bold font-mono text-[#12304A]">{db.passengers.length}</div>
            </div>
            <div className="civic-card bg-white border border-slate-200 rounded-lg p-3.5">
              <div className="text-xs text-[#657483]">Bookings</div>
              <div className="text-xl font-bold font-mono text-[#2684B8]">{db.bookings.length}</div>
            </div>
            <div className="civic-card bg-white border border-slate-200 rounded-lg p-3.5">
              <div className="text-xs text-[#657483]">Ferries</div>
              <div className="text-xl font-bold font-mono text-[#16865C]">{db.ferries.length}</div>
            </div>
            <div className="civic-card bg-white border border-slate-200 rounded-lg p-3.5">
              <div className="text-xs text-[#657483]">Routes</div>
              <div className="text-xl font-bold font-mono text-[#12304A]">{db.routes.length}</div>
            </div>
            <div className="civic-card bg-white border border-slate-200 rounded-lg p-3.5">
              <div className="text-xs text-[#657483]">Published Alerts</div>
              <div className="text-xl font-bold font-mono text-[#D99A28]">
                {db.alerts.filter((a) => a.status === 'Published').length}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#B42318] bg-white border border-[#D94848]/40 rounded-md hover:bg-[#D94848]/5 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Demo Data</span>
          </button>
        </div>

        {/* Admin Tabs */}
        <div className="flex flex-wrap gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          {[
            { id: 'users', label: `Users (${db.users.length})` },
            { id: 'ferries', label: `Fleet (${db.ferries.length})` },
            { id: 'routes', label: `Routes (${db.routes.length})` },
            { id: 'schedules', label: `Schedules (${db.schedules.length})` },
            { id: 'content', label: 'Alerts, Events & Parks' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                tab === item.id ? 'bg-white text-[#12304A] shadow-sm' : 'text-[#657483] hover:text-[#12304A]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* TAB 1: USERS */}
        {tab === 'users' && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddUser}
              className="civic-card bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-xs"
            >
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Role</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                >
                  <option value="citizen">Citizen</option>
                  <option value="staff">Operations Staff</option>
                  <option value="admin">Administrator</option>
                  <option value="management">Senior Management</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Department</label>
                <input
                  type="text"
                  value={newUserDept}
                  onChange={(e) => setNewUserDept(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add User</span>
              </button>
            </form>

            <div className="civic-card bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F5F7FA] text-xs text-[#657483] border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">User</th>
                      <th className="py-3 px-4 font-semibold">Department</th>
                      <th className="py-3 px-4 font-semibold">Role</th>
                      <th className="py-3 px-4 font-semibold">Account Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {db.users.map((u) => (
                      <tr key={u.id} className="hover:bg-[#F5F7FA]">
                        <td className="py-2.5 px-4">
                          <div className="font-semibold text-[#1B2935]">{u.name}</div>
                          <div className="text-xs text-[#657483]">{u.email}</div>
                        </td>
                        <td className="py-2.5 px-4 text-xs text-[#657483]">{u.department}</td>
                        <td className="py-2.5 px-4">
                          <select
                            aria-label={`Role for ${u.name}`}
                            value={u.role}
                            onChange={(e) => updateUser(u.id, { role: e.target.value })}
                            className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                          >
                            <option value="citizen">citizen</option>
                            <option value="staff">staff</option>
                            <option value="admin">admin</option>
                            <option value="management">management</option>
                          </select>
                        </td>
                        <td className="py-2.5 px-4">
                          <button
                            type="button"
                            onClick={() => updateUser(u.id, { active: !u.active })}
                            className={`px-2.5 py-1 text-xs font-semibold rounded border ${
                              u.active
                                ? 'text-[#16865C] bg-[#16865C]/10 border-[#16865C]/30'
                                : 'text-[#657483] bg-slate-100 border-slate-300'
                            }`}
                          >
                            {u.active ? 'Enabled' : 'Disabled'}
                          </button>
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setConfirmDelete({ type: 'user', id: u.id, label: u.name })}
                            aria-label={`Delete ${u.name}`}
                            className="p-1.5 text-[#D94848] hover:bg-[#D94848]/10 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FERRIES */}
        {tab === 'ferries' && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddFerry}
              className="civic-card bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-xs"
            >
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Vessel Name *</label>
                <input
                  type="text"
                  required
                  value={newFerryName}
                  onChange={(e) => setNewFerryName(e.target.value)}
                  placeholder="MV Harbourfront"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Registration *</label>
                <input
                  type="text"
                  required
                  value={newFerryReg}
                  onChange={(e) => setNewFerryReg(e.target.value)}
                  placeholder="ON-2026-HF"
                  className="w-full px-3 py-2 font-mono border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Capacity</label>
                <input
                  type="number"
                  min={50}
                  max={1500}
                  value={newFerryCap}
                  onChange={(e) => setNewFerryCap(Number(e.target.value))}
                  className="w-full px-3 py-2 font-mono border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Assigned Route</label>
                <select
                  value={newFerryRoute}
                  onChange={(e) => setNewFerryRoute(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                >
                  {db.routes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.code}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Ferry</span>
              </button>
            </form>

            <div className="civic-card bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F5F7FA] text-xs text-[#657483] border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Vessel</th>
                      <th className="py-3 px-4 font-semibold">Capacity</th>
                      <th className="py-3 px-4 font-semibold">Assigned Route</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {db.ferries.map((f) => (
                      <tr key={f.id} className="hover:bg-[#F5F7FA]">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#12304A]">{f.name}</div>
                          <div className="text-xs font-mono text-[#657483]">{f.registration}</div>
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="number"
                            aria-label={`Capacity for ${f.name}`}
                            value={f.capacity}
                            onChange={(e) => updateFerry(f.id, { capacity: Math.max(20, Number(e.target.value)) })}
                            className="w-24 px-2 py-1 text-xs font-mono border border-slate-300 rounded"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Route for ${f.name}`}
                            value={f.assignedRouteId}
                            onChange={(e) => updateFerry(f.id, { assignedRouteId: e.target.value })}
                            className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                          >
                            {db.routes.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.code}: {r.destinationName}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Status for ${f.name}`}
                            value={f.status}
                            onChange={(e) => updateFerry(f.id, { status: e.target.value })}
                            className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                          >
                            <option value="Active">Active</option>
                            <option value="Docked">Docked</option>
                            <option value="Maintenance">Maintenance</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ROUTES */}
        {tab === 'routes' && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddRoute}
              className="civic-card bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-xs"
            >
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Route Code *</label>
                <input
                  type="text"
                  required
                  value={newRouteCode}
                  onChange={(e) => setNewRouteCode(e.target.value)}
                  placeholder="R-WEST"
                  className="w-full px-3 py-2 font-mono border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Origin Terminal</label>
                <select
                  value={newRouteOriginId}
                  onChange={(e) => setNewRouteOriginId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                >
                  {db.terminals.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Destination Terminal</label>
                <select
                  value={newRouteDestId}
                  onChange={(e) => setNewRouteDestId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                >
                  {db.terminals.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Duration (min)</label>
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={newRouteDuration}
                  onChange={(e) => setNewRouteDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 font-mono border border-slate-300 rounded-md"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Route</span>
              </button>
            </form>

            <div className="civic-card bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F5F7FA] text-xs text-[#657483] border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Code</th>
                      <th className="py-3 px-4 font-semibold">Corridor</th>
                      <th className="py-3 px-4 font-semibold">Duration (min)</th>
                      <th className="py-3 px-4 font-semibold">Operating Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {db.routes.map((r) => (
                      <tr key={r.id} className="hover:bg-[#F5F7FA]">
                        <td className="py-3 px-4 font-mono font-semibold text-[#2684B8]">{r.code}</td>
                        <td className="py-3 px-4 font-medium text-[#1B2935]">
                          {r.originName} → {r.destinationName}
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="number"
                            aria-label={`Duration for ${r.code}`}
                            value={r.durationMinutes}
                            onChange={(e) => updateRoute(r.id, { durationMinutes: Math.max(5, Number(e.target.value)) })}
                            className="w-20 px-2 py-1 text-xs font-mono border border-slate-300 rounded"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Status for ${r.code}`}
                            value={r.status}
                            onChange={(e) => updateRoute(r.id, { status: e.target.value })}
                            className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                          >
                            <option value="Active">Active</option>
                            <option value="Reduced">Reduced</option>
                            <option value="Suspended">Suspended</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setConfirmDelete({ type: 'route', id: r.id, label: r.code })}
                            aria-label={`Remove ${r.code}`}
                            className="p-1.5 text-[#D94848] hover:bg-[#D94848]/10 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SCHEDULES */}
        {tab === 'schedules' && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddSchedule}
              className="civic-card bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-xs"
            >
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Route</label>
                <select
                  value={newSchRouteId}
                  onChange={(e) => setNewSchRouteId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                >
                  {db.routes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.code}: {r.destinationName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Ferry Vessel</label>
                <select
                  value={newSchFerryId}
                  onChange={(e) => setNewSchFerryId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                >
                  {db.ferries.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.capacity})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Date</label>
                <input
                  type="date"
                  value={newSchDate}
                  onChange={(e) => setNewSchDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">
                  Departure ({formatTime12h(newSchTime)})
                </label>
                <input
                  type="time"
                  value={newSchTime}
                  onChange={(e) => setNewSchTime(e.target.value)}
                  className="w-full px-3 py-2 font-mono border border-slate-300 rounded-md"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Sailing</span>
              </button>
            </form>

            <div className="civic-card bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F5F7FA] text-xs text-[#657483] border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Date &amp; Time</th>
                      <th className="py-3 px-4 font-semibold">Route &amp; Vessel</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {db.schedules.map((s) => (
                      <tr key={s.id} className="hover:bg-[#F5F7FA]">
                        <td className="py-2.5 px-4 font-mono text-xs whitespace-nowrap">
                          {s.date} · {formatTime12h(s.departureTime)} → {formatTime12h(s.arrivalTime)}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="font-medium text-[#1B2935]">{s.destinationName}</div>
                          <div className="text-xs text-[#657483]">{s.ferryName}</div>
                        </td>
                        <td className="py-2.5 px-4">
                          <select
                            aria-label={`Schedule status ${s.id}`}
                            value={s.status}
                            onChange={(e) => updateSchedule(s.id, { status: e.target.value })}
                            className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                          >
                            {['On Time', 'Boarding', 'Departed', 'Delayed', 'Cancelled', 'Arrived'].map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                type: 'schedule',
                                id: s.id,
                                label: `${formatTime12h(s.departureTime)} ${s.ferryName}`,
                              })
                            }
                            aria-label={`Delete schedule ${s.id}`}
                            className="p-1.5 text-[#D94848] hover:bg-[#D94848]/10 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: CONTENT, ALERTS, EVENTS & PARKS */}
        {tab === 'content' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Alerts Management */}
            <div className="civic-card bg-white border border-slate-200 rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#12304A]">Service Alerts Governance</h2>
                <button
                  type="button"
                  onClick={deleteExpiredAlerts}
                  className="text-xs font-semibold text-[#D94848] hover:underline"
                >
                  Delete Expired Alerts
                </button>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {db.alerts.map((al) => (
                  <div key={al.id} className="py-3 flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-[#1B2935]">{formatTextTimes12h(al.title)}</div>
                      <div className="text-[#657483] mt-0.5">
                        {al.category} · Exp: {al.expirationDate}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          updateAlert(al.id, { status: al.status === 'Published' ? 'Draft' : 'Published' })
                        }
                        className="px-2.5 py-1 border border-slate-300 rounded font-medium bg-white hover:bg-slate-50"
                      >
                        {al.status === 'Published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete({ type: 'alert', id: al.id, label: al.title })}
                        className="p-1 text-[#D94848] hover:bg-[#D94848]/10 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Events & Featured Parks */}
            <div className="space-y-6">
              <div className="civic-card bg-white border border-slate-200 rounded-lg p-5 space-y-4">
                <h2 className="text-base font-bold text-[#12304A]">Events &amp; News Publishing</h2>
                <form onSubmit={handleAddEvent} className="flex flex-wrap gap-2 text-xs">
                  <input
                    type="text"
                    required
                    value={newEvtTitle}
                    onChange={(e) => setNewEvtTitle(e.target.value)}
                    placeholder="New notice or event headline..."
                    className="flex-1 min-w-[180px] px-3 py-2 border border-slate-300 rounded-md"
                  />
                  <input
                    type="text"
                    value={newEvtLoc}
                    onChange={(e) => setNewEvtLoc(e.target.value)}
                    className="w-40 px-3 py-2 border border-slate-300 rounded-md"
                  />
                  <button type="submit" className="px-3.5 py-2 font-semibold bg-[#12304A] text-white rounded-md">
                    Publish
                  </button>
                </form>
                <div className="divide-y divide-slate-100 text-xs max-h-48 overflow-y-auto">
                  {db.events.map((ev) => (
                    <div key={ev.id} className="py-2 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-semibold text-[#1B2935]">{ev.title}</div>
                        <div className="text-[#657483]">
                          {ev.date} · {ev.location}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete({ type: 'event', id: ev.id, label: ev.title })}
                        className="p-1 text-[#D94848]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="civic-card bg-white border border-slate-200 rounded-lg p-5">
                <h2 className="text-base font-bold text-[#12304A] mb-3">Featured Parks Visibility</h2>
                <div className="divide-y divide-slate-100 text-xs">
                  {db.parks.map((p) => (
                    <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                      <span className="font-medium text-[#1B2935]">{p.name}</span>
                      <button
                        type="button"
                        onClick={() => toggleParkFeatured(p.id)}
                        className="px-2.5 py-1 rounded border border-slate-300 text-xs font-semibold"
                      >
                        {p.isFeatured ? <StatusLabel status="Published" /> : 'Standard'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Restore Original Demo Seed Data?"
        message="All demo bookings, users, schedules, and alert modifications will be cleared and restored to the default Toronto PF&R dataset."
        confirmLabel="Restore Seed Data"
        destructive
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmResetOpen(false);
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Confirm Deletion"
        message={confirmDelete ? `Delete "${confirmDelete.label}"? This action updates the demo database immediately.` : ''}
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            if (confirmDelete.type === 'user') deleteUser(confirmDelete.id);
            if (confirmDelete.type === 'route') deleteRoute(confirmDelete.id);
            if (confirmDelete.type === 'schedule') deleteSchedule(confirmDelete.id);
            if (confirmDelete.type === 'alert') deleteAlert(confirmDelete.id);
            if (confirmDelete.type === 'event') deleteEvent(confirmDelete.id);
          }
          setConfirmDelete(null);
        }}
      />
    </DashboardLayout>
  );
};
