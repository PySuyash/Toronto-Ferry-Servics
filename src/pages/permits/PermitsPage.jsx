import React, { useState } from 'react';
import { CheckCircle2, FileCheck2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { StatusLabel } from '../../components/common/StatusLabel';
import { isValidEmail } from '../../utils/formatters';

export const PermitsPage = () => {
  const { db, currentRole, submitPermit, updatePermitStatus } = useApp();

  const [permitType, setPermitType] = useState('Park Permit');
  const [facilityName, setFacilityName] = useState('Olympic Island Pavilion A');
  const [applicantName, setApplicantName] = useState('Claire Tremblay');
  const [applicantEmail, setApplicantEmail] = useState('claire.tremblay@demo.toronto.ca');
  const [eventDate, setEventDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);
  const [guestCount, setGuestCount] = useState(25);
  const [purpose, setPurpose] = useState('');
  const [error, setError] = useState('');
  const [submittedPermit, setSubmittedPermit] = useState(null);

  const canReviewPermits = currentRole === 'staff' || currentRole === 'admin';

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!applicantName.trim() || !purpose.trim()) {
      setError('Applicant name and event purpose are required.');
      return;
    }
    if (!isValidEmail(applicantEmail)) {
      setError('Please enter a valid applicant email address.');
      return;
    }
    if (guestCount < 1 || guestCount > 500) {
      setError('Guest count must be between 1 and 500.');
      return;
    }

    const created = submitPermit({
      permitType,
      facilityName,
      applicantName,
      applicantEmail,
      eventDate,
      guestCount,
      purpose,
    });
    setSubmittedPermit(created);
    setPurpose('');
  };

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div>
          <div className="text-xs font-semibold text-[#164E73]">Toronto PF&amp;R Permits &amp; Facility Reservations</div>
          <h1 className="mt-1 text-3xl font-bold text-[#12304A]">Permits &amp; Bookings</h1>
          <p className="mt-1 text-sm text-[#657483] max-w-2xl">
            Submit demo park picnic permits, tennis court bookings, and recreation facility reservations, and track approval statuses.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Submission Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 civic-card bg-white border border-slate-200 rounded-lg p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[#13A89E]" />
              <h2 className="text-lg font-bold text-[#12304A]">Submit Demo Application</h2>
            </div>

            {error && <p className="text-xs text-[#D94848] font-medium">{error}</p>}
            {submittedPermit && (
              <div className="p-3 rounded bg-[#16865C]/10 border border-[#16865C]/30 text-xs text-[#16865C] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Application <strong>{submittedPermit.permitNumber}</strong> submitted as Pending.
                </span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Permit Category</label>
                <select
                  value={permitType}
                  onChange={(e) => setPermitType(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                >
                  <option value="Park Permit">Park Permit (Picnic / Gathering)</option>
                  <option value="Facility Booking">Facility Booking (Courts / Fields)</option>
                  <option value="Recreation Reservation">Recreation Reservation</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Facility / Location</label>
                <select
                  value={facilityName}
                  onChange={(e) => setFacilityName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                >
                  <option value="Olympic Island Pavilion A">Olympic Island Pavilion A</option>
                  <option value="Centre Island Pier Lawn">Centre Island Pier Lawn</option>
                  <option value="Hanlan's Point Tennis Courts 1–3">Hanlan&apos;s Point Tennis Courts 1–3</option>
                  <option value="Ward's Island Community Field">Ward&apos;s Island Community Field</option>
                  <option value="Gibraltar Point Heritage Grounds">Gibraltar Point Heritage Grounds</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#12304A] mb-1">Applicant Name *</label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#12304A] mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#12304A] mb-1">Event Date *</label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#12304A] mb-1">Estimated Guests</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full px-3 py-2 font-mono border border-slate-300 rounded-md"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-[#12304A] mb-1">Purpose / Activity Description *</label>
                <textarea
                  rows={3}
                  required
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Describe your gathering, sports match, or community activity..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
            >
              Submit Demo Permit Request
            </button>
          </form>

          {/* Applications Table */}
          <div className="lg:col-span-7 civic-card bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 bg-[#F5F7FA] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#12304A]">Permit &amp; Facility Booking History</h2>
              <span className="text-xs font-mono text-[#657483]">{db.permits.length} applications</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-xs text-[#657483] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Permit #</th>
                    <th className="py-3 px-4 font-semibold">Facility &amp; Type</th>
                    <th className="py-3 px-4 font-semibold">Date &amp; Guests</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {db.permits.map((prm) => (
                    <tr key={prm.id} className="hover:bg-[#F5F7FA]">
                      <td className="py-3 px-4 font-mono font-semibold text-[#12304A]">{prm.permitNumber}</td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#1B2935]">{prm.facilityName}</div>
                        <div className="text-xs text-[#657483]">
                          {prm.permitType} · {prm.applicantName}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">
                        <div>{prm.eventDate}</div>
                        <div className="text-[#657483]">{prm.guestCount} guests</div>
                      </td>
                      <td className="py-3 px-4">
                        <StatusLabel status={prm.status} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                        {canReviewPermits ? (
                          <select
                            aria-label={`Change status for ${prm.permitNumber}`}
                            value={prm.status}
                            onChange={(e) => updatePermitStatus(prm.id, e.target.value)}
                            className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        ) : prm.status === 'Pending' ? (
                          <button
                            type="button"
                            onClick={() => updatePermitStatus(prm.id, 'Cancelled')}
                            className="text-xs font-semibold text-[#D94848] hover:underline"
                          >
                            Withdraw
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
        </div>
      </div>
    </PublicLayout>
  );
};
