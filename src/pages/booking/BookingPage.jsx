import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Printer,
  Ticket,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { StatusLabel } from '../../components/common/StatusLabel';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatCurrency, formatTime12h, generateQrMatrix, isValidEmail, isValidPhone } from '../../utils/formatters';

export const BookingPage = () => {
  const { db, createBooking, cancelBooking } = useApp();
  const [searchParams] = useSearchParams();

  const preScheduleId = searchParams.get('schedule') || '';
  const preSchedule = db.schedules.find((s) => s.id === preScheduleId);
  const preRouteId = searchParams.get('route') || preSchedule?.routeId || db.routes[0]?.id || '';

  const [step, setStep] = useState(preSchedule ? 2 : 1);
  const [selectedRouteId, setSelectedRouteId] = useState(preRouteId);
  const [selectedDate, setSelectedDate] = useState(
    preSchedule?.date || db.schedules[0]?.date || new Date().toISOString().split('T')[0]
  );
  const [selectedScheduleId, setSelectedScheduleId] = useState(preSchedule?.id || '');
  const [adultCount, setAdultCount] = useState(1);
  const [youthSeniorCount, setYouthSeniorCount] = useState(0);

  const [passengerName, setPassengerName] = useState('Claire Tremblay');
  const [passengerEmail, setPassengerEmail] = useState('claire.tremblay@demo.toronto.ca');
  const [passengerPhone, setPassengerPhone] = useState('416-555-0141');
  const [specialAssistance, setSpecialAssistance] = useState('None');
  const [formError, setFormError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const selectedRoute = db.routes.find((r) => r.id === selectedRouteId) || db.routes[0];
  const availableDates = useMemo(() => Array.from(new Set(db.schedules.map((s) => s.date))).sort(), [db.schedules]);

  const matchingSchedules = useMemo(() => {
    return db.schedules.filter((s) => s.routeId === selectedRouteId && s.date === selectedDate);
  }, [db.schedules, selectedRouteId, selectedDate]);

  const activeSchedule = db.schedules.find((s) => s.id === selectedScheduleId);
  const totalPassengers = adultCount + youthSeniorCount;
  const estimatedFare =
    adultCount * (selectedRoute?.fareAdult ?? 9.11) + youthSeniorCount * (selectedRoute?.fareYouthSenior ?? 5.86);

  const handleContinueStep2 = () => {
    setFormError('');
    if (!activeSchedule) {
      setFormError('Please select an available ferry departure.');
      return;
    }
    if (activeSchedule.status === 'Cancelled' || activeSchedule.status === 'Departed' || activeSchedule.status === 'Arrived') {
      setFormError(`This sailing is marked ${activeSchedule.status} and cannot accept bookings.`);
      return;
    }
    if (totalPassengers < 1) {
      setFormError('Select at least 1 passenger.');
      return;
    }
    if (totalPassengers > activeSchedule.availableSeats) {
      setFormError(
        `Only ${activeSchedule.availableSeats} seats remain on this vessel. Please reduce passenger count or pick another sailing.`
      );
      return;
    }
    setStep(3);
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    setFormError('');
    if (!passengerName.trim()) {
      setFormError('Passenger full name is required.');
      return;
    }
    if (!isValidEmail(passengerEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(passengerPhone)) {
      setFormError('Please enter a valid 10-digit phone number.');
      return;
    }

    const res = createBooking({
      scheduleId: selectedScheduleId,
      passengerName,
      passengerEmail,
      passengerPhone,
      adultCount,
      youthSeniorCount,
      specialAssistance,
    });

    if (!res.ok || !res.booking) {
      setFormError(res.error || 'Unable to confirm booking.');
      return;
    }

    setConfirmedBooking(res.booking);
    setStep(4);
  };

  const handleDownloadTicket = (booking) => {
    const content = [
      'TORONTO PARKS, FORESTRY & RECREATION — DEMO FERRY TICKET',
      '========================================================',
      `Booking Reference : ${booking.referenceCode}`,
      `Status            : ${booking.status}`,
      `Route             : ${booking.originName} -> ${booking.destinationName}`,
      `Vessel            : ${booking.ferryName}`,
      `Travel Date       : ${booking.travelDate}`,
      `Departure / Arr   : ${formatTime12h(booking.departureTime)} - ${formatTime12h(booking.arrivalTime)}`,
      `Passenger         : ${booking.passengerName} (${booking.passengerEmail})`,
      `Party Size        : ${booking.passengerCount} (${booking.adultCount} Adult, ${booking.youthSeniorCount} Youth/Senior)`,
      `Special Notes     : ${booking.specialAssistance}`,
      `Simulated Fare    : ${formatCurrency(booking.totalFare)} (DEMO TRANSACTION)`,
      '========================================================',
      'Simulated demonstration ticket only. Not valid for real municipal transit.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${booking.referenceCode}-ticket.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const qrMatrix = useMemo(
    () => (confirmedBooking ? generateQrMatrix(confirmedBooking.referenceCode) : []),
    [confirmedBooking]
  );

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="no-print">
          <div className="text-xs font-semibold text-[#164E73]">
            Toronto PF&amp;R Ferry Ticketing · Simulated Demo Workflow
          </div>
          <h1 className="mt-1 text-3xl font-bold text-[#12304A]">Book Ferry Tickets</h1>
          <p className="mt-1 text-sm text-[#657483]">
            Reserve seats across Toronto Harbour routes with real-time vessel capacity enforcement and instant digital QR tickets.
          </p>

          {/* Stepper Indicator */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { num: 1, title: '1. Route & Date' },
              { num: 2, title: '2. Sailing & Seats' },
              { num: 3, title: '3. Passenger Review' },
              { num: 4, title: '4. Digital Ticket' },
            ].map((s) => (
              <div
                key={s.num}
                className={`px-3 py-2.5 rounded-md border text-xs font-semibold ${
                  step === s.num
                    ? 'bg-[#12304A] text-white border-[#12304A]'
                    : step > s.num
                    ? 'bg-[#16865C]/10 text-[#16865C] border-[#16865C]/30'
                    : 'bg-white text-[#657483] border-slate-200'
                }`}
              >
                {s.title}
              </div>
            ))}
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-5 p-3.5 rounded-md bg-[#D94848]/10 border border-[#D94848]/30 text-sm text-[#B42318] flex items-start gap-2.5 no-print"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* STEP 1: ROUTE & DATE */}
        {step === 1 && (
          <div className="mt-6 civic-card bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#12304A]">Step 1: Select Origin, Destination &amp; Travel Date</h2>
              <p className="text-xs text-[#657483] mt-0.5">Choose your harbour ferry corridor and date of travel.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {db.routes.map((route) => {
                const selected = selectedRouteId === route.id;
                return (
                  <button
                    key={route.id}
                    type="button"
                    onClick={() => {
                      setSelectedRouteId(route.id);
                      setSelectedScheduleId('');
                    }}
                    className={`text-left p-4 rounded-lg border transition-colors ${
                      selected
                        ? 'border-[#2684B8] bg-[#2684B8]/5 ring-1 ring-[#2684B8]'
                        : 'border-slate-200 hover:border-[#2684B8]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#2684B8]">{route.code}</span>
                      <StatusLabel status={route.status} />
                    </div>
                    <div className="mt-2 font-bold text-[#12304A]">
                      {route.originName} → {route.destinationName}
                    </div>
                    <div className="mt-1 text-xs text-[#657483]">
                      {route.durationMinutes} min crossing · Adult ${route.fareAdult.toFixed(2)} · Youth/Senior $
                      {route.fareYouthSenior.toFixed(2)}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="max-w-xs">
              <label htmlFor="booking-date" className="block text-xs font-semibold text-[#12304A] mb-1.5">
                Travel Date
              </label>
              <select
                id="booking-date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedScheduleId('');
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
              >
                {availableDates.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setFormError('');
                  setStep(2);
                }}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
              >
                Continue to Sailings →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: SAILING & PASSENGERS */}
        {step === 2 && (
          <div className="mt-6 civic-card bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#12304A]">
                  Step 2: Select Sailing &amp; Passenger Count
                </h2>
                <p className="text-xs text-[#657483]">
                  {selectedRoute?.originName} → {selectedRoute?.destinationName} on {selectedDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-semibold text-[#164E73] hover:underline"
              >
                Change Route / Date
              </button>
            </div>

            {matchingSchedules.length === 0 ? (
              <div className="py-8 text-center border border-dashed border-slate-300 rounded-md">
                <p className="text-sm font-medium text-[#1B2935]">No sailings found for this route and date.</p>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="mt-3 px-4 py-1.5 text-xs font-semibold bg-[#12304A] text-white rounded"
                >
                  Pick Another Date
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {matchingSchedules.map((sch) => {
                  const unavailable =
                    sch.status === 'Cancelled' || sch.status === 'Departed' || sch.status === 'Arrived' || sch.availableSeats === 0;
                  const isSelected = selectedScheduleId === sch.id;
                  return (
                    <button
                      key={sch.id}
                      type="button"
                      disabled={unavailable}
                      onClick={() => setSelectedScheduleId(sch.id)}
                      className={`text-left p-4 rounded-lg border transition-colors ${
                        unavailable
                          ? 'opacity-50 bg-slate-50 border-slate-200 cursor-not-allowed'
                          : isSelected
                          ? 'border-[#2684B8] bg-[#2684B8]/5 ring-1 ring-[#2684B8]'
                          : 'border-slate-200 hover:border-[#2684B8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-base font-bold text-[#12304A]">
                          {formatTime12h(sch.departureTime)} → {formatTime12h(sch.arrivalTime)}
                        </span>
                        <StatusLabel status={sch.status} />
                      </div>
                      <div className="mt-1.5 text-xs text-[#657483] flex items-center justify-between">
                        <span>{sch.ferryName}</span>
                        <span className="font-mono font-semibold text-[#1B2935]">
                          {sch.availableSeats} / {sch.totalCapacity} seats left
                        </span>
                      </div>
                      {sch.status === 'Delayed' && (
                        <div className="mt-1 text-xs text-[#9A6700]">
                          Estimated departure: {formatTime12h(sch.estimatedDeparture)} (+{sch.delayMinutes}m)
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
              <div>
                <label htmlFor="adults" className="block text-xs font-semibold text-[#12304A] mb-1">
                  Adults (${selectedRoute?.fareAdult.toFixed(2)})
                </label>
                <input
                  id="adults"
                  type="number"
                  min={0}
                  max={25}
                  value={adultCount}
                  onChange={(e) => setAdultCount(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="youth" className="block text-xs font-semibold text-[#12304A] mb-1">
                  Youth / Seniors (${selectedRoute?.fareYouthSenior.toFixed(2)})
                </label>
                <input
                  id="youth"
                  type="number"
                  min={0}
                  max={25}
                  value={youthSeniorCount}
                  onChange={(e) => setYouthSeniorCount(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                />
              </div>
              <div className="bg-[#F5F7FA] border border-slate-200 rounded-md p-3 flex flex-col justify-center">
                <div className="text-xs text-[#657483]">Estimated Demo Fare ({totalPassengers} pax)</div>
                <div className="text-lg font-bold font-mono text-[#12304A]">{formatCurrency(estimatedFare)}</div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 text-sm font-medium border border-slate-300 rounded-md hover:bg-slate-50"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleContinueStep2}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
              >
                Continue to Passenger Details →
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PASSENGER DETAILS & REVIEW */}
        {step === 3 && activeSchedule && (
          <form
            onSubmit={handleConfirmBooking}
            className="mt-6 civic-card bg-white border border-slate-200 rounded-lg p-6 space-y-6"
          >
            <div>
              <h2 className="text-lg font-bold text-[#12304A]">Step 3: Passenger Information &amp; Review</h2>
              <p className="text-xs text-[#657483]">
                Simulated demo transaction — no real payment card or personal credentials are processed.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pax-name" className="block text-xs font-semibold text-[#12304A] mb-1">
                  Lead Passenger Full Name *
                </label>
                <input
                  id="pax-name"
                  type="text"
                  required
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="pax-email" className="block text-xs font-semibold text-[#12304A] mb-1">
                  Email Address *
                </label>
                <input
                  id="pax-email"
                  type="email"
                  required
                  value={passengerEmail}
                  onChange={(e) => setPassengerEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="pax-phone" className="block text-xs font-semibold text-[#12304A] mb-1">
                  Mobile / Contact Phone *
                </label>
                <input
                  id="pax-phone"
                  type="tel"
                  required
                  value={passengerPhone}
                  onChange={(e) => setPassengerPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="pax-assist" className="block text-xs font-semibold text-[#12304A] mb-1">
                  Accessibility / Bicycle Notes
                </label>
                <select
                  id="pax-assist"
                  value={specialAssistance}
                  onChange={(e) => setSpecialAssistance(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                >
                  <option value="None">None</option>
                  <option value="Priority Wheelchair Boarding">Priority Wheelchair Boarding</option>
                  <option value="Stroller">Stroller Boarding</option>
                  <option value="Bicycle">Bringing Bicycle(s)</option>
                </select>
              </div>
            </div>

            <div className="bg-[#F5F7FA] border border-slate-200 rounded-lg p-4 space-y-2 text-sm">
              <div className="font-bold text-[#12304A]">Booking Summary</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[#657483]">Crossing: </span>
                  <strong className="text-[#1B2935]">
                    {activeSchedule.originName} → {activeSchedule.destinationName}
                  </strong>
                </div>
                <div>
                  <span className="text-[#657483]">Vessel: </span>
                  <strong className="text-[#1B2935]">{activeSchedule.ferryName}</strong>
                </div>
                <div>
                  <span className="text-[#657483]">Date &amp; Departure: </span>
                  <strong className="font-mono text-[#1B2935]">
                    {activeSchedule.date} at {formatTime12h(activeSchedule.departureTime)}
                  </strong>
                </div>
                <div>
                  <span className="text-[#657483]">Total Fare (Simulated Demo): </span>
                  <strong className="font-mono text-[#16865C]">{formatCurrency(estimatedFare)}</strong>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 text-sm font-medium border border-slate-300 rounded-md hover:bg-slate-50"
              >
                ← Back
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#13A89E] hover:bg-[#0f8b83] rounded-md"
              >
                Confirm Demo Booking &amp; Issue Ticket
              </button>
            </div>
          </form>
        )}

        {/* STEP 4: DIGITAL TICKET */}
        {step === 4 && confirmedBooking && (
          <div className="mt-6 space-y-6">
            <div className="p-4 rounded-lg bg-[#16865C]/10 border border-[#16865C]/30 flex items-center gap-3 no-print">
              <CheckCircle2 className="w-5 h-5 text-[#16865C] shrink-0" />
              <div className="text-sm text-[#1B2935]">
                <strong>Booking Confirmed!</strong> Vessel remaining capacity has been updated immediately.
              </div>
            </div>

            <div className="print-ticket civic-card bg-white border-2 border-[#12304A] rounded-lg overflow-hidden shadow-md">
              <div className="bg-[#12304A] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-300">Toronto PF&amp;R Ferry Boarding Pass (Demo)</div>
                  <div className="text-xl font-bold font-mono">{confirmedBooking.referenceCode}</div>
                </div>
                <StatusLabel status={confirmedBooking.status} />
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-[#657483]">Origin Terminal</div>
                      <div className="text-base font-bold text-[#12304A]">{confirmedBooking.originName}</div>
                    </div>
                    <div>
                      <div className="text-xs text-[#657483]">Destination Terminal</div>
                      <div className="text-base font-bold text-[#12304A]">{confirmedBooking.destinationName}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-xs">
                    <div>
                      <div className="text-[#657483]">Travel Date</div>
                      <div className="font-mono font-semibold text-[#1B2935] mt-0.5">{confirmedBooking.travelDate}</div>
                    </div>
                    <div>
                      <div className="text-[#657483]">Departure</div>
                      <div className="font-mono font-semibold text-[#1B2935] mt-0.5">
                        {formatTime12h(confirmedBooking.departureTime)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#657483]">Vessel</div>
                      <div className="font-semibold text-[#1B2935] mt-0.5">{confirmedBooking.ferryName}</div>
                    </div>
                    <div>
                      <div className="text-[#657483]">Passengers</div>
                      <div className="font-mono font-semibold text-[#1B2935] mt-0.5">
                        {confirmedBooking.passengerCount} pax
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 text-xs flex flex-wrap justify-between gap-2 text-[#657483]">
                    <span>
                      Lead Passenger: <strong className="text-[#1B2935]">{confirmedBooking.passengerName}</strong>
                    </span>
                    <span>
                      Simulated Paid: <strong className="font-mono text-[#16865C]">{formatCurrency(confirmedBooking.totalFare)}</strong>
                    </span>
                  </div>
                </div>

                {/* Deterministic SVG QR Visual */}
                <div className="md:col-span-4 flex flex-col items-center justify-center p-4 bg-[#F5F7FA] rounded-lg border border-slate-200">
                  <svg
                    viewBox="0 0 130 130"
                    className="w-32 h-32 bg-white p-2 rounded border border-slate-200"
                    role="img"
                    aria-label={`QR boarding code for ${confirmedBooking.referenceCode}`}
                  >
                    {qrMatrix.map((row, r) =>
                      row.map((filled, c) =>
                        filled ? (
                          <rect key={`${r}-${c}`} x={c * 10} y={r * 10} width="9" height="9" fill="#12304A" />
                        ) : null
                      )
                    )}
                  </svg>
                  <div className="mt-2 font-mono text-[11px] text-[#657483]">GATE B EXPRESS SCAN</div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 no-print">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#12304A] bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>Print Boarding Pass</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadTicket(confirmedBooking)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#12304A] bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download Ticket (.txt)</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setConfirmedBooking(null);
                  setSelectedScheduleId('');
                  setStep(1);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md"
              >
                Book Another Crossing
              </button>
            </div>
          </div>
        )}

        {/* Recent Bookings Quick Manager */}
        <section className="mt-12 civic-card bg-white border border-slate-200 rounded-lg overflow-hidden no-print">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-[#2684B8]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#12304A]">Recent Demo Bookings (Live Capacity Sync)</h2>
            </div>
            <span className="text-xs text-[#657483] font-mono">{db.bookings.length} total records</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#F5F7FA] text-xs text-[#657483] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Reference</th>
                  <th className="py-2.5 px-4 font-semibold">Passenger</th>
                  <th className="py-2.5 px-4 font-semibold">Route &amp; Sailing</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Seats</th>
                  <th className="py-2.5 px-4 font-semibold">Status</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.bookings.slice(0, 6).map((b) => (
                  <tr key={b.id} className="hover:bg-[#F5F7FA]">
                    <td className="py-3 px-4 font-mono font-semibold text-[#12304A]">{b.referenceCode}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#1B2935]">{b.passengerName}</div>
                      <div className="text-xs text-[#657483]">{b.passengerEmail}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-[#1B2935]">{b.routeName}</div>
                      <div className="text-xs font-mono text-[#657483]">
                        {b.travelDate} · {formatTime12h(b.departureTime)}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">{b.passengerCount}</td>
                    <td className="py-3 px-4">
                      <StatusLabel status={b.status} />
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmedBooking(b);
                          setStep(4);
                        }}
                        className="text-xs font-semibold text-[#164E73] hover:underline"
                      >
                        Ticket
                      </button>
                      {b.status === 'Confirmed' && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(b)}
                          className="text-xs font-semibold text-[#D94848] hover:underline"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Ferry Booking?"
        message={
          cancelTarget
            ? `Cancel booking ${cancelTarget.referenceCode} for ${cancelTarget.passengerName}? ${cancelTarget.passengerCount} seat(s) will be restored immediately to ${cancelTarget.ferryName}.`
            : ''
        }
        confirmLabel="Cancel Booking & Restore Seats"
        destructive
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            const res = cancelBooking(cancelTarget.id);
            if (res.ok && confirmedBooking?.id === cancelTarget.id) {
              setConfirmedBooking({ ...cancelTarget, status: 'Cancelled' });
            }
          }
          setCancelTarget(null);
        }}
      />
    </PublicLayout>
  );
};
