import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Search,
  Check,
  X,
  LayoutGrid,
  Utensils,
  Cake,
  Scissors,
  Sparkles,
  Gem,
  Palette,
  Gift,
  Home,
  GraduationCap,
  Laptop,
  Calendar,
  Baby,
  HeartPulse,
  ShoppingBag,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Category } from '../../types';

interface CategoryDropdownProps {
  variant?: 'search-bar' | 'compact' | 'filter';
  className?: string;
}

export const getCategoryIconComponent = (categoryId: string) => {
  switch (categoryId) {
    case 'food-catering':
      return Utensils;
    case 'bakery-cakes':
      return Cake;
    case 'clothing-tailoring':
      return Scissors;
    case 'beauty-cosmetics':
      return Sparkles;
    case 'jewellery':
      return Gem;
    case 'handicrafts':
      return Palette;
    case 'gifts-custom':
      return Gift;
    case 'home-decor':
      return Home;
    case 'tuition-education':
      return GraduationCap;
    case 'digital-services':
      return Laptop;
    case 'event-services':
      return Calendar;
    case 'childcare':
      return Baby;
    case 'health-wellness':
      return HeartPulse;
    case 'online-reselling':
      return ShoppingBag;
    default:
      return LayoutGrid;
  }
};

export const CategoryDropdown: React.FC<CategoryDropdownProps> = ({
  variant = 'search-bar',
  className = '',
}) => {
  const { selectedCategory, setSelectedCategory, categories } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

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
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const activeCategoryObj = useMemo(() => {
    return categories.find((c) => c.id === selectedCategory);
  }, [categories, selectedCategory]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => {
      return (
        c.name.toLowerCase().includes(q) ||
        c.shortName.toLowerCase().includes(q) ||
        c.subcategories.some((sub) => sub.toLowerCase().includes(q))
      );
    });
  }, [categories, searchQuery]);

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    setIsOpen(false);
    setSearchQuery('');
    if (location.pathname !== '/explore') {
      navigate('/explore');
    }
  };

  const ActiveIcon = selectedCategory === 'all' ? LayoutGrid : getCategoryIconComponent(selectedCategory);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Trigger Button */}
      {variant === 'search-bar' ? (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-label={`Filter category: ${activeCategoryObj?.shortName || 'All Categories'}`}
          className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:text-plum-900 rounded-lg hover:bg-slate-200/50 transition-colors cursor-pointer group max-w-[150px] ${
            isOpen ? 'bg-plum-50 text-plum-900 ring-1 ring-plum-700/20' : ''
          }`}
        >
          <ActiveIcon className="w-3.5 h-3.5 text-plum-700 shrink-0" />
          <span className="truncate">
            {activeCategoryObj ? activeCategoryObj.shortName : 'All Categories'}
          </span>
          <ChevronDown
            className={`w-3 h-3 text-slate-400 group-hover:text-plum-700 shrink-0 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-plum-700' : ''
            }`}
          />
        </button>
      ) : variant === 'filter' ? (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-label={`Category filter: ${activeCategoryObj?.name || 'All Categories'}`}
          className={`w-full flex items-center justify-between px-3 py-2 bg-white hover:bg-surface-soft rounded-xl border border-surface-border text-xs font-semibold text-slate-800 transition-colors cursor-pointer group ${
            isOpen ? 'ring-2 ring-plum-700/20 border-plum-500' : ''
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-md bg-plum-100/80 text-plum-700 flex items-center justify-center shrink-0">
              <ActiveIcon className="w-3.5 h-3.5" />
            </div>
            <span className="truncate">{activeCategoryObj ? activeCategoryObj.name : 'All 14 Categories'}</span>
          </div>
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-400 group-hover:text-plum-700 shrink-0 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-plum-700' : ''
            }`}
          />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 px-3 py-2 bg-surface-soft hover:bg-plum-50 rounded-xl border border-surface-border text-xs font-semibold text-slate-800 cursor-pointer"
        >
          <ActiveIcon className="w-3.5 h-3.5 text-plum-700" />
          <span>{activeCategoryObj ? activeCategoryObj.shortName : 'All Categories'}</span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      )}

      {/* Dropdown Card */}
      {isOpen && (
        <div className={`absolute ${variant === 'filter' ? 'left-0' : 'right-0'} mt-2 w-72 sm:w-80 bg-white/98 backdrop-blur-xl rounded-xl shadow-xl border border-plum-100 p-2.5 z-50 animate-in fade-in zoom-in-95 duration-150`}>
          {/* Header */}
          <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-slate-100">
            <span className="text-[11px] font-bold text-slate-800 tracking-wide flex items-center gap-1">
              <LayoutGrid className="w-3 h-3 text-plum-700" />
              Select Category
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Close category selector"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Search Filter */}
          <div className="relative mb-2">
            <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search category or subcategory..."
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

          {/* Category List */}
          <div
            className="max-h-48 overflow-y-auto custom-scrollbar space-y-0.5 pr-1"
            role="listbox"
          >
            {/* "All Categories" option (only shown if not searching or if search matches "all") */}
            {(!searchQuery || 'all categories'.includes(searchQuery.toLowerCase())) && (
              <button
                type="button"
                role="option"
                aria-selected={selectedCategory === 'all'}
                onClick={() => handleSelectCategory('all')}
                className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left transition-all cursor-pointer border ${
                  selectedCategory === 'all'
                    ? 'bg-plum-50/90 border-plum-300/80 text-plum-950 shadow-2xs font-semibold'
                    : 'bg-white hover:bg-slate-50 border-transparent text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                      selectedCategory === 'all' ? 'bg-plum-700 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <LayoutGrid className="w-3 h-3" />
                  </div>
                  <div className="min-w-0">
                    <span className={`text-xs truncate ${selectedCategory === 'all' ? 'font-bold text-plum-950' : 'font-medium text-slate-900'}`}>
                      All Categories
                    </span>
                    <span className="block text-[10px] text-slate-400 truncate leading-tight">
                      Browse all {categories.length} curated maker niches
                    </span>
                  </div>
                </div>

                {selectedCategory === 'all' && (
                  <div className="w-4 h-4 rounded-full bg-plum-700 text-white flex items-center justify-center shrink-0 ml-1.5">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                )}
              </button>
            )}

            {filteredCategories.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-500">
                <p className="font-semibold text-slate-700">No category found</p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-1 text-xs font-semibold text-plum-700 hover:underline cursor-pointer"
                >
                  Reset search
                </button>
              </div>
            ) : (
              filteredCategories.map((cat: Category) => {
                const isActive = selectedCategory === cat.id;
                const IconComponent = getCategoryIconComponent(cat.id);

                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-plum-50/90 border-plum-300/80 text-plum-950 shadow-2xs font-semibold'
                        : 'bg-white hover:bg-slate-50 border-transparent text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                          isActive ? 'bg-plum-700 text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <IconComponent className="w-3 h-3" />
                      </div>
                      <div className="min-w-0">
                        <span className={`text-xs truncate ${isActive ? 'font-bold text-plum-950' : 'font-medium text-slate-900'}`}>
                          {cat.shortName}
                        </span>
                        <span className="block text-[10px] text-slate-400 truncate leading-tight">
                          {cat.businessCount}+ listed · {cat.subcategories.slice(0, 2).join(', ')}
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
      )}
    </div>
  );
};
