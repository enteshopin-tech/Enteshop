import React, { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  SlidersHorizontal,
  Grid,
  List,
  Map as MapIcon,
  X,
  Star,
  MapPin,
  Sparkles,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BusinessCard } from '../components/cards/BusinessCard';
import { EmptyState } from '../components/common/EmptyState';
import { CategoryDropdown } from '../components/common/CategoryDropdown';
import { filterBusinesses } from '../utils/filterLogic';
import { KERALA_LOCALITIES } from '../data/mockData';
import { KeralaLocality } from '../types';

export const ExplorePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    businesses,
    products,
    activeLocation,
    setActiveLocation,
    categories,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();

  // Local filter states
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [maxDistance, setMaxDistance] = useState<number>(50);
  const [minRating, setMinRating] = useState<number>(0);
  const [openNowOnly, setOpenNowOnly] = useState<boolean>(false);
  const [featuredOnly, setFeaturedOnly] = useState<boolean>(
    searchParams.get('filter') === 'featured'
  );
  const [sortBy, setSortBy] = useState<'relevance' | 'nearest' | 'rating' | 'newest'>(
    (searchParams.get('sort') as any) || 'relevance'
  );
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isMapViewOpen, setIsMapViewOpen] = useState(false);

  // Sync category and search query from URL if present
  React.useEffect(() => {
    const urlCat = searchParams.get('category');
    if (urlCat) {
      setSelectedCategory(urlCat);
    }
    const urlSearch = searchParams.get('search');
    if (urlSearch) {
      setSearchQuery(urlSearch);
    }
  }, [searchParams]);

  React.useEffect(() => {
    setSelectedSubcategory('all');
  }, [selectedCategory]);

  // Available subcategories based on selected category
  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);
  const subcategoriesList = activeCategoryObj ? activeCategoryObj.subcategories : [];

  // Filtered results
  const filteredBusinesses = useMemo(() => {
    return filterBusinesses(
      businesses,
      {
        searchQuery,
        category: selectedCategory,
        subcategory: selectedSubcategory,
        locality: activeLocation,
        maxDistance,
        minRating,
        openNowOnly,
        featuredOnly,
        sortBy,
      },
      products
    );
  }, [
    businesses,
    products,
    searchQuery,
    selectedCategory,
    selectedSubcategory,
    activeLocation,
    maxDistance,
    minRating,
    openNowOnly,
    featuredOnly,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedSubcategory('all');
    setMaxDistance(50);
    setMinRating(0);
    setOpenNowOnly(false);
    setFeaturedOnly(false);
    setSortBy('relevance');
    setSearchParams({});
  };

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedSubcategory !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (openNowOnly ? 1 : 0) +
    (featuredOnly ? 1 : 0) +
    (maxDistance < 50 ? 1 : 0);

  const FilterContent = (
    <div className="space-y-6">
      {/* Category selector */}
      <div>
        <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 font-heading">
          Category
        </label>
        <CategoryDropdown variant="filter" />
      </div>

      {/* Subcategory if applicable */}
      {subcategoriesList.length > 0 && (
        <div>
          <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 font-heading">
            Sub-Category
          </label>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedSubcategory('all')}
              className={`text-xs px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                selectedSubcategory === 'all'
                  ? 'bg-plum-700 text-white border-plum-700 font-semibold'
                  : 'bg-white text-slate-600 border-surface-border hover:bg-surface-soft'
              }`}
            >
              All
            </button>
            {subcategoriesList.map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubcategory(sub)}
                className={`text-xs px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                  selectedSubcategory === sub
                    ? 'bg-plum-700 text-white border-plum-700 font-semibold'
                    : 'bg-white text-slate-600 border-surface-border hover:bg-surface-soft'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Distance Slider */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold text-slate-900 uppercase tracking-wider font-heading">
            Distance Radius
          </label>
          <span className="text-xs font-semibold text-plum-700 tabular-nums">
            Within {maxDistance} km
          </span>
        </div>
        <input
          type="range"
          min="1"
          max="50"
          value={maxDistance}
          onChange={(e) => setMaxDistance(Number(e.target.value))}
          className="w-full accent-plum-700 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-400 mt-1">
          <span>1 km</span>
          <span>25 km</span>
          <span>50+ km</span>
        </div>
      </div>

      {/* Rating Filter */}
      <div>
        <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 font-heading">
          Customer Rating
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { label: 'Any', value: 0 },
            { label: '4.0+ ★', value: 4.0 },
            { label: '4.8+ ★', value: 4.8 },
          ].map((r) => (
            <button
              key={r.value}
              onClick={() => setMinRating(r.value)}
              className={`py-1.5 text-xs rounded-xl border text-center transition-colors cursor-pointer ${
                minRating === r.value
                  ? 'bg-plum-700 text-white border-plum-700 font-semibold'
                  : 'bg-white text-slate-700 border-surface-border hover:bg-surface-soft'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toggle Switches */}
      <div className="space-y-3 pt-2 border-t border-surface-border">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-medium text-slate-800 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            Open Now Only
          </span>
          <input
            type="checkbox"
            checked={openNowOnly}
            onChange={(e) => setOpenNowOnly(e.target.checked)}
            className="w-4 h-4 accent-plum-700 rounded cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-medium text-slate-800 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-marigold-500 fill-marigold-500" />
            Featured Listings
          </span>
          <input
            type="checkbox"
            checked={featuredOnly}
            onChange={(e) => setFeaturedOnly(e.target.checked)}
            className="w-4 h-4 accent-plum-700 rounded cursor-pointer"
          />
        </label>
      </div>

      {/* Reset button */}
      {activeFilterCount > 0 && (
        <button
          onClick={resetFilters}
          className="w-full py-2 px-3 rounded-xl border border-plum-200 text-plum-700 hover:bg-plum-50 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset All Filters</span>
        </button>
      )}
    </div>
  );

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-white py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back navigation */}
        <div className="mb-4">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 hover:text-plum-900 font-medium text-xs rounded-xl border border-slate-200 transition-all shadow-2xs cursor-pointer group"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:text-plum-700 transition-transform group-hover:-translate-x-0.5" />
            <span>Back</span>
          </button>
        </div>

        {/* Top Header Row with Location and Keyword pill */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-surface-border mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-medium text-plum-700">
                Kerala Women Entrepreneur Directory
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-xs font-medium text-slate-500">
                {activeLocation}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
              {searchQuery ? `Results for "${searchQuery}"` : 'Discover Home Businesses'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Showing <strong className="text-slate-900 tabular-nums">{filteredBusinesses.length}</strong> verified women-led enterprises
            </p>
          </div>

          {/* Action Tools: Sort, View Toggle, Map & Mobile Filter Button */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Mobile Filter Trigger */}
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-soft border border-surface-border text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-plum-700" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-plum-700 text-white text-[10px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-surface-soft border border-surface-border rounded-xl px-2.5 py-1.5">
              <span className="text-xs text-slate-500 hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                aria-label="Sort businesses"
              >
                <option value="relevance">Relevance</option>
                <option value="nearest">Nearest First</option>
                <option value="rating">Top Rated (★)</option>
                <option value="newest">Newest Listed</option>
              </select>
            </div>

            {/* Map Toggle Button */}
            <button
              onClick={() => setIsMapViewOpen(!isMapViewOpen)}
              className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isMapViewOpen
                  ? 'bg-plum-700 text-white border-plum-700 shadow-sm'
                  : 'bg-white text-slate-700 border-surface-border hover:bg-surface-soft'
              }`}
              aria-label="Toggle map view"
            >
              <MapIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Map</span>
            </button>

            {/* Grid / List Toggle */}
            <div className="hidden sm:flex items-center bg-surface-soft border border-surface-border rounded-xl p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-plum-900 shadow-xs'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
                aria-label="Grid view"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white text-plum-900 shadow-xs'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Map View Drawer / Panel when toggled */}
        {isMapViewOpen && (
          <div className="mb-8 rounded-3xl overflow-hidden border border-surface-border bg-slate-900 text-white relative shadow-soft">
            <div className="h-64 sm:h-80 w-full relative bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] bg-slate-900 flex items-center justify-center p-6 text-center">
              {/* Simulated Map Pins for Kerala Hubs */}
              <div className="absolute inset-0 opacity-40 bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80')` }} />
              <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs" />

              <div className="relative z-10 max-w-lg">
                <MapPin className="w-8 h-8 text-marigold-400 mx-auto mb-2 animate-bounce" />
                <h3 className="text-lg font-bold font-heading mb-1">
                  Interactive Map of {activeLocation} & Malappuram Region
                </h3>
                <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                  Showing locations for {filteredBusinesses.length} verified home entrepreneurs. Direct pickup and home delivery available within active radius.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {filteredBusinesses.slice(0, 4).map((b) => (
                    <span
                      key={b.id}
                      className="text-[11px] bg-white/10 hover:bg-white/20 border border-white/20 rounded-full px-3 py-1 font-medium transition-colors"
                    >
                      📍 {b.name} ({b.distanceKm} km)
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main 2-Column Layout: Sidebar Filters + Results */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Filter Sidebar (Desktop) */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="sticky top-24 p-5 bg-surface-soft rounded-2xl border border-surface-border shadow-xs">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-surface-border">
                <span className="text-sm font-bold text-slate-900 font-heading flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-plum-700" />
                  Filters
                </span>
                {activeFilterCount > 0 && (
                  <button
                    onClick={resetFilters}
                    className="text-xs text-plum-700 hover:underline font-semibold cursor-pointer"
                  >
                    Clear all ({activeFilterCount})
                  </button>
                )}
              </div>
              {FilterContent}
            </div>
          </aside>

          {/* Results Grid / List */}
          <main className="lg:col-span-3">
            {filteredBusinesses.length === 0 ? (
              <EmptyState
                title="No home businesses matched your search"
                description={`We couldn't find any listings matching your active criteria in ${activeLocation}. Try widening your distance radius, changing category, or resetting filters.`}
                actionLabel="Clear all filters"
                onAction={resetFilters}
              />
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredBusinesses.map((b) => (
                  <BusinessCard key={b.id} business={b} />
                ))}
              </div>
            ) : (
              /* List Mode */
              <div className="space-y-4">
                {filteredBusinesses.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white rounded-2xl border border-surface-border p-4 shadow-soft hover:shadow-soft-hover transition-all flex flex-col sm:flex-row gap-4"
                  >
                    <div className="w-full sm:w-48 aspect-4/3 sm:aspect-square rounded-xl overflow-hidden bg-slate-100 shrink-0 relative">
                      <img
                        src={b.coverImage}
                        alt={b.name}
                        className="w-full h-full object-cover"
                      />
                      {b.isFeatured && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-marigold-500 text-slate-950 text-[10px] font-bold">
                          Featured
                        </span>
                      )}
                    </div>

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                          <span className="font-semibold text-plum-700">
                            {b.subcategory}
                          </span>
                          <span className="text-slate-700 font-medium">
                            {b.locality} · {b.distanceKm} km away
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-slate-900 font-heading mb-1">
                          {b.name}
                        </h3>

                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3">
                          {b.tagline}
                        </p>

                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1 text-marigold-500">
                            <Star className="w-4 h-4 fill-current" />
                            <span className="text-xs font-bold text-slate-900">
                              {b.rating.toFixed(1)}
                            </span>
                            <span className="text-xs text-slate-400">
                              ({b.reviewCount} reviews)
                            </span>
                          </div>

                          <span className="text-slate-300">·</span>

                          <span className="text-xs text-slate-500">
                            {b.isOpenNow ? '🟢 Open Now' : 'Closed'}
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-surface-border mt-3 flex items-center justify-between">
                        <span className="text-xs text-slate-400">
                          Response: {b.avgResponseTime}
                        </span>
                        <div className="flex items-center gap-2">
                          <a
                            href={`https://wa.me/${b.whatsapp.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                          >
                            WhatsApp
                          </a>
                          <a
                            href={`/business/${b.id}`}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium transition-colors"
                          >
                            View Profile
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet / Modal */}
      {isMobileFilterOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-t-3xl max-h-[85vh] overflow-y-auto p-6 shadow-soft-lg">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border mb-4">
              <h3 className="text-base font-bold text-slate-900 font-heading">
                Filter Businesses
              </h3>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {FilterContent}

            <div className="pt-6 mt-4 border-t border-surface-border flex gap-2">
              <button
                onClick={resetFilters}
                className="flex-1 py-2.5 rounded-xl border border-surface-border text-slate-700 text-xs font-semibold"
              >
                Reset
              </button>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-plum-700 text-white text-xs font-semibold shadow-soft"
              >
                Apply ({filteredBusinesses.length} results)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
