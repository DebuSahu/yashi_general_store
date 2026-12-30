import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Heart, ShoppingBag, Sparkles, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose?.();
    }, toast?.duration || 3000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const getIcon = () => {
    switch (toast?.type) {
      case 'cart':
        return <ShoppingBag className="w-4 h-4 text-pine-300" />;
      case 'wishlist':
        return <Heart className="w-4 h-4 text-harvest-400 fill-harvest-400" />;
      case 'coupon':
        return <Sparkles className="w-4 h-4 text-harvest-400" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-rose-400" />;
      case 'success':
      default:
        return <CheckCircle2 className="w-4 h-4 text-pine-300" />;
    }
  };

  return (
    <div className="fixed bottom-24 md:bottom-6 right-4 left-4 md:left-auto z-[99999] md:max-w-sm pointer-events-none animate-modal-in">
      <div className="pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-pine-950 dark:bg-[#1A2520] text-linen-50 border border-pine-800/80 dark:border-[#2F4038] shadow-lift">
        <div className="flex items-center gap-3 min-w-0">
          <span className="shrink-0 w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
            {getIcon()}
          </span>
          <div className="min-w-0">
            {toast?.title && (
              <p className="text-xs font-semibold text-white leading-tight truncate">
                {toast.title}
              </p>
            )}
            <p className="text-[11px] text-linen-200/80 leading-snug mt-0.5 truncate">
              {toast?.message}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="shrink-0 p-1 text-linen-200/60 hover:text-white rounded-full transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
