import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Accessibility, Clock, Heart, MapPin, Search, Ship, TreePine, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { formatTextTimes12h } from '../../utils/formatters';

export const ParksPage = () => {
  const { db, toggleFavouritePark } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialParkId = searchParams.get('park');
  const [searchTerm, setSearchTerm] = useState('');
  const [facilityFilter, setFacilityFilter] = useState('all');
  const [onlyFavourites, setOnlyFavourites] = useState(false);
  const [selectedPark, setSelectedPark] = useState(
    () => db.parks.find((p) => p.id === initialParkId) || null
  );

  const allFacilities = useMemo(() => {
    const set = new Set();
    db.parks.forEach((p) => p.facilities.forEach((f) => set.add(f)));
    return Array.from(set).sort();
  }, [db.parks]);

  const filteredParks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return db.parks.filter((p) => {
      if (onlyFavourites && !db.favouriteParkIds.includes(p.id)) return false;
      if (facilityFilter !== 'all' && !p.facilities.includes(facilityFilter)) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.location.toLowerCase().includes(q) &&
        !p.activities.some((a) => a.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [db.parks, db.favouriteParkIds, searchTerm, facilityFilter, onlyFavourites]);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div>
          <div className="text-xs font-semibold text-[#164E73]">Toronto Parks, Forestry &amp; Recreation</div>
          <h1 className="mt-1 text-3xl font-bold text-[#12304A]">Waterfront Parks &amp; Island Trails</h1>
          <p className="mt-1 text-sm text-[#657483] max-w-2xl">
            Explore Island beaches, accessible boardwalks, picnic facilities, and waterfront promenades connected by municipal ferry routes.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-6 civic-card bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#657483] absolute left-3 top-2.5" aria-hidden="true" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search park name, location, or activity..."
              aria-label="Search parks and trails"
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F5F7FA] border border-slate-300 rounded-md"
            />
          </div>

          <select
            value={facilityFilter}
            onChange={(e) => setFacilityFilter(e.target.value)}
            aria-label="Filter by facility"
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
          >
            <option value="all">All Facilities</option>
            {allFacilities.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyFavourites((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border transition-colors ${
              onlyFavourites
                ? 'bg-[#D94848] text-white border-[#D94848]'
                : 'bg-white text-[#12304A] border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Favourites ({db.favouriteParkIds.length})</span>
          </button>
        </div>

        {/* Park Grid */}
        {filteredParks.length === 0 ? (
          <div className="mt-8 civic-card bg-white border border-slate-200 rounded-lg py-12 text-center">
            <p className="text-sm font-semibold text-[#1B2935]">No parks matched your selected filters.</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setFacilityFilter('all');
                setOnlyFavourites(false);
              }}
              className="mt-3 px-4 py-1.5 text-xs font-semibold text-white bg-[#12304A] rounded"
            >
              Reset Park Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredParks.map((park) => {
              const isFav = db.favouriteParkIds.includes(park.id);
              return (
                <article
                  key={park.id}
                  className="civic-card bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-48 bg-[#F5F7FA] overflow-hidden">
                      {park.imageUrl ? (
                        <img
                          src={park.imageUrl}
                          alt={park.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#164E73]/10 text-[#12304A]">
                          <TreePine className="w-10 h-10 mb-2" aria-hidden="true" />
                          <span className="text-xs font-semibold">{park.nearestTerminal}</span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleFavouritePark(park.id)}
                        aria-label={isFav ? `Remove ${park.name} from favourites` : `Save ${park.name} to favourites`}
                        className={`absolute top-3 right-3 p-2 rounded-md border transition-colors ${
                          isFav
                            ? 'bg-[#D94848] text-white border-[#D94848]'
                            : 'bg-white/95 text-[#12304A] border-slate-200 hover:bg-white'
                        }`}
                      >
                        <Heart className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <div className="p-5">
                      <div className="text-xs text-[#657483] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#13A89E]" aria-hidden="true" />
                        <span>{park.location}</span>
                      </div>
                      <h2 className="mt-1.5 text-lg font-bold text-[#12304A] leading-snug">{park.name}</h2>
                      <p className="mt-2 text-sm text-[#657483] leading-relaxed">{park.description}</p>
                      <div className="mt-3 text-xs text-[#1B2935]">
                        <span className="font-semibold">Facilities: </span>
                        <span className="text-[#657483]">{park.facilities.slice(0, 4).join(' · ')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-slate-100 bg-[#F5F7FA] flex items-center justify-between gap-2">
                    <span className="text-xs text-[#657483] truncate">{park.nearestTerminal}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedPark(park)}
                      className="text-xs font-semibold text-[#12304A] hover:text-[#2684B8] whitespace-nowrap"
                    >
                      Park Details →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Park Detail Modal */}
      {selectedPark && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#12304A]/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="civic-card bg-white rounded-lg border border-slate-200 max-w-xl w-full overflow-hidden shadow-xl max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F5F7FA]">
              <h2 className="text-lg font-bold text-[#12304A]">{selectedPark.name}</h2>
              <button
                type="button"
                onClick={() => setSelectedPark(null)}
                aria-label="Close park details"
                className="p-1.5 rounded text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-sm">
              <p className="text-[#1B2935] leading-relaxed">{selectedPark.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#F5F7FA] p-3.5 rounded-md border border-slate-200">
                <div>
                  <div className="font-semibold text-[#12304A] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#2684B8]" />
                    <span>Opening Hours</span>
                  </div>
                  <p className="mt-1 text-[#657483]">{formatTextTimes12h(selectedPark.openingHours)}</p>
                </div>
                <div>
                  <div className="font-semibold text-[#12304A] flex items-center gap-1">
                    <Ship className="w-3.5 h-3.5 text-[#13A89E]" />
                    <span>Nearest Ferry Dock</span>
                  </div>
                  <p className="mt-1 text-[#657483]">{selectedPark.nearestTerminal}</p>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-[#12304A] flex items-center gap-1.5">
                  <Accessibility className="w-4 h-4 text-[#2684B8]" />
                  <span>Accessibility Information</span>
                </div>
                <p className="mt-1 text-xs text-[#657483]">{selectedPark.accessibilityInfo}</p>
              </div>

              <div>
                <div className="text-xs font-semibold text-[#12304A]">Available Facilities &amp; Activities</div>
                <p className="mt-1 text-xs text-[#657483]">
                  {selectedPark.facilities.join(' · ')} / {selectedPark.activities.join(' · ')}
                </p>
              </div>

              {selectedPark.notices && (
                <div className="p-3 rounded bg-[#D99A28]/10 border border-[#D99A28]/30 text-xs text-[#1B2935]">
                  <strong>Current Park Notice:</strong> {formatTextTimes12h(selectedPark.notices)}
                </div>
              )}
            </div>
            <div className="px-6 py-3 border-t border-slate-200 bg-[#F5F7FA] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedPark(null)}
                className="px-4 py-2 text-xs font-medium border border-slate-300 rounded-md bg-white"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedPark(null);
                  navigate('/book');
                }}
                className="px-4 py-2 text-xs font-semibold bg-[#12304A] text-white rounded-md hover:bg-[#164E73]"
              >
                Book Ferry to Terminal
              </button>
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
};
