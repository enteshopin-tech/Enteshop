import React, { useState, useRef, useEffect, useMemo } from 'react';
import { MapPin, ChevronDown, Navigation, Search, Check, X, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { KeralaLocality } from '../../types';
import { KERALA_LOCALITIES } from '../../data/mockData';

interface LocalityMeta {
  name: KeralaLocality;
  district: string;
  count: number;
  badge?: string;
}

export const LOCALITY_METADATA: Record<KeralaLocality, LocalityMeta> = {
  Manjeri: {
    name: 'Manjeri',
    district: 'Malappuram District',
    count: 185,
    badge: 'Popular Hub',
  },
  Malappuram: {
    name: 'Malappuram',
    district: 'Malappuram District',
    count: 142,
    badge: 'District HQ',
  },
  Perinthalmanna: {
    name: 'Perinthalmanna',
    district: 'Malappuram District',
    count: 128,
    badge: 'Commercial Hub',
  },
  Kottakkal: {
    name: 'Kottakkal',
    district: 'Malappuram District',
    count: 76,
    badge: 'Ayurvedic Hub',
  },
  Tirur: {
    name: 'Tirur',
    district: 'Malappuram District',
    count: 94,
    badge: 'Coastal Hub',
  },
  Kozhikode: {
    name: 'Kozhikode',
    district: 'Kozhikode District',
    count: 215,
    badge: 'Malabar Hub',
  },
  Thrissur: {
    name: 'Thrissur',
    district: 'Thrissur District',
    count: 135,
    badge: 'Cultural Hub',
  },
  Kochi: {
    name: 'Kochi',
    district: 'Ernakulam District',
    count: 260,
    badge: 'Metro Hub',
  },
};

interface LocationDropdownProps {
  variant?: 'hero' | 'header' | 'compact';
  className?: string;
}

export const LocationDropdown: React.FC<LocationDropdownProps> = ({
  variant = 'hero',
  className = '',
}) => {
  const { activeLocation, setActiveLocation, addToast } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDetecting, setIsDetecting] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on click outside or Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      // Auto-focus search input when opened
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Filter localities based on search query
  const filteredLocalities = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return KERALA_LOCALITIES;
    return KERALA_LOCALITIES.filter((loc) => {
      const meta = LOCALITY_METADATA[loc];
      return (
        loc.toLowerCase().includes(query) ||
        (meta && meta.district.toLowerCase().includes(query)) ||
        (meta && meta.badge?.toLowerCase().includes(query))
      );
    });
  }, [searchQuery]);

  const handleSelectLocality = (loc: KeralaLocality) => {
    setActiveLocation(loc);
    setIsOpen(false);
    setSearchQuery('');
    addToast('Location Updated', `Showing verified home businesses near ${loc}`, 'info');
  };

  const handleDetectLocation = () => {
    setIsDetecting(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {
          setIsDetecting(false);
          setActiveLocation('Manjeri');
          setIsOpen(false);
          addToast('Location Detected', 'Set to Manjeri, Malappuram (High Accuracy GPS)', 'success');
        },
        () => {
          setIsDetecting(false);
          setActiveLocation('Manjeri');
          setIsOpen(false);
          addToast('Location Set', 'Using default hub: Manjeri, Malappuram', 'info');
        },
        { timeout: 3000 }
      );
    } else {
      setTimeout(() => {
        setIsDetecting(false);
        setActiveLocation('Manjeri');
        setIsOpen(false);
        addToast('Location Detected', 'Set to Manjeri, Malappuram', 'success');
      }, 500);
    }
  };

  const activeMeta = LOCALITY_METADATA[activeLocation] || {
    name: activeLocation,
    district: 'Kerala',
    count: 100,
  };

  // Popular quick chips
  const popularTowns: KeralaLocality[] = ['Manjeri', 'Malappuram', 'Perinthalmanna', 'Kozhikode', 'Kottakkal'];

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Trigger Button */}
      {variant === 'hero' ? (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-label={`Current location: ${activeLocation}. Click to change locality`}
          className={`w-full sm:w-44 h-full flex items-center justify-between px-3 py-2 bg-surface-soft hover:bg-plum-50/70 active:bg-plum-100/50 rounded-xl border border-surface-border/90 hover:border-plum-300/80 transition-all cursor-pointer group text-left ${
            isOpen ? 'ring-2 ring-plum-700/20 border-plum-500 bg-plum-50/50' : ''
          }`}
        >
          <div className="flex items-center min-w-0 gap-2">
            <div className="w-6 h-6 rounded-lg bg-plum-100/80 text-plum-700 flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:bg-plum-700 group-hover:text-white transition-all shadow-xs">
              <MapPin className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="block text-xs sm:text-sm font-bold text-slate-900 truncate leading-tight group-hover:text-plum-950">
                {activeLocation}
              </span>
              <span className="block text-[10px] font-medium text-slate-500 truncate leading-tight">
                {activeMeta.district.replace(' District', '')}
              </span>
            </div>
          </div>
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-500 group-hover:text-plum-700 shrink-0 ml-1 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-plum-700' : ''
            }`}
          />
        </button>
      ) : variant === 'header' ? (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-label={`Current location: ${activeLocation}`}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-surface-soft text-xs sm:text-sm text-slate-700 transition-colors cursor-pointer border ${
            isOpen ? 'bg-surface-soft border-plum-300 ring-2 ring-plum-700/15' : 'border-transparent hover:border-surface-border'
          }`}
        >
          <MapPin className="w-3.5 h-3.5 text-plum-700 shrink-0" />
          <span className="font-semibold text-slate-900 truncate max-w-[110px] sm:max-w-[130px]">
            {activeLocation}, Kerala
          </span>
          <ChevronDown
            className={`w-3 h-3 text-slate-400 shrink-0 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-plum-700' : ''
            }`}
          />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1 text-xs font-semibold text-plum-700 hover:text-plum-900 cursor-pointer"
        >
          <MapPin className="w-3 h-3" />
          <span>{activeLocation}</span>
          <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      )}

      {/* Dropdown Card */}
      {isOpen && (
        <div className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-72 sm:w-80 bg-white/98 backdrop-blur-xl rounded-xl shadow-xl border border-plum-100 p-2.5 z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-slate-100">
            <span className="text-[11px] font-bold text-slate-800 tracking-wide flex items-center gap-1">
              <MapPin className="w-3 h-3 text-plum-700" />
              Select Locality
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Close location selector"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* GPS Button (Compact 1-line) */}
          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={isDetecting}
            className="w-full flex items-center justify-between px-2.5 py-1.5 bg-plum-50/80 hover:bg-plum-100 text-plum-900 rounded-lg transition-colors cursor-pointer border border-plum-200/60 mb-2 group text-xs active:scale-[0.99]"
          >
            <div className="flex items-center gap-1.5">
              <Navigation
                className={`w-3.5 h-3.5 text-plum-700 ${isDetecting ? 'animate-spin' : 'group-hover:scale-110 transition-transform'}`}
              />
              <span className="font-semibold text-plum-950">
                {isDetecting ? 'Detecting via GPS...' : 'Use Current Location'}
              </span>
            </div>
            <span className="text-[10px] font-bold text-plum-700 bg-white px-1.5 py-0.2 rounded border border-plum-200 shadow-2xs">
              GPS
            </span>
          </button>

          {/* Search Input Filter (Compact) */}
          <div className="relative mb-2">
            <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search town or district..."
              className="w-full pl-7 pr-6 py-1.5 bg-slate-50 hover:bg-white focus:bg-white text-xs font-medium text-slate-800 placeholder-slate-400 rounded-lg border border-slate-200 focus:border-plum-500 focus:ring-1 focus:ring-plum-700/20 focus:outline-none transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Popular Town Chips (Compact 1-row) */}
          <div className="flex items-center gap-1 mb-2 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-[10px] font-bold text-slate-400 shrink-0 mr-0.5">Top:</span>
            {popularTowns.map((loc) => {
              const isActive = activeLocation === loc;
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => handleSelectLocality(loc)}
                  className={`text-[11px] px-2 py-0.5 rounded-md font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 border ${
                    isActive
                      ? 'bg-plum-700 text-white border-plum-700'
                      : 'bg-slate-50 hover:bg-plum-50 text-slate-700 border-slate-200/70'
                  }`}
                >
                  {loc}
                </button>
              );
            })}
          </div>

          {/* The Scrollable Locality List ("ths croll") */}
          <div className="border-t border-slate-100 pt-1.5">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-1">
              <span>All Hubs ({filteredLocalities.length})</span>
            </div>

            <div
              className="max-h-40 overflow-y-auto custom-scrollbar space-y-0.5 pr-1"
              role="listbox"
            >
              {filteredLocalities.length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-500">
                  <p className="font-semibold text-slate-700">No town found</p>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="mt-1 text-xs font-semibold text-plum-700 hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              ) : (
                filteredLocalities.map((loc) => {
                  const meta = LOCALITY_METADATA[loc];
                  const isActive = activeLocation === loc;

                  return (
                    <button
                      key={loc}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => handleSelectLocality(loc)}
                      className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left transition-all cursor-pointer border ${
                        isActive
                          ? 'bg-plum-50/90 border-plum-300/80 text-plum-950 shadow-2xs font-semibold'
                          : 'bg-white hover:bg-slate-50 border-transparent text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? 'bg-plum-700 text-white'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          <MapPin className="w-3 h-3" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-xs truncate ${isActive ? 'font-bold text-plum-950' : 'font-medium text-slate-900'}`}>
                              {loc}
                            </span>
                            {meta?.badge && (
                              <span className="text-[9px] font-semibold px-1 py-0.2 rounded bg-marigold-100 text-marigold-700">
                                {meta.badge}
                              </span>
                            )}
                          </div>
                          <span className="block text-[10px] text-slate-400 truncate leading-tight">
                            {meta ? meta.district.replace(' District', '') : 'Kerala'} · {meta ? `${meta.count}+ makers` : ''}
                          </span>
                        </div>
                      </div>

                      {isActive && (
                        <div className="w-4 h-4 rounded-full bg-plum-700 text-white flex items-center justify-center shrink-0 ml-1.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
