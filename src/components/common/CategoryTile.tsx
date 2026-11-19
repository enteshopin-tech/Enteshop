import React from 'react';
import { Category } from '../../types';
import { ImageWithFallback } from './ImageWithFallback';

interface CategoryTileProps {
  category: Category;
  isActive?: boolean;
  onClick?: () => void;
}

export const CategoryTile: React.FC<CategoryTileProps> = ({
  category,
  isActive = false,
  onClick,
}) => {
  return (
    <button
      onClick={onClick}
      className={`group flex flex-col items-center text-center focus:outline-none transition-transform active:scale-95 cursor-pointer w-[116px] shrink-0`}
      aria-label={`Filter category ${category.name}`}
    >
      {/* Rounded-square / circular image tile */}
      <div
        className={`w-[90px] h-[90px] rounded-2xl p-1 mb-2.5 transition-all duration-300 relative overflow-hidden ${isActive
            ? 'ring-2 ring-plum-700 shadow-md scale-105 bg-plum-100'
            : 'bg-white border border-surface-border group-hover:border-plum-300 group-hover:shadow-soft'
          }`}
      >
        <div className="w-full h-full rounded-xl overflow-hidden bg-slate-100">
          <ImageWithFallback
            src={category.image}
            alt={category.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            fallbackText={category.shortName}
          />
        </div>
      </div>

      <span
        className={`text-xs font-semibold leading-tight line-clamp-2 px-1 transition-colors ${isActive ? 'text-plum-800 font-bold' : 'text-slate-800 group-hover:text-plum-700'
          }`}
      >
        {category.shortName}
      </span>
      <span className="text-[11px] text-slate-400 mt-1 font-medium">
        {category.businessCount}+ listed
      </span>
    </button>
  );
};
