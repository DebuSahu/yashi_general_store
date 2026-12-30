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

function cleanLabel(text) {
  if (!text) return '';
  return String(text).replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/gu, '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D\s]+$/gu, '').trim();
}

export default function FestivalHeroBanner({ offer, onClaimOffer, onDismiss }) {
  const [copied, setCopied] = useState(false);

  if (!offer || !offer.isActive) return null;

  const style = THEME_STYLES[offer.bannerTheme] || THEME_STYLES.festival;
  const badge = cleanLabel(offer.badgeText);
  const title = cleanLabel(offer.title) || offer.title;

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
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-2.5 sm:pt-4">
      <aside
        aria-label="Current store offer"
        className={`relative w-full overflow-hidden rounded-2xl border ${style.wrap} p-3.5 sm:px-5 sm:py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors`}
      >
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="absolute top-2.5 right-2.5 md:hidden p-1.5 rounded-full text-ink-400 hover:text-ink-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            aria-label="Dismiss offer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="flex items-start md:items-center gap-3 flex-1 min-w-0 pr-7 md:pr-0">
          <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 md:mt-0 ${style.iconBg}`}>
            {offer.type === 'bogo' ? (
              <Gift className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : offer.bannerTheme === 'flash' ? (
              <Flame className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              {badge && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide shrink-0 ${style.badge}`}>
                  {badge}
                </span>
              )}
              {offer.minOrderAmount > 0 && (
                <span className="text-[10px] font-medium text-ink-500 dark:text-[#A3AEA8] shrink-0">
                  Min. ₹{offer.minOrderAmount}
                </span>
              )}
            </div>
            <h2 className="text-[13px] sm:text-sm font-semibold text-ink-900 dark:text-linen-50 mt-1 leading-snug break-words">
              {title}
            </h2>
            {offer.tagline && (
              <p className="text-[11px] sm:text-xs text-ink-500 dark:text-[#A3AEA8] mt-0.5 leading-relaxed line-clamp-2">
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
              className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-3 rounded-full bg-white dark:bg-[#151E1A] border border-dashed border-ink-400/50 dark:border-[#3D4F47] text-[11px] sm:text-xs font-semibold text-ink-900 dark:text-linen-50 hover:border-pine-600 transition-colors"
              title="Copy promo code"
            >
              <Tag className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-harvest-500" />
              <span className="font-mono tracking-wide">{offer.code}</span>
              {copied ? (
                <Check className="w-3.5 h-3.5 text-pine-700 dark:text-pine-400 ml-0.5" />
              ) : (
                <Copy className="w-3 h-3 text-ink-400 ml-0.5" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onClaimOffer?.(offer)}
            className={`h-8 sm:h-9 px-3.5 sm:px-4 rounded-full text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 transition-colors active:scale-[0.98] ${style.cta}`}
          >
            <span>{offer.code ? 'Apply offer' : 'Shop deal'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="hidden md:inline-flex p-1.5 rounded-full text-ink-400 hover:text-ink-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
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
