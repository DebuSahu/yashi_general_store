import React, { useState } from 'react';
import { MapPin, X } from 'lucide-react';

export default function DeliveryNoticeBanner({ onOpenLocationChecker, minOrder = 100, maxRadiusKm = 5 }) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="hidden md:block bg-pine-800 dark:bg-pine-900 text-linen-50/95 w-full border-b border-pine-900/40 dark:border-pine-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3 text-xs">
        <p className="truncate font-medium tracking-wide">
          <span>Free doorstep delivery within <strong className="font-semibold text-white">{maxRadiusKm} km</strong></span>
          <span className="text-linen-200/60 mx-2">·</span>
          <span className="text-linen-100/85">Min. order ₹{minOrder}</span>
          <span className="hidden lg:inline text-linen-200/60 mx-2">·</span>
          <span className="hidden lg:inline text-linen-100/85">15–30 min express dispatch</span>
        </p>

        <div className="flex items-center gap-3 shrink-0">
          {onOpenLocationChecker && (
            <button
              type="button"
              onClick={onOpenLocationChecker}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-harvest-400 hover:text-harvest-200 transition-colors whitespace-nowrap"
            >
              <MapPin className="w-3 h-3" />
              <span>Check zone</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="text-linen-200/60 hover:text-white transition-colors p-0.5"
            aria-label="Dismiss announcement"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
