import React from 'react';

export default function YGSLogo({ size = 'md', className = '', showSubtitle = false }) {
  const sizeMap = {
    sm: { box: 'w-8 h-8 rounded-lg', font: 'text-xs' },
    md: { box: 'w-10 h-10 rounded-xl', font: 'text-sm' },
    lg: { box: 'w-12 h-12 rounded-xl', font: 'text-base' },
    xl: { box: 'w-16 h-16 rounded-2xl', font: 'text-2xl' }
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div
        className={`${currentSize.box} bg-pine-700 dark:bg-pine-600 flex items-center justify-center text-linen-50 select-none shrink-0 ring-1 ring-pine-800/20 dark:ring-pine-400/25 shadow-sm`}
      >
        <span className={`font-display font-semibold tracking-tight leading-none ${currentSize.font}`}>
          Y<span className="text-harvest-400">G</span>S
        </span>
      </div>

      {showSubtitle && (
        <div className="flex flex-col text-left">
          <span className="font-display text-lg sm:text-xl font-semibold text-ink-900 dark:text-linen-50 leading-tight tracking-tight">
            Yashi General Store
          </span>
          <span className="text-[11px] font-medium text-ink-500 dark:text-linen-300">
            Fresh groceries · 5 km delivery
          </span>
        </div>
      )}
    </div>
  );
}
