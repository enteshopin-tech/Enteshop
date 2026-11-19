import React from 'react';

interface StatusBadgeProps {
  status: string;
  variant?: 'green' | 'amber' | 'plum' | 'gray' | 'red';
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  variant,
  size = 'md',
}) => {
  // Infer variant if not provided
  let computedVariant = variant;
  if (!computedVariant) {
    const s = status.toLowerCase();
    if (s.includes('open') || s.includes('active') || s.includes('approved') || s.includes('confirmed') || s.includes('stock')) {
      computedVariant = 'green';
    } else if (s.includes('close') || s.includes('pre-order') || s.includes('pending') || s.includes('discussion')) {
      computedVariant = 'amber';
    } else if (s.includes('new') || s.includes('featured') || s.includes('women-led')) {
      computedVariant = 'plum';
    } else if (s.includes('expired') || s.includes('rejected') || s.includes('lost')) {
      computedVariant = 'red';
    } else {
      computedVariant = 'gray';
    }
  }

  const dotColors = {
    green: 'bg-emerald-500',
    amber: 'bg-amber-500',
    plum: 'bg-plum-600',
    gray: 'bg-slate-400',
    red: 'bg-red-500',
  };

  const styles = {
    green: 'bg-emerald-50 text-emerald-800 border-emerald-300 font-semibold',
    amber: 'bg-amber-50 text-amber-800 border-amber-300 font-semibold',
    plum: 'bg-plum-50 text-plum-800 border-plum-300 font-semibold',
    gray: 'bg-slate-100 text-slate-700 border-slate-300 font-semibold',
    red: 'bg-red-50 text-red-800 border-red-300 font-semibold',
  };

  const sizeStyles = {
    sm: 'text-xs px-2.5 py-0.5 gap-1.5',
    md: 'text-xs px-3 py-1 gap-2 shadow-2xs',
    lg: 'text-sm px-3.5 py-1.5 gap-2.5 shadow-xs font-bold',
  };

  return (
    <span
      className={`inline-flex items-center border rounded-full whitespace-nowrap shrink-0 tracking-wide ${styles[computedVariant]} ${sizeStyles[size]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColors[computedVariant]}`} />
      <span>{status}</span>
    </span>
  );
};

