import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Eye, Plus, Search, Ticket, Trash2, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { StatusLabel } from '../../components/common/StatusLabel';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatCurrency, formatTime12h, isValidEmail, isValidPhone } from '../../utils/formatters';

export const PassengerPortalPage = () => {
  const {
    db,
    currentRole,
    cancelBooking,
    addPassenger,
    updatePassenger,
    deletePassenger,
  } = useApp();

  const isStaffOrAdmin = currentRole === 'staff' || currentRole === 'admin';
  const [viewTab, setViewTab] = useState(isStaffOrAdmin ? 'directory' : 'trips');
  const [tripFilter, setTripFilter] = useState('all');

  const [searchPax, setSearchPax] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [routeFilter, setRouteFilter] = useState('all');
  const [selectedPax, setSelectedPax] = useState(null);
  const [editingPax, setEditingPax] = useState(null);
  const [addingPaxOpen, setAddingPaxOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [cancelBookingTarget, setCancelBookingTarget] = useState(null);

  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '',
    bookingId: '',
    routeId: db.routes[0]?.id || 'route-centre',
    travelDate: new Date().toISOString().split('T')[0],
    passengerCount: 1,
    bookingStatus: 'Confirmed',
  });
  const [formError, setFormError] = useState('');

  const citizenBookings = useMemo(() => {
    return db.bookings.filter((b) => {
      if (tripFilter !== 'all' && b.status !== tripFilter) return false;
      return true;
    });
  }, [db.bookings, tripFilter]);

  const upcomingCount = db.bookings.filter((b) => b.status === 'Confirmed').length;
  const completedCount = db.bookings.filter((b) => b.status === 'Completed').length;
  const cancelledCount = db.bookings.filter((b) => b.status === 'Cancelled').length;

  const filteredPassengers = useMemo(() => {
    const q = searchPax.trim().toLowerCase();
    return db.passengers.filter((p) => {
      if (statusFilter !== 'all' && p.bookingStatus !== statusFilter) return false;
      if (routeFilter !== 'all' && p.routeId !== routeFilter) return false;
      if (
        q &&
        !p.fullName.toLowerCase().includes(q) &&
        !p.email.toLowerCase().includes(q) &&
        !p.bookingId.toLowerCase().includes(q) &&
        !p.id.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [db.passengers, searchPax, statusFilter, routeFilter]);

  const openAddModal = () => {
    setFormError('');
    setEditingPax(null);
    setFormState({
      fullName: '',
      email: '',
      phone: '',
      bookingId: `PFR-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      routeId: db.routes[0]?.id || 'route-centre',
      travelDate: new Date().toISOString().split('T')[0],
      passengerCount: 1,
      bookingStatus: 'Confirmed',
    });
    setAddingPaxOpen(true);
  };

  const openEditModal = (pax) => {
    setFormError('');
    setEditingPax(pax);
    setFormState({
      fullName: pax.fullName,
      email: pax.email,
      phone: pax.phone,
      bookingId: pax.bookingId,
      routeId: pax.routeId,
      travelDate: pax.travelDate,
      passengerCount: pax.passengerCount,
      bookingStatus: pax.bookingStatus,
    });
    setAddingPaxOpen(true);
  };

  const handleSavePassenger = (e) => {
    e.preventDefault();
    setFormError('');
    if (!formState.fullName.trim()) {
      setFormError('Full name is required.');
      return;
    }
    if (!isValidEmail(formState.email)) {
      setFormError('Valid email is required.');
      return;
    }
    if (!isValidPhone(formState.phone)) {
      setFormError('Valid 10-digit phone number is required.');
      return;
    }
    const route = db.routes.find((r) => r.id === formState.routeId);
    const routeName = route ? `${route.originName} → ${route.destinationName}` : 'Centre Island Crossing';

    if (editingPax) {
      updatePassenger(editingPax.id, {
        ...formState,
        routeName,
      });
    } else {
      addPassenger({
        ...formState,
        routeName,
        bookingDate: new Date().toISOString().split('T')[0],
      });
    }
    setAddingPaxOpen(false);
  };

  const content = (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#12304A]">Passenger Portal &amp; Trip Management</h2>
          <p className="mt-1 text-sm text-[#657483]">
            Review upcoming crossings, manage bookings, and administer passenger records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setViewTab('trips')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                viewTab === 'trips' ? 'bg-white text-[#12304A] shadow-sm' : 'text-[#657483]'
              }`}
            >
              Citizen Trips &amp; History
            </button>
            <button
              type="button"
              onClick={() => setViewTab('directory')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                viewTab === 'directory' ? 'bg-white text-[#12304A] shadow-sm' : 'text-[#657483]'
              }`}
            >
              Passenger Directory ({db.passengers.length})
            </button>
          </div>
          <Link
            to="/book"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#13A89E] hover:bg-[#0f8b83] rounded-md"
          >
            <Ticket className="w-4 h-4" />
            <span>New Booking</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-[#657483]">Active / Upcoming Trips</div>
          <div className="mt-1 text-2xl font-bold font-mono text-[#16865C]">{upcomingCount}</div>
        </div>
        <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-[#657483]">Previous / Completed</div>
          <div className="mt-1 text-2xl font-bold font-mono text-[#12304A]">{completedCount}</div>
        </div>
        <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-[#657483]">Cancelled Bookings</div>
          <div className="mt-1 text-2xl font-bold font-mono text-[#D94848]">{cancelledCount}</div>
        </div>
        <div className="civic-card bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-[#657483]">Total Passenger Records</div>
          <div className="mt-1 text-2xl font-bold font-mono text-[#2684B8]">{db.passengers.length}</div>
        </div>
      </div>

      {/* VIEW 1: CITIZEN TRIPS */}
      {viewTab === 'trips' && (
        <div className="civic-card bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-[#F5F7FA]">
            <h3 className="text-sm font-bold text-[#12304A]">Booking History &amp; Upcoming Crossings</h3>
            <div className="flex flex-wrap gap-1.5">
              {['all', 'Confirmed', 'Completed', 'Cancelled'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTripFilter(f)}
                  className={`px-3 py-1 text-xs font-medium rounded border ${
                    tripFilter === f
                      ? 'bg-[#12304A] text-white border-[#12304A]'
                      : 'bg-white text-[#1B2935] border-slate-200'
                  }`}
                >
                  {f === 'all' ? 'All Trips' : f}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-[#657483] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 font-semibold">Reference</th>
                  <th className="py-3 px-4 font-semibold">Passenger</th>
                  <th className="py-3 px-4 font-semibold">Route &amp; Vessel</th>
                  <th className="py-3 px-4 font-semibold">Date &amp; Time</th>
                  <th className="py-3 px-4 font-semibold text-right">Fare</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {citizenBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F5F7FA]">
                    <td className="py-3 px-4 font-mono font-semibold text-[#12304A]">{b.referenceCode}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#1B2935]">{b.passengerName}</div>
                      <div className="text-xs text-[#657483]">{b.passengerCount} pax</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-[#1B2935]">{b.routeName}</div>
                      <div className="text-xs text-[#657483]">{b.ferryName}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">
                      {b.travelDate} · {formatTime12h(b.departureTime)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono">{formatCurrency(b.totalFare)}</td>
                    <td className="py-3 px-4">
                      <StatusLabel status={b.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {b.status === 'Confirmed' ? (
                        <button
                          type="button"
                          onClick={() => setCancelBookingTarget(b)}
                          className="text-xs font-semibold text-[#D94848] hover:underline"
                        >
                          Cancel Trip
                        </button>
                      ) : (
                        <span className="text-xs text-[#657483]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 2: PASSENGER DIRECTORY CRUD */}
      {viewTab === 'directory' && (
        <div className="civic-card bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-[#F5F7FA] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[#657483] absolute left-3 top-2.5" aria-hidden="true" />
                <input
                  type="search"
                  value={searchPax}
                  onChange={(e) => setSearchPax(e.target.value)}
                  placeholder="Search passenger ID, name, email, or booking..."
                  aria-label="Search passengers"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
              <select
                value={routeFilter}
                onChange={(e) => setRouteFilter(e.target.value)}
                aria-label="Filter passengers by route"
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="all">All Routes</option>
                {db.routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.code}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter passengers by status"
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="all">All Statuses</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Checked In">Checked In</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {isStaffOrAdmin ? (
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Passenger</span>
              </button>
            ) : (
              <span className="text-xs text-[#657483]">
                Switch to Operations Staff or Admin role to add/edit/delete records.
              </span>
            )}
          </div>

          {filteredPassengers.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#657483]">No passenger records match your search.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs text-[#657483] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Pax ID</th>
                    <th className="py-3 px-4 font-semibold">Passenger</th>
                    <th className="py-3 px-4 font-semibold">Booking Ref</th>
                    <th className="py-3 px-4 font-semibold">Route &amp; Date</th>
                    <th className="py-3 px-4 font-semibold text-right">Party</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPassengers.map((pax) => (
                    <tr key={pax.id} className="hover:bg-[#F5F7FA]">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#12304A]">{pax.id}</td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#1B2935]">{pax.fullName}</div>
                        <div className="text-xs text-[#657483]">{pax.email}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#164E73]">{pax.bookingId}</td>
                      <td className="py-3 px-4 text-xs">
                        <div className="text-[#1B2935]">{pax.routeName}</div>
                        <div className="font-mono text-[#657483]">{pax.travelDate}</div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono">{pax.passengerCount}</td>
                      <td className="py-3 px-4">
                        <StatusLabel status={pax.bookingStatus} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedPax(pax)}
                            aria-label={`View ${pax.fullName}`}
                            className="p-1.5 text-[#164E73] hover:bg-slate-100 rounded"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {isStaffOrAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(pax)}
                                aria-label={`Edit ${pax.fullName}`}
                                className="p-1.5 text-[#12304A] hover:bg-slate-100 rounded"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(pax)}
                                aria-label={`Delete ${pax.fullName}`}
                                className="p-1.5 text-[#D94848] hover:bg-[#D94848]/10 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Passenger Details Modal */}
      {selectedPax && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12304A]/50 p-4" role="dialog" aria-modal="true">
          <div className="civic-card bg-white rounded-lg border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#2684B8]">{selectedPax.id}</span>
              <StatusLabel status={selectedPax.bookingStatus} />
            </div>
            <h3 className="mt-2 text-lg font-bold text-[#12304A]">{selectedPax.fullName}</h3>
            <div className="mt-4 space-y-2 text-xs border-y border-slate-100 py-3">
              <div className="flex justify-between">
                <span className="text-[#657483]">Email</span>
                <span className="font-medium text-[#1B2935]">{selectedPax.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#657483]">Phone</span>
                <span className="font-mono">{selectedPax.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#657483]">Booking Reference</span>
                <span className="font-mono font-semibold text-[#164E73]">{selectedPax.bookingId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#657483]">Route</span>
                <span>{selectedPax.routeName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#657483]">Travel Date</span>
                <span className="font-mono">{selectedPax.travelDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#657483]">Passenger Count</span>
                <span className="font-mono">{selectedPax.passengerCount}</span>
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedPax(null)}
                className="px-4 py-2 text-xs font-semibold bg-[#12304A] text-white rounded-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Passenger Modal */}
      {addingPaxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12304A]/50 p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleSavePassenger}
            className="civic-card bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#12304A]" />
              <h3 className="text-lg font-bold text-[#12304A]">
                {editingPax ? `Edit Passenger ${editingPax.id}` : 'Add Passenger Record'}
              </h3>
            </div>
            {formError && <p className="text-xs text-[#D94848] font-medium">{formError}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formState.fullName}
                  onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Phone *</label>
                <input
                  type="tel"
                  required
                  value={formState.phone}
                  onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Booking ID</label>
                <input
                  type="text"
                  value={formState.bookingId}
                  onChange={(e) => setFormState({ ...formState, bookingId: e.target.value })}
                  className="w-full px-3 py-2 font-mono border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Route</label>
                <select
                  value={formState.routeId}
                  onChange={(e) => setFormState({ ...formState, routeId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                >
                  {db.routes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.originName} → {r.destinationName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Travel Date</label>
                <input
                  type="date"
                  value={formState.travelDate}
                  onChange={(e) => setFormState({ ...formState, travelDate: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Party Size</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={formState.passengerCount}
                  onChange={(e) => setFormState({ ...formState, passengerCount: Math.max(1, Number(e.target.value)) })}
                  className="w-full px-3 py-2 font-mono border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Booking Status</label>
                <select
                  value={formState.bookingStatus}
                  onChange={(e) =>
                    setFormState({ ...formState, bookingStatus: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Checked In">Checked In</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddingPaxOpen(false)}
                className="px-4 py-2 text-xs font-medium border border-slate-300 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#12304A] text-white rounded-md hover:bg-[#164E73]"
              >
                Save Record
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Passenger Record?"
        message={
          deleteTarget ? `Permanently delete passenger record ${deleteTarget.id} (${deleteTarget.fullName})?` : ''
        }
        confirmLabel="Delete Record"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deletePassenger(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(cancelBookingTarget)}
        title="Cancel Ferry Trip?"
        message={
          cancelBookingTarget
            ? `Cancel ${cancelBookingTarget.referenceCode} and restore ${cancelBookingTarget.passengerCount} seat(s) to vessel inventory?`
            : ''
        }
        confirmLabel="Confirm Cancellation"
        destructive
        onCancel={() => setCancelBookingTarget(null)}
        onConfirm={() => {
          if (cancelBookingTarget) cancelBooking(cancelBookingTarget.id);
          setCancelBookingTarget(null);
        }}
      />
    </div>
  );

  if (isStaffOrAdmin) {
    return (
      <DashboardLayout title="Passenger Management & Citizen Trips" breadcrumb="Operations / Passengers">
        {content}
      </DashboardLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">{content}</div>
    </PublicLayout>
  );
};
