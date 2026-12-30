import React from 'react';
import { X, Heart, ShoppingBag, Trash2, ArrowRight, Plus } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function WishlistDrawer({
  isOpen,
  onClose,
  wishlist = {},
  onRemoveFromWishlist,
  onClearWishlist,
  onAddToCart,
  onShowToast
}) {
  if (!isOpen) return null;

  const items = Object.values(wishlist || {}).filter(Boolean);

  const handleMoveAllToCart = () => {
    if (items.length === 0) return;
    items.forEach((item) => {
      if (item) onAddToCart(item);
    });
    try {
      confetti({ particleCount: 28, spread: 50, origin: { y: 0.55 }, colors: ['#154734', '#3FA47A', '#C86D2D'] });
    } catch {}
    onShowToast?.({
      type: 'cart',
      title: 'Moved to basket',
      message: `${items.length} saved items added to your basket.`
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden overscroll-contain">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px] touch-none" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-md bg-linen-50 dark:bg-[#111915] shadow-2xl flex flex-col border-l border-linen-200 dark:border-[#24302A] animate-drawer-in">
          <div className="px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4 bg-white dark:bg-[#151E1A] border-b border-linen-200 dark:border-[#24302A] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <Heart className="w-5 h-5 text-harvest-500" />
              <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-linen-50">
                Saved items
              </h2>
              {items.length > 0 && (
                <span className="text-xs font-medium text-ink-500 dark:text-[#9CA6A1] tabular-nums">
                  ({items.length})
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close wishlist"
              className="p-1.5 rounded-full text-ink-400 hover:text-ink-900 dark:hover:text-white hover:bg-linen-100 dark:hover:bg-[#1D2823] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-2.5">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <div className="w-14 h-14 rounded-2xl bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#24302A] flex items-center justify-center mb-4">
                  <Heart className="w-7 h-7 text-linen-300 dark:text-[#3A4A42]" />
                </div>
                <h3 className="font-display text-xl font-semibold text-ink-900 dark:text-linen-50">
                  No saved items yet
                </h3>
                <p className="text-xs sm:text-sm text-ink-500 dark:text-[#9CA6A1] mt-1.5 max-w-xs leading-relaxed">
                  Tap the heart icon on any product to keep it handy for quick reordering.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-5 h-10 px-6 bg-pine-700 hover:bg-pine-800 text-white text-xs font-semibold rounded-full transition-colors"
                >
                  Explore catalog
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between pb-1 px-0.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-400 dark:text-[#7E8A84]">
                    {items.length} saved
                  </span>
                  <button
                    type="button"
                    onClick={onClearWishlist}
                    className="text-xs font-medium text-ink-400 hover:text-rose-600 transition-colors"
                  >
                    Clear all
                  </button>
                </div>

                {items.map((item) => (
                  <div
                    key={item?.id}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#24302A]"
                  >
                    <img
                      src={item?.image}
                      alt={item?.name || 'Item'}
                      className="w-14 h-14 rounded-xl object-cover bg-linen-100 dark:bg-[#1D2823] shrink-0"
                      onError={(e) => { e.currentTarget.src = './images/hero_banner.jpg'; }}
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-ink-900 dark:text-linen-50 truncate">{item?.name}</h4>
                      <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1]">{item?.unit}</p>
                      <p className="text-sm font-bold text-ink-900 dark:text-linen-50 mt-0.5 tabular-nums">₹{item?.price}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onAddToCart(item);
                          onShowToast?.({
                            type: 'cart',
                            title: 'Added to basket',
                            message: item?.name || 'Item'
                          });
                        }}
                        className="h-8 px-3 rounded-full bg-pine-50 dark:bg-pine-900/50 hover:bg-pine-700 hover:text-white text-pine-800 dark:text-pine-300 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveFromWishlist(item?.id)}
                        aria-label="Remove saved item"
                        className="p-1.5 text-ink-400 hover:text-rose-600 rounded-full transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>

          {items.length > 0 && (
            <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-linen-200 dark:border-[#24302A] bg-white dark:bg-[#151E1A] shrink-0">
              <button
                type="button"
                onClick={handleMoveAllToCart}
                className="w-full h-12 rounded-full bg-pine-700 hover:bg-pine-800 dark:bg-pine-600 dark:hover:bg-pine-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Move all to basket</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
