import React, { useState } from 'react';
import { Copy, Check, ArrowRight, X, Tag, Gift, Flame, Sparkles } from 'lucide-react';

const THEME_STYLES = {
  festival: {
    wrap: 'bg-harvest-50 dark:bg-[#231B15] border-harvest-200/80 dark:border-[#4A3626]',
    badge: 'bg-harvest-500 text-white',
    iconBg: 'bg-harvest-100 dark:bg-[#33251B] text-harvest-600 dark:text-harvest-400',
    cta: 'bg-pine-700 hover:bg-pine-800 dark:bg-pine-600 dark:hover:bg-pine-500 text-white'
  },
  bogo: {
    wrap: 'bg-pine-50 dark:bg-[#14231D] border-pine-200/80 dark:border-[#244034]',
    badge: 'bg-pine-700 text-white',
    iconBg: 'bg-pine-100 dark:bg-[#1B3128] text-pine-700 dark:text-pine-300',
    cta: 'bg-pine-700 hover:bg-pine-800 dark:bg-pine-600 dark:hover:bg-pine-500 text-white'
  },
  holi: {
    wrap: 'bg-harvest-50 dark:bg-[#231B15] border-harvest-200/80 dark:border-[#4A3626]',
    badge: 'bg-harvest-600 text-white',
    iconBg: 'bg-harvest-100 dark:bg-[#33251B] text-harvest-600 dark:text-harvest-400',
    cta: 'bg-pine-700 hover:bg-pine-800 dark:bg-pine-600 dark:hover:bg-pine-500 text-white'
  },
  mega: {
    wrap: 'bg-linen-100 dark:bg-[#17221E] border-linen-200 dark:border-[#2B3D35]',
    badge: 'bg-pine-800 text-white',
    iconBg: 'bg-white dark:bg-[#202F29] text-pine-700 dark:text-pine-300',
    cta: 'bg-pine-700 hover:bg-pine-800 dark:bg-pine-600 dark:hover:bg-pine-500 text-white'
  },
  flash: {
    wrap: 'bg-harvest-50 dark:bg-[#261914] border-harvest-200 dark:border-[#4E3125]',
    badge: 'bg-harvest-600 text-white',
    iconBg: 'bg-harvest-100 dark:bg-[#3A241C] text-harvest-600 dark:text-harvest-400',
    cta: 'bg-harvest-600 hover:bg-harvest-700 text-white'
  }
};

export default function FestivalHeroBanner({ offer, onClaimOffer, onDismiss }) {
  const [copied, setCopied] = useState(false);

  if (!offer || !offer.isActive) return null;

  const style = THEME_STYLES[offer.bannerTheme] || THEME_STYLES.festival;

  const handleCopy = (e) => {
    e.stopPropagation();
    if (!offer.code) return;
    try {
      navigator.clipboard.writeText(offer.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5">
      <aside
        aria-label="Current store offer"
        className={`relative rounded-2xl border ${style.wrap} px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${style.iconBg}`}>
            {offer.type === 'bogo' ? (
              <Gift className="w-5 h-5" />
            ) : offer.bannerTheme === 'flash' ? (
              <Flame className="w-5 h-5" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              {offer.badgeText && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide ${style.badge}`}>
                  {offer.badgeText}
                </span>
              )}
              <h2 className="text-sm font-semibold text-ink-900 dark:text-linen-50 truncate">
                {offer.title}
              </h2>
            </div>
            {offer.tagline && (
              <p className="text-xs text-ink-500 dark:text-[#A3AEA8] truncate mt-0.5">
                {offer.tagline}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {offer.code && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-white dark:bg-[#151E1A] border border-dashed border-ink-400/50 dark:border-[#3D4F47] text-xs font-semibold text-ink-900 dark:text-linen-50 hover:border-pine-600 transition-colors"
              title="Copy promo code"
            >
              <Tag className="w-3.5 h-3.5 text-harvest-500" />
              <span className="font-mono tracking-wide">{offer.code}</span>
              {copied ? (
                <Check className="w-3.5 h-3.5 text-pine-700 dark:text-pine-400 ml-0.5" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-ink-400 ml-0.5" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onClaimOffer?.(offer)}
            className={`h-9 px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors active:scale-[0.98] ${style.cta}`}
          >
            <span>{offer.code ? 'Apply offer' : 'Shop deal'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="p-1.5 rounded-full text-ink-400 hover:text-ink-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Dismiss offer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
