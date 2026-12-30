import React, { useState } from 'react';
import { Plus, Minus, Heart, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function ProductCard({
  product,
  cartQty = 0,
  onAddToCart,
  onUpdateQty,
  isAdmin = false,
  onToggleStock,
  isWishlisted = false,
  onToggleWishlist,
  onOpenQuickView,
  onShowToast,
  matchedOffer = null
}) {
  const isOutOfStock = product?.inStock === false || product?.stock === 0;
  const [imgSrc, setImgSrc] = useState(product?.image || '');

  React.useEffect(() => {
    if (!product) return;
    setImgSrc(product?.image || '');
  }, [product?.image]);

  if (!product) return null;

  const handleImageError = () => {
    const cat = (product?.category || '').toLowerCase().replace(/\s+/g, '');
    if (cat.includes('dairy')) setImgSrc('./images/dairy_showcase.jpg');
    else if (cat.includes('ice')) setImgSrc('./images/icecream_showcase.jpg');
    else if (cat.includes('veg')) setImgSrc('./images/vegetables_showcase.jpg');
    else if (cat.includes('groc')) setImgSrc('./images/grocery_showcase.jpg');
    else if (cat.includes('stat')) setImgSrc('./images/stationery_showcase.jpg');
    else setImgSrc('./images/cleaning_showcase.jpg');
  };

  const mrp = product?.mrp || Math.round((product?.price || 0) * 1.15);
  const price = product?.price || 0;
  const discount = mrp > price ? Math.round(((mrp - price) / (mrp || 1)) * 100) : 0;

  const getCategoryLabel = (category) => {
    switch (category?.toLowerCase()?.replace(/\s+/g, '')) {
      case 'dairy':
      case 'dairyproducts':
        return 'Dairy';
      case 'icecream':
      case 'ice':
        return 'Ice Cream';
      case 'vegetables':
      case 'vegetable':
        return 'Produce';
      case 'grocery':
      case 'groceries':
        return 'Grocery';
      case 'stationery':
      case 'stationary':
        return 'Stationery';
      default:
        return 'Essentials';
    }
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    if (!product) return;
    onAddToCart(product);
    try {
      confetti({
        particleCount: 14,
        spread: 40,
        origin: { y: 0.72 },
        colors: ['#154734', '#3FA47A', '#C86D2D', '#F7E5D4']
      });
    } catch {}
    onShowToast?.({
      type: 'cart',
      title: 'Added to basket',
      message: `${product?.name || 'Item'} · ₹${product?.price || 0}`
    });
  };

  const eyebrow = product?.brand ? product.brand : getCategoryLabel(product?.category);

  const badgeText = !isOutOfStock
    ? matchedOffer?.badgeText
      ? matchedOffer.badgeText.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/gu, '').trim() || matchedOffer.badgeText
      : discount >= 10
      ? `${discount}% off`
      : null
    : null;

  return (
    <article className="h-full w-full min-w-0 max-w-full bg-white dark:bg-[#151E1A] rounded-2xl border border-linen-200 dark:border-[#24302A] hover:border-pine-200 dark:hover:border-[#344A40] hover:shadow-card transition-all duration-200 flex flex-col overflow-hidden group">
      {/* Clean Image Frame */}
      <div className="relative aspect-square w-full overflow-hidden bg-linen-100/70 dark:bg-[#1B2621]">
        <img
          src={imgSrc}
          alt={product?.name || 'Product'}
          onError={handleImageError}
          className={`w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out cursor-pointer ${
            isOutOfStock ? 'grayscale opacity-50' : ''
          }`}
          loading="lazy"
          onClick={() => onOpenQuickView?.(product)}
        />

        {badgeText && (
          <span
            className={`absolute top-2 left-2 max-w-[72%] truncate px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide shadow-sm ${
              matchedOffer?.badgeText
                ? 'bg-harvest-500 text-white'
                : 'bg-white/95 dark:bg-[#151E1A]/90 text-pine-800 dark:text-pine-300 border border-linen-200/80 dark:border-[#2B3B33]'
            }`}
          >
            {badgeText}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist?.(product);
          }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-2 right-2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 dark:bg-[#151E1A]/85 hover:bg-white dark:hover:bg-[#151E1A] flex items-center justify-center shadow-sm backdrop-blur-sm transition-transform active:scale-110"
        >
          <Heart
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
              isWishlisted
                ? 'text-harvest-500 fill-harvest-500 animate-heartbeat'
                : 'text-ink-400 dark:text-[#9CA6A1] hover:text-harvest-500'
            }`}
          />
        </button>

        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/45 dark:bg-black/45 backdrop-blur-[1px] flex items-center justify-center pointer-events-none">
            <span className="bg-ink-900/90 text-white text-[10px] sm:text-[11px] font-semibold px-2.5 py-1 rounded-full">
              Out of stock
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-2.5 sm:p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-1.5 mb-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-400 dark:text-[#7E8A84] truncate">
            {eyebrow}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[10px] sm:text-[11px] font-medium text-ink-500 dark:text-[#9CA6A1] shrink-0 tabular-nums">
            <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-harvest-400 text-harvest-400" />
            <span>{product?.rating || 4.8}</span>
          </span>
        </div>

        <h3
          onClick={() => onOpenQuickView?.(product)}
          className="text-[13px] sm:text-sm font-semibold text-ink-900 dark:text-linen-50 hover:text-pine-700 dark:hover:text-pine-300 transition-colors line-clamp-2 leading-snug cursor-pointer min-h-[2.6em]"
          title={product?.name}
        >
          {product?.name}
        </h3>

        <div className="flex items-center justify-between gap-1 mt-1 mb-2.5">
          <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1] truncate">
            {product?.unit}
          </p>
          {!isOutOfStock && (product?.stock ?? 10) <= 5 && (
            <span className="text-[10px] font-medium text-harvest-600 dark:text-harvest-400 shrink-0">
              {product.stock} left
            </span>
          )}
        </div>

        {/* Price + Action Row (Stacks MRP gracefully on tight mobile cards so Add never crowds!) */}
        <div className="mt-auto pt-2 border-t border-linen-100 dark:border-[#202B26] flex items-center justify-between gap-2">
          <div className="min-w-0 tabular-nums leading-tight">
            <span className="text-sm sm:text-base font-bold text-ink-900 dark:text-linen-50 block sm:inline">
              ₹{price}
            </span>
            {mrp > price && (
              <span className="text-[10px] sm:text-[11px] text-ink-400 dark:text-[#7E8A84] line-through sm:ml-1.5 block sm:inline">
                ₹{mrp}
              </span>
            )}
          </div>

          {isOutOfStock ? (
            <span className="text-[10px] sm:text-[11px] font-medium text-ink-400 dark:text-[#7E8A84] shrink-0">
              Unavailable
            </span>
          ) : cartQty > 0 ? (
            <div className="inline-flex items-center bg-pine-700 dark:bg-pine-600 text-white rounded-full h-8 px-1 gap-0.5 shrink-0 shadow-sm tabular-nums">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateQty(product?.id, cartQty - 1);
                }}
                aria-label="Decrease quantity"
                className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-4 sm:w-5 text-center text-xs font-semibold">
                {cartQty}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateQty(product?.id, cartQty + 1);
                }}
                aria-label="Increase quantity"
                className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className="h-8 px-2.5 sm:px-3.5 rounded-full bg-pine-50 dark:bg-pine-900/50 hover:bg-pine-700 dark:hover:bg-pine-600 text-pine-800 dark:text-pine-300 hover:text-white border border-pine-200/80 dark:border-pine-800 text-xs font-semibold inline-flex items-center gap-0.5 sm:gap-1 transition-all active:scale-95 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          )}
        </div>

        {/* Admin Quick Stock Control */}
        {isAdmin && (
          <div className="mt-2 pt-2 border-t border-dashed border-linen-200 dark:border-[#28352F] flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-400 dark:text-[#7E8A84]">
              Stock
            </span>
            <div className="inline-flex p-0.5 rounded-full bg-linen-100 dark:bg-[#1D2823] text-[10px] font-semibold">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleStock?.(product?.id, true);
                }}
                className={`px-2 py-0.5 rounded-full transition-colors ${
                  !isOutOfStock
                    ? 'bg-pine-700 text-white'
                    : 'text-ink-500 dark:text-[#9CA6A1]'
                }`}
              >
                In
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleStock?.(product?.id, false);
                }}
                className={`px-2 py-0.5 rounded-full transition-colors ${
                  isOutOfStock
                    ? 'bg-rose-600 text-white'
                    : 'text-ink-500 dark:text-[#9CA6A1]'
                }`}
              >
                Out
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
