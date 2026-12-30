import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './components/Navbar';
import DeliveryNoticeBanner from './components/DeliveryNoticeBanner';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import WishlistDrawer from './components/WishlistDrawer';
import OrderHistoryModal from './components/OrderHistoryModal';
import SortFilterToolbar from './components/SortFilterToolbar';
import Toast from './components/Toast';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import AuthModal from './components/AuthModal';
import GoogleAuthModal from './components/GoogleAuthModal';
import OrderTrackerModal from './components/OrderTrackerModal';
import LocationPicker from './components/LocationPicker';
import AdminDashboard from './pages/AdminDashboard';
import YGSLogo from './components/YGSLogo';
import defaultData from './defaultData.json';
import { api } from './api';
import confetti from 'canvas-confetti';
import {
  Carrot,
  ShoppingBag,
  Package,
  Layers,
  MapPin,
  Truck,
  CheckCircle2,
  Clock,
  PhoneCall,
  ShieldCheck,
  Search,
  Sparkles,
  X,
  Milk,
  IceCream,
  BookOpen,
  ArrowRight,
  Zap,
  Tag,
  Star,
  Heart,
  Grid,
  List,
  RotateCcw,
  Sun,
  Moon,
  Store,
  ShoppingCart,
  Mail,
  FileText
} from 'lucide-react';
import {
  buildClientEmailBill
} from './utils/orderReceiptHelper';
import { downloadInvoicePdf } from './utils/pdfInvoiceGenerator';
import FestivalHeroBanner from './components/FestivalHeroBanner';
import InstallAppBanner, { useInstallPrompt } from './components/InstallAppBanner';
import { registerBackHandler } from './utils/backHandler';
import { useScrollLock } from './utils/scrollLock';
import { ANDROID_APK_URL, ANDROID_APK_FILENAME } from './utils/appDownload';
import { Smartphone, Download } from 'lucide-react';

