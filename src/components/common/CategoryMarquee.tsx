import React from 'react';
import { Category } from '../../types';
import { CategoryTile } from './CategoryTile';

interface CategoryMarqueeProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  onViewAll: () => void;
  direction?: 'left' | 'right';
}

export const CategoryMarquee: React.FC<CategoryMarqueeProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  onViewAll,
  direction = 'right',
}) => {
  return (
    <div className="w-full">
      {/* Header - Aligned to Page Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
            Explore by Category
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {categories.length} specialized niches run passionately from home
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="text-xs sm:text-sm font-semibold text-plum-700 hover:text-plum-900 cursor-pointer hover:underline"
        >
          View all →
        </button>
      </div>

      {/* Marquee Track Container - Full Width Edge-to-Edge with NO White Edge Shades/Masks */}
      <div className="relative overflow-hidden marquee-track w-full py-3">
        <div
          className={`flex w-max ${direction === 'right' ? 'animate-marquee-right' : 'animate-marquee-left'
            }`}
        >
          {/* Primary Group */}
          <div className="flex gap-5 pr-5 shrink-0">
            {categories.map((cat) => (
              <CategoryTile
                key={`group1-${cat.id}`}
                category={cat}
                isActive={selectedCategory === cat.id}
                onClick={() => onSelectCategory(cat.id)}
              />
            ))}
          </div>

          {/* Secondary Group for Seamless Infinite Loop */}
          <div className="flex gap-5 pr-5 shrink-0" aria-hidden="true">
            {categories.map((cat) => (
              <CategoryTile
                key={`group2-${cat.id}`}
                category={cat}
                isActive={selectedCategory === cat.id}
                onClick={() => onSelectCategory(cat.id)}
              />
            ))}
          </div>

          {/* Tertiary Group for Ultra-Wide Displays */}
          <div className="flex gap-5 pr-5 shrink-0" aria-hidden="true">
            {categories.map((cat) => (
              <CategoryTile
                key={`group3-${cat.id}`}
                category={cat}
                isActive={selectedCategory === cat.id}
                onClick={() => onSelectCategory(cat.id)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
