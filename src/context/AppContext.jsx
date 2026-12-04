import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  loadA11y,
  loadDatabase,
  loadDemoMode,
  loadLanguage,
  loadRole,
  resetDatabase,
  saveA11y,
  saveDatabase,
  saveDemoMode,
  saveLanguage,
  saveRole,
} from '../services/storage/localStorageService';
import { translations } from '../i18n/translations';
import { addMinutesToTime, formatTime12h, sanitizeText } from '../utils/formatters';

const AppContext = createContext(null);

const ROLE_DISPLAY_NAMES = {
  citizen: 'Claire Tremblay',
  staff: 'Marcus Chen',
  admin: 'Priya Patel',
  management: 'David Morrison',
};

export const AppProvider = ({ children }) => {
  const [db, setDb] = useState(() => loadDatabase());
  const [demoMode, setDemoMode] = useState(() => loadDemoMode());
  const [currentRole, setCurrentRole] = useState(() => loadRole());
  const [language, setLanguageState] = useState(() => loadLanguage());
  const [a11y, setA11y] = useState(() => loadA11y());
  const [liveSimulationEnabled, setLiveSimulationEnabled] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [a11yModalOpen, setA11yModalOpen] = useState(false);

  const t = useMemo(() => translations[language] || translations.en, [language]);

  const addToast = useCallback((type, message) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const commitDb = useCallback((updater) => {
    setDb((prev) => {
      const next = updater(prev);
      const stamped = { ...next, lastUpdated: new Date().toISOString() };
      saveDatabase(stamped);
      return stamped;
    });
  }, []);

  const appendLog = (prev, action, target, details) => {
    const entry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toISOString(),
      actorName: ROLE_DISPLAY_NAMES[currentRole] || 'Demo User',
      actorRole: currentRole,
      action,
      target,
      details,
    };
    return [entry, ...prev.activityLogs].slice(0, 40);
  };

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('text-scale-sm', 'text-scale-md', 'text-scale-lg', 'text-scale-xl');
    root.classList.add(`text-scale-${a11y.textScale}`);
    root.classList.toggle('high-contrast', a11y.highContrast);
    root.classList.toggle('reduce-motion', a11y.reduceMotion);
    root.lang = language;
  }, [a11y, language]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const triggerLiveTick = useCallback(
    (manual = false) => {
      commitDb((prev) => {
        const updatedFerries = prev.ferries.map((ferry) => {
          if (ferry.status !== 'Active') return ferry;
          const step = manual ? 12 : 7;
          const nextProg = (ferry.progressPercent + step) % 100;
          return { ...ferry, progressPercent: nextProg };
        });

        let transitionNote = '';
        const updatedSchedules = prev.schedules.map((sch, idx) => {
          if (manual && idx === 2 && sch.status === 'Boarding') {
            transitionNote = `${sch.ferryName} (${formatTime12h(sch.departureTime)}) transitioned from Boarding to Departed.`;
            return {
              ...sch,
              status: 'Departed',
              operationalNote: 'Departed Jack Layton Terminal on schedule.',
            };
          }
          if (!manual && sch.status === 'Delayed' && sch.delayMinutes > 0 && Math.random() > 0.65) {
            const reduced = Math.max(5, sch.delayMinutes - 2);
            return {
              ...sch,
              delayMinutes: reduced,
              estimatedDeparture: addMinutesToTime(sch.departureTime, reduced),
              operationalNote: `Delay updated to +${reduced} min following harbour clearance.`,
            };
          }
          return sch;
        });

        return {
          ...prev,
          ferries: updatedFerries,
          schedules: updatedSchedules,
          activityLogs: transitionNote
            ? [
                {
                  id: `log-sim-${Date.now()}`,
                  timestamp: new Date().toISOString(),
                  actorName: 'Simulated Dispatch Engine',
                  actorRole: 'staff',
                  action: 'Automated Status Update',
                  target: 'Harbour Operations',
                  details: transitionNote,
                },
                ...prev.activityLogs,
              ].slice(0, 40)
            : prev.activityLogs,
        };
      });
      if (manual) {
        addToast('info', 'Simulated ferry positions and live schedules refreshed.');
      }
    },
    [commitDb, addToast]
  );

  useEffect(() => {
    if (!liveSimulationEnabled) return;
    const intervalId = window.setInterval(() => {
      triggerLiveTick(false);
    }, 16000);
    return () => window.clearInterval(intervalId);
  }, [liveSimulationEnabled, triggerLiveTick]);

  const enterDemoMode = useCallback(
    (openRolePicker = false) => {
      setDemoMode(true);
      saveDemoMode(true);
      if (openRolePicker) {
        setRoleModalOpen(true);
      }
      addToast('success', 'Demo environment initialized with preloaded Toronto PF&R data.');
    },
    [addToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetDatabase();
    setDb(fresh);
    setDemoMode(true);
    saveDemoMode(true);
    addToast('success', 'Demo dataset restored to original seed state.');
  }, [addToast]);

  const setRole = useCallback(
    (role) => {
      setCurrentRole(role);
      saveRole(role);
      setDemoMode(true);
      saveDemoMode(true);
      addToast('info', `Switched active demo role to ${role.toUpperCase()}.`);
    },
    [addToast]
  );

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang);
    saveLanguage(lang);
  }, []);

  const updateA11y = useCallback((partial) => {
    setA11y((prev) => {
      const next = { ...prev, ...partial };
      saveA11y(next);
      return next;
    });
  }, []);

  const toggleLiveSimulation = useCallback(() => {
    setLiveSimulationEnabled((prev) => !prev);
  }, []);

  const createBooking = useCallback(
    (input) => {
      const name = sanitizeText(input.passengerName);
      const email = sanitizeText(input.passengerEmail);
      const phone = sanitizeText(input.passengerPhone);
      const special = sanitizeText(input.specialAssistance || 'None');
      const totalPassengers = input.adultCount + input.youthSeniorCount;

      if (!name || !email || !phone) {
        return { ok: false, error: 'All passenger contact fields are required.' };
      }
      if (totalPassengers < 1) {
        return { ok: false, error: 'Select at least 1 passenger.' };
      }

      const targetSchedule = db.schedules.find((s) => s.id === input.scheduleId);
      if (!targetSchedule) {
        return { ok: false, error: 'Selected ferry sailing could not be found.' };
      }
      if (targetSchedule.status === 'Cancelled' || targetSchedule.status === 'Departed' || targetSchedule.status === 'Arrived') {
        return { ok: false, error: `Cannot book against a sailing marked as ${targetSchedule.status}.` };
      }
      if (totalPassengers > targetSchedule.availableSeats) {
        return {
          ok: false,
          error: `Requested ${totalPassengers} seats exceeds remaining vessel capacity (${targetSchedule.availableSeats} available).`,
        };
      }

      const duplicate = db.bookings.find(
        (b) =>
          b.scheduleId === input.scheduleId &&
          b.passengerEmail.toLowerCase() === email.toLowerCase() &&
          b.status === 'Confirmed'
      );
      if (duplicate) {
        return {
          ok: false,
          error: `A confirmed booking (${duplicate.referenceCode}) already exists for this email on the selected sailing.`,
        };
      }

      const route = db.routes.find((r) => r.id === targetSchedule.routeId);
      const adultRate = route?.fareAdult ?? 9.11;
      const youthRate = route?.fareYouthSenior ?? 5.86;
      const totalFare = Number((input.adultCount * adultRate + input.youthSeniorCount * youthRate).toFixed(2));
      const refCode = `PFR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const todayStr = new Date().toISOString().split('T')[0];

      const newBooking = {
        id: `bkg-${Date.now()}`,
        referenceCode: refCode,
        scheduleId: targetSchedule.id,
        routeId: targetSchedule.routeId,
        routeName: `${targetSchedule.originName} → ${targetSchedule.destinationName}`,
        originName: targetSchedule.originName,
        destinationName: targetSchedule.destinationName,
        ferryName: targetSchedule.ferryName,
        travelDate: targetSchedule.date,
        departureTime: targetSchedule.departureTime,
        arrivalTime: targetSchedule.arrivalTime,
        passengerName: name,
        passengerEmail: email,
        passengerPhone: phone,
        passengerCount: totalPassengers,
        adultCount: input.adultCount,
        youthSeniorCount: input.youthSeniorCount,
        totalFare,
        status: 'Confirmed',
        createdAt: todayStr,
        specialAssistance: special,
      };

      const newPassenger = {
        id: `PAX-${Math.floor(2000 + Math.random() * 7999)}`,
        fullName: name,
        email,
        phone,
        bookingId: refCode,
        routeId: targetSchedule.routeId,
        routeName: newBooking.routeName,
        travelDate: targetSchedule.date,
        passengerCount: totalPassengers,
        bookingDate: todayStr,
        bookingStatus: 'Confirmed',
      };

      commitDb((prev) => ({
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        passengers: [newPassenger, ...prev.passengers],
        schedules: prev.schedules.map((s) =>
          s.id === targetSchedule.id ? { ...s, availableSeats: Math.max(0, s.availableSeats - totalPassengers) } : s
        ),
        activityLogs: appendLog(
          prev,
          'Created Ferry Booking',
          refCode,
          `${name} booked ${totalPassengers} seat(s) on ${targetSchedule.ferryName} (${formatTime12h(targetSchedule.departureTime)}).`
        ),
      }));

      addToast('success', `Booking confirmed! Reference ${refCode}.`);
      return { ok: true, booking: newBooking };
    },
    [db.schedules, db.bookings, db.routes, commitDb, addToast]
  );

  const cancelBooking = useCallback(
    (bookingId) => {
      const target = db.bookings.find((b) => b.id === bookingId);
      if (!target) return { ok: false, error: 'Booking not found.' };
      if (target.status === 'Cancelled') return { ok: false, error: 'Booking is already cancelled.' };

      commitDb((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b)),
        passengers: prev.passengers.map((p) =>
          p.bookingId === target.referenceCode ? { ...p, bookingStatus: 'Cancelled' } : p
        ),
        schedules: prev.schedules.map((s) =>
          s.id === target.scheduleId
            ? { ...s, availableSeats: Math.min(s.totalCapacity, s.availableSeats + target.passengerCount) }
            : s
        ),
        activityLogs: appendLog(
          prev,
          'Cancelled Booking',
          target.referenceCode,
          `Restored ${target.passengerCount} seat(s) to sailing ${formatTime12h(target.departureTime)}.`
        ),
      }));

      addToast('warning', `Booking ${target.referenceCode} cancelled and ferry capacity restored.`);
      return { ok: true };
    },
    [db.bookings, commitDb, addToast]
  );

  const updateSchedule = useCallback(
    (id, patch) => {
      commitDb((prev) => ({
        ...prev,
        schedules: prev.schedules.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        activityLogs: appendLog(prev, 'Updated Schedule', id, `Updated fields: ${Object.keys(patch).join(', ')}`),
      }));
      addToast('success', 'Ferry schedule updated.');
    },
    [commitDb, addToast]
  );

  const createSchedule = useCallback(
    (schedule) => {
      const id = `sch-${Date.now()}`;
      commitDb((prev) => ({
        ...prev,
        schedules: [{ ...schedule, id }, ...prev.schedules],
        activityLogs: appendLog(
          prev,
          'Created Schedule',
          id,
          `${schedule.ferryName} departing ${formatTime12h(schedule.departureTime)} (${schedule.date}).`
        ),
      }));
      addToast('success', 'New ferry sailing added to schedule.');
    },
    [commitDb, addToast]
  );

  const deleteSchedule = useCallback(
    (id) => {
      commitDb((prev) => ({
        ...prev,
        schedules: prev.schedules.filter((s) => s.id !== id),
        activityLogs: appendLog(prev, 'Deleted Schedule', id, 'Removed sailing from operational timetable.'),
      }));
      addToast('info', 'Schedule removed.');
    },
    [commitDb, addToast]
  );

  const updateFerry = useCallback(
    (id, patch) => {
      commitDb((prev) => ({
        ...prev,
        ferries: prev.ferries.map((f) => (f.id === id ? { ...f, ...patch } : f)),
        activityLogs: appendLog(prev, 'Updated Vessel', id, 'Updated vessel status/details.'),
      }));
      addToast('success', 'Vessel record updated.');
    },
    [commitDb, addToast]
  );

  const createFerry = useCallback(
    (ferry) => {
      const id = `ferry-${Date.now()}`;
      commitDb((prev) => ({
        ...prev,
        ferries: [...prev.ferries, { ...ferry, id }],
        activityLogs: appendLog(prev, 'Added Vessel', ferry.name, `Registered ${ferry.name} (${ferry.capacity} cap).`),
      }));
      addToast('success', `${ferry.name} added to municipal fleet.`);
    },
    [commitDb, addToast]
  );

  const createRoute = useCallback(
    (route) => {
      const id = `route-${Date.now()}`;
      commitDb((prev) => ({
        ...prev,
        routes: [...prev.routes, { ...route, id }],
        activityLogs: appendLog(prev, 'Added Route', route.code, `${route.originName} → ${route.destinationName}`),
      }));
      addToast('success', `Route ${route.code} created.`);
    },
    [commitDb, addToast]
  );

  const updateRoute = useCallback(
    (id, patch) => {
      commitDb((prev) => ({
        ...prev,
        routes: prev.routes.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        activityLogs: appendLog(prev, 'Updated Route', id, 'Updated route configuration.'),
      }));
      addToast('success', 'Route updated.');
    },
    [commitDb, addToast]
  );

  const deleteRoute = useCallback(
    (id) => {
      commitDb((prev) => ({
        ...prev,
        routes: prev.routes.filter((r) => r.id !== id),
        activityLogs: appendLog(prev, 'Removed Route', id, 'Removed route from active directory.'),
      }));
      addToast('info', 'Route removed.');
    },
    [commitDb, addToast]
  );

  const createAlert = useCallback(
    (alert) => {
      const id = `alt-${Date.now()}`;
      commitDb((prev) => ({
        ...prev,
        alerts: [{ ...alert, id }, ...prev.alerts],
        activityLogs: appendLog(prev, 'Published Service Alert', alert.title, `Severity: ${alert.severity}`),
      }));
      addToast('success', 'Service alert saved and synced with portal.');
    },
    [commitDb, addToast]
  );

  const updateAlert = useCallback(
    (id, patch) => {
      commitDb((prev) => ({
        ...prev,
        alerts: prev.alerts.map((a) => (a.id === id ? { ...a, ...patch } : a)),
        activityLogs: appendLog(prev, 'Updated Alert', id, 'Modified alert status/details.'),
      }));
      addToast('success', 'Service alert updated.');
    },
    [commitDb, addToast]
  );

  const deleteAlert = useCallback(
    (id) => {
      commitDb((prev) => ({
        ...prev,
        alerts: prev.alerts.filter((a) => a.id !== id),
        activityLogs: appendLog(prev, 'Deleted Alert', id, 'Removed service alert.'),
      }));
      addToast('info', 'Alert deleted.');
    },
    [commitDb, addToast]
  );

  const deleteExpiredAlerts = useCallback(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    let removed = 0;
    commitDb((prev) => {
      const kept = prev.alerts.filter((a) => {
        const expired = a.status === 'Expired' || a.expirationDate < todayStr;
        if (expired) removed += 1;
        return !expired;
      });
      return {
        ...prev,
        alerts: kept,
        activityLogs: appendLog(prev, 'Purged Expired Alerts', 'Alerts Module', `Removed ${removed} expired notice(s).`),
      };
    });
    addToast('info', removed > 0 ? `Removed ${removed} expired alert(s).` : 'No expired alerts found.');
    return removed;
  }, [commitDb, addToast]);

  const addPassenger = useCallback(
    (passenger) => {
      const id = `PAX-${Math.floor(2000 + Math.random() * 7999)}`;
      commitDb((prev) => ({
        ...prev,
        passengers: [{ ...passenger, id }, ...prev.passengers],
        activityLogs: appendLog(prev, 'Added Passenger Record', id, passenger.fullName),
      }));
      addToast('success', `Passenger ${passenger.fullName} added.`);
    },
    [commitDb, addToast]
  );

  const updatePassenger = useCallback(
    (id, patch) => {
      commitDb((prev) => ({
        ...prev,
        passengers: prev.passengers.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        activityLogs: appendLog(prev, 'Updated Passenger', id, 'Modified passenger details.'),
      }));
      addToast('success', 'Passenger record updated.');
    },
    [commitDb, addToast]
  );

  const deletePassenger = useCallback(
    (id) => {
      commitDb((prev) => ({
        ...prev,
        passengers: prev.passengers.filter((p) => p.id !== id),
        activityLogs: appendLog(prev, 'Deleted Passenger', id, 'Removed passenger record.'),
      }));
      addToast('info', 'Passenger record deleted.');
    },
    [commitDb, addToast]
  );

  const addUser = useCallback(
    (user) => {
      const id = `usr-${Date.now()}`;
      const createdAt = new Date().toISOString().split('T')[0];
      commitDb((prev) => ({
        ...prev,
        users: [{ ...user, id, createdAt }, ...prev.users],
        activityLogs: appendLog(prev, 'Created User', user.name, `Assigned role: ${user.role}`),
      }));
      addToast('success', `User ${user.name} created.`);
    },
    [commitDb, addToast]
  );

  const updateUser = useCallback(
    (id, patch) => {
      commitDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
        activityLogs: appendLog(prev, 'Updated User', id, 'Modified user role or active status.'),
      }));
      addToast('success', 'User account updated.');
    },
    [commitDb, addToast]
  );

  const deleteUser = useCallback(
    (id) => {
      commitDb((prev) => ({
        ...prev,
        users: prev.users.filter((u) => u.id !== id),
        activityLogs: appendLog(prev, 'Deleted User', id, 'Removed user account.'),
      }));
      addToast('info', 'User removed.');
    },
    [commitDb, addToast]
  );

  const toggleFavouritePark = useCallback(
    (parkId) => {
      commitDb((prev) => {
        const exists = prev.favouriteParkIds.includes(parkId);
        return {
          ...prev,
          favouriteParkIds: exists
            ? prev.favouriteParkIds.filter((id) => id !== parkId)
            : [...prev.favouriteParkIds, parkId],
        };
      });
    },
    [commitDb]
  );

  const toggleParkFeatured = useCallback(
    (parkId) => {
      commitDb((prev) => ({
        ...prev,
        parks: prev.parks.map((p) => (p.id === parkId ? { ...p, isFeatured: !p.isFeatured } : p)),
      }));
      addToast('success', 'Featured park visibility updated.');
    },
    [commitDb, addToast]
  );

  const toggleSavedEvent = useCallback(
    (eventId) => {
      commitDb((prev) => {
        const exists = prev.savedEventIds.includes(eventId);
        return {
          ...prev,
          savedEventIds: exists ? prev.savedEventIds.filter((id) => id !== eventId) : [...prev.savedEventIds, eventId],
        };
      });
    },
    [commitDb]
  );

  const createEvent = useCallback(
    (event) => {
      const id = `evt-${Date.now()}`;
      commitDb((prev) => ({
        ...prev,
        events: [{ ...event, id }, ...prev.events],
        activityLogs: appendLog(prev, 'Published Event/News', event.title, event.category),
      }));
      addToast('success', 'Event/news item published.');
    },
    [commitDb, addToast]
  );

  const deleteEvent = useCallback(
    (eventId) => {
      commitDb((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== eventId),
      }));
      addToast('info', 'Event item deleted.');
    },
    [commitDb, addToast]
  );

  const registerProgram = useCallback(
    (programId) => {
      const target = db.programs.find((p) => p.id === programId);
      if (!target) return { ok: false, message: 'Program not found.' };
      if (db.registeredProgramIds.includes(programId)) {
        return { ok: false, message: 'You are already registered for this program in the demo session.' };
      }
      if (target.availableSpots <= 0 || target.registrationStatus === 'Closed') {
        return { ok: false, message: 'No spots remain for immediate enrollment.' };
      }
      commitDb((prev) => ({
        ...prev,
        registeredProgramIds: [...prev.registeredProgramIds, programId],
        programs: prev.programs.map((p) =>
          p.id === programId
            ? {
                ...p,
                availableSpots: Math.max(0, p.availableSpots - 1),
                registrationStatus: p.availableSpots - 1 === 0 ? 'Waitlist' : p.registrationStatus,
              }
            : p
        ),
        activityLogs: appendLog(prev, 'Program Registration', target.name, 'Registered via Citizen Portal (Demo).'),
      }));
      addToast('success', `Registered for ${target.name}.`);
      return { ok: true, message: `Demo registration confirmed for ${target.name}.` };
    },
    [db.programs, db.registeredProgramIds, commitDb, addToast]
  );

  const submitPermit = useCallback(
    (permit) => {
      const created = {
        ...permit,
        applicantName: sanitizeText(permit.applicantName),
        applicantEmail: sanitizeText(permit.applicantEmail),
        purpose: sanitizeText(permit.purpose),
        id: `prm-${Date.now()}`,
        permitNumber: `PRM-2026-${Math.floor(500 + Math.random() * 499)}`,
        status: 'Pending',
        submittedAt: new Date().toISOString().split('T')[0],
      };
      commitDb((prev) => ({
        ...prev,
        permits: [created, ...prev.permits],
        activityLogs: appendLog(prev, 'Submitted Permit', created.permitNumber, created.facilityName),
      }));
      addToast('success', `Permit application ${created.permitNumber} submitted.`);
      return created;
    },
    [commitDb, addToast]
  );

  const updatePermitStatus = useCallback(
    (permitId, status) => {
      commitDb((prev) => ({
        ...prev,
        permits: prev.permits.map((p) => (p.id === permitId ? { ...p, status } : p)),
        activityLogs: appendLog(prev, 'Updated Permit Status', permitId, `Marked ${status}.`),
      }));
      addToast('info', `Permit marked as ${status}.`);
    },
    [commitDb, addToast]
  );

  const submitContact = useCallback(
    (submission) => {
      const created = {
        ...submission,
        name: sanitizeText(submission.name),
        email: sanitizeText(submission.email),
        subject: sanitizeText(submission.subject),
        message: sanitizeText(submission.message),
        id: `cnt-${Date.now()}`,
        submittedAt: new Date().toISOString().split('T')[0],
        status: 'Received',
      };
      commitDb((prev) => ({
        ...prev,
        contactSubmissions: [created, ...prev.contactSubmissions],
        activityLogs: appendLog(prev, 'Contact Form Submitted', created.department, created.subject),
      }));
      addToast('success', 'Inquiry submitted to PF&R Support (Demo).');
      return created;
    },
    [commitDb, addToast]
  );

  const value = {
    db,
    demoMode,
    currentRole,
    language,
    t,
    a11y,
    liveSimulationEnabled,
    toasts,
    roleModalOpen,
    searchModalOpen,
    a11yModalOpen,
    setRoleModalOpen,
    setSearchModalOpen,
    setA11yModalOpen,
    addToast,
    dismissToast,
    enterDemoMode,
    resetDemoData,
    setRole,
    setLanguage,
    updateA11y,
    toggleLiveSimulation,
    triggerLiveTick,
    createBooking,
    cancelBooking,
    updateSchedule,
    createSchedule,
    deleteSchedule,
    updateFerry,
    createFerry,
    createRoute,
    updateRoute,
    deleteRoute,
    createAlert,
    updateAlert,
    deleteAlert,
    deleteExpiredAlerts,
    addPassenger,
    updatePassenger,
    deletePassenger,
    addUser,
    updateUser,
    deleteUser,
    toggleFavouritePark,
    toggleParkFeatured,
    toggleSavedEvent,
    createEvent,
    deleteEvent,
    registerProgram,
    submitPermit,
    updatePermitStatus,
    submitContact,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
