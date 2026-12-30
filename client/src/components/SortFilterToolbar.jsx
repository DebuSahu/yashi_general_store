import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { SlidersHorizontal, ArrowUpDown, Grid, List, RotateCcw, X, Check } from 'lucide-react';

export default function SortFilterToolbar({
  sortBy,
  setSortBy,
  filterVegOnly,
  setFilterVegOnly,
  filterDealsOnly,
  setFilterDealsOnly,
  filterInStockOnly,
  setFilterInStockOnly,
  selectedPriceRange,
  setSelectedPriceRange,
  selectedBrand,
  setSelectedBrand,
  availableBrands = [],
  viewMode,
  setViewMode,
  totalResults = 0,
  onResetFilters
}) {
  const [sheetOpen, setSheetOpen] = useState(false);

  const priceRanges = [
    { id: 'all', label: 'Any price' },
    { id: 'under-50', label: 'Under ₹50' },
    { id: '50-150', label: '₹50–₹150' },
    { id: '150-300', label: '₹150–₹300' },
    { id: '300-plus', label: '₹300+' }
  ];

  const sortOptions = [
    { id: 'featured', label: 'Featured' },
    { id: 'price-asc', label: 'Price: Low to high' },
    { id: 'price-desc', label: 'Price: High to low' },
    { id: 'rating', label: 'Top rated' },
    { id: 'discount', label: 'Biggest savings' },
    { id: 'name', label: 'Name: A to Z' }
  ];

  const activeFilterCount =
    (filterVegOnly ? 1 : 0) +
    (filterDealsOnly ? 1 : 0) +
    (filterInStockOnly ? 1 : 0) +
    (selectedPriceRange !== 'all' ? 1 : 0) +
    (selectedBrand !== 'all' ? 1 : 0) +
    (sortBy !== 'featured' ? 1 : 0);

  const chipClass = (active) =>
    `shrink-0 whitespace-nowrap h-8 px-3 rounded-full text-xs font-medium border transition-colors ${
      active
        ? 'bg-pine-700 dark:bg-pine-600 text-white border-pine-700 dark:border-pine-600'
        : 'bg-white dark:bg-[#151E1A] text-ink-700 dark:text-linen-200 border-linen-200 dark:border-[#28352F] hover:border-pine-300 dark:hover:border-pine-600'
    }`;

  return (
    <div className="mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-linen-200 dark:border-[#24302A]">
      {/* MOBILE: Clean single horizontal row (Filters sheet button + quick chips + count) */}
      <div className="sm:hidden flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className={`shrink-0 h-8 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
            activeFilterCount > 0
              ? 'bg-pine-700 dark:bg-pine-600 text-white border-pine-700'
              : 'bg-white dark:bg-[#151E1A] text-ink-900 dark:text-linen-50 border-linen-200 dark:border-[#28352F]'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="min-w-[16px] h-4 px-1 rounded-full bg-white/20 text-[10px] font-bold flex items-center justify-center tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setFilterDealsOnly(!filterDealsOnly)}
          className={chipClass(filterDealsOnly)}
        >
          On sale
        </button>

        <button
          type="button"
          onClick={() => setFilterInStockOnly(!filterInStockOnly)}
          className={chipClass(filterInStockOnly)}
        >
          In stock
        </button>

        <button
          type="button"
          onClick={() => setFilterVegOnly(!filterVegOnly)}
          className={chipClass(filterVegOnly)}
        >
          Pure veg
        </button>

        <span className="ml-auto pl-2 shrink-0 text-[11px] font-medium text-ink-400 dark:text-[#7E8A84] tabular-nums">
          {totalResults} items
        </span>
      </div>

      {/* DESKTOP: Clean dropdown toolbar + quick chips */}
      <div className="hidden sm:block space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-medium text-ink-500 dark:text-[#9CA6A1] tabular-nums">
              <strong className="font-semibold text-ink-900 dark:text-linen-50">{totalResults}</strong> products
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-harvest-600 dark:text-harvest-400 hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {availableBrands.length > 0 && (
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                aria-label="Filter by brand"
                className="h-8 text-xs font-medium bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#28352F] rounded-full px-3 text-ink-700 dark:text-linen-200 focus:outline-none focus:border-pine-600 cursor-pointer"
              >
                <option value="all">All brands</option>
                {availableBrands.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            )}

            <div className="inline-flex items-center h-8 bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#28352F] rounded-full pl-3 pr-2 gap-1">
              <SlidersHorizontal className="w-3 h-3 text-ink-400 shrink-0" />
              <select
                value={selectedPriceRange}
                onChange={(e) => setSelectedPriceRange(e.target.value)}
                aria-label="Filter by price"
                className="text-xs font-medium bg-transparent text-ink-700 dark:text-linen-200 focus:outline-none cursor-pointer"
              >
                {priceRanges.map((r) => (
                  <option key={r.id} value={r.id}>{r.label}</option>
                ))}
              </select>
            </div>

            <div className="inline-flex items-center h-8 bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#28352F] rounded-full pl-3 pr-2 gap-1">
              <ArrowUpDown className="w-3 h-3 text-ink-400 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="text-xs font-medium bg-transparent text-ink-700 dark:text-linen-200 focus:outline-none cursor-pointer"
              >
                {sortOptions.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </div>

            <div className="inline-flex items-center bg-linen-100 dark:bg-[#1D2823] p-0.5 rounded-full">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-[#151E1A] text-pine-700 dark:text-pine-300 shadow-sm'
                    : 'text-ink-400 hover:text-ink-900 dark:hover:text-linen-50'
                }`}
                title="Grid view"
                aria-label="Grid view"
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-[#151E1A] text-pine-700 dark:text-pine-300 shadow-sm'
                    : 'text-ink-400 hover:text-ink-900 dark:hover:text-linen-50'
                }`}
                title="List view"
                aria-label="List view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <button type="button" onClick={() => setFilterDealsOnly(!filterDealsOnly)} className={chipClass(filterDealsOnly)}>
            On sale
          </button>
          <button type="button" onClick={() => setFilterInStockOnly(!filterInStockOnly)} className={chipClass(filterInStockOnly)}>
            In stock
          </button>
          <button type="button" onClick={() => setFilterVegOnly(!filterVegOnly)} className={chipClass(filterVegOnly)}>
            Pure veg
          </button>
        </div>
      </div>

      {/* MOBILE FILTER & SORT BOTTOM SHEET */}
      {sheetOpen && typeof document !== 'undefined' && createPortal(
        <div
          onClick={() => setSheetOpen(false)}
          className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-[2px] flex items-end justify-center sm:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white dark:bg-[#151E1A] rounded-t-3xl border-t border-linen-200 dark:border-[#28352F] max-h-[85vh] flex flex-col shadow-2xl animate-modal-in"
          >
            <div className="pt-3 pb-3 px-5 border-b border-linen-100 dark:border-[#24302A] shrink-0">
              <div className="w-10 h-1 bg-linen-200 dark:bg-[#2F3E37] rounded-full mx-auto mb-3" />
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-linen-50">
                  Sort &amp; Filter
                </h3>
                <div className="flex items-center gap-3">
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={onResetFilters}
                      className="text-xs font-semibold text-harvest-600 dark:text-harvest-400"
                    >
                      Reset all
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSheetOpen(false)}
                    className="p-1.5 rounded-full text-ink-400 hover:bg-linen-100 dark:hover:bg-[#1D2823]"
                    aria-label="Close filters"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Sort */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400 dark:text-[#7E8A84] mb-2">
                  Sort by
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {sortOptions.map((opt) => {
                    const active = sortBy === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSortBy(opt.id)}
                        className={`h-10 px-3 rounded-xl text-xs font-medium border flex items-center justify-between transition-colors ${
                          active
                            ? 'bg-pine-50 dark:bg-pine-900/40 text-pine-800 dark:text-pine-300 border-pine-600 dark:border-pine-500 font-semibold'
                            : 'bg-linen-50 dark:bg-[#1D2823] text-ink-700 dark:text-linen-200 border-linen-200 dark:border-[#28352F]'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {active && <Check className="w-3.5 h-3.5 shrink-0 ml-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price range */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400 dark:text-[#7E8A84] mb-2">
                  Price range
                </p>
                <div className="flex flex-wrap gap-2">
                  {priceRanges.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedPriceRange(r.id)}
                      className={chipClass(selectedPriceRange === r.id)}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick filters */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400 dark:text-[#7E8A84] mb-2">
                  Preferences
                </p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setFilterDealsOnly(!filterDealsOnly)} className={chipClass(filterDealsOnly)}>
                    On sale
                  </button>
                  <button type="button" onClick={() => setFilterInStockOnly(!filterInStockOnly)} className={chipClass(filterInStockOnly)}>
                    In stock only
                  </button>
                  <button type="button" onClick={() => setFilterVegOnly(!filterVegOnly)} className={chipClass(filterVegOnly)}>
                    Pure veg
                  </button>
                </div>
              </div>

              {/* Brands */}
              {availableBrands.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400 dark:text-[#7E8A84] mb-2">
                    Brand
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedBrand('all')}
                      className={chipClass(selectedBrand === 'all')}
                    >
                      All brands
                    </button>
                    {availableBrands.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setSelectedBrand(b)}
                        className={chipClass(selectedBrand === b)}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-linen-100 dark:border-[#24302A] shrink-0">
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="w-full h-11 rounded-full bg-pine-700 hover:bg-pine-800 text-white text-sm font-semibold tabular-nums"
              >
                Show {totalResults} products
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
