import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, RotateCcw, Settings, ShieldCheck, UserCheck, Users, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ConfirmDialog } from './ConfirmDialog';

export const RoleSwitcherModal = () => {
  const { currentRole, setRole, roleModalOpen, setRoleModalOpen, resetDemoData, t } = useApp();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const navigate = useNavigate();

  if (!roleModalOpen) return null;

  const roles = [
    {
      id: 'citizen',
      title: t.roleCitizen,
      subtitle: 'Public Visitor & Island Passenger',
      capabilities: [
        'View live ferry schedules & harbour map',
        'Book tickets with capacity checks & QR passes',
        'Manage trips, parks, programs & permits',
      ],
      defaultPath: '/passengers',
      icon: <Users className="w-5 h-5 text-[#2684B8]" />,
    },
    {
      id: 'staff',
      title: t.roleStaff,
      subtitle: 'Harbour Dock & Marine Dispatch',
      capabilities: [
        'Update ferry status (Boarding, Delayed, Departed)',
        'Adjust departure estimates & operational notes',
        'Publish real-time service alerts & view bookings',
      ],
      defaultPath: '/dashboard/staff',
      icon: <UserCheck className="w-5 h-5 text-[#13A89E]" />,
    },
    {
      id: 'admin',
      title: t.roleAdmin,
      subtitle: 'PF&R Digital Systems Administrator',
      capabilities: [
        'Full CRUD for Users, Vessels, Routes & Schedules',
        'Manage public notices, news & featured parks',
        'Reset demo dataset to initial seed state',
      ],
      defaultPath: '/dashboard/admin',
      icon: <Settings className="w-5 h-5 text-[#164E73]" />,
    },
    {
      id: 'management',
      title: t.roleManagement,
      subtitle: 'PF&R Executive & Analytics',
      capabilities: [
        'Executive KPIs, bounce rate & search success rate',
        'Route demand, punctuality & peak-hour charts',
        'Simulated passenger volume & utilization trends',
      ],
      defaultPath: '/dashboard/analytics',
      icon: <BarChart3 className="w-5 h-5 text-[#12304A]" />,
    },
  ];

  const handleSelectRole = (role, path) => {
    setRole(role);
    setRoleModalOpen(false);
    navigate(path);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#12304A]/50 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="role-modal-title"
      >
        <div className="civic-card w-full max-w-3xl rounded-lg bg-white border border-slate-200 shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-[#F5F7FA]">
            <div>
              <h2 id="role-modal-title" className="text-lg font-semibold text-[#12304A]">
                {t.switchRole}
              </h2>
              <p className="text-xs text-[#657483] mt-0.5">
                Instant role simulation for evaluation — no passwords or external credentials required.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRoleModalOpen(false)}
              aria-label="Close role selector"
              className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
            {roles.map((r) => {
              const active = currentRole === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleSelectRole(r.id, r.defaultPath)}
                  className={`text-left p-4 rounded-lg border transition-colors flex flex-col justify-between ${
                    active
                      ? 'border-[#2684B8] bg-[#2684B8]/5 ring-1 ring-[#2684B8]'
                      : 'border-slate-200 bg-white hover:border-[#2684B8]/60 hover:bg-[#F5F7FA]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-md bg-white border border-slate-200">{r.icon}</div>
                        <div>
                          <div className="text-sm font-semibold text-[#1B2935]">{r.title}</div>
                          <div className="text-xs text-[#657483]">{r.subtitle}</div>
                        </div>
                      </div>
                      {active && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16865C]">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Active
                        </span>
                      )}
                    </div>
                    <ul className="mt-3 space-y-1.5 text-xs text-[#657483]">
                      {r.capabilities.map((cap) => (
                        <li key={cap} className="flex items-start gap-2">
                          <span className="text-[#2684B8] mt-0.5">•</span>
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-[#164E73]">
                    Enter as {r.title} →
                  </div>
                </button>
              );
            })}
          </div>

          <div className="px-6 py-4 border-t border-slate-200 bg-[#F5F7FA] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#657483]">
              Notice: Demo role simulation only. Production deployment requires OAuth/SSO &amp; server-side RBAC.
            </p>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#B42318] bg-white border border-[#D94848]/40 rounded hover:bg-[#D94848]/5 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.resetDemo}
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset Demo Data?"
        message="This will clear any bookings, schedule updates, passenger edits, and alerts made during your demo session and restore the original Toronto PF&R seed dataset."
        confirmLabel="Restore Seed Data"
        destructive
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmResetOpen(false);
          setRoleModalOpen(false);
        }}
      />
    </>
  );
};
