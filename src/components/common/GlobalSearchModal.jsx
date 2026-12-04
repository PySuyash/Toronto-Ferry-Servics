import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bell, Calendar, Compass, MapPin, Search, Ship, TreePine, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatTextTimes12h, formatTime12h } from '../../utils/formatters';

const SUGGESTIONS = ['Centre Island', "Hanlan's Point", 'Sam McBride', 'Kayaking', 'Lighthouse', 'Delay'];

export const GlobalSearchModal = () => {
  const { db, searchModalOpen, setSearchModalOpen, t } = useApp();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const items = [];

    db.routes.forEach((r) => {
      if (
        r.originName.toLowerCase().includes(q) ||
        r.destinationName.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q)
      ) {
        items.push({
          id: r.id,
          category: 'Ferry Routes',
          title: `${r.originName} → ${r.destinationName}`,
          subtitle: `${r.code} · ${r.durationMinutes} min · ${r.status}`,
          to: `/ferries?route=${r.id}`,
        });
      }
    });

    db.schedules.forEach((s) => {
      const formattedDep = formatTime12h(s.departureTime);
      if (
        s.ferryName.toLowerCase().includes(q) ||
        s.destinationName.toLowerCase().includes(q) ||
        s.departureTime.includes(q) ||
        formattedDep.toLowerCase().includes(q) ||
        s.status.toLowerCase().includes(q)
      ) {
        items.push({
          id: s.id,
          category: 'Ferry Schedules',
          title: `${formattedDep} · ${s.originName} → ${s.destinationName}`,
          subtitle: `${s.ferryName} · ${s.availableSeats} seats left · ${s.status}`,
          to: '/ferries?tab=schedules',
        });
      }
    });

    db.parks.forEach((p) => {
      if (
        p.name.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.facilities.some((f) => f.toLowerCase().includes(q))
      ) {
        items.push({
          id: p.id,
          category: 'Parks & Trails',
          title: p.name,
          subtitle: `${p.location} · Nearest: ${p.nearestTerminal}`,
          to: `/parks?park=${p.id}`,
        });
      }
    });

    db.programs.forEach((pr) => {
      if (
        pr.name.toLowerCase().includes(q) ||
        pr.category.toLowerCase().includes(q) ||
        pr.location.toLowerCase().includes(q)
      ) {
        items.push({
          id: pr.id,
          category: 'Recreation',
          title: pr.name,
          subtitle: `${pr.category} · ${formatTextTimes12h(pr.schedule)} · ${pr.availableSpots} spots left`,
          to: '/recreation',
        });
      }
    });

    db.events.forEach((ev) => {
      if (
        ev.title.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q)
      ) {
        items.push({
          id: ev.id,
          category: 'Events & News',
          title: ev.title,
          subtitle: `${ev.category} · ${ev.date} · ${ev.location}`,
          to: '/events',
        });
      }
    });

    db.alerts
      .filter((a) => a.status === 'Published')
      .forEach((al) => {
        if (
          al.title.toLowerCase().includes(q) ||
          al.category.toLowerCase().includes(q) ||
          al.affectedRouteName.toLowerCase().includes(q)
        ) {
          items.push({
            id: al.id,
            category: 'Service Alerts',
            title: al.title,
            subtitle: `${al.category} · ${al.severity} · ${al.affectedRouteName}`,
            to: '/ferries?tab=alerts',
          });
        }
      });

    return items.slice(0, 20);
  }, [query, db]);

  const grouped = useMemo(() => {
    const map = new Map();
    results.forEach((item) => {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    });
    return Array.from(map.entries());
  }, [results]);

  if (!searchModalOpen) return null;

  const categoryIcon = (cat) => {
    switch (cat) {
      case 'Ferry Routes':
        return <Compass className="w-4 h-4 text-[#2684B8]" />;
      case 'Ferry Schedules':
        return <Ship className="w-4 h-4 text-[#164E73]" />;
      case 'Parks & Trails':
        return <TreePine className="w-4 h-4 text-[#16865C]" />;
      case 'Recreation':
        return <MapPin className="w-4 h-4 text-[#13A89E]" />;
      case 'Events & News':
        return <Calendar className="w-4 h-4 text-[#2684B8]" />;
      default:
        return <Bell className="w-4 h-4 text-[#D99A28]" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#12304A]/50 pt-16 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Global Portal Search"
    >
      <div className="civic-card w-full max-w-2xl rounded-lg bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200">
          <Search className="w-5 h-5 text-[#657483] shrink-0" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full text-sm text-[#1B2935] placeholder:text-[#657483] focus:outline-none bg-transparent"
            aria-label={t.searchPlaceholder}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-medium text-[#657483] hover:text-[#1B2935] px-2 py-1 rounded hover:bg-slate-100 whitespace-nowrap"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchModalOpen(false)}
            aria-label="Close search"
            className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4">
          {!query.trim() ? (
            <div>
              <p className="text-xs font-semibold text-[#657483] mb-3">Quick Search Suggestions</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQuery(s)}
                    className="px-3 py-1.5 text-xs font-medium bg-[#F5F7FA] text-[#12304A] border border-slate-200 rounded hover:border-[#2684B8] hover:bg-white transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-xs text-[#657483]">
                Search across ferry routes, live sailings, Toronto Island parks, recreation programs, events, and service alerts.
              </p>
            </div>
          ) : grouped.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#1B2935]">No results matched “{query}”</p>
              <p className="mt-1 text-xs text-[#657483]">
                Try searching for a terminal name, ferry vessel, park facility, or alert type.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {grouped.map(([category, items]) => (
                <div key={category}>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#657483] mb-2">
                    {categoryIcon(category)}
                    <span>{category}</span>
                    <span className="font-mono">({items.length})</span>
                  </div>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-md">
                    {items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSearchModalOpen(false);
                          navigate(item.to);
                        }}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-[#F5F7FA] flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#1B2935] truncate">{item.title}</div>
                          <div className="text-xs text-[#657483] truncate">{item.subtitle}</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#657483] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
