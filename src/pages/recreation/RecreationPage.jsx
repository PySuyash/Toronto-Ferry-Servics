import React, { useMemo, useState } from 'react';
import { CheckCircle2, Search, Users, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { StatusLabel } from '../../components/common/StatusLabel';
import { formatTextTimes12h } from '../../utils/formatters';

export const RecreationPage = () => {
  const { db, registerProgram } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [confirmMessage, setConfirmMessage] = useState('');

  const categories = ['all', 'Aquatics', 'Cycling & Trails', 'Youth & Family', 'Nature & Ecology', 'Sports & Fitness'];

  const filteredPrograms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.programs.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.location.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [db.programs, search, category]);

  const handleRegister = (programId) => {
    const res = registerProgram(programId);
    setConfirmMessage(res.message);
  };

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div>
          <div className="text-xs font-semibold text-[#164E73]">Toronto PF&amp;R Community Programming</div>
          <h1 className="mt-1 text-3xl font-bold text-[#12304A]">Recreation Programs</h1>
          <p className="mt-1 text-sm text-[#657483] max-w-2xl">
            Browse outdoor aquatics, adaptive cycling, and waterfront ecological programs across the Toronto Islands and Harbourfront.
          </p>
        </div>

        {confirmMessage && (
          <div className="mt-4 p-3.5 rounded-md bg-[#16865C]/10 border border-[#16865C]/30 text-sm text-[#16865C] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{confirmMessage}</span>
            </div>
            <button type="button" onClick={() => setConfirmMessage('')} className="text-xs underline">
              Dismiss
            </button>
          </div>
        )}

        <div className="mt-6 civic-card bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#657483] absolute left-3 top-2.5" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search programs or locations..."
              aria-label="Search recreation programs"
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F5F7FA] border border-slate-300 rounded-md"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors ${
                  category === cat
                    ? 'bg-[#12304A] text-white border-[#12304A]'
                    : 'bg-white text-[#1B2935] border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPrograms.map((prg) => {
            const isRegistered = db.registeredProgramIds.includes(prg.id);
            return (
              <div
                key={prg.id}
                className="civic-card bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#164E73]">{prg.category}</span>
                    <StatusLabel status={isRegistered ? 'Confirmed' : prg.registrationStatus} />
                  </div>
                  <h2 className="mt-2 text-base font-bold text-[#12304A]">{prg.name}</h2>
                  <p className="mt-1.5 text-xs text-[#657483] leading-relaxed">{prg.description}</p>
                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-1 text-xs text-[#1B2935]">
                    <div>
                      <span className="text-[#657483]">Schedule: </span>
                      <span>{formatTextTimes12h(prg.schedule)}</span>
                    </div>
                    <div>
                      <span className="text-[#657483]">Location: </span>
                      <span>{prg.location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>
                        <span className="text-[#657483]">Age: </span>
                        {prg.ageGroup}
                      </span>
                      <span className="font-mono font-semibold text-[#12304A]">
                        {prg.fee === 0 ? 'Free' : `$${prg.fee.toFixed(2)}`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[#657483] flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    {prg.availableSpots}/{prg.totalSpots} spots
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedProgram(prg)}
                      className="text-xs font-medium text-[#164E73] hover:underline"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      disabled={isRegistered || prg.availableSpots === 0}
                      onClick={() => handleRegister(prg.id)}
                      className="px-3 py-1.5 text-xs font-semibold rounded bg-[#12304A] text-white hover:bg-[#164E73] disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {isRegistered ? 'Registered' : 'Register (Demo)'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedProgram && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12304A]/50 p-4" role="dialog" aria-modal="true">
          <div className="civic-card bg-white rounded-lg border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#164E73]">{selectedProgram.category}</span>
              <button type="button" onClick={() => setSelectedProgram(null)} aria-label="Close" className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <h2 className="mt-2 text-lg font-bold text-[#12304A]">{selectedProgram.name}</h2>
            <p className="mt-2 text-sm text-[#657483] leading-relaxed">{selectedProgram.description}</p>
            <div className="mt-4 space-y-2 text-xs border-y border-slate-100 py-3">
              <div className="flex justify-between">
                <span className="text-[#657483]">Location</span>
                <span className="font-medium">{selectedProgram.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#657483]">Schedule</span>
                <span className="font-medium">{formatTextTimes12h(selectedProgram.schedule)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#657483]">Age Group</span>
                <span>{selectedProgram.ageGroup}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#657483]">Available Spots</span>
                <span className="font-mono font-semibold">
                  {selectedProgram.availableSpots} / {selectedProgram.totalSpots}
                </span>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedProgram(null)}
                className="px-4 py-2 text-xs font-medium border border-slate-300 rounded-md"
              >
                Close
              </button>
              <button
                type="button"
                disabled={db.registeredProgramIds.includes(selectedProgram.id) || selectedProgram.availableSpots === 0}
                onClick={() => {
                  handleRegister(selectedProgram.id);
                  setSelectedProgram(null);
                }}
                className="px-4 py-2 text-xs font-semibold bg-[#13A89E] text-white rounded-md disabled:opacity-40"
              >
                {db.registeredProgramIds.includes(selectedProgram.id) ? 'Already Registered' : 'Confirm Demo Registration'}
              </button>
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
};
