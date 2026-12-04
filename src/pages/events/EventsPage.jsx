import React, { useMemo, useState } from 'react';
import { Bookmark, Calendar, MapPin, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { formatTextTimes12h } from '../../utils/formatters';

export const EventsPage = () => {
  const { db, toggleSavedEvent } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const categories = ['all', 'Community Event', 'Public Notice', 'Latest News', 'Seasonal Program'];

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.events
      .filter((e) => e.isPublished)
      .filter((e) => {
        if (savedOnly && !db.savedEventIds.includes(e.id)) return false;
        if (category !== 'all' && e.category !== category) return false;
        if (
          q &&
          !e.title.toLowerCase().includes(q) &&
          !e.summary.toLowerCase().includes(q) &&
          !e.location.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      });
  }, [db.events, db.savedEventIds, search, category, savedOnly]);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div>
          <div className="text-xs font-semibold text-[#164E73]">Community Calendar &amp; Public Notices</div>
          <h1 className="mt-1 text-3xl font-bold text-[#12304A]">Events &amp; Municipal News</h1>
          <p className="mt-1 text-sm text-[#657483] max-w-2xl">
            Stay informed on seasonal island activities, ferry schedule announcements, and community stewardship days.
          </p>
        </div>

        <div className="mt-6 civic-card bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#657483] absolute left-3 top-2.5" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events, notices, or locations..."
                aria-label="Search events and news"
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
                  {cat === 'all' ? 'All' : cat}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSavedOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded border ${
              savedOnly ? 'bg-[#2684B8] text-white border-[#2684B8]' : 'bg-white text-[#12304A] border-slate-300'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved ({db.savedEventIds.length})</span>
          </button>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="mt-6 civic-card bg-white border border-slate-200 rounded-lg py-12 text-center text-sm text-[#657483]">
            No events or news items match your filter.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredEvents.map((ev) => {
              const isSaved = db.savedEventIds.includes(ev.id);
              return (
                <article
                  key={ev.id}
                  className="civic-card bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#164E73]">{ev.category}</span>
                      <button
                        type="button"
                        onClick={() => toggleSavedEvent(ev.id)}
                        aria-label={isSaved ? `Unsave ${ev.title}` : `Save ${ev.title}`}
                        className={`p-1.5 rounded border ${
                          isSaved
                            ? 'bg-[#2684B8] text-white border-[#2684B8]'
                            : 'bg-white text-[#657483] border-slate-200 hover:text-[#12304A]'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-[#12304A]">{ev.title}</h2>
                    <p className="mt-1.5 text-sm text-[#657483] leading-relaxed">{ev.summary}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-[#657483]">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Calendar className="w-3.5 h-3.5 text-[#2684B8]" />
                        {ev.date} · {formatTextTimes12h(ev.time)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#13A89E]" />
                        {ev.location}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(ev)}
                      className="font-semibold text-[#12304A] hover:underline"
                    >
                      Read More →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12304A]/50 p-4" role="dialog" aria-modal="true">
          <div className="civic-card bg-white rounded-lg border border-slate-200 max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#164E73]">{selectedEvent.category}</span>
              <button type="button" onClick={() => setSelectedEvent(null)} aria-label="Close" className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <h2 className="mt-2 text-xl font-bold text-[#12304A]">{selectedEvent.title}</h2>
            <div className="mt-2 text-xs text-[#657483] font-mono">
              {selectedEvent.date} · {formatTextTimes12h(selectedEvent.time)} · {selectedEvent.location}
            </div>
            <p className="mt-4 text-sm text-[#1B2935] leading-relaxed">{formatTextTimes12h(selectedEvent.details)}</p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-2 text-xs font-semibold bg-[#12304A] text-white rounded-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
};
