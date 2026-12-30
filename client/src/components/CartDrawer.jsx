import React, { useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Truck,
  AlertCircle,
  CheckCircle2,
  Tag
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onAddToCart,
  onProceedCheckout,
  shopSettings,
  appliedCoupon,
  setAppliedCoupon,
  allProducts = [],
  onShowToast,
  offers = []
}) {
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  if (!isOpen) return null;

  const items = Object.values(cart || {}).filter(Boolean);
  const totalAmount = items.reduce((sum, item) => sum + (Number(item?.price) || 0) * (Number(item?.quantity) || 1), 0);
  const totalMrp = items.reduce((sum, item) => {
    const mrp = Number(item?.mrp) || Math.round((Number(item?.price) || 0) * 1.15);
    return sum + mrp * (Number(item?.quantity) || 1);
  }, 0);
  const totalProductSavings = Math.max(0, totalMrp - totalAmount);

  const dynamicDeals = (offers || [])
    .filter((o) => o.isActive && o.code)
    .map((o) => ({
      id: o.id,
      code: o.code.toUpperCase(),
      description: o.tagline || (o.type === 'bogo' ? `Buy ${o.bogoBuyQty} Get ${o.bogoGetQty} Free` : `${o.discountValue}% off`),
      minOrder: o.minOrderAmount || 0,
      type: o.type,
      value: o.discountValue || 0,
      maxDiscount: o.maxDiscount || null,
      scope: o.scope || 'all',
      targetCategory: o.targetCategory || 'all',
      targetProductIds: o.targetProductIds || [],
      bogoBuyQty: o.bogoBuyQty || 1,
      bogoGetQty: o.bogoGetQty || 1,
      badgeText: o.badgeText
    }));

  const standardCoupons = [
    {
      code: 'YASHI50',
      description: 'Flat ₹50 off orders above ₹299',
      minOrder: 299,
      type: 'flat',
      value: 50
    },
    {
      code: 'WELCOME10',
      description: '10% off up to ₹100',
      minOrder: 150,
      type: 'percent',
      value: 10,
      maxDiscount: 100
    },
    {
      code: 'FREEDEL',
      description: 'Priority free local delivery',
      minOrder: 100,
      type: 'flat',
      value: 20
    }
  ];

  const codeSet = new Set();
  const availableCoupons = [];
  [...dynamicDeals, ...standardCoupons].forEach((c) => {
    if (!codeSet.has(c.code)) {
      codeSet.add(c.code);
      availableCoupons.push(c);
    }
  });

  let couponDiscount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'flat') {
      couponDiscount = Math.min(totalAmount, appliedCoupon.value || 0);
    } else if (appliedCoupon.type === 'percent') {
      let eligibleSubtotal = totalAmount;
      if (appliedCoupon.scope === 'category') {
        eligibleSubtotal = items
          .filter((i) => appliedCoupon.targetCategory === 'all' || (i.category || '').toLowerCase() === (appliedCoupon.targetCategory || '').toLowerCase())
          .reduce((sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 1), 0);
      } else if (appliedCoupon.scope === 'product') {
        eligibleSubtotal = items
          .filter((i) => appliedCoupon.targetProductIds?.includes(i.id))
          .reduce((sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 1), 0);
      }
      const rawDiscount = Math.round((eligibleSubtotal * (Number(appliedCoupon.value) || 0)) / 100);
      couponDiscount = appliedCoupon.maxDiscount ? Math.min(Number(appliedCoupon.maxDiscount), rawDiscount) : rawDiscount;
    } else if (appliedCoupon.type === 'bogo') {
      let bogoDiscount = 0;
      items.forEach((item) => {
        let isEligible = false;
        if (appliedCoupon.scope === 'product') {
          isEligible = appliedCoupon.targetProductIds?.includes(item.id);
        } else if (appliedCoupon.scope === 'category') {
          isEligible = appliedCoupon.targetCategory === 'all' || (item.category || '').toLowerCase() === (appliedCoupon.targetCategory || '').toLowerCase();
        } else {
          isEligible = true;
        }
        if (isEligible) {
          const buyQty = Number(appliedCoupon.bogoBuyQty) || 1;
          const getQty = Number(appliedCoupon.bogoGetQty) || 1;
          const bundleSize = buyQty + getQty;
          const freeUnits = Math.floor((Number(item.quantity) || 1) / bundleSize) * getQty;
          bogoDiscount += freeUnits * (Number(item.price) || 0);
        }
      });
      couponDiscount = bogoDiscount;
    }
  }

  const finalPayable = Math.max(0, totalAmount - couponDiscount);
  const grandSavings = totalProductSavings + couponDiscount;
  const minOrder = shopSettings?.minOrderAmount || 100;
  const isBelowMin = finalPayable < minOrder;
  const needed = minOrder - finalPayable;
  const progressPct = Math.min(100, Math.round((finalPayable / minOrder) * 100));

  const checkBogoEligible = (coupon) => {
    if (coupon.type !== 'bogo') return true;
    return items.some((item) => {
      if (coupon.scope === 'product') return coupon.targetProductIds?.includes(item.id);
      if (coupon.scope === 'category') {
        return coupon.targetCategory === 'all' || (item.category || '').toLowerCase() === (coupon.targetCategory || '').toLowerCase();
      }
      return true;
    });
  };

  const handleApplyCoupon = (coupon) => {
    setCouponError('');
    if (!coupon) return;
    if (totalAmount < (coupon?.minOrder || 0)) {
      setCouponError(`Add ₹${coupon.minOrder - totalAmount} more to unlock ${coupon.code} (min. ₹${coupon.minOrder}).`);
      return;
    }
    if (!checkBogoEligible(coupon)) {
      setCouponError(`Add the eligible product to your basket to use ${coupon.code}.`);
      return;
    }
    setAppliedCoupon(coupon);
    try {
      confetti({ particleCount: 22, spread: 50, origin: { y: 0.6 }, colors: ['#154734', '#3FA47A', '#C86D2D'] });
    } catch {}
    onShowToast?.({
      type: 'coupon',
      title: 'Coupon applied',
      message: `${coupon.code} is now active on your basket.`
    });
  };

  const handleManualCouponSubmit = (e) => {
    e.preventDefault();
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const matched = availableCoupons.find((c) => c.code === code);
    if (!matched) {
      setCouponError('Invalid code. Try YASHI50 or WELCOME10.');
      return;
    }
    handleApplyCoupon(matched);
    setCouponInput('');
  };

  const cartIds = new Set(items.map((i) => i.id));
  const suggestedItems = allProducts.filter((p) => !cartIds.has(p.id)).slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden overscroll-contain">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px] touch-none" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-md bg-linen-50 dark:bg-[#111915] shadow-2xl flex flex-col border-l border-linen-200 dark:border-[#24302A] animate-drawer-in">
          {/* Header */}
          <div className="px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4 bg-white dark:bg-[#151E1A] border-b border-linen-200 dark:border-[#24302A] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-pine-700 dark:text-pine-400" />
              <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-linen-50">
                Your basket
              </h2>
              {items.length > 0 && (
                <span className="text-xs font-medium text-ink-500 dark:text-[#9CA6A1] tabular-nums">
                  ({items.reduce((acc, i) => acc + i.quantity, 0)})
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close basket"
              className="p-2 rounded-full text-ink-400 hover:text-ink-900 dark:hover:text-white hover:bg-linen-100 dark:hover:bg-[#1D2823] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Min-order Progress Strip */}
          {items.length > 0 && (
            <div className="px-5 py-2.5 bg-white dark:bg-[#151E1A] border-b border-linen-200 dark:border-[#24302A] shrink-0">
              <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                {isBelowMin ? (
                  <span className="text-ink-700 dark:text-linen-200 flex items-center gap-1.5 min-w-0">
                    <AlertCircle className="w-3.5 h-3.5 text-harvest-500 shrink-0" />
                    <span className="truncate">Add <strong className="font-semibold">₹{needed}</strong> more (min. ₹{minOrder})</span>
                  </span>
                ) : (
                  <span className="text-pine-700 dark:text-pine-400 font-medium flex items-center gap-1.5 min-w-0">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Ready for free {shopSettings?.maxDeliveryRadiusKm || 5} km delivery</span>
                  </span>
                )}
                {grandSavings > 0 && (
                  <span className="text-harvest-600 dark:text-harvest-400 font-semibold tabular-nums shrink-0">
                    Save ₹{grandSavings}
                  </span>
                )}
              </div>
              <div className="h-1.5 rounded-full bg-linen-100 dark:bg-[#1D2823] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${isBelowMin ? 'bg-harvest-500' : 'bg-pine-700 dark:bg-pine-500'}`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Items Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 overscroll-contain">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <div className="w-14 h-14 rounded-2xl bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#24302A] flex items-center justify-center mb-4">
                  <ShoppingBag className="w-7 h-7 text-linen-300 dark:text-[#3A4A42]" />
                </div>
                <h3 className="font-display text-xl font-semibold text-ink-900 dark:text-linen-50">
                  Your basket is empty
                </h3>
                <p className="text-xs sm:text-sm text-ink-500 dark:text-[#9CA6A1] mt-1.5 max-w-xs leading-relaxed">
                  Add milk, fresh vegetables, groceries, or stationery for quick local delivery.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-5 h-10 px-6 bg-pine-700 hover:bg-pine-800 text-white text-xs font-semibold rounded-full transition-colors"
                >
                  Browse store
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-2.5">
                  {items.map((item) => {
                    const mrp = item?.mrp || Math.round((item?.price || 0) * 1.15);
                    return (
                      <div
                        key={item?.id}
                        className="flex items-start gap-3 p-3 rounded-2xl bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#24302A]"
                      >
                        <img
                          src={item?.image}
                          alt={item?.name || 'Item'}
                          className="w-14 h-14 rounded-xl object-cover bg-linen-100 dark:bg-[#1D2823] shrink-0"
                          onError={(e) => { e.currentTarget.src = './images/hero_banner.jpg'; }}
                        />

                        <div className="flex-1 min-w-0">
                          <h4 className="text-[13px] sm:text-sm font-semibold text-ink-900 dark:text-linen-50 line-clamp-2 leading-snug">
                            {item?.name}
                          </h4>
                          <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1] mt-0.5">{item?.unit}</p>
                          <div className="flex items-baseline gap-1.5 mt-1 tabular-nums">
                            <span className="text-sm font-bold text-ink-900 dark:text-linen-50">
                              ₹{(item?.price || 0) * (item?.quantity || 1)}
                            </span>
                            {mrp > (item?.price || 0) && (
                              <span className="text-[11px] text-ink-400 line-through">
                                ₹{mrp * (item?.quantity || 1)}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <div className="inline-flex items-center bg-linen-100 dark:bg-[#1D2823] rounded-full h-8 px-0.5 tabular-nums">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item?.id, (item?.quantity || 1) - 1)}
                              className="w-7 h-7 rounded-full hover:bg-white dark:hover:bg-[#151E1A] flex items-center justify-center text-ink-700 dark:text-linen-200"
                              aria-label="Decrease"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-5 text-center text-xs font-semibold text-ink-900 dark:text-linen-50">
                              {item?.quantity || 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item?.id, (item?.quantity || 1) + 1)}
                              className="w-7 h-7 rounded-full bg-pine-700 dark:bg-pine-600 text-white flex items-center justify-center"
                              aria-label="Increase"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item?.id)}
                            className="text-[11px] text-ink-400 hover:text-rose-600 inline-flex items-center gap-0.5 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Coupons */}
                <div className="pt-3 mt-2 border-t border-linen-200 dark:border-[#24302A] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink-900 dark:text-linen-50 inline-flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-pine-700 dark:text-pine-400" />
                      <span>Promo codes</span>
                    </span>
                    {appliedCoupon && (
                      <button
                        type="button"
                        onClick={() => setAppliedCoupon(null)}
                        className="text-[11px] font-semibold text-harvest-600 dark:text-harvest-400 hover:underline"
                      >
                        Remove {appliedCoupon.code}
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleManualCouponSubmit} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter promo code (e.g. YASHI50)"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value);
                        if (couponError) setCouponError('');
                      }}
                      className="flex-1 h-9 px-3.5 text-xs uppercase placeholder:normal-case placeholder:font-sans font-mono bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#28352F] rounded-full focus:outline-none focus:border-pine-600 text-ink-900 dark:text-linen-50"
                    />
                    <button
                      type="submit"
                      disabled={!couponInput.trim()}
                      className="h-9 px-4 bg-pine-700 hover:bg-pine-800 dark:bg-pine-600 text-white text-xs font-semibold rounded-full disabled:opacity-40 transition-colors shrink-0"
                    >
                      Apply
                    </button>
                  </form>

                  {couponError && (
                    <p className="text-xs text-rose-600 dark:text-rose-400 font-medium px-1">{couponError}</p>
                  )}

                  <div className="space-y-2">
                    {availableCoupons.map((c) => {
                      const isApplied = appliedCoupon?.code === c.code;
                      const meetsMin = totalAmount >= (c.minOrder || 0);
                      const meetsBogo = checkBogoEligible(c);
                      const isEligible = meetsMin && meetsBogo;
                      const amountNeeded = Math.max(0, (c.minOrder || 0) - totalAmount);

                      return (
                        <div
                          key={c.code}
                          className={`p-3 rounded-xl border space-y-1 transition-colors ${
                            isApplied
                              ? 'bg-pine-50 dark:bg-pine-900/35 border-pine-500/70 dark:border-pine-500/70'
                              : 'bg-white dark:bg-[#151E1A] border-linen-200 dark:border-[#24302A]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-linen-100 dark:bg-[#1D2823] text-pine-800 dark:text-pine-300 border border-linen-200 dark:border-[#2B3A32]">
                                {c.code}
                              </span>
                              {c.minOrder > 0 && (
                                <span className="text-[10px] font-medium text-ink-500 dark:text-[#9CA6A1]">
                                  Min. ₹{c.minOrder}
                                </span>
                              )}
                            </div>

                            {isApplied ? (
                              <span className="text-[11px] font-semibold text-pine-700 dark:text-pine-400 shrink-0 inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Applied
                              </span>
                            ) : isEligible ? (
                              <button
                                type="button"
                                onClick={() => handleApplyCoupon(c)}
                                className="h-7 px-3 rounded-full bg-pine-50 dark:bg-pine-900/60 hover:bg-pine-700 text-pine-800 dark:text-pine-300 hover:text-white text-[11px] font-semibold transition-colors shrink-0"
                              >
                                Apply
                              </button>
                            ) : (
                              <span className="text-[10px] font-medium text-ink-400 dark:text-[#7E8A84] shrink-0">
                                {!meetsMin ? `Add ₹${amountNeeded}` : 'Not eligible'}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-ink-500 dark:text-[#A3AEA8] leading-relaxed">
                            {c.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Suggested Add-ons */}
                {suggestedItems.length > 0 && (
                  <div className="pt-3 border-t border-linen-200 dark:border-[#24302A]">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400 dark:text-[#7E8A84] mb-2">
                      Quick add
                    </p>
                    <div className="space-y-1.5">
                      {suggestedItems.map((sug) => (
                        <div
                          key={sug.id}
                          className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#24302A]"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={sug.image}
                              alt={sug.name}
                              className="w-9 h-9 rounded-lg object-cover bg-linen-100 dark:bg-[#1D2823] shrink-0"
                              onError={(e) => { e.currentTarget.src = './images/hero_banner.jpg'; }}
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-ink-900 dark:text-linen-50 truncate">{sug.name}</p>
                              <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1] tabular-nums">₹{sug.price} · {sug.unit}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onAddToCart(sug)}
                            className="h-7 px-3 rounded-full bg-pine-50 dark:bg-pine-900/50 hover:bg-pine-700 hover:text-white text-pine-800 dark:text-pine-300 text-[11px] font-semibold transition-colors shrink-0"
                          >
                            + Add
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer Summary */}
          {items.length > 0 && (
            <div className="p-4 sm:p-5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-linen-200 dark:border-[#24302A] bg-white dark:bg-[#151E1A] space-y-3 shrink-0">
              <div className="space-y-1.5 text-xs text-ink-500 dark:text-[#9CA6A1] tabular-nums">
                <div className="flex justify-between">
                  <span>MRP total</span>
                  <span>₹{totalMrp}</span>
                </div>
                {totalProductSavings > 0 && (
                  <div className="flex justify-between text-pine-700 dark:text-pine-400">
                    <span>Store savings</span>
                    <span>−₹{totalProductSavings}</span>
                  </div>
                )}
                {appliedCoupon && (
                  <div className="flex justify-between text-pine-700 dark:text-pine-400">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span>−₹{couponDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery ({shopSettings?.maxDeliveryRadiusKm || 5} km)</span>
                  <span className="font-semibold text-pine-700 dark:text-pine-400">Free</span>
                </div>
                <div className="flex justify-between text-base font-bold text-ink-900 dark:text-linen-50 pt-2.5 border-t border-linen-200 dark:border-[#24302A]">
                  <span>Total</span>
                  <span>₹{finalPayable}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={isBelowMin}
                onClick={onProceedCheckout}
                className="w-full h-12 rounded-full bg-pine-700 hover:bg-pine-800 dark:bg-pine-600 dark:hover:bg-pine-500 disabled:bg-linen-200 dark:disabled:bg-[#24302A] disabled:text-ink-400 dark:disabled:text-[#7E8A84] disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.99] tabular-nums"
              >
                {isBelowMin ? (
                  <span>Add ₹{needed} more to checkout</span>
                ) : (
                  <>
                    <span>Proceed to checkout · ₹{finalPayable}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <p className="text-[11px] text-center text-ink-400 dark:text-[#7E8A84] inline-flex items-center justify-center gap-1 w-full">
                <Truck className="w-3 h-3" />
                <span>Free delivery strictly within {shopSettings?.maxDeliveryRadiusKm || 5} km</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
