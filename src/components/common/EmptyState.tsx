import React from 'react';
import { SearchX } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No businesses found',
  description = 'Try adjusting your search keywords, location radius, or active filters.',
  actionLabel = 'Reset All Filters',
  onAction,
  icon,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-surface-soft rounded-2xl border border-surface-border my-6">
      <div className="w-16 h-16 rounded-full bg-plum-100/70 flex items-center justify-center text-plum-700 mb-4 shadow-sm">
        {icon || <SearchX className="w-8 h-8" />}
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-2 font-heading">
        {title}
      </h3>
      <p className="text-sm text-slate-600 max-w-md mb-6 leading-relaxed">
        {description}
      </p>
      {onAction && (
        <button
          onClick={onAction}
          className="px-5 py-2.5 bg-plum-700 hover:bg-plum-800 text-white font-medium text-sm rounded-xl transition-colors shadow-soft cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