export default function App() {
  // Theme state (Dark / Light mode)
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('gs_theme');
      if (saved) return saved;
      if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
      return 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('gs_theme', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const [isAdminView, setIsAdminView] = useState(false);
  const [products, setProducts] = useState(defaultData.products || []);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [shopSettings, setShopSettings] = useState(defaultData.settings || null);

  // E-Commerce Filter & Sort State
  const [sortBy, setSortBy] = useState('featured');
  const [filterVegOnly, setFilterVegOnly] = useState(false);
  const [filterDealsOnly, setFilterDealsOnly] = useState(false);
  const [filterInStockOnly, setFilterInStockOnly] = useState(false);
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  // Cart state
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('gs_cart');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Wishlist state
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('gs_wishlist');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Applied Coupon State
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Offers & Festival Deals state
  const [offers, setOffers] = useState([]);
  const [dismissedHeroBanner, setDismissedHeroBanner] = useState(false);

  // Toast Notification state
  const [toast, setToast] = useState(null);

  // Quick View / Product Detail Modal State
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // User auth state (SessionStorage so user is automatically logged out when exiting the site tab)
  const [user, setUser] = useState(() => {
    try {
      // Clear legacy localStorage keys to enforce clean logout on exit
      localStorage.removeItem('gs_user');
      localStorage.removeItem('gs_user_token');
      const saved = sessionStorage.getItem('gs_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Admin auth state (SessionStorage)
  const [adminUser, setAdminUser] = useState(() => {
    try {
      localStorage.removeItem('gs_admin_token');
      localStorage.removeItem('gs_admin_user');
      const token = sessionStorage.getItem('gs_admin_token');
      const savedUser = sessionStorage.getItem('gs_admin_user');
      if (token && savedUser) {
        return { username: savedUser, email: savedUser, token };
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [authInitialTab, setAuthInitialTab] = useState('user');

  // Modals state
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [orderHistoryModalOpen, setOrderHistoryModalOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [googleAuthModalOpen, setGoogleAuthModalOpen] = useState(false);
  const [orderTrackerOpen, setOrderTrackerOpen] = useState(false);
  const [targetTrackerOrder, setTargetTrackerOrder] = useState(null);
  const [eligibilityModalOpen, setEligibilityModalOpen] = useState(false);
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const [orderPlacedSuccess, setOrderPlacedSuccess] = useState(null);

  useScrollLock(
    Boolean(
      cartDrawerOpen ||
      wishlistDrawerOpen ||
      orderHistoryModalOpen ||
      checkoutModalOpen ||
      authModalOpen ||
      orderTrackerOpen ||
      eligibilityModalOpen ||
      installGuideOpen ||
      orderPlacedSuccess ||
      quickViewProduct
    )
  );

  const installPrompt = useInstallPrompt();
  const handleApkDownload = () => {
    setToast({
      type: 'success',
      title: 'Downloading Yashi Store APK',
      message: 'Open the downloaded file and tap Install (allow Chrome if asked).'
    });
  };
  const handleInstallApp = async (mode) => {
    if (mode === 'apk') {
      handleApkDownload();
      return;
    }
    if (installPrompt.isIOS) {
      setInstallGuideOpen(true);
      return;
    }
    setInstallGuideOpen(true);
  };

  // Android hardware/gesture Back button: close topmost overlay or step back before exiting
  useEffect(() => {
    if (isAdminView) return; // AdminDashboard owns back navigation while active
    return registerBackHandler(() => {
      if (googleAuthModalOpen) { setGoogleAuthModalOpen(false); return true; }
      if (authModalOpen) { setAuthModalOpen(false); return true; }
      if (orderPlacedSuccess) { setOrderPlacedSuccess(null); return true; }
      if (eligibilityModalOpen) { setEligibilityModalOpen(false); return true; }
      if (installGuideOpen) { setInstallGuideOpen(false); return true; }
      if (orderTrackerOpen) { setOrderTrackerOpen(false); setTargetTrackerOrder(null); return true; }
      if (orderHistoryModalOpen) { setOrderHistoryModalOpen(false); return true; }
      if (quickViewProduct) { setQuickViewProduct(null); return true; }
      if (checkoutModalOpen) { setCheckoutModalOpen(false); return true; }
      if (wishlistDrawerOpen) { setWishlistDrawerOpen(false); return true; }
      if (cartDrawerOpen) { setCartDrawerOpen(false); return true; }
      if (searchTerm.trim()) { setSearchTerm(''); return true; }
      if (selectedCategory !== 'all' || selectedBrand !== 'all' || filterVegOnly || filterDealsOnly || filterInStockOnly || selectedPriceRange !== 'all') {
        setSelectedCategory('all');
        setSelectedBrand('all');
        setFilterVegOnly(false);
        setFilterDealsOnly(false);
        setFilterInStockOnly(false);
        setSelectedPriceRange('all');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      if (window.scrollY > 300) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      return false; // At root home -> native double-back exit prompt
    });
  }, [
    isAdminView,
    googleAuthModalOpen,
    authModalOpen,
    orderPlacedSuccess,
    eligibilityModalOpen,
    installGuideOpen,
    orderTrackerOpen,
    orderHistoryModalOpen,
    quickViewProduct,
    checkoutModalOpen,
    wishlistDrawerOpen,
    cartDrawerOpen,
    searchTerm,
    selectedCategory,
    selectedBrand,
    filterVegOnly,
    filterDealsOnly,
    filterInStockOnly,
    selectedPriceRange
  ]);

  // Sync cart & wishlist to localStorage
  useEffect(() => {
    localStorage.setItem('gs_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('gs_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Load shop settings, products and promotional offers
  const loadInitialData = async () => {
    try {
      const [settingsRes, productsRes, offersRes] = await Promise.all([
        api.getSettings(),
        api.getProducts(selectedCategory, searchTerm),
        api.getOffers().catch(() => ({ offers: [] }))
      ]);

      if (settingsRes?.settings) {
        setShopSettings(settingsRes.settings);
      } else if (settingsRes && typeof settingsRes === 'object') {
        setShopSettings(settingsRes);
      }

      let prods = [];
      if (productsRes?.products && Array.isArray(productsRes.products)) {
        prods = productsRes.products;
      } else if (Array.isArray(productsRes)) {
        prods = productsRes;
      } else if (productsRes?.success && Array.isArray(productsRes.products)) {
        prods = productsRes.products;
      }

      if (!prods || prods.length === 0) {
        prods = defaultData.products || [];
      }

      setProducts(prods);

      // Keep prices/stock inside existing basket synchronized with latest catalog edits
      setCart((prevCart) => {
        if (!prevCart || Object.keys(prevCart).length === 0) return prevCart;
        const byId = new Map(prods.map((p) => [String(p.id), p]));
        let changed = false;
        const nextCart = { ...prevCart };
        for (const key of Object.keys(nextCart)) {
          const latest = byId.get(String(key));
          const cur = nextCart[key];
          if (latest && cur && (
            Number(latest.price) !== Number(cur.price) ||
            latest.name !== cur.name ||
            latest.unit !== cur.unit ||
            latest.inStock !== cur.inStock ||
            latest.mrp !== cur.mrp
          )) {
            nextCart[key] = { ...cur, ...latest, quantity: cur.quantity };
            changed = true;
          }
        }
        return changed ? nextCart : prevCart;
      });

      if (offersRes?.offers && Array.isArray(offersRes.offers)) {
        setOffers(offersRes.offers);
      } else if (defaultData.offers && Array.isArray(defaultData.offers)) {
        setOffers(defaultData.offers);
      }
    } catch (err) {
      console.error('Error fetching initial store data:', err);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, [selectedCategory, searchTerm]);

  // Cart operations
  const handleAddToCart = (product) => {
    setCart((prev) => {
      const existing = prev[product.id];
      const newQty = existing ? existing.quantity + 1 : 1;
      return {
        ...prev,
        [product.id]: {
          ...product,
          quantity: newQty
        }
      };
    });
  };

  const handleUpdateQty = (productId, newQty) => {
    setCart((prev) => {
      if (newQty <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return {
        ...prev,
        [productId]: {
          ...prev[productId],
          quantity: newQty
        }
      };
    });
  };

  const handleRemoveItem = (productId) => {
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });
  };

  // Wishlist operations
  const handleToggleWishlist = (product) => {
    setWishlist((prev) => {
      const copy = { ...prev };
      if (copy[product.id]) {
        delete copy[product.id];
        setToast({
          type: 'wishlist',
          title: 'Removed from Wishlist',
          message: `${product.name} removed from your saved items.`
        });
      } else {
        copy[product.id] = product;
        setToast({
          type: 'wishlist',
          title: 'Saved to Wishlist! ❤️',
          message: `${product.name} added to your favorites.`
        });
        try {
          confetti({
            particleCount: 20,
            spread: 40,
            origin: { y: 0.6 }
          });
        } catch (e) {}
      }
      return copy;
    });
  };

  const handleRemoveFromWishlist = (productId) => {
    setWishlist((prev) => {
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });
  };

  const handleClearWishlist = () => {
    setWishlist({});
    setToast({
      type: 'wishlist',
      title: 'Wishlist Cleared',
      message: 'All saved items removed.'
    });
  };

  // Reorder items from past orders
  const handleReorder = (orderItems) => {
    setCart((prev) => {
      const copy = { ...prev };
      orderItems.forEach((it) => {
        const matched = products.find((p) => p.id === it.id) || it;
        const currentQty = copy[it.id]?.quantity || 0;
        copy[it.id] = {
          ...matched,
          quantity: currentQty + (it.quantity || 1)
        };
      });
      return copy;
    });
    setCartDrawerOpen(true);
  };

  const cartItems = Object.values(cart);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const wishlistCount = Object.keys(wishlist).length;

  // Auth operations
  const handleUserVerified = (userData, token, fullRes = null) => {
    setUser(userData);
    sessionStorage.setItem('gs_user', JSON.stringify(userData));
    sessionStorage.setItem('gs_user_token', token);
    localStorage.removeItem('gs_user');
    localStorage.removeItem('gs_user_token');

    // STRICT SECURITY: Only unlock Admin Portal if fullRes has a verified adminToken
    const email = userData?.email?.trim().toLowerCase();
    const isOwner = email === 'debusahu121@gmail.com';
    const isAuthorized = Boolean(fullRes?.adminToken && (userData?.isAdmin || fullRes?.isAdmin));

    if (isAuthorized) {
      const adminToken = fullRes.adminToken;
      const adminRole = isOwner ? 'superadmin' : (userData?.role === 'superadmin' ? 'superadmin' : 'admin');
      const adminObj = {
        username: email,
        email: email,
        name: userData?.name || 'Store Admin',
        role: adminRole,
        token: adminToken
      };
      setAdminUser(adminObj);
      sessionStorage.setItem('gs_admin_token', adminToken);
      sessionStorage.setItem('gs_admin_user', email);
      localStorage.removeItem('gs_admin_token');
      localStorage.removeItem('gs_admin_user');

      setToast({
        type: 'success',
        title: isOwner ? 'Store Owner Logged In 🛡️' : 'Admin Access Granted 🛡️',
        message: `Admin Portal unlocked for ${email}`
      });
    } else {
      setAdminUser(null);
      sessionStorage.removeItem('gs_admin_token');
      sessionStorage.removeItem('gs_admin_user');
      localStorage.removeItem('gs_admin_token');
      localStorage.removeItem('gs_admin_user');
    }
  };

  const handleLogoutUser = () => {
    try {
      window.Capacitor?.Plugins?.NativeGoogleAuth?.signOut?.();
    } catch {}
    setUser(null);
    setAdminUser(null);
    setIsAdminView(false);
    sessionStorage.removeItem('gs_user');
    sessionStorage.removeItem('gs_user_token');
    sessionStorage.removeItem('gs_admin_token');
    sessionStorage.removeItem('gs_admin_user');
    localStorage.removeItem('gs_user');
    localStorage.removeItem('gs_user_token');
    localStorage.removeItem('gs_admin_token');
    localStorage.removeItem('gs_admin_user');
    setToast({
      type: 'success',
      title: 'Logged Out',
      message: 'You have been logged out safely.'
    });
  };

  const handleAdminLoginSuccess = (adminData, token) => {
    const userObj = {
      username: adminData.username || adminData.email || 'admin',
      email: adminData.email || adminData.username || 'admin',
      name: adminData.name || adminData.username || 'Store Admin',
      role: adminData.role || 'admin',
      token
    };
    setAdminUser(userObj);
    sessionStorage.setItem('gs_admin_token', token);
    sessionStorage.setItem('gs_admin_user', userObj.username);
    localStorage.removeItem('gs_admin_token');
    localStorage.removeItem('gs_admin_user');
    setIsAdminView(true);
  };

  const handleLogoutAdmin = () => {
    setAdminUser(null);
    sessionStorage.removeItem('gs_admin_token');
    sessionStorage.removeItem('gs_admin_user');
    localStorage.removeItem('gs_admin_token');
    localStorage.removeItem('gs_admin_user');
    setIsAdminView(false);
    setToast({
      type: 'info',
      title: 'Admin Session Ended',
      message: 'Admin portal locked.'
    });
  };

  // Admin Direct In-Stock / Out of Stock updater from Storefront
  const handleToggleProductStock = async (productId, inStock) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const updatedStock = inStock ? (p.stock > 0 ? p.stock : 25) : 0;
          return { ...p, inStock, stock: updatedStock };
        }
        return p;
      })
    );

    try {
      const target = products.find((p) => String(p.id) === String(productId));
      const updatedStock = inStock ? (target?.stock > 0 ? target.stock : 25) : 0;
      const res = await api.updateProduct(productId, { inStock, stock: updatedStock }, adminUser?.token);
      if (!res?.success && !res?.product && !res?.id) {
        loadInitialData();
        setToast({ type: 'error', title: 'Update Failed', message: res?.error || 'Could not update stock status.' });
      }
    } catch (err) {
      console.error('Failed to update product stock:', err);
      loadInitialData();
    }
  };

  const handleOpenAdmin = () => {
    if (!adminUser) {
      setToast({
        type: 'error',
        title: 'Admin Access Denied 🔒',
        message: 'Admin Portal is strictly restricted to store owners via authorized Gmail login.'
      });
      return;
    }
    setIsAdminView(true);
  };

  const handleBackToStore = () => {
    setIsAdminView(false);
    loadInitialData();
    if (window.location.hash === '#admin') {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleClaimOffer = (offer) => {
    if (!offer) return;
    if (offer.code) {
      setAppliedCoupon({
        code: offer.code.toUpperCase(),
        description: offer.tagline,
        minOrder: offer.minOrderAmount || 0,
        type: offer.type,
        value: offer.discountValue || 0,
        maxDiscount: offer.maxDiscount || null,
        scope: offer.scope || 'all',
        targetCategory: offer.targetCategory || 'all',
        targetProductIds: offer.targetProductIds || [],
        bogoBuyQty: offer.bogoBuyQty || 1,
        bogoGetQty: offer.bogoGetQty || 1,
        badgeText: offer.badgeText
      });
      setToast({
        type: 'coupon',
        title: 'Offer Activated! 🎉',
        message: `Promo code ${offer.code} applied to your cart!`
      });
    }
    if (offer.scope === 'category' && offer.targetCategory && offer.targetCategory !== 'all') {
      setSelectedCategory(offer.targetCategory);
    }
    const catalogEl = document.getElementById('catalog-section');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const getMatchedOfferForProduct = (product) => {
    if (!product || !offers || offers.length === 0) return null;
    // Only badge product-specific or category-specific deals on cards
    // (Store-wide offers are already shown in the promo banner so cards stay clean)
    const direct = offers.find(
      (o) => o.isActive && o.scope === 'product' && o.targetProductIds?.includes(product.id)
    );
    if (direct) return direct;
    const catMatch = offers.find(
      (o) =>
        o.isActive &&
        o.scope === 'category' &&
        o.targetCategory &&
        o.targetCategory !== 'all' &&
        (product.category || '').toLowerCase() === (o.targetCategory || '').toLowerCase()
    );
    if (catMatch) return catMatch;
    return null;
  };

  // URL hash routing for #admin with strict security guard
  useEffect(() => {
    const checkAdminRoute = () => {
      if (window.location.hash === '#admin' || window.location.search.includes('admin=true')) {
        if (adminUser) {
          setIsAdminView(true);
        } else {
          setIsAdminView(false);
          if (window.location.hash === '#admin') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search.replace(/[?&]admin=true/, ''));
          }
          setToast({
            type: 'error',
            title: 'Admin Access Denied 🔒',
            message: 'Please sign in with your authorized Store Admin Gmail account to access Admin Portal.'
          });
        }
      }
    };
    checkAdminRoute();
    window.addEventListener('hashchange', checkAdminRoute);
    return () => window.removeEventListener('hashchange', checkAdminRoute);
  }, [adminUser]);

  // Handle direct ?bill=... or ?invoice=... links from WhatsApp & Gmail
  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const targetBillId = searchParams.get('bill') || searchParams.get('invoice');
      if (targetBillId) {
        api.getOrderById(targetBillId).then((foundOrder) => {
          if (foundOrder) {
            setTargetTrackerOrder(foundOrder);
            setOrderTrackerOpen(true);
            try {
              downloadInvoicePdf({ order: foundOrder, shopSettings });
            } catch (err) {}
            setToast({
              type: 'success',
              title: 'Official Tax Invoice 📄',
              message: `Order #${foundOrder.id} loaded & PDF bill downloaded!`
            });
          }
        });
      }
    } catch (e) {
      console.warn('Bill param routing error:', e);
    }
  }, [shopSettings]);

  const handleResetFilters = () => {
    setSortBy('featured');
    setFilterVegOnly(false);
    setFilterDealsOnly(false);
    setFilterInStockOnly(false);
    setSelectedPriceRange('all');
    setSelectedBrand('all');
    setSearchTerm('');
  };



  const categoryPills = [
    { id: 'all', label: 'All Items', icon: Layers },
    {
      id: 'dairy',
      label: 'Dairy Products',
      icon: Milk,
      description: 'Fresh Milk, Curd, Paneer, Butter, Pure Desi Ghee & Cheese',
      colorClass: 'bg-sky-100 text-sky-800 border-sky-200',
      bannerImage: './images/dairy_showcase.jpg'
    },
    {
      id: 'icecream',
      label: 'Ice Cream',
      icon: IceCream,
      description: 'Delicious Cones, Cups, Bars, Kulfi & Party Tubs',
      colorClass: 'bg-pink-100 text-pink-800 border-pink-200',
      bannerImage: './images/icecream_showcase.jpg'
    },
    {
      id: 'vegetables',
      label: 'Vegetables',
      icon: Carrot,
      description: 'Farm-Fresh Green Vegetables Restocked Daily',
      colorClass: 'bg-green-100 text-green-800 border-green-200',
      bannerImage: './images/vegetables_showcase.jpg'
    },
    {
      id: 'grocery',
      label: 'Grocery',
      icon: ShoppingBag,
      description: 'Chakki Atta, Basmati Rice, Dal, Edible Oil, Tea & Spices',
      colorClass: 'bg-amber-100 text-amber-800 border-amber-200',
      bannerImage: './images/grocery_showcase.jpg'
    },
    {
      id: 'stationery',
      label: 'Stationery',
      icon: BookOpen,
      description: 'Notebooks, Pens, Pencils, Geometry Box & Study Supplies',
      colorClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      bannerImage: './images/stationery_showcase.jpg'
    },
    {
      id: 'general store',
      label: 'General Store',
      icon: Package,
      description: 'Household Soaps, Detergents & Cleaning Essentials',
      colorClass: 'bg-pine-100 text-pine-800 border-pine-200',
      bannerImage: './images/cleaning_showcase.jpg'
    }
  ];

  const mainCategorySections = categoryPills.filter((c) => c.id !== 'all');

  // Compute available unique brands
  const availableBrands = useMemo(() => {
    const bSet = new Set();
    (products || []).forEach((p) => {
      if (p?.brand && p.brand.trim()) {
        bSet.add(p.brand.trim());
      }
    });
    return Array.from(bSet).sort();
  }, [products]);

  // Comprehensive filtered and sorted products list
  const filteredAndSortedProducts = useMemo(() => {
    let list = (products || []).filter(Boolean);

    // Category filter
    if (selectedCategory !== 'all') {
      list = list.filter(
        (p) =>
          (p?.category || '').toLowerCase().replace(/[\s-_]+/g, '') ===
          selectedCategory.replace(/[\s-_]+/g, '')
      );
    }

    // Search term
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (p) =>
          (p?.name || '').toLowerCase().includes(q) ||
          (p?.brand && p.brand.toLowerCase().includes(q)) ||
          (p?.category || '').toLowerCase().includes(q) ||
          (p?.description && p.description.toLowerCase().includes(q))
      );
    }

    // Brand filter
    if (selectedBrand !== 'all') {
      list = list.filter(
        (p) => p?.brand && p.brand.toLowerCase() === selectedBrand.toLowerCase()
      );
    }

    // Pure Veg filter
    if (filterVegOnly) {
      list = list.filter((p) => p?.isVeg !== false);
    }

    // Hot Deals Only filter (>= 15% discount)
    if (filterDealsOnly) {
      list = list.filter((p) => {
        if (!p) return false;
        const mrp = p?.mrp || Math.round((p?.price || 0) * 1.15);
        const disc = Math.round(((mrp - (p?.price || 0)) / (mrp || 1)) * 100);
        return disc >= 15;
      });
    }

    // In Stock Only
    if (filterInStockOnly) {
      list = list.filter((p) => p?.inStock !== false && (p?.stock ?? 1) > 0);
    }

    // Price range
    if (selectedPriceRange === 'under-50') {
      list = list.filter((p) => (p?.price || 0) < 50);
    } else if (selectedPriceRange === '50-150') {
      list = list.filter((p) => (p?.price || 0) >= 50 && (p?.price || 0) <= 150);
    } else if (selectedPriceRange === '150-300') {
      list = list.filter((p) => (p?.price || 0) > 150 && (p?.price || 0) <= 300);
    } else if (selectedPriceRange === '300-plus') {
      list = list.filter((p) => (p?.price || 0) > 300);
    }

    // Sorting
    if (sortBy === 'price-asc') {
      list.sort((a, b) => (a?.price || 0) - (b?.price || 0));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => (b?.price || 0) - (a?.price || 0));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => (b?.rating || 4.8) - (a?.rating || 4.8));
    } else if (sortBy === 'discount') {
      list.sort((a, b) => {
        if (!a || !b) return 0;
        const mrpA = a?.mrp || Math.round((a?.price || 0) * 1.15);
        const mrpB = b?.mrp || Math.round((b?.price || 0) * 1.15);
        const discA = a?.discountPercent || Math.round(((mrpA - (a?.price || 0)) / (mrpA || 1)) * 100);
        const discB = b?.discountPercent || Math.round(((mrpB - (b?.price || 0)) / (mrpB || 1)) * 100);
        return discB - discA;
      });
    } else if (sortBy === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [
    products,
    selectedCategory,
    searchTerm,
    selectedBrand,
    filterVegOnly,
    filterDealsOnly,
    filterInStockOnly,
    selectedPriceRange,
    sortBy
  ]);

  const isCustomFiltered =
    filterVegOnly ||
    filterDealsOnly ||
    filterInStockOnly ||
    selectedPriceRange !== 'all' ||
    selectedBrand !== 'all' ||
    sortBy !== 'featured' ||
    searchTerm.trim().length > 0;

  // Switch to Admin Dashboard View if requested (guarded by adminUser authorization)
  if (isAdminView) {
    if (!adminUser) {
      setIsAdminView(false);
      return null;
    }
    return (
      <AdminDashboard
        adminUser={adminUser}
        shopSettings={shopSettings}
        theme={theme}
        toggleTheme={toggleTheme}
        onSettingsUpdated={(newSettings) => setShopSettings(newSettings)}
        onBackToStore={handleBackToStore}
        onLogoutAdmin={handleLogoutAdmin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-linen-50 dark:bg-[#0D1411] text-ink-900 dark:text-linen-50 flex flex-col w-full max-w-full overflow-x-hidden transition-colors duration-200">

      {/* 1. SINGLE SLIM UTILITY BAR */}
      <DeliveryNoticeBanner
        onOpenLocationChecker={() => setEligibilityModalOpen(true)}
        minOrder={shopSettings?.minOrderAmount || 100}
        maxRadiusKm={shopSettings?.maxDeliveryRadiusKm || 5}
      />

      {/* 2. CLEAN STICKY NAVBAR */}
      <Navbar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        cartCount={cartCount}
        cartTotal={cartTotal}
        wishlistCount={wishlistCount}
        onOpenCart={() => setCartDrawerOpen(true)}
        onOpenWishlist={() => setWishlistDrawerOpen(true)}
        onOpenOrderHistory={() => setOrderHistoryModalOpen(true)}
        onOpenAuth={() => {
          setAuthInitialTab('user');
          setAuthModalOpen(true);
        }}
        onOpenGoogleAuth={() => setGoogleAuthModalOpen(true)}
        onOpenOrders={() => {
          setTargetTrackerOrder(null);
          setOrderTrackerOpen(true);
        }}
        onOpenAdmin={handleOpenAdmin}
        onOpenLocationChecker={() => setEligibilityModalOpen(true)}
        onInstallApp={installPrompt.isInstalled ? null : handleInstallApp}
        user={user}
        onLogoutUser={handleLogoutUser}
        adminUser={adminUser}
        onLogoutAdmin={handleLogoutAdmin}
        shopSettings={shopSettings}
        products={products}
        onAddToCart={handleAddToCart}
        onOpenQuickView={(p) => setQuickViewProduct(p)}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      {/* 2.2 MOBILE INSTALL APP BANNER (Hidden inside installed PWA or native Android app) */}
      <InstallAppBanner
        onShowGuide={() => setInstallGuideOpen(true)}
        onApkDownload={handleApkDownload}
      />

      {/* 3A. MOBILE FULL-BLEED EDITORIAL HERO (<lg: wide visual card with crisp overlay copy) */}
      <section className="lg:hidden px-3 pt-3 pb-2">
        <div className="relative rounded-2xl overflow-hidden bg-pine-900 min-h-[224px] flex flex-col justify-between p-4 shadow-sm border border-pine-900/20 dark:border-[#24382F]">
          <img
            src="./images/hero_store_mobile.jpg"
            alt="Vegetables, dairy, groceries, ice cream, stationery and household items at Yashi General Store"
            className="absolute inset-0 w-full h-full object-cover object-center"
            onError={(e) => {
              e.currentTarget.src = './images/vegetables_showcase.jpg';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#091812]/90 via-[#091812]/35 to-[#091812]/10" />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#091812]/70 backdrop-blur-md border border-white/15 text-[10px] font-semibold text-harvest-200 tracking-wide">
              <Clock className="w-3 h-3 text-harvest-400 shrink-0" />
              <span>15–30 min · Free ≤{shopSettings?.maxDeliveryRadiusKm || 5} km</span>
            </span>
          </div>

          <div className="relative z-10 pt-14 space-y-2.5">
            <div>
              <h1 className="font-display text-[24px] font-semibold leading-[1.12] text-white drop-shadow-sm">
                Fresh groceries, delivered.
              </h1>
              <p className="text-[11.5px] text-linen-100/90 mt-1">
                Dairy, farm veggies, staples &amp; more · Min. ₹{shopSettings?.minOrderAmount || 100}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('catalog-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="h-8 px-4 rounded-full bg-white text-pine-900 text-[11px] font-semibold inline-flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform"
              >
                <span>Shop now</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setEligibilityModalOpen(true)}
                className="h-8 px-3 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white text-[11px] font-medium inline-flex items-center gap-1 active:scale-95 transition-transform"
              >
                <MapPin className="w-3 h-3" />
                <span>Check zone</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3B. DESKTOP EDITORIAL HERO SECTION (lg+: wide left produce showcase + right copy) */}
      <section className="hidden lg:block max-w-7xl mx-auto w-full px-8 pt-9 pb-8">
        <div className="grid grid-cols-12 gap-10 xl:gap-12 items-center">
          {/* Left Wide Framed Showcase Photo */}
          <div className="col-span-7">
            <div className="relative rounded-3xl overflow-hidden bg-[#0D241B] border border-linen-200 dark:border-[#24302A] shadow-card aspect-[16/9]">
              <img
                src="./images/hero_store_desktop.jpg"
                alt="Vegetables, dairy, groceries, ice cream, stationery and household essentials at Yashi General Store"
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  e.currentTarget.src = './images/vegetables_showcase.jpg';
                }}
              />
              <div className="absolute bottom-4 right-4 bg-white/95 dark:bg-[#151E1A]/95 backdrop-blur-md rounded-2xl px-4 py-3 border border-linen-200/80 dark:border-[#28352F] shadow-sm flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-pine-50 dark:bg-pine-900/50 text-pine-700 dark:text-pine-300 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink-900 dark:text-linen-50">
                    Restocked fresh every morning
                  </p>
                  <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1] tabular-nums">
                    {products.length}+ authentic items · Code <strong className="font-semibold text-harvest-600 dark:text-harvest-400">YASHI50</strong>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Copy */}
          <div className="col-span-5 space-y-5">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-pine-700 dark:text-pine-400">
              <span className="w-6 h-px bg-pine-700 dark:bg-pine-400" />
              <span>Mirpur Cantt, Kanpur · Local Grocer</span>
            </p>

            <h1 className="font-display text-[44px] xl:text-[50px] font-semibold tracking-tight leading-[1.08] text-ink-900 dark:text-linen-50">
              Fresh groceries, delivered calmly to your door.
            </h1>

            <p className="text-[15px] text-ink-500 dark:text-[#A3AEA8] leading-relaxed">
              Daily <strong className="font-semibold text-ink-700 dark:text-linen-200">Amul &amp; Namaste India</strong> dairy, farm-fresh vegetables, pantry staples, ice creams, and stationery — packed by your neighborhood store.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('catalog-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="h-11 px-6 rounded-full bg-pine-700 hover:bg-pine-800 dark:bg-pine-600 dark:hover:bg-pine-500 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-all active:scale-[0.98]"
              >
                <span>Shop essentials</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setEligibilityModalOpen(true)}
                className="h-11 px-5 rounded-full bg-white dark:bg-[#151E1A] hover:bg-linen-100 dark:hover:bg-[#1D2823] text-ink-900 dark:text-linen-50 border border-linen-200 dark:border-[#28352F] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <MapPin className="w-4 h-4 text-pine-700 dark:text-pine-400" />
                <span>Check {shopSettings?.maxDeliveryRadiusKm || 5} km zone</span>
              </button>

              {!installPrompt.isInstalled && !installPrompt.isIOS && (
                <a
                  href={ANDROID_APK_URL}
                  download={ANDROID_APK_FILENAME}
                  onClick={handleApkDownload}
                  className="h-11 px-5 rounded-full bg-harvest-500 hover:bg-harvest-600 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-all active:scale-[0.98]"
                >
                  <Download className="w-4 h-4" />
                  <span>Download App (APK)</span>
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-linen-200 dark:border-[#24302A] text-xs font-medium text-ink-500 dark:text-[#9CA6A1]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-pine-700 dark:text-pine-400" />
                <span>15–30 min delivery</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-pine-700 dark:text-pine-400" />
                <span>Free within {shopSettings?.maxDeliveryRadiusKm || 5} km</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-harvest-500 fill-harvest-500" />
                <span>4.9 rated locally</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3.5 PROMO OFFER STRIP */}
      {!dismissedHeroBanner && offers.find((o) => o.isActive && o.showHeroBanner) && (
        <FestivalHeroBanner
          offer={offers.find((o) => o.isActive && o.showHeroBanner)}
          onClaimOffer={handleClaimOffer}
          onDismiss={() => setDismissedHeroBanner(true)}
        />
      )}

      {/* 3.8A MOBILE UNIFIED HORIZONTAL PHOTO CATEGORY STRIP (Blinkit / Instacart style — no duplicate bars!) */}
      <section className="md:hidden pt-3 pb-1">
        <div className="flex items-start gap-3 overflow-x-auto no-scrollbar px-3 snap-x">
          {/* All Tile */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedBrand('all');
            }}
            className="snap-start shrink-0 w-[64px] flex flex-col items-center gap-1.5 focus:outline-none"
          >
            <div
              className={`w-[60px] h-[60px] rounded-2xl flex items-center justify-center border-2 transition-all ${
                selectedCategory === 'all'
                  ? 'bg-pine-700 text-white border-pine-700 shadow-sm'
                  : 'bg-white dark:bg-[#151E1A] text-pine-700 dark:text-pine-300 border-linen-200 dark:border-[#24302A]'
              }`}
            >
              <Layers className="w-5 h-5" />
            </div>
            <span
              className={`text-[11px] leading-tight text-center ${
                selectedCategory === 'all'
                  ? 'font-semibold text-pine-700 dark:text-pine-300'
                  : 'font-medium text-ink-700 dark:text-linen-200'
              }`}
            >
              All
            </span>
          </button>

          {mainCategorySections.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const shortLabel =
              cat.label === 'Dairy Products'
                ? 'Dairy'
                : cat.label === 'General Store'
                ? 'Essentials'
                : cat.label;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(isActive ? 'all' : cat.id);
                  setSelectedBrand('all');
                  const el = document.getElementById('catalog-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="snap-start shrink-0 w-[64px] flex flex-col items-center gap-1.5 focus:outline-none"
              >
                <div
                  className={`w-[60px] h-[60px] rounded-2xl overflow-hidden border-2 transition-all bg-linen-100 dark:bg-[#151E1A] ${
                    isActive
                      ? 'border-pine-700 dark:border-pine-400 shadow-sm'
                      : 'border-linen-200 dark:border-[#24302A]'
                  }`}
                >
                  <img
                    src={cat.bannerImage}
                    alt={shortLabel}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                </div>
                <span
                  className={`text-[11px] leading-tight text-center truncate w-full ${
                    isActive
                      ? 'font-semibold text-pine-700 dark:text-pine-300'
                      : 'font-medium text-ink-700 dark:text-linen-200'
                  }`}
                >
                  {shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3.8B DESKTOP VISUAL CATEGORY TILES (md+) */}
      <section className="hidden md:block max-w-7xl mx-auto w-full px-6 lg:px-8 pt-6 pb-2">
        <div className="grid grid-cols-6 gap-4">
          {mainCategorySections.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const count = (products || []).filter(
              (p) =>
                (p?.category || '').toLowerCase().replace(/[\s-_]+/g, '') ===
                cat.id.replace(/[\s-_]+/g, '')
            ).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(isActive ? 'all' : cat.id);
                  setSelectedBrand('all');
                  const el = document.getElementById('catalog-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group text-center flex flex-col items-center gap-2 focus:outline-none"
              >
                <div
                  className={`w-full aspect-square max-w-[116px] rounded-2xl overflow-hidden border-2 transition-all bg-linen-100 dark:bg-[#151E1A] ${
                    isActive
                      ? 'border-pine-700 dark:border-pine-400 shadow-sm'
                      : 'border-linen-200/80 dark:border-[#24302A] group-hover:border-pine-300 dark:group-hover:border-pine-600'
                  }`}
                >
                  <img
                    src={cat.bannerImage}
                    alt={cat.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                </div>
                <div>
                  <span
                    className={`text-xs font-semibold block leading-tight transition-colors ${
                      isActive
                        ? 'text-pine-700 dark:text-pine-300'
                        : 'text-ink-900 dark:text-linen-100 group-hover:text-pine-700 dark:group-hover:text-pine-300'
                    }`}
                  >
                    {cat.label === 'Dairy Products' ? 'Dairy' : cat.label}
                  </span>
                  <span className="text-[10px] text-ink-400 dark:text-[#7E8A84] tabular-nums">
                    {count} items
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. DESKTOP STICKY CATEGORY PILL BAR (hidden on mobile to maximize product screen space) */}
      <div className="hidden md:block sticky top-[72px] z-30 bg-linen-50/95 dark:bg-[#0D1411]/95 backdrop-blur-md border-b border-linen-200 dark:border-[#24302A] py-2.5 mt-4 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {categoryPills.map((pill) => {
            const Icon = pill.icon;
            const isActive = selectedCategory === pill.id;
            const count = pill.id === 'all'
              ? (products || []).length
              : (products || []).filter(
                  (p) =>
                    (p?.category || '').toLowerCase().replace(/[\s-_]+/g, '') ===
                    pill.id.replace(/[\s-_]+/g, '')
                ).length;

            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(pill.id);
                  setSelectedBrand('all');
                }}
                className={`flex-shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap border ${
                  isActive
                    ? 'bg-pine-700 dark:bg-pine-600 text-white border-pine-700 dark:border-pine-600 shadow-sm'
                    : 'bg-white dark:bg-[#151E1A] text-ink-700 dark:text-linen-200 border-linen-200 dark:border-[#28352F] hover:border-pine-300 dark:hover:border-pine-600'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-pine-700 dark:text-pine-400'}`} />
                <span>{pill.label}</span>
                <span
                  className={`text-[10px] tabular-nums ${
                    isActive ? 'text-white/80' : 'text-ink-400 dark:text-[#7E8A84]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. PRODUCT CATALOG & TOOLBAR */}
      <main id="catalog-section" className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 md:pt-6 pb-36 md:pb-16 flex-1 min-w-0 scroll-mt-28">

        <SortFilterToolbar
          sortBy={sortBy}
          setSortBy={setSortBy}
          filterVegOnly={filterVegOnly}
          setFilterVegOnly={setFilterVegOnly}
          filterDealsOnly={filterDealsOnly}
          setFilterDealsOnly={setFilterDealsOnly}
          filterInStockOnly={filterInStockOnly}
          setFilterInStockOnly={setFilterInStockOnly}
          selectedPriceRange={selectedPriceRange}
          setSelectedPriceRange={setSelectedPriceRange}
          selectedBrand={selectedBrand}
          setSelectedBrand={setSelectedBrand}
          availableBrands={availableBrands}
          viewMode={viewMode}
          setViewMode={setViewMode}
          totalResults={filteredAndSortedProducts.length}
          onResetFilters={handleResetFilters}
        />

        {loadingProducts ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-[#151E1A] rounded-2xl p-3 border border-linen-200 dark:border-[#24302A] animate-pulse space-y-3">
                <div className="aspect-square bg-linen-100 dark:bg-[#1D2823] rounded-xl" />
                <div className="h-3.5 bg-linen-100 dark:bg-[#1D2823] rounded w-3/4" />
                <div className="h-3 bg-linen-100 dark:bg-[#1D2823] rounded w-1/2" />
                <div className="h-8 bg-linen-100 dark:bg-[#1D2823] rounded-full" />
              </div>
            ))}
          </div>
        ) : isCustomFiltered || selectedCategory !== 'all' ? (
          <div>
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink-900 dark:text-linen-50 tracking-tight">
                  {searchTerm
                    ? `Results for “${searchTerm}”`
                    : selectedCategory !== 'all'
                    ? categoryPills.find((c) => c.id === selectedCategory)?.label || 'Products'
                    : 'Filtered selection'}
                </h2>
                <p className="text-xs sm:text-sm text-ink-500 dark:text-[#9CA6A1] mt-1">
                  Available for express delivery within {shopSettings?.maxDeliveryRadiusKm || 5} km
                </p>
              </div>

              {(isCustomFiltered || selectedCategory !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    handleResetFilters();
                    setSelectedCategory('all');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-700 dark:text-linen-200 bg-white dark:bg-[#151E1A] hover:bg-linen-100 dark:hover:bg-[#1D2823] px-3.5 py-2 rounded-full border border-linen-200 dark:border-[#28352F] transition-colors shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Show all</span>
                </button>
              )}
            </div>

            {filteredAndSortedProducts.length === 0 ? (
              <div className="bg-white dark:bg-[#151E1A] rounded-3xl p-10 sm:p-14 text-center border border-linen-200 dark:border-[#24302A] max-w-md mx-auto my-8 space-y-3">
                <Search className="w-10 h-10 text-linen-300 dark:text-[#3A4A42] mx-auto" />
                <h3 className="font-display text-xl font-semibold text-ink-900 dark:text-linen-50">
                  Nothing matched your search
                </h3>
                <p className="text-xs sm:text-sm text-ink-500 dark:text-[#9CA6A1]">
                  Try another keyword or clear your active filters to browse the full catalog.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleResetFilters();
                    setSelectedCategory('all');
                  }}
                  className="mt-2 h-10 px-5 bg-pine-700 hover:bg-pine-800 text-white text-xs font-semibold rounded-full transition-colors"
                >
                  View all products
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'list'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full'
                    : 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 w-full'
                }
              >
                {filteredAndSortedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    cartQty={cart[product.id]?.quantity || 0}
                    onAddToCart={handleAddToCart}
                    onUpdateQty={handleUpdateQty}
                    isAdmin={Boolean(adminUser)}
                    onToggleStock={handleToggleProductStock}
                    isWishlisted={Boolean(wishlist[product.id])}
                    onToggleWishlist={handleToggleWishlist}
                    onOpenQuickView={(p) => setQuickViewProduct(p)}
                    onShowToast={(t) => setToast(t)}
                    matchedOffer={getMatchedOfferForProduct(product)}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* ALL ITEMS: Airy Editorial Category Sections */
          <div className="space-y-8 sm:space-y-14">
            {mainCategorySections.map((section) => {
              const sectionProducts = (products || []).filter(
                (p) =>
                  (p?.category || '').toLowerCase().replace(/[\s-_]+/g, '') ===
                  section.id.replace(/[\s-_]+/g, '')
              );
              if (sectionProducts.length === 0) return null;
              const SectionIcon = section.icon;

              return (
                <section
                  key={section.id}
                  id={`section-${section.id}`}
                  className="scroll-mt-28 w-full min-w-0"
                >
                  {/* Clean Editorial Section Header */}
                  <div className="flex items-end justify-between gap-3 pb-3 mb-3.5 sm:pb-4 sm:mb-5 border-b border-linen-200 dark:border-[#24302A]">
                    <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                      <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-pine-50 dark:bg-pine-900/40 text-pine-700 dark:text-pine-300 border border-pine-100 dark:border-pine-800/60 flex items-center justify-center shrink-0">
                        <SectionIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <h2 className="font-display text-xl sm:text-[28px] font-semibold text-ink-900 dark:text-linen-50 tracking-tight leading-none">
                            {section.label}
                          </h2>
                          <span className="text-[11px] sm:text-xs font-medium text-ink-400 dark:text-[#7E8A84] tabular-nums">
                            {sectionProducts.length} items
                          </span>
                        </div>
                        <p className="hidden sm:block text-sm text-ink-500 dark:text-[#9CA6A1] mt-1 truncate">
                          {section.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(section.id);
                        const el = document.getElementById('catalog-section');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-pine-700 dark:text-pine-300 hover:text-pine-900 dark:hover:text-pine-200 transition-colors pb-0.5"
                    >
                      <span>View all</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Product Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-5 w-full">
                    {sectionProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        cartQty={cart[product.id]?.quantity || 0}
                        onAddToCart={handleAddToCart}
                        onUpdateQty={handleUpdateQty}
                        isAdmin={Boolean(adminUser)}
                        onToggleStock={handleToggleProductStock}
                        isWishlisted={Boolean(wishlist[product.id])}
                        onToggleWishlist={handleToggleWishlist}
                        onOpenQuickView={(p) => setQuickViewProduct(p)}
                        onShowToast={(t) => setToast(t)}
                        matchedOffer={getMatchedOfferForProduct(product)}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>

      {/* 6. FLOATING CART BAR (Clean single strip above mobile nav; centered pill on desktop) */}
      {cartCount > 0 && !cartDrawerOpen && !checkoutModalOpen && (
        <div className="fixed bottom-[calc(4.1rem+env(safe-area-inset-bottom))] inset-x-3 md:bottom-6 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-md z-50 animate-modal-in">
          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="w-full bg-pine-800 hover:bg-pine-900 dark:bg-pine-600 dark:hover:bg-pine-500 text-white py-2.5 px-3.5 md:py-3 md:px-4 rounded-2xl md:rounded-full shadow-lift flex items-center justify-between gap-3 transition-all active:scale-[0.98]"
          >
            <div className="flex items-center gap-2.5 md:gap-3 min-w-0 tabular-nums">
              <span className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-white/15 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {cartCount}
              </span>
              <div className="text-left min-w-0">
                <span className="text-sm font-semibold block leading-none">
                  ₹{cartTotal}
                </span>
                <span className="text-[11px] text-linen-100/80 block mt-0.5 truncate">
                  {cartTotal < (shopSettings?.minOrderAmount || 100)
                    ? `Add ₹${(shopSettings?.minOrderAmount || 100) - cartTotal} more (min ₹${shopSettings?.minOrderAmount || 100})`
                    : 'Free local delivery ready'}
                </span>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-white text-pine-900 px-3 py-1.5 md:px-3.5 md:py-2 rounded-full shrink-0">
              <span>View basket</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      )}

      {/* 7. FOOTER */}
      <footer className="bg-pine-950 text-linen-200/80 text-xs pt-12 pb-24 md:pb-12 border-t border-pine-900 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-pine-900/90">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <YGSLogo size="sm" />
                <span className="font-display text-xl font-semibold text-linen-50">
                  Yashi General Store
                </span>
              </div>
              <p className="text-linen-200/70 max-w-sm leading-relaxed">
                {shopSettings?.tagline ||
                  'Your neighborhood grocer for fresh vegetables, Amul & Namaste India dairy, household provisions, and stationery.'}
              </p>
              <p className="inline-flex items-center gap-1.5 text-pine-300 font-medium pt-1">
                <Truck className="w-3.5 h-3.5 text-harvest-400" />
                <span>Strictly within {shopSettings?.maxDeliveryRadiusKm || 5} km of Mirpur Cantt, Kanpur</span>
              </p>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-linen-50">
                Visit &amp; Contact
              </h4>
              <p className="leading-relaxed text-linen-200/75">
                {shopSettings?.address ||
                  '510, Elliot Lane, Near Water Tank, Mirpur Cantonment, Kanpur, Uttar Pradesh - 208004'}
              </p>
              <a
                href={shopSettings?.mapsUrl || 'https://maps.app.goo.gl/36DwR1dGU2bfv7KD9'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-harvest-400 hover:text-harvest-200 font-medium transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Open in Google Maps →</span>
              </a>
              <p className="text-linen-200/80 flex items-center gap-2 pt-1">
                <PhoneCall className="w-3.5 h-3.5 text-pine-300 shrink-0" />
                <span>{shopSettings?.phone || '+91 98765 43210'}</span>
              </p>
              <p className="text-linen-200/80 flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-pine-300 shrink-0" />
                <span>{shopSettings?.email || 'debusahu121@gmail.com'}</span>
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-linen-50">
                Quick Links
              </h4>
              <div className="flex flex-col items-start gap-2">
                <button
                  type="button"
                  onClick={() => setWishlistDrawerOpen(true)}
                  className="text-linen-200/75 hover:text-white transition-colors"
                >
                  Saved wishlist ({wishlistCount})
                </button>
                <button
                  type="button"
                  onClick={() => setOrderHistoryModalOpen(true)}
                  className="text-linen-200/75 hover:text-white transition-colors"
                >
                  Order history &amp; reorder
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTargetTrackerOrder(null);
                    setOrderTrackerOpen(true);
                  }}
                  className="text-linen-200/75 hover:text-white transition-colors"
                >
                  Track live order
                </button>
                <button
                  type="button"
                  onClick={() => setEligibilityModalOpen(true)}
                  className="text-linen-200/75 hover:text-white transition-colors"
                >
                  Check delivery zone
                </button>
                {!installPrompt.isInstalled && (
                  installPrompt.isIOS ? (
                    <button
                      type="button"
                      onClick={() => setInstallGuideOpen(true)}
                      className="inline-flex items-center gap-1.5 text-pine-300 hover:text-white font-medium transition-colors"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Install app on iPhone</span>
                    </button>
                  ) : (
                    <a
                      href={ANDROID_APK_URL}
                      download={ANDROID_APK_FILENAME}
                      onClick={handleApkDownload}
                      className="inline-flex items-center gap-1.5 text-pine-300 hover:text-white font-medium transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Android app (APK)</span>
                    </a>
                  )
                )}
                <a
                  href="./privacy-policy.html"
                  className="text-linen-200/60 hover:text-white transition-colors"
                >
                  Privacy policy
                </a>
                {adminUser && (
                  <button
                    type="button"
                    onClick={() => setIsAdminView(true)}
                    className="text-harvest-400 hover:text-harvest-200 font-medium transition-colors"
                  >
                    Admin dashboard →
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row justify-between items-center text-linen-200/45 text-[11px] gap-2">
            <p>&copy; 2026 Yashi General Store (YGS). All rights reserved.</p>
            <p>GPS-verified {shopSettings?.maxDeliveryRadiusKm || 5} km neighborhood delivery.</p>
          </div>
        </div>
      </footer>

      {/* TOAST NOTIFICATION */}
      {toast && <Toast toast={toast} onClose={() => setToast(null)} />}

      {/* PRODUCT QUICK VIEW MODAL */}
      {quickViewProduct && (
        <ProductDetailModal
          product={quickViewProduct}
          isOpen={Boolean(quickViewProduct)}
          onClose={() => setQuickViewProduct(null)}
          cartQty={quickViewProduct ? cart[quickViewProduct?.id]?.quantity || 0 : 0}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateQty}
          isWishlisted={quickViewProduct ? Boolean(wishlist[quickViewProduct?.id]) : false}
          onToggleWishlist={handleToggleWishlist}
          onShowToast={(t) => setToast(t)}
          allProducts={products}
        />
      )}

      {/* WISHLIST DRAWER */}
      <WishlistDrawer
        isOpen={wishlistDrawerOpen}
        onClose={() => setWishlistDrawerOpen(false)}
        wishlist={wishlist}
        onRemoveFromWishlist={handleRemoveFromWishlist}
        onClearWishlist={handleClearWishlist}
        onAddToCart={handleAddToCart}
        onShowToast={(t) => setToast(t)}
      />

      {/* ORDER HISTORY & REORDER MODAL */}
      <OrderHistoryModal
        isOpen={orderHistoryModalOpen}
        onClose={() => setOrderHistoryModalOpen(false)}
        onReorder={handleReorder}
        onTrackOrder={(order) => {
          setTargetTrackerOrder(order);
          setOrderTrackerOpen(true);
        }}
        onShowToast={(t) => setToast(t)}
      />

      {/* CART DRAWER */}
      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onAddToCart={handleAddToCart}
        shopSettings={shopSettings}
        appliedCoupon={appliedCoupon}
        setAppliedCoupon={setAppliedCoupon}
        allProducts={products}
        onShowToast={(t) => setToast(t)}
        offers={offers}
        onProceedCheckout={() => {
          setCartDrawerOpen(false);
          setCheckoutModalOpen(true);
        }}
      />

      {/* CHECKOUT MODAL */}
      <CheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        cart={cart}
        user={user}
        onUserVerified={handleUserVerified}
        shopSettings={shopSettings}
        appliedCoupon={appliedCoupon}
        onShowToast={(t) => setToast(t)}
        onOrderPlacedSuccess={(order) => {
          setCheckoutModalOpen(false);
          setCart({});
          setAppliedCoupon(null);
          setOrderPlacedSuccess(order);
        }}
      />

      {/* STANDALONE SINGLE UNIFIED AUTH MODAL (ADMIN & USER) */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleUserVerified}
        onAdminLoginSuccess={handleAdminLoginSuccess}
        initialTab={authInitialTab}
      />

      {/* GOOGLE PASSWORDLESS GMAIL AUTH MODAL */}
      <GoogleAuthModal
        isOpen={googleAuthModalOpen}
        onClose={() => setGoogleAuthModalOpen(false)}
        onLoginSuccess={handleUserVerified}
        onShowToast={(t) => setToast(t)}
        shopSettings={shopSettings}
        theme={theme}
      />

      {/* USER ORDER TRACKER MODAL */}
      <OrderTrackerModal
        isOpen={orderTrackerOpen}
        onClose={() => {
          setOrderTrackerOpen(false);
          setTargetTrackerOrder(null);
        }}
        user={user}
        targetOrder={targetTrackerOrder}
        onOpenGoogleAuth={() => setGoogleAuthModalOpen(true)}
        shopSettings={shopSettings}
      />

      {/* LOCATION ELIGIBILITY CHECKER MODAL */}
      {eligibilityModalOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden overscroll-contain bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#151E1A] rounded-3xl shadow-card max-w-lg w-full max-h-[90dvh] overflow-y-auto overscroll-contain border border-linen-200 dark:border-[#28352F] p-5 sm:p-6 animate-modal-in text-ink-900 dark:text-linen-50">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-pine-50 dark:bg-pine-900/50 text-pine-700 dark:text-pine-300 flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </span>
                <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-linen-50">
                  Check delivery zone
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEligibilityModalOpen(false)}
                className="p-1.5 text-ink-400 hover:text-ink-900 dark:hover:text-white rounded-full hover:bg-linen-100 dark:hover:bg-[#1D2823] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-ink-500 dark:text-[#9CA6A1] mb-4 leading-relaxed">
              Use your GPS or tap anywhere on the map to verify you are within our {shopSettings?.maxDeliveryRadiusKm || 5} km delivery radius.
            </p>

            <LocationPicker
              shopLat={shopSettings?.latitude || 26.4519124}
              shopLon={shopSettings?.longitude || 80.3537057}
              maxRadiusKm={shopSettings?.maxDeliveryRadiusKm || 5}
            />

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setEligibilityModalOpen(false)}
                className="h-10 px-6 bg-pine-700 hover:bg-pine-800 text-white font-semibold text-xs rounded-full transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ORDER PLACED SUCCESS MODAL */}
      {orderPlacedSuccess && (
        <div className="fixed inset-0 z-50 overflow-hidden overscroll-contain bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#151E1A] rounded-3xl shadow-card max-w-md w-full max-h-[90dvh] overflow-y-auto overscroll-contain border border-linen-200 dark:border-[#28352F] p-6 text-center animate-modal-in text-ink-900 dark:text-linen-50">
            <div className="w-14 h-14 bg-pine-50 dark:bg-pine-900/50 text-pine-700 dark:text-pine-300 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="font-display text-2xl font-semibold text-ink-900 dark:text-linen-50">
              Order placed
            </h3>
            <p className="text-xs sm:text-sm text-ink-500 dark:text-[#9CA6A1] mt-1">
              Yashi General Store has received your delivery request.
            </p>

            <div className="bg-linen-50 dark:bg-[#1D2823] rounded-2xl p-4 my-5 text-left border border-linen-200 dark:border-[#28352F] space-y-2 text-xs tabular-nums">
              <div className="flex justify-between">
                <span className="text-ink-500 dark:text-[#9CA6A1]">Order ID</span>
                <span className="font-semibold text-ink-900 dark:text-linen-50">{orderPlacedSuccess?.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500 dark:text-[#9CA6A1]">Customer</span>
                <span className="font-medium text-ink-900 dark:text-linen-50">{orderPlacedSuccess?.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500 dark:text-[#9CA6A1]">Mobile</span>
                <span className="font-medium text-ink-900 dark:text-linen-50">+91 {orderPlacedSuccess?.customerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500 dark:text-[#9CA6A1]">Distance</span>
                <span className="font-medium text-pine-700 dark:text-pine-400">
                  {orderPlacedSuccess?.distanceKm || '≤ 5.0'} km (eligible)
                </span>
              </div>
              <div className="flex justify-between font-semibold text-ink-900 dark:text-linen-50 pt-2 border-t border-linen-200 dark:border-[#28352F]">
                <span>Total amount</span>
                <span className="text-pine-700 dark:text-pine-400 text-sm">₹{orderPlacedSuccess?.totalAmount}</span>
              </div>
            </div>

            <div className="space-y-2 mb-5">
              <div className="p-3 rounded-2xl bg-pine-50/70 dark:bg-pine-900/30 border border-pine-100 dark:border-pine-800/60 text-left space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-ink-900 dark:text-linen-50">
                    <FileText className="w-4 h-4 text-pine-700 dark:text-pine-300 shrink-0" />
                    <span>PDF bill generated</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadInvoicePdf({ order: orderPlacedSuccess, shopSettings })}
                    className="text-xs font-semibold text-pine-700 dark:text-pine-300 hover:underline shrink-0"
                  >
                    Download
                  </button>
                </div>

                {orderPlacedSuccess?.customerEmail && (
                  <div className="flex items-center justify-between pt-2 border-t border-pine-100 dark:border-pine-800/60 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <Mail className="w-4 h-4 text-pine-700 dark:text-pine-300 shrink-0" />
                      <span className="text-ink-700 dark:text-linen-200 truncate">
                        Receipt sent to {orderPlacedSuccess.customerEmail}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  const ord = orderPlacedSuccess;
                  setOrderPlacedSuccess(null);
                  setTargetTrackerOrder(ord);
                  setOrderTrackerOpen(true);
                }}
                className="w-full h-11 bg-pine-700 hover:bg-pine-800 text-white font-semibold text-sm rounded-full transition-colors"
              >
                Track live order
              </button>
              <button
                type="button"
                onClick={() => setOrderPlacedSuccess(null)}
                className="w-full h-10 bg-linen-100 dark:bg-[#1D2823] hover:bg-linen-200 dark:hover:bg-[#25332C] text-ink-700 dark:text-linen-200 font-semibold text-xs rounded-full transition-colors"
              >
                Continue shopping
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ANDROID / HOME SCREEN APP INSTALL MODAL */}
      {installGuideOpen && (
        <div
          onClick={() => setInstallGuideOpen(false)}
          className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#151E1A] w-full sm:max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-3xl border border-linen-200 dark:border-[#28352F] p-5 pb-[max(2rem,env(safe-area-inset-bottom))] sm:p-6 shadow-card animate-modal-in space-y-4"
          >
            <div className="w-10 h-1 bg-linen-200 dark:bg-[#2F3E37] rounded-full mx-auto sm:hidden -mt-1" />
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img src="./icons/icon-192.png" alt="Yashi Store" className="w-12 h-12 rounded-2xl shadow-sm shrink-0" />
                <div>
                  <h3 className="font-display text-xl font-semibold text-ink-900 dark:text-linen-50 leading-tight">
                    Yashi Store App
                  </h3>
                  <p className="text-xs text-ink-500 dark:text-[#9CA6A1]">
                    Order faster from your phone home screen
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInstallGuideOpen(false)}
                className="p-1.5 rounded-full text-ink-400 hover:bg-linen-100 dark:hover:bg-[#1D2823]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-ink-700 dark:text-linen-200">
              {!installPrompt.isIOS && (
                <div className="p-3.5 rounded-2xl bg-pine-50/70 dark:bg-pine-900/30 border border-pine-200/80 dark:border-pine-800/70 space-y-2">
                  <p className="font-semibold text-pine-900 dark:text-pine-200 flex items-center gap-2">
                    <Download className="w-4 h-4 text-pine-700 dark:text-pine-400" />
                    <span>Direct Android App (.APK) — No Play Store needed</span>
                  </p>
                  <ol className="list-decimal list-inside text-xs text-ink-700 dark:text-linen-200/85 space-y-1 leading-relaxed">
                    <li>Tap <strong>Download Android App (.APK)</strong> below.</li>
                    <li>Open the downloaded <code>yashi-general-store.apk</code> file.</li>
                    <li>Tap <strong>Install</strong> (allow “Install unknown apps” for Chrome if prompted).</li>
                  </ol>
                </div>
              )}

              <div className="p-3.5 rounded-2xl bg-linen-50 dark:bg-[#1D2823] border border-linen-200 dark:border-[#28352F] space-y-1.5">
                <p className="font-semibold text-ink-900 dark:text-linen-50 flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-pine-700 dark:text-pine-400" />
                  <span>Alternative: Browser Home Screen (Android Chrome)</span>
                </p>
                <p className="text-xs text-ink-500 dark:text-[#9CA6A1] leading-relaxed">
                  Tap the <strong>⋮ menu</strong> at the top-right of Chrome, then choose <strong>“Install app”</strong> or <strong>“Add to Home screen”</strong>.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-linen-50 dark:bg-[#1D2823] border border-linen-200 dark:border-[#28352F] space-y-1.5">
                <p className="font-semibold text-ink-900 dark:text-linen-50">Install on iPhone (Safari)</p>
                <p className="text-xs text-ink-500 dark:text-[#9CA6A1] leading-relaxed">
                  Tap the <strong>Share</strong> icon in Safari, scroll down, and tap <strong>“Add to Home Screen”</strong>.
                </p>
              </div>
            </div>

            {!installPrompt.isIOS ? (
              <div className="space-y-2">
                <a
                  href={ANDROID_APK_URL}
                  download={ANDROID_APK_FILENAME}
                  onClick={() => {
                    handleApkDownload();
                    setInstallGuideOpen(false);
                  }}
                  className="w-full h-11 rounded-full bg-pine-700 hover:bg-pine-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Android App (.APK)</span>
                </a>
                {installPrompt.canInstallNative && (
                  <button
                    type="button"
                    onClick={async () => {
                      await installPrompt.triggerInstall();
                      setInstallGuideOpen(false);
                    }}
                    className="w-full h-10 rounded-full bg-linen-100 dark:bg-[#1D2823] hover:bg-linen-200 dark:hover:bg-[#25332C] text-ink-700 dark:text-linen-200 text-xs font-semibold"
                  >
                    Or add Web App to Home Screen
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setInstallGuideOpen(false)}
                className="w-full h-11 rounded-full bg-pine-700 hover:bg-pine-800 text-white text-sm font-semibold"
              >
                Got it
              </button>
            )}
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM NAVIGATION BAR (Clean 4 balanced tabs; Basket lives in docked strip when items > 0!) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#111915]/95 backdrop-blur-md border-t border-linen-200 dark:border-[#24302A] px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-4 shadow-sm transition-colors">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('all');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center text-[10px] gap-0.5 py-0.5 ${
            selectedCategory === 'all'
              ? 'text-pine-700 dark:text-pine-400 font-semibold'
              : 'text-ink-500 dark:text-[#9CA6A1] font-medium'
          }`}
        >
          <Store className="w-5 h-5" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => setWishlistDrawerOpen(true)}
          className="relative flex flex-col items-center justify-center text-ink-500 dark:text-[#9CA6A1] hover:text-pine-700 font-medium text-[10px] gap-0.5 py-0.5"
        >
          <Heart className="w-5 h-5" />
          <span>Saved</span>
          {wishlistCount > 0 && (
            <span className="absolute -top-0.5 left-1/2 translate-x-1.5 bg-harvest-500 text-white font-bold text-[9px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center tabular-nums">
              {wishlistCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setTargetTrackerOrder(null);
            setOrderTrackerOpen(true);
          }}
          className="flex flex-col items-center justify-center text-ink-500 dark:text-[#9CA6A1] hover:text-pine-700 font-medium text-[10px] gap-0.5 py-0.5"
        >
          <Package className="w-5 h-5" />
          <span>Orders</span>
        </button>

        {adminUser ? (
          <button
            type="button"
            onClick={handleOpenAdmin}
            className="flex flex-col items-center justify-center text-pine-800 dark:text-pine-300 font-semibold text-[10px] gap-0.5 py-0.5"
          >
            <ShieldCheck className="w-5 h-5" />
            <span>Admin</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="relative flex flex-col items-center justify-center text-ink-500 dark:text-[#9CA6A1] hover:text-pine-700 font-medium text-[10px] gap-0.5 py-0.5"
          >
            <ShoppingCart className="w-5 h-5" />
            <span>Basket</span>
            {cartCount > 0 && (
              <span className="absolute -top-0.5 left-1/2 translate-x-1.5 bg-pine-700 text-white font-bold text-[9px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        )}
      </nav>

    </div>
  );
}
