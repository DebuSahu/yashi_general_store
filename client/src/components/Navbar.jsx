import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ShoppingBag,
  ShieldCheck,
  Search,
  PackageCheck,
  MapPin,
  Heart,
  History,
  Plus,
  Sun,
  Moon,
  LogOut,
  X,
  ChevronDown,
  User,
  Menu,
  Download
} from 'lucide-react';
import YGSLogo from './YGSLogo';
import { GoogleGLogo } from './GoogleAuthModal';
import { getUserFirstName } from '../utils/userHelper';
import { registerBackHandler } from '../utils/backHandler';
import { useScrollLock } from '../utils/scrollLock';
import { ANDROID_APK_URL, ANDROID_APK_FILENAME, isIOSDevice } from '../utils/appDownload';

export default function Navbar({
  searchTerm,
  setSearchTerm,
  cartCount = 0,
  cartTotal = 0,
  wishlistCount = 0,
  onOpenCart,
  onOpenWishlist,
  onOpenOrderHistory,
  onOpenAuth,
  onOpenGoogleAuth,
  onOpenOrders,
  onOpenAdmin,
  onOpenLocationChecker,
  onInstallApp,
  user,
  onLogoutUser,
  adminUser,
  shopSettings,
  products = [],
  onAddToCart,
  onOpenQuickView,
  theme = 'light',
  toggleTheme
}) {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchContainerRef = useRef(null);
  const accountMenuRef = useRef(null);

  useScrollLock(mobileMenuOpen);

  useEffect(() => {
    if (!mobileMenuOpen && !accountMenuOpen && !isSearchFocused) return;
    return registerBackHandler(() => {
      if (mobileMenuOpen) { setMobileMenuOpen(false); return true; }
      if (accountMenuOpen) { setAccountMenuOpen(false); return true; }
      if (isSearchFocused) { setIsSearchFocused(false); return true; }
      return false;
    });
  }, [mobileMenuOpen, accountMenuOpen, isSearchFocused]);

  const userFirstName = user ? getUserFirstName(user) : '';
  const maxRadius = shopSettings?.maxDeliveryRadiusKm || 5;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setIsSearchFocused(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const autocompleteSuggestions = (searchTerm || '').trim().length >= 2
    ? (products || [])
        .filter((p) =>
          p && (
            (p?.name || '').toLowerCase().includes((searchTerm || '').toLowerCase()) ||
            (p?.brand && p.brand.toLowerCase().includes((searchTerm || '').toLowerCase())) ||
            (p?.category || '').toLowerCase().includes((searchTerm || '').toLowerCase())
          )
        )
        .slice(0, 6)
    : [];

  const trendingTags = [
    'Amul Gold Milk',
    'Malai Paneer',
    'Amul Butter',
    'Fresh Potato',
    'Chakki Atta',
    'Kulfi'
  ];

  return (
    <header className="sticky top-0 z-40 bg-linen-50/95 dark:bg-[#0D1411]/95 backdrop-blur-md border-b border-linen-200 dark:border-[#24302A] transition-colors duration-200 w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 md:h-[72px] gap-2.5 lg:gap-6">

          {/* Left: Brand & Location Chip */}
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2 sm:gap-2.5 text-left group min-w-0"
            >
              <YGSLogo size="sm" className="md:hidden" />
              <YGSLogo size="md" className="hidden md:inline-flex" />
              <div className="min-w-0">
                <span className="font-display text-[17px] md:text-[21px] font-semibold tracking-tight text-ink-900 dark:text-linen-50 block leading-none truncate">
                  Yashi Store
                </span>
                <span className="hidden md:block text-[11px] font-medium text-ink-500 dark:text-[#9CA6A1] mt-0.5 truncate">
                  General &amp; Fresh Grocery
                </span>
                <span className="md:hidden text-[10px] font-medium text-pine-700 dark:text-pine-400 mt-0.5 block truncate">
                  Mirpur Cantt · {maxRadius} km
                </span>
              </div>
            </button>

            {onOpenLocationChecker && (
              <button
                type="button"
                onClick={onOpenLocationChecker}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#28352F] hover:border-pine-300 dark:hover:border-pine-600 text-xs text-ink-700 dark:text-linen-200 transition-colors"
                title="Check if your address is inside our delivery zone"
              >
                <MapPin className="w-3.5 h-3.5 text-pine-700 dark:text-pine-400 shrink-0" />
                <span className="font-medium">Mirpur Cantt</span>
                <span className="text-ink-400 dark:text-[#6E7C76]">·</span>
                <span className="text-pine-700 dark:text-pine-400 font-semibold">{maxRadius} km</span>
              </button>
            )}
          </div>

          {/* Center: Clean Search Bar (Desktop) */}
          <div ref={searchContainerRef} className="hidden md:flex flex-1 max-w-xl relative">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-ink-400 dark:text-[#7E8A84] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search milk, paneer, vegetables, atta, stationery..."
                value={searchTerm}
                onFocus={() => setIsSearchFocused(true)}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setIsSearchFocused(true);
                }}
                className="w-full h-11 pl-11 pr-10 text-sm bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#28352F] rounded-full text-ink-900 dark:text-linen-50 placeholder:text-ink-400 dark:placeholder:text-[#7E8A84] focus:outline-none focus:border-pine-600 dark:focus:border-pine-400 focus:ring-2 focus:ring-pine-600/15 transition-all"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-ink-400 hover:text-ink-900 dark:hover:text-white hover:bg-linen-100 dark:hover:bg-[#1D2823] transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Instant Search Suggestions Dropdown */}
            {isSearchFocused && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#151E1A] rounded-2xl shadow-card border border-linen-200 dark:border-[#28352F] p-3 z-50 animate-modal-in">
                {autocompleteSuggestions.length > 0 ? (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400 dark:text-[#7E8A84] px-2 mb-1.5">
                      Matches ({autocompleteSuggestions.length})
                    </p>
                    <div className="divide-y divide-linen-100 dark:divide-[#202B26]">
                      {autocompleteSuggestions.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => {
                            onOpenQuickView?.(item);
                            setIsSearchFocused(false);
                          }}
                          className="flex items-center justify-between px-2 py-2 rounded-xl hover:bg-linen-50 dark:hover:bg-[#1C2621] cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-10 h-10 rounded-lg object-cover bg-linen-100 dark:bg-[#1C2621] shrink-0"
                              onError={(e) => { e.currentTarget.src = './images/hero_banner.jpg'; }}
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-ink-900 dark:text-linen-50 truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-ink-500 dark:text-[#9CA6A1] tabular-nums">
                                <span className="font-semibold text-pine-700 dark:text-pine-400">₹{item.price}</span>
                                <span className="mx-1.5 text-linen-300 dark:text-[#3A4A42]">·</span>
                                <span>{item.unit}</span>
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddToCart?.(item);
                            }}
                            className="w-8 h-8 rounded-full bg-pine-50 dark:bg-pine-900/50 hover:bg-pine-700 text-pine-700 dark:text-pine-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
                            title="Add to cart"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : searchTerm.trim().length >= 2 ? (
                  <p className="text-sm text-ink-500 dark:text-[#9CA6A1] text-center py-4">
                    No products found for “{searchTerm}”
                  </p>
                ) : (
                  <div className="p-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400 dark:text-[#7E8A84] mb-2">
                      Popular searches
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {trendingTags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            setSearchTerm(tag);
                            setIsSearchFocused(false);
                          }}
                          className="text-xs font-medium bg-linen-100 dark:bg-[#1D2823] hover:bg-pine-50 dark:hover:bg-pine-900/50 hover:text-pine-700 dark:hover:text-pine-300 px-3 py-1.5 rounded-full text-ink-700 dark:text-linen-200 transition-colors"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Streamlined Desktop Actions (Theme, Orders/Account menu, Wishlist, Cart) */}
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-10 h-10 rounded-full flex items-center justify-center text-ink-500 dark:text-linen-200 hover:bg-linen-100 dark:hover:bg-[#1D2823] transition-colors"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="w-[18px] h-[18px] text-harvest-400" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              className="relative w-10 h-10 rounded-full flex items-center justify-center text-ink-500 dark:text-linen-200 hover:bg-linen-100 dark:hover:bg-[#1D2823] transition-colors"
              title="Saved wishlist"
              aria-label="Wishlist"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 bg-harvest-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Account & Orders Dropdown */}
            <div ref={accountMenuRef} className="relative">
              {user ? (
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="h-10 pl-1.5 pr-3 rounded-full bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#28352F] hover:border-pine-300 dark:hover:border-pine-600 flex items-center gap-2 transition-colors"
                >
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={userFirstName}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-pine-700 text-white text-xs font-semibold flex items-center justify-center">
                      {userFirstName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-xs font-semibold text-ink-900 dark:text-linen-50 max-w-[84px] truncate">
                    {userFirstName}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-ink-400" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="h-10 px-3.5 rounded-full bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#28352F] hover:border-pine-300 dark:hover:border-pine-600 text-xs font-semibold text-ink-900 dark:text-linen-50 flex items-center gap-1.5 transition-colors"
                >
                  <User className="w-4 h-4 text-ink-500 dark:text-[#9CA6A1]" />
                  <span>Account</span>
                  <ChevronDown className="w-3.5 h-3.5 text-ink-400" />
                </button>
              )}

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#151E1A] rounded-2xl shadow-card border border-linen-200 dark:border-[#28352F] p-2 z-50 animate-modal-in">
                  {user ? (
                    <div className="px-3 py-2.5 mb-1 border-b border-linen-100 dark:border-[#24302A]">
                      <p className="text-sm font-semibold text-ink-900 dark:text-linen-50 truncate">
                        {user?.name || userFirstName}
                      </p>
                      <p className="text-xs text-ink-500 dark:text-[#9CA6A1] truncate mt-0.5">
                        {user?.email || 'Verified customer'}
                      </p>
                    </div>
                  ) : (
                    <div className="p-1.5 mb-1 border-b border-linen-100 dark:border-[#24302A] space-y-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onOpenGoogleAuth?.();
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-linen-50 dark:bg-[#1D2823] hover:bg-linen-100 dark:hover:bg-[#25332C] border border-linen-200 dark:border-[#2C3A33] text-xs font-semibold text-ink-900 dark:text-linen-50 flex items-center justify-center gap-2 transition-colors"
                      >
                        <GoogleGLogo className="w-4 h-4" />
                        <span>Sign in with Google</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onOpenAuth?.();
                        }}
                        className="w-full py-1.5 text-[11px] font-medium text-ink-500 dark:text-[#9CA6A1] hover:text-pine-700 dark:hover:text-pine-300 transition-colors"
                      >
                        More sign-in options
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onOpenOrders?.();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-ink-700 dark:text-linen-200 hover:bg-linen-50 dark:hover:bg-[#1D2823] transition-colors"
                  >
                    <PackageCheck className="w-4 h-4 text-pine-700 dark:text-pine-400" />
                    <span>Track live order</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onOpenOrderHistory?.();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-ink-700 dark:text-linen-200 hover:bg-linen-50 dark:hover:bg-[#1D2823] transition-colors"
                  >
                    <History className="w-4 h-4 text-ink-500 dark:text-[#9CA6A1]" />
                    <span>Order history &amp; reorder</span>
                  </button>

                  {onOpenLocationChecker && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenLocationChecker();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-ink-700 dark:text-linen-200 hover:bg-linen-50 dark:hover:bg-[#1D2823] transition-colors"
                    >
                      <MapPin className="w-4 h-4 text-ink-500 dark:text-[#9CA6A1]" />
                      <span>Check {maxRadius} km delivery zone</span>
                    </button>
                  )}

                  {onInstallApp && (
                    isIOSDevice() ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onInstallApp();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-pine-800 dark:text-pine-300 hover:bg-pine-50 dark:hover:bg-pine-900/40 transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        <span>Install App</span>
                      </button>
                    ) : (
                      <a
                        href={ANDROID_APK_URL}
                        download={ANDROID_APK_FILENAME}
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onInstallApp('apk');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-pine-800 dark:text-pine-300 hover:bg-pine-50 dark:hover:bg-pine-900/40 transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Android App (APK)</span>
                      </a>
                    )
                  )}

                  {adminUser && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenAdmin?.();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 mt-1 rounded-xl text-xs font-semibold text-pine-800 dark:text-pine-300 bg-pine-50 dark:bg-pine-900/40 hover:bg-pine-100 dark:hover:bg-pine-900/70 transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin Dashboard</span>
                    </button>
                  )}

                  {user && (
                    <div className="pt-1 mt-1 border-t border-linen-100 dark:border-[#24302A]">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onLogoutUser?.();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Primary Basket Pill */}
            <button
              type="button"
              onClick={onOpenCart}
              className="h-10 pl-3.5 pr-4 ml-1 rounded-full bg-pine-700 hover:bg-pine-800 dark:bg-pine-600 dark:hover:bg-pine-500 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all active:scale-[0.98] tabular-nums"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{cartCount > 0 ? `₹${cartTotal}` : 'Basket'}</span>
              {cartCount > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-harvest-500 text-white text-[11px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          {/* Mobile Right: Compact Theme + Account/Menu Trigger */}
          <div className="flex md:hidden items-center gap-1 shrink-0">
            {onOpenLocationChecker && (
              <button
                type="button"
                onClick={onOpenLocationChecker}
                className="h-8 px-2.5 rounded-full bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#28352F] text-[11px] font-semibold text-pine-700 dark:text-pine-300 inline-flex items-center gap-1"
                aria-label="Check delivery zone"
              >
                <MapPin className="w-3 h-3" />
                <span>{maxRadius} km</span>
              </button>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-8 h-8 rounded-full flex items-center justify-center text-ink-500 dark:text-linen-200 hover:bg-linen-100 dark:hover:bg-[#1D2823] transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-harvest-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#28352F] text-ink-900 dark:text-linen-50 overflow-hidden"
              aria-label="Open menu"
            >
              {user ? (
                user?.avatar ? (
                  <img src={user.avatar} alt={userFirstName} className="w-full h-full object-cover" />
                ) : (
                  <span className="w-full h-full bg-pine-700 text-white text-xs font-semibold flex items-center justify-center">
                    {userFirstName.charAt(0).toUpperCase()}
                  </span>
                )
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden pb-2.5">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-ink-400 dark:text-[#7E8A84] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search milk, veggies, atta, stationery..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-9 pl-10 pr-9 text-xs bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#28352F] rounded-full text-ink-900 dark:text-linen-50 placeholder:text-ink-400 dark:placeholder:text-[#7E8A84] focus:outline-none focus:border-pine-600 transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-400 hover:text-ink-900 dark:hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu Bottom Sheet */}
      {mobileMenuOpen && typeof document !== 'undefined' && createPortal(
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-[2px] flex items-end justify-center md:hidden overflow-hidden overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white dark:bg-[#151E1A] rounded-t-3xl border-t border-linen-200 dark:border-[#28352F] p-5 pb-[max(2rem,env(safe-area-inset-bottom))] space-y-4 shadow-2xl max-h-[85dvh] overflow-y-auto overscroll-contain animate-modal-in"
          >
            <div className="w-10 h-1 bg-linen-200 dark:bg-[#2F3E37] rounded-full mx-auto -mt-1" />

            <div className="flex items-center justify-between pb-2 border-b border-linen-100 dark:border-[#24302A]">
              <span className="font-display text-lg font-semibold text-ink-900 dark:text-linen-50">
                Account &amp; Menu
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-full text-ink-400 hover:bg-linen-100 dark:hover:bg-[#1D2823]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {user ? (
              <div className="flex items-center gap-3 p-3.5 bg-linen-50 dark:bg-[#1D2823] rounded-2xl border border-linen-200 dark:border-[#28352F]">
                {user?.avatar ? (
                  <img src={user.avatar} alt={userFirstName} className="w-11 h-11 rounded-full object-cover shrink-0" />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-pine-700 text-white font-semibold flex items-center justify-center shrink-0">
                    {userFirstName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink-900 dark:text-linen-50 truncate">{user?.name || userFirstName}</p>
                  <p className="text-xs text-ink-500 dark:text-[#9CA6A1] truncate">{user?.email || 'Verified account'}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenGoogleAuth?.();
                  }}
                  className="w-full py-3 px-4 rounded-2xl bg-pine-700 hover:bg-pine-800 text-white text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors"
                >
                  <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center">
                    <GoogleGLogo className="w-3.5 h-3.5" />
                  </span>
                  <span>Continue with Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth?.();
                  }}
                  className="w-full py-2 text-xs font-medium text-ink-500 dark:text-[#9CA6A1]"
                >
                  Other sign-in options
                </button>
              </div>
            )}

            <div className="space-y-1">
              {adminUser && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAdmin?.();
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-2xl bg-pine-50 dark:bg-pine-900/40 text-pine-800 dark:text-pine-300 text-sm font-semibold"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin Dashboard</span>
                  </span>
                  <span className="text-xs">Open →</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenOrders?.();
                }}
                className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-linen-50 dark:hover:bg-[#1D2823] text-sm font-medium text-ink-700 dark:text-linen-200"
              >
                <PackageCheck className="w-4 h-4 text-pine-700 dark:text-pine-400" />
                <span>Track live orders</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenOrderHistory?.();
                }}
                className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-linen-50 dark:hover:bg-[#1D2823] text-sm font-medium text-ink-700 dark:text-linen-200"
              >
                <History className="w-4 h-4 text-ink-500 dark:text-[#9CA6A1]" />
                <span>Past orders &amp; reorder</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenWishlist?.();
                }}
                className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-linen-50 dark:hover:bg-[#1D2823] text-sm font-medium text-ink-700 dark:text-linen-200"
              >
                <span className="flex items-center gap-3">
                  <Heart className="w-4 h-4 text-harvest-500" />
                  <span>Saved wishlist</span>
                </span>
                {wishlistCount > 0 && (
                  <span className="text-xs font-semibold bg-harvest-500 text-white px-2 py-0.5 rounded-full">
                    {wishlistCount}
                  </span>
                )}
              </button>

              {onOpenLocationChecker && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenLocationChecker();
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-linen-50 dark:hover:bg-[#1D2823] text-sm font-medium text-ink-700 dark:text-linen-200"
                >
                  <MapPin className="w-4 h-4 text-ink-500 dark:text-[#9CA6A1]" />
                  <span>Check {maxRadius} km delivery zone</span>
                </button>
              )}

              {onInstallApp && (
                isIOSDevice() ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onInstallApp();
                    }}
                    className="w-full flex items-center gap-3 p-3 rounded-2xl bg-pine-50/70 dark:bg-pine-900/30 text-sm font-semibold text-pine-800 dark:text-pine-300"
                  >
                    <Download className="w-4 h-4" />
                    <span>Add App to Home Screen</span>
                  </button>
                ) : (
                  <a
                    href={ANDROID_APK_URL}
                    download={ANDROID_APK_FILENAME}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onInstallApp('apk');
                    }}
                    className="w-full flex items-center gap-3 p-3 rounded-2xl bg-pine-50/70 dark:bg-pine-900/30 text-sm font-semibold text-pine-800 dark:text-pine-300"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Android App (APK)</span>
                  </a>
                )
              )}

              {user && (
                <div className="pt-2 border-t border-linen-100 dark:border-[#24302A]">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLogoutUser?.();
                    }}
                    className="w-full flex items-center gap-3 p-3 rounded-2xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-sm font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
}
