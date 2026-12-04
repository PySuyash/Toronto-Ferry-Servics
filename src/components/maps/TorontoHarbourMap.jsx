import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Accessibility, Clock, Compass, MapPin, Navigation, RefreshCw, Ship } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusLabel } from '../common/StatusLabel';

export const TorontoHarbourMap = ({ initialRouteId }) => {
  const { db, triggerLiveTick } = useApp();
  const navigate = useNavigate();

  const [selectedRouteId, setSelectedRouteId] = useState(initialRouteId || db.routes[0]?.id || '');
  const [selectedTerminalId, setSelectedTerminalId] = useState('term-jlft');

  const selectedRoute = useMemo(
    () => db.routes.find((r) => r.id === selectedRouteId) || db.routes[0],
    [db.routes, selectedRouteId]
  );

  const selectedTerminal = useMemo(
    () => db.terminals.find((t) => t.id === selectedTerminalId) || db.terminals[0],
    [db.terminals, selectedTerminalId]
  );

  const getTerminalCoords = (id) => {
    const found = db.terminals.find((t) => t.id === id);
    return found ? { x: found.x, y: found.y } : { x: 400, y: 100 };
  };

  const activeVesselsOnMap = useMemo(() => {
    return db.ferries
      .filter((f) => f.status === 'Active' || f.status === 'Docked')
      .map((ferry) => {
        const route = db.routes.find((r) => r.id === ferry.assignedRouteId);
        if (!route) return null;
        const p1 = getTerminalCoords(route.originId);
        const p2 = getTerminalCoords(route.destinationId);
        const ratio = ferry.status === 'Docked' ? 0.08 : ferry.progressPercent / 100;
        const x = p1.x + (p2.x - p1.x) * ratio;
        const y = p1.y + (p2.y - p1.y) * ratio;
        return { ferry, route, x, y };
      })
      .filter(Boolean);
  }, [db.ferries, db.routes, db.terminals]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 civic-card bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-[#F5F7FA]">
          <div>
            <h3 className="text-sm font-semibold text-[#12304A]">
              Toronto Inner Harbour &amp; Islands Route Map
            </h3>
            <p className="text-xs text-[#657483]">
              Click any terminal marker or route line to inspect status, facilities, and crossing times (Simulated Demo).
            </p>
          </div>
          <button
            type="button"
            onClick={() => triggerLiveTick(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#12304A] bg-white border border-slate-300 rounded hover:bg-slate-50"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Step Vessel Positions</span>
          </button>
        </div>

        <div className="p-4 bg-[#E7F1F8]">
          <svg
            viewBox="0 0 800 440"
            className="w-full h-auto rounded border border-slate-200 bg-[#D7EAF6]"
            role="img"
            aria-label="Interactive map of Toronto Harbour ferry terminals and routes"
          >
            <defs>
              <pattern id="harbour-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#2684B8" strokeOpacity="0.08" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="800" height="440" fill="url(#harbour-grid)" />

            <path
              d="M 0 0 L 800 0 L 800 92 C 670 104, 560 78, 440 88 C 330 96, 180 76, 0 98 Z"
              fill="#EDF1F5"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <text x="28" y="34" fill="#12304A" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              TORONTO WATERFRONT (QUEENS QUAY)
            </text>
            <text x="28" y="54" fill="#657483" fontSize="11">
              Union Station TTC · Harbourfront Promenade
            </text>

            <text x="580" y="420" fill="#164E73" fillOpacity="0.55" fontSize="12" fontWeight="600">
              LAKE ONTARIO
            </text>

            <path
              d="M 85 270 C 120 245, 195 255, 240 292 C 265 316, 235 375, 165 385 C 110 388, 72 340, 85 270 Z"
              fill="#CFE6D2"
              stroke="#5A9A68"
              strokeWidth="1.5"
            />
            <text x="115" y="342" fill="#1B4332" fontSize="11" fontWeight="600">
              Hanlan&apos;s Point Dunes
            </text>

            <path
              d="M 275 305 C 335 280, 480 285, 535 322 C 555 348, 515 388, 410 392 C 325 394, 265 360, 275 305 Z"
              fill="#C7E2CB"
              stroke="#5A9A68"
              strokeWidth="1.5"
            />
            <text x="355" y="366" fill="#1B4332" fontSize="11" fontWeight="600">
              Centre Island Parklands
            </text>

            <path
              d="M 565 232 C 625 215, 705 224, 728 265 C 736 298, 690 326, 625 318 C 578 310, 545 268, 565 232 Z"
              fill="#CFE6D2"
              stroke="#5A9A68"
              strokeWidth="1.5"
            />
            <text x="598" y="286" fill="#1B4332" fontSize="11" fontWeight="600">
              Ward&apos;s Island
            </text>

            {db.routes.map((route) => {
              const p1 = getTerminalCoords(route.originId);
              const p2 = getTerminalCoords(route.destinationId);
              const isSelected = selectedRoute?.id === route.id;
              const strokeColor =
                route.status === 'Suspended'
                  ? '#D94848'
                  : route.status === 'Reduced'
                  ? '#D99A28'
                  : isSelected
                  ? '#12304A'
                  : '#2684B8';

              return (
                <g
                  key={route.id}
                  onClick={() => setSelectedRouteId(route.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Select route ${route.originName} to ${route.destinationName}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedRouteId(route.id);
                    }
                  }}
                >
                  <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="transparent" strokeWidth="18" />
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={strokeColor}
                    strokeWidth={isSelected ? 4 : 2.5}
                    strokeDasharray={route.status === 'Active' ? (isSelected ? 'none' : '6 4') : '4 4'}
                  />
                  <rect
                    x={(p1.x + p2.x) / 2 - 30}
                    y={(p1.y + p2.y) / 2 - 11}
                    width="60"
                    height="20"
                    rx="4"
                    fill={isSelected ? '#12304A' : '#FFFFFF'}
                    stroke={strokeColor}
                    strokeWidth="1"
                  />
                  <text
                    x={(p1.x + p2.x) / 2}
                    y={(p1.y + p2.y) / 2 + 3}
                    textAnchor="middle"
                    fill={isSelected ? '#FFFFFF' : '#12304A'}
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {route.durationMinutes}m
                  </text>
                </g>
              );
            })}

            {activeVesselsOnMap.map(({ ferry, route, x, y }) => {
              const isHighlighted = selectedRoute?.id === route.id;
              return (
                <g
                  key={ferry.id}
                  transform={`translate(${x}, ${y})`}
                  onClick={() => setSelectedRouteId(route.id)}
                  className="cursor-pointer"
                >
                  <circle
                    r={isHighlighted ? 11 : 9}
                    fill={ferry.status === 'Active' ? '#13A89E' : '#657483'}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <title>{`${ferry.name} (${ferry.status}) — ${route.code}`}</title>
                  <text
                    y="-14"
                    textAnchor="middle"
                    fill="#12304A"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="Public Sans, sans-serif"
                  >
                    {ferry.name.replace('MV ', '').replace('PS ', '')}
                  </text>
                </g>
              );
            })}

            {db.terminals.map((term) => {
              const isSelected = selectedTerminal?.id === term.id;
              return (
                <g
                  key={term.id}
                  transform={`translate(${term.x}, ${term.y})`}
                  onClick={() => setSelectedTerminalId(term.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect terminal ${term.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedTerminalId(term.id);
                    }
                  }}
                >
                  <circle
                    r={isSelected ? 11 : 8}
                    fill="#12304A"
                    stroke={isSelected ? '#13A89E' : '#FFFFFF'}
                    strokeWidth={isSelected ? 3 : 2}
                  />
                  <rect
                    x="-54"
                    y={term.y < 140 ? -32 : 14}
                    width="108"
                    height="20"
                    rx="4"
                    fill="#FFFFFF"
                    stroke={isSelected ? '#12304A' : '#CBD5E1'}
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y={term.y < 140 ? -18 : 28}
                    textAnchor="middle"
                    fill="#12304A"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {term.code} · {term.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-3 flex flex-wrap items-center gap-5 text-xs text-[#1B2935]">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#12304A] inline-block" />
              <span>Ferry Terminal</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#13A89E] inline-block" />
              <span>Simulated Operating Ferry</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-0.5 bg-[#2684B8] inline-block" />
              <span>Active Route</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-0.5 bg-[#D99A28] inline-block" />
              <span>Reduced Service</span>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 space-y-4">
        {selectedRoute && (
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-[#2684B8]">{selectedRoute.code}</span>
              <StatusLabel status={selectedRoute.status} />
            </div>
            <h4 className="mt-2 text-base font-bold text-[#12304A]">
              {selectedRoute.originName} → {selectedRoute.destinationName}
            </h4>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs border-t border-slate-100 pt-3">
              <div>
                <div className="text-[#657483] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Crossing Time</span>
                </div>
                <div className="mt-0.5 font-semibold font-mono text-[#1B2935]">
                  {selectedRoute.durationMinutes} min
                </div>
              </div>
              <div>
                <div className="text-[#657483] flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Distance</span>
                </div>
                <div className="mt-0.5 font-semibold font-mono text-[#1B2935]">
                  {selectedRoute.distanceKm} km
                </div>
              </div>
              <div>
                <div className="text-[#657483]">Adult Fare</div>
                <div className="mt-0.5 font-semibold font-mono text-[#1B2935]">
                  ${selectedRoute.fareAdult.toFixed(2)} CAD
                </div>
              </div>
              <div>
                <div className="text-[#657483]">Frequency</div>
                <div className="mt-0.5 font-semibold font-mono text-[#1B2935]">
                  Every {selectedRoute.frequencyMinutes}m
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100">
              <div className="text-xs font-semibold text-[#657483] mb-1.5">Assigned Fleet</div>
              <div className="space-y-1.5">
                {db.ferries
                  .filter((f) => selectedRoute.assignedFerryIds.includes(f.id))
                  .map((f) => (
                    <div key={f.id} className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#1B2935] flex items-center gap-1.5">
                        <Ship className="w-3.5 h-3.5 text-[#164E73]" aria-hidden="true" />
                        {f.name}
                      </span>
                      <span className="font-mono text-[#657483]">{f.capacity} cap</span>
                    </div>
                  ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate(`/book?route=${selectedRoute.id}`)}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#12304A] hover:bg-[#164E73] rounded-md transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Book Crossing on {selectedRoute.code}</span>
            </button>
          </div>
        )}

        {selectedTerminal && (
          <div className="civic-card bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#13A89E]">
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>Selected Terminal ({selectedTerminal.code})</span>
            </div>
            <h4 className="mt-1 text-base font-bold text-[#12304A]">{selectedTerminal.name}</h4>
            <p className="mt-1 text-xs text-[#657483]">{selectedTerminal.address}</p>
            <p className="mt-2.5 text-xs text-[#1B2935] leading-relaxed">{selectedTerminal.description}</p>

            <div className="mt-3 pt-3 border-t border-slate-100">
              <div className="text-xs font-semibold text-[#12304A] flex items-center gap-1.5">
                <Accessibility className="w-3.5 h-3.5 text-[#2684B8]" aria-hidden="true" />
                <span>Accessibility</span>
              </div>
              <p className="mt-1 text-xs text-[#657483]">{selectedTerminal.accessibility}</p>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100">
              <div className="text-xs font-semibold text-[#12304A] mb-1.5">Terminal Facilities</div>
              <p className="text-xs text-[#657483]">{selectedTerminal.facilities.join(' · ')}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
