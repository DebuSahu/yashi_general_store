import defaultData from './defaultData.json';

// Dynamic API Base URL
// On GitHub Pages (github.io) or Capacitor Android APK, defaults to local browser fallback unless VITE_API_BASE is set
const isGitHubPages = typeof window !== 'undefined' && window.location.hostname.includes('github.io');
const isCapacitorNative = typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());
const API_BASE = import.meta.env.VITE_API_BASE ||
  (isCapacitorNative || isGitHubPages
    ? null
    : typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? (window.location.port === '5173' || window.location.port === '3000' || window.location.port === '4173' ? 'http://localhost:5000/api' : '/api')
    : '/api');

// Haversine formula for 5km delivery radius calculation
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round((R * c) * 10) / 10;
}

// LocalStorage helpers for standalone GitHub Pages mode
function getLocalStore(key, defaultValue) {
  try {
    const val = localStorage.getItem(`ygs_${key}`);
    return val ? JSON.parse(val) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
}

function setLocalStore(key, value) {
  try {
    localStorage.setItem(`ygs_${key}`, JSON.stringify(value));
    return { ok: true };
  } catch (e) {
    console.warn('LocalStorage error:', e);
    const isQuota = e && (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014);
    return {
      ok: false,
      error: isQuota
        ? 'Device storage is full. Please use a smaller photo or a Web URL.'
        : 'Could not save changes to device storage.'
    };
  }
}

function readRawJson(key, fallback = []) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
}

function writeRawJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (e) {
    console.warn('LocalStorage error:', e);
    return { ok: false, error: 'Could not save order history to device storage.' };
  }
}

function canonicalCategory(cat) {
  if (!cat) return '';
  const clean = String(cat).toLowerCase().replace(/[\s-_]+/g, '');
  if (clean === 'dairy' || clean === 'dairyproducts' || clean === 'diairy') return 'dairy';
  if (clean === 'icecream' || clean === 'icecreams' || clean === 'ice') return 'icecream';
  if (clean === 'vegetable' || clean === 'vegetables' || clean === 'veggies') return 'vegetables';
  if (clean === 'grocery' || clean === 'groceries') return 'grocery';
  if (clean === 'stationery' || clean === 'stationary' || clean === 'stationaries') return 'stationery';
  if (clean === 'generalstore' || clean === 'general') return 'general store';
  return String(cat).toLowerCase().trim();
}

function orderTimestamp(o) {
  const raw = o?.updatedAt || o?.createdAt || o?.placedAt || 0;
  const ts = new Date(raw).getTime();
  return Number.isFinite(ts) ? ts : 0;
}

function mergeOrdersById(...lists) {
  const byId = new Map();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const o of list) {
      if (!o || !o.id) continue;
      const key = String(o.id);
      const existing = byId.get(key);
      if (!existing || orderTimestamp(o) > orderTimestamp(existing)) {
        byId.set(key, existing ? { ...existing, ...o } : o);
      }
    }
  }
  return Array.from(byId.values()).sort((a, b) => orderTimestamp(b) - orderTimestamp(a));
}

async function readHttpError(res, fallback) {
  try {
    const data = await res.json();
    if (data && data.error) return data.error;
  } catch {
    // ignore JSON parse failure
  }
  return `${fallback} (HTTP ${res.status})`;
}

const CURRENT_CATALOG_VERSION = 'v5_73_ai_products';
const CURRENT_SETTINGS_VERSION = 'v4_google_apps_script_webhook';

// Initialize local mock data
function initLocalData() {
  const currentVersion = getLocalStore('catalog_version', null);
  const existingProducts = getLocalStore('products', null);

  // Only seed catalog when missing or version changes (never wipe admin deletions/edits!)
  if (currentVersion !== CURRENT_CATALOG_VERSION || !Array.isArray(existingProducts)) {
    setLocalStore('products', defaultData.products || []);
    setLocalStore('catalog_version', CURRENT_CATALOG_VERSION);
  }

  // Auto-upgrade settings with updated store location, store Gmail, and Google Apps Script Webhook
  const currentSettingsVersion = getLocalStore('settings_version', null);
  const existingSettings = getLocalStore('settings', null);
  const configuredWebhook = 'https://script.google.com/macros/s/AKfycbxGQA2IyTH85cT2I0FLZcH3I2-rcwmZUcdNM0h6JRi4RyYfswOEhDkJvK3ChGzNEDDb/exec';
  const configuredDeploymentId = 'AKfycbxGQA2IyTH85cT2I0FLZcH3I2-rcwmZUcdNM0h6JRi4RyYfswOEhDkJvK3ChGzNEDDb';

  if (
    currentSettingsVersion !== CURRENT_SETTINGS_VERSION ||
    !existingSettings ||
    !existingSettings.latitude ||
    existingSettings.latitude < 25 ||
    !existingSettings.email ||
    existingSettings.email === 'contact@yashigeneralstore.com' ||
    !existingSettings.emailWebhookUrl
  ) {
    setLocalStore('settings', {
      ...(defaultData.settings || {}),
      ...(existingSettings || {}),
      email: (existingSettings && existingSettings.email && existingSettings.email !== 'contact@yashigeneralstore.com')
        ? existingSettings.email
        : 'debusahu121@gmail.com',
      emailWebhookUrl: existingSettings?.emailWebhookUrl || configuredWebhook,
      emailDeploymentId: existingSettings?.emailDeploymentId || configuredDeploymentId
    });
    try {
      if (!localStorage.getItem('ygs_email_webhook_url')) {
        localStorage.setItem('ygs_email_webhook_url', configuredWebhook);
      }
    } catch {}
    setLocalStore('settings_version', CURRENT_SETTINGS_VERSION);
  }
  if (!Array.isArray(getLocalStore('orders', null))) {
    setLocalStore('orders', []);
  }
  // Initialize offers once (never resurrect offers if admin intentionally deleted them all)
  const offersInitialized = getLocalStore('offers_initialized', false);
  const localOffers = getLocalStore('offers', null);
  if (!offersInitialized && (!Array.isArray(localOffers) || localOffers.length === 0)) {
    setLocalStore('offers', defaultData.offers || []);
    setLocalStore('offers_initialized', true);
  } else if (!offersInitialized) {
    setLocalStore('offers_initialized', true);
  }
  const primaryOwnerEmail = 'debusahu121@gmail.com';
  let admins = getLocalStore('admins', null);
  if (!admins || !Array.isArray(admins) || admins.length === 0) {
    admins = [
      {
        id: 'admin-owner',
        username: primaryOwnerEmail,
        email: primaryOwnerEmail,
        name: 'Debu Sahu (Store Owner)',
        role: 'superadmin',
        createdAt: new Date().toISOString()
      }
    ];
    setLocalStore('admins', admins);
  } else {
    // Ensure primary owner is always present in admins list
    const hasOwner = admins.some(a => 
      (a.email && a.email.toLowerCase() === primaryOwnerEmail) || 
      (a.username && a.username.toLowerCase() === primaryOwnerEmail)
    );
    if (!hasOwner) {
      admins.unshift({
        id: 'admin-owner',
        username: primaryOwnerEmail,
        email: primaryOwnerEmail,
        name: 'Debu Sahu (Store Owner)',
        role: 'superadmin',
        createdAt: new Date().toISOString()
      });
      setLocalStore('admins', admins);
    }
  }
}
initLocalData();

export const api = {
  // Check if an email is an authorized store admin
  isAuthorizedAdminEmail: (email) => {
    if (!email) return false;
    const clean = String(email).trim().toLowerCase();
    if (clean === 'debusahu121@gmail.com') return true;
    const admins = getLocalStore('admins', []);
    return admins.some(a => 
      (a.email && a.email.toLowerCase() === clean) || 
      (a.username && a.username.toLowerCase() === clean)
    );
  },
  // Store Settings & 5km Radius check
  getSettings: async (lat, lon) => {
    if (API_BASE) {
      try {
        let url = `${API_BASE}/settings`;
        if (lat && lon) url += `?lat=${lat}&lon=${lon}`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          return {
            success: true,
            settings: data.settings || data
          };
        }
      } catch (err) {
        console.warn('Falling back to local store settings:', err.message);
      }
    }

    const settings = getLocalStore('settings', defaultData.settings || {});
    let distanceKm = null;
    let withinDeliveryRadius = true;

    if (lat && lon && settings.latitude && settings.longitude) {
      distanceKm = calculateDistanceKm(
        parseFloat(settings.latitude),
        parseFloat(settings.longitude),
        parseFloat(lat),
        parseFloat(lon)
      );
      withinDeliveryRadius = distanceKm <= (settings.maxDeliveryRadiusKm || 5);
    }

    const normalizedSettings = {
      storeName: settings.storeName || 'Yashi General Store',
      acronym: settings.acronym || 'YGS',
      tagline: settings.tagline || 'Your Daily Grocery, Fresh Vegetables, Amul & Namaste India Dairy & Household Essentials',
      phone: settings.phone || '+91 98765 43210',
      email: settings.email || 'debusahu121@gmail.com',
      address: settings.address || '510, Elliot Lane, Near Water Tank, Mirpur Cantonment, Kanpur, Uttar Pradesh - 208004',
      latitude: Number(settings.latitude) || 26.4519124,
      longitude: Number(settings.longitude) || 80.3537057,
      mapsUrl: settings.mapsUrl || 'https://maps.app.goo.gl/36DwR1dGU2bfv7KD9',
      maxDeliveryRadiusKm: Number(settings.maxDeliveryRadiusKm) || 5,
      minOrderAmount: settings.minOrderAmount !== undefined ? Number(settings.minOrderAmount) : 100,
      deliveryFee: Number(settings.deliveryFee) || 0,
      googleClientId: settings.googleClientId || (() => { try { return localStorage.getItem('ygs_google_client_id') || ''; } catch { return ''; } })(),
      emailWebhookUrl: settings.emailWebhookUrl || (() => { try { return localStorage.getItem('ygs_email_webhook_url') || ''; } catch { return ''; } })(),
      emailDeploymentId: settings.emailDeploymentId || '',
      fast2smsApiKey: settings.fast2smsApiKey || '',
      twilioAccountSid: settings.twilioAccountSid || '',
      twilioAuthToken: settings.twilioAuthToken || '',
      twilioPhoneNumber: settings.twilioPhoneNumber || '',
      userLocation: lat && lon ? { latitude: parseFloat(lat), longitude: parseFloat(lon) } : null,
      distanceKm,
      withinDeliveryRadius
    };

    return {
      success: true,
      settings: normalizedSettings
    };
  },

  updateSettings: async (settingsData, token) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/settings`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(settingsData)
        });
        if (res.ok) return await res.json();
        return { success: false, error: await readHttpError(res, 'Failed to update settings') };
      } catch (err) {
        console.warn('Falling back to local settings update:', err.message);
      }
    }

    const current = getLocalStore('settings', defaultData.settings || {});
    const updated = {
      ...current,
      ...settingsData,
      latitude: settingsData.latitude !== undefined ? (parseFloat(settingsData.latitude) || current.latitude || 26.4519124) : current.latitude,
      longitude: settingsData.longitude !== undefined ? (parseFloat(settingsData.longitude) || current.longitude || 80.3537057) : current.longitude,
      maxDeliveryRadiusKm: settingsData.maxDeliveryRadiusKm !== undefined ? Math.max(0.5, parseFloat(settingsData.maxDeliveryRadiusKm) || 5) : current.maxDeliveryRadiusKm,
      minOrderAmount: settingsData.minOrderAmount !== undefined ? Math.max(0, parseFloat(settingsData.minOrderAmount) || 0) : current.minOrderAmount,
      updatedAt: new Date().toISOString()
    };
    const saved = setLocalStore('settings', updated);
    if (!saved.ok) return { success: false, error: saved.error };
    try {
      if (updated.googleClientId !== undefined) localStorage.setItem('ygs_google_client_id', updated.googleClientId || '');
      if (updated.emailWebhookUrl !== undefined) localStorage.setItem('ygs_email_webhook_url', updated.emailWebhookUrl || '');
    } catch {}
    return { success: true, message: 'Store settings updated successfully', settings: updated };
  },

  // Products
  getProducts: async (category = 'all', search = '') => {
    if (API_BASE) {
      try {
        const params = new URLSearchParams();
        if (category && category !== 'all') params.append('category', category);
        if (search) params.append('search', search);
        const res = await fetch(`${API_BASE}/products?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          return {
            success: true,
            products: Array.isArray(data) ? data : (data.products || [])
          };
        }
      } catch (err) {
        console.warn('Falling back to local products data:', err.message);
      }
    }

    let products = getLocalStore('products', defaultData.products || []);
    if (!products || !Array.isArray(products) || products.length === 0) {
      products = defaultData.products || [];
      setLocalStore('products', products);
    }

    if (category && category !== 'all') {
      const catClean = category.toLowerCase().replace(/[\s-_]+/g, '');
      products = products.filter(p => (p.category || '').toLowerCase().replace(/[\s-_]+/g, '') === catClean);
    }
    if (search) {
      const q = search.toLowerCase();
      products = products.filter(p =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      );
    }
    return {
      success: true,
      products: products
    };
  },

  addProduct: async (productData, token) => {
    const parsedPrice = Number(productData.price);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return { success: false, error: 'Please enter a valid price greater than 0.' };
    }

    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/products`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(productData)
        });
        if (res.ok) return await res.json();
        return { success: false, error: await readHttpError(res, 'Failed to add product') };
      } catch (err) {
        console.warn('Falling back to local product creation:', err.message);
      }
    }

    const stored = getLocalStore('products', defaultData.products || []);
    const products = Array.isArray(stored) ? [...stored] : [];
    const parsedStock = productData.stock !== undefined && productData.stock !== ''
      ? Math.max(0, parseInt(productData.stock, 10) || 0)
      : 50;
    const newProduct = {
      ...productData,
      id: `prod-${Date.now()}`,
      name: (productData.name || '').trim(),
      category: canonicalCategory(productData.category || 'general store'),
      price: parsedPrice,
      mrp: productData.mrp !== undefined ? Math.max(parsedPrice, Number(productData.mrp) || parsedPrice) : parsedPrice,
      unit: (productData.unit || '1 pc').trim(),
      stock: parsedStock,
      description: (productData.description || '').trim(),
      image: (productData.image || '').trim(),
      inStock: productData.inStock !== undefined ? Boolean(productData.inStock) : parsedStock > 0
    };
    products.unshift(newProduct);
    const saved = setLocalStore('products', products);
    if (!saved.ok) return { success: false, error: saved.error };
    return { success: true, message: 'Product added to catalog!', product: newProduct };
  },

  updateProduct: async (id, productData, token) => {
    if (id === undefined || id === null || id === '') {
      return { success: false, error: 'Missing product ID.' };
    }
    if (productData.price !== undefined) {
      const pVal = Number(productData.price);
      if (!Number.isFinite(pVal) || pVal <= 0) {
        return { success: false, error: 'Please enter a valid price greater than 0.' };
      }
    }

    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(productData)
        });
        if (res.ok) return await res.json();
        return { success: false, error: await readHttpError(res, 'Failed to update product') };
      } catch (err) {
        console.warn('Falling back to local product update:', err.message);
      }
    }

    const stored = getLocalStore('products', defaultData.products || []);
    const products = Array.isArray(stored) ? [...stored] : [];
    const index = products.findIndex(p => String(p.id) === String(id));
    if (index === -1) {
      return { success: false, error: 'Product not found in catalog.' };
    }

    const current = products[index];
    const nextPrice = productData.price !== undefined ? Number(productData.price) : current.price;
    const nextStock = productData.stock !== undefined && productData.stock !== ''
      ? Math.max(0, parseInt(productData.stock, 10) || 0)
      : current.stock;
    const nextMrp = productData.mrp !== undefined
      ? Math.max(nextPrice, Number(productData.mrp) || nextPrice)
      : (current.mrp !== undefined && Number(current.mrp) < nextPrice ? nextPrice : current.mrp);

    const updated = {
      ...current,
      ...productData,
      id: current.id,
      name: productData.name !== undefined ? String(productData.name).trim() : current.name,
      category: productData.category !== undefined ? canonicalCategory(productData.category) : current.category,
      price: nextPrice,
      ...(nextMrp !== undefined ? { mrp: nextMrp } : {}),
      unit: productData.unit !== undefined ? String(productData.unit).trim() : current.unit,
      stock: nextStock,
      description: productData.description !== undefined ? String(productData.description).trim() : current.description,
      image: productData.image !== undefined ? String(productData.image).trim() : current.image,
      inStock: productData.inStock !== undefined ? Boolean(productData.inStock) : (productData.stock !== undefined ? nextStock > 0 : current.inStock)
    };
    products[index] = updated;
    const saved = setLocalStore('products', products);
    if (!saved.ok) return { success: false, error: saved.error };
    return { success: true, message: 'Product updated successfully', product: updated };
  },

  deleteProduct: async (id, token) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) return await res.json();
        return { success: false, error: await readHttpError(res, 'Failed to delete product') };
      } catch (err) {
        console.warn('Falling back to local product deletion:', err.message);
      }
    }

    const stored = getLocalStore('products', defaultData.products || []);
    const products = Array.isArray(stored) ? stored : [];
    const next = products.filter(p => String(p.id) !== String(id));
    if (next.length === products.length) {
      return { success: false, error: 'Product not found in catalog.' };
    }
    const saved = setLocalStore('products', next);
    if (!saved.ok) return { success: false, error: saved.error };
    return { success: true, message: 'Product removed' };
  },

  // Upload local photo
  uploadImage: async (imageBase64, filename, token) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ image: imageBase64, filename })
        });
        if (res.ok) return await res.json();
        return { success: false, error: await readHttpError(res, 'Failed to upload image') };
      } catch (err) {
        console.warn('Falling back to base64 image representation:', err.message);
      }
    }

    return {
      success: true,
      message: 'Photo ready for local storage',
      url: imageBase64
    };
  },

  // User Mobile OTP
  sendOtp: async (phone) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/auth/send-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone })
        });
        if (res.ok) {
          const data = await res.json();
          const otpVal = data.simulatedOtp || data.testOtp || '123456';
          return {
            ...data,
            realSmsSent: Boolean(data.realSmsSent),
            simulatedOtp: otpVal,
            testOtp: otpVal
          };
        }
      } catch (err) {
        console.warn('Falling back to simulated OTP:', err.message);
      }
    }

    return {
      success: true,
      realSmsSent: false,
      message: 'Demo mode: instant verification OTP generated',
      simulatedOtp: '123456',
      testOtp: '123456',
      phone
    };
  },

  verifyOtp: async (phone, otp, name) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/auth/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone, otp, name })
        });
        if (res.ok) {
          const data = await res.json();
          return {
            ...data,
            success: true,
            user: {
              ...(data.user || {}),
              phone,
              name: (data.user && data.user.name) || name || 'Customer',
              verified: true
            }
          };
        }
      } catch (err) {
        console.warn('Falling back to simulated OTP verification:', err.message);
      }
    }

    return {
      success: true,
      token: 'demo-user-token-' + Date.now(),
      user: { phone, name: name || 'Valued Customer', verified: true }
    };
  },

  // Google / Gmail Passwordless Login (Requires Admin Password for Admin/Owner emails)
  googleLogin: async ({ email, name, avatar, phone, adminPassword }) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/auth/google`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, name, avatar, phone, adminPassword })
        });
        const data = await res.json();
        if (res.ok) {
          return data;
        } else if (data && data.requiresAdminPassword) {
          return data;
        } else if (data && data.error) {
          return { success: false, error: data.error };
        }
      } catch (err) {
        console.warn('Falling back to local Google login:', err.message);
      }
    }

    const cleanEmail = String(email || 'customer@gmail.com').trim().toLowerCase();
    let customerName = name?.trim();
    if (!customerName || customerName === cleanEmail || customerName.includes('@')) {
      const local = cleanEmail.split('@')[0];
      if (local.toLowerCase().startsWith('debu')) {
        customerName = 'Debu Sahu';
      } else {
        const cleaned = local.replace(/[._\-+]/g, ' ').replace(/\d+/g, '').trim();
        customerName = cleaned
          ? cleaned.split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')
          : 'Customer';
      }
    }
    const customerPhone = phone ? String(phone).replace(/[^0-9]/g, '') : '9876543210';
    const isOwner = cleanEmail === 'debusahu121@gmail.com';
    const isAuthorizedAdmin = isOwner || api.isAuthorizedAdminEmail(cleanEmail);

    // SECURITY CHECK: If this email belongs to an Admin/Owner, verify the admin password!
    let isAdmin = false;
    let adminToken = null;
    let role = 'user';

    if (isAuthorizedAdmin) {
      const admins = getLocalStore('admins', []);
      const match = admins.find(a => 
        (a.email && a.email.toLowerCase() === cleanEmail) || 
        (a.username && a.username.toLowerCase() === cleanEmail)
      );

      const hasCustomPwd = Boolean(match?.password);

      if (!adminPassword) {
        return {
          success: false,
          requiresAdminPassword: true,
          error: 'Admin verification required: Enter your Admin Password to unlock Admin Portal.'
        };
      }

      if (hasCustomPwd ? (adminPassword !== match.password) : (adminPassword !== 'admin123')) {
        return {
          success: false,
          error: 'Incorrect Admin Password. Access denied.'
        };
      }

      // Admin password verified!
      isAdmin = true;
      adminToken = 'admin-jwt-token-' + Date.now();
      role = isOwner ? 'superadmin' : (match?.role || 'admin');
    }

    return {
      success: true,
      token: 'google-token-' + Date.now(),
      isAdmin,
      adminToken,
      user: {
        role,
        email: cleanEmail,
        name: customerName,
        phone: customerPhone,
        avatar: avatar || null,
        authProvider: 'google',
        verified: true,
        isAdmin
      }
    };
  },

  // Admin Login
  adminLogin: async (username, password) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/auth/admin-login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        if (res.ok) return await res.json();
      } catch (err) {
        console.warn('Falling back to local admin verification:', err.message);
      }
    }

    const admins = getLocalStore('admins', []);
    const cleanUser = String(username || '').trim().toLowerCase();
    const match = admins.find(a =>
      ((a.username || '').toLowerCase() === cleanUser) ||
      ((a.email || '').toLowerCase() === cleanUser)
    );
    const pwdOk = match && (match.password ? match.password === password : password === 'admin123');
    if (pwdOk) {
      return {
        success: true,
        token: 'admin-jwt-token-' + Date.now(),
        user: {
          role: 'admin',
          id: match.id,
          username: match.username || match.email,
          name: match.name || match.username || match.email
        }
      };
    }
    return { error: 'Invalid admin username or password' };
  },

  // Admin Accounts & Password Management
  getAdmins: async (token) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/auth/admins`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) return await res.json();
      } catch (err) {
        console.warn('Falling back to local admins list:', err.message);
      }
    }

    const admins = getLocalStore('admins', []);
    const safeAdmins = admins.map(a => ({
      id: a.id,
      username: a.username || a.email,
      email: a.email || a.username,
      name: a.name || a.username,
      role: a.role || 'admin',
      createdAt: a.createdAt
    }));
    return { success: true, admins: safeAdmins };
  },

  addAdmin: async (adminData, token) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/auth/admins`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(adminData)
        });
        if (res.ok) return await res.json();
        const errData = await res.json().catch(() => ({}));
        if (errData.error) return errData;
      } catch (err) {
        console.warn('Falling back to local addAdmin:', err.message);
      }
    }

    const email = (adminData.email || adminData.username || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return { error: 'Please enter a valid Gmail address for the admin' };
    }

    const admins = getLocalStore('admins', []);
    if (admins.some(a => (a.email && a.email.toLowerCase() === email) || (a.username && a.username.toLowerCase() === email))) {
      return { error: `Admin with Gmail '${email}' already exists` };
    }

    const newAdmin = {
      id: `admin-${Date.now()}`,
      username: email,
      email: email,
      name: (adminData.name || email.split('@')[0]).trim(),
      role: adminData.role || 'admin',
      createdAt: new Date().toISOString()
    };
    admins.push(newAdmin);
    const saved = setLocalStore('admins', admins);
    if (!saved.ok) return { success: false, error: saved.error };

    return {
      success: true,
      message: `Admin access granted to ${email}`,
      admin: {
        id: newAdmin.id,
        username: newAdmin.username,
        email: newAdmin.email,
        name: newAdmin.name,
        role: newAdmin.role,
        createdAt: newAdmin.createdAt
      }
    };
  },

  updateAdminPassword: async (id, newPassword, token) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/auth/admins/${id}/password`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ newPassword })
        });
        if (res.ok) return await res.json();
        const errData = await res.json().catch(() => ({}));
        if (errData.error) return errData;
      } catch (err) {
        console.warn('Falling back to local updateAdminPassword:', err.message);
      }
    }

    const admins = getLocalStore('admins', []);
    const target = admins.find(a => String(a.id) === String(id));
    if (!target) return { error: 'Admin account not found' };

    target.password = newPassword;
    target.updatedAt = new Date().toISOString();
    const saved = setLocalStore('admins', admins);
    if (!saved.ok) return { success: false, error: saved.error };
    return { success: true, message: `Password for admin '${target.username || target.email}' updated successfully` };
  },

  changeSelfPassword: async (currentPassword, newPassword, token, currentUsername = 'admin') => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/auth/change-password`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ currentPassword, newPassword })
        });
        if (res.ok) return await res.json();
        const errData = await res.json().catch(() => ({}));
        if (errData.error) return errData;
      } catch (err) {
        console.warn('Falling back to local changeSelfPassword:', err.message);
      }
    }

    const admins = getLocalStore('admins', []);
    const cleanCurrent = String(currentUsername || '').trim().toLowerCase();
    const target = admins.find(a =>
      ((a.username || '').toLowerCase() === cleanCurrent) ||
      ((a.email || '').toLowerCase() === cleanCurrent)
    ) || admins[0];
    if (!target) return { error: 'Admin account not found' };

    const currentMatches = target.password
      ? target.password === currentPassword
      : currentPassword === 'admin123';
    if (!currentMatches) {
      return { error: 'Current password is incorrect' };
    }

    target.password = newPassword;
    target.updatedAt = new Date().toISOString();
    const saved = setLocalStore('admins', admins);
    if (!saved.ok) return { success: false, error: saved.error };
    return { success: true, message: 'Your password has been changed successfully' };
  },

  deleteAdmin: async (id, token, currentUsername = '') => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/auth/admins/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) return await res.json();
        const errData = await res.json().catch(() => ({}));
        if (errData.error) return errData;
      } catch (err) {
        console.warn('Falling back to local deleteAdmin:', err.message);
      }
    }

    let admins = getLocalStore('admins', []);
    const target = admins.find(a => String(a.id) === String(id));
    if (!target) return { error: 'Admin account not found' };

    const targetEmail = (target.email || target.username || '').toLowerCase();
    if (targetEmail === 'debusahu121@gmail.com') {
      return { error: 'Master store owner account (debusahu121@gmail.com) cannot be deleted' };
    }
    if (currentUsername && targetEmail === currentUsername.toLowerCase()) {
      return { error: 'You cannot remove your own active admin account' };
    }

    admins = admins.filter(a => String(a.id) !== String(id));
    const saved = setLocalStore('admins', admins);
    if (!saved.ok) return { success: false, error: saved.error };
    return { success: true, message: `Admin access for '${target.name || target.username}' removed successfully` };
  },

  // Orders & Delivery Requests
  submitOrder: async (orderData) => {
    let orderResult = null;
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderData)
        });
        if (res.ok) {
          const data = await res.json();
          orderResult = data.order || data;
        } else {
          const errData = await res.json().catch(() => ({}));
          return { error: errData.error || 'Failed to submit order to server' };
        }
      } catch (err) {
        console.warn('Falling back to local order submission:', err.message);
      }
    }

    if (!orderResult) {
      const settings = getLocalStore('settings', defaultData.settings || {});
      const minOrder = Number(settings.minOrderAmount) || 100;
      const itemsList = Array.isArray(orderData.items) ? orderData.items : [];
      const computedTotal = itemsList.reduce(
        (s, i) => s + Math.max(0, Number(i.price) || 0) * Math.max(1, Math.floor(Number(i.quantity) || 1)),
        0
      );
      const total = orderData.totalAmount !== undefined ? Number(orderData.totalAmount) : computedTotal;
      if (!Number.isFinite(total) || total < minOrder) {
        return {
          error: `Minimum order value must be ₹${minOrder}. Your current order total is ₹${total}. Please add items worth at least ₹${Math.max(0, minOrder - total)} more to proceed.`
        };
      }

      const existingOrders = mergeOrdersById(
        getLocalStore('orders', []),
        readRawJson('gs_order_history', [])
      );
      const existingIds = new Set(existingOrders.map(o => String(o.id)));
      let orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
      while (existingIds.has(orderId)) {
        orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
      }

      // Deduct stock locally for matching catalog products
      const localProds = getLocalStore('products', defaultData.products || []);
      if (Array.isArray(localProds) && itemsList.length > 0) {
        let touched = false;
        for (const item of itemsList) {
          const prod = localProds.find(p => String(p.id) === String(item.id || item.productId));
          if (prod && prod.stock !== undefined) {
            const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
            prod.stock = Math.max(0, Number(prod.stock) - qty);
            if (prod.stock === 0) prod.inStock = false;
            touched = true;
          }
        }
        if (touched) setLocalStore('products', localProds);
      }

      const now = new Date().toISOString();
      orderResult = {
        ...orderData,
        id: orderId,
        totalAmount: total,
        status: 'Pending',
        createdAt: now,
        updatedAt: now,
        statusHistory: [{ status: 'Pending', timestamp: now, note: 'Delivery request received by store' }]
      };
    }

    // Persist to both ygs_orders and gs_order_history consistently (deduplicated)
    const orders = mergeOrdersById([orderResult], getLocalStore('orders', []));
    const history = mergeOrdersById([orderResult], readRawJson('gs_order_history', []));
    const savedOrders = setLocalStore('orders', orders);
    if (!savedOrders.ok) return { success: false, error: savedOrders.error };
    writeRawJson('gs_order_history', history);

    return {
      success: true,
      order: orderResult
    };
  },

  getOrders: async (queryOrPhone = '', status = 'all', token = null) => {
    let serverOrders = null;
    if (API_BASE) {
      try {
        const params = new URLSearchParams();
        if (queryOrPhone) {
          if (queryOrPhone.includes('@')) {
            params.append('email', queryOrPhone.trim().toLowerCase());
          } else if (queryOrPhone.toLowerCase().startsWith('ord')) {
            params.append('orderId', queryOrPhone.trim());
          } else {
            params.append('phone', queryOrPhone.trim());
          }
          params.append('query', queryOrPhone.trim());
        }
        if (status && status !== 'all') params.append('status', status);
        const headers = {};
        if (token) headers.Authorization = `Bearer ${token}`;
        const res = await fetch(`${API_BASE}/orders?${params.toString()}`, { headers });
        if (res.ok) {
          const data = await res.json();
          serverOrders = Array.isArray(data) ? data : (data.orders || []);
        }
      } catch (err) {
        console.warn('Falling back to local orders query:', err.message);
      }
    }

    // Merge with local orders (including legacy ygs_gs_order_history if any), preferring newest status
    const localStoreOrders = getLocalStore('orders', []);
    const historyOrders = readRawJson('gs_order_history', []);
    const legacyHistory = getLocalStore('gs_order_history', []);
    let deduplicated = mergeOrdersById(
      serverOrders || [],
      localStoreOrders,
      historyOrders,
      legacyHistory
    );

    if (queryOrPhone) {
      const q = String(queryOrPhone).trim().toLowerCase();
      const numOnly = q.replace(/[^0-9]/g, '');

      deduplicated = deduplicated.filter(o => {
        const orderEmail = (o.customerEmail || '').toLowerCase();
        const orderPhone = (o.customerPhone || '').replace(/[^0-9]/g, '');
        const orderId = (o.id || '').toLowerCase();

        if (q.includes('@')) {
          return orderEmail === q;
        }
        if (q.startsWith('ord')) {
          return orderId.includes(q);
        }
        if (numOnly.length >= 4) {
          return orderPhone.includes(numOnly);
        }
        return orderEmail.includes(q) || orderId.includes(q) || (o.customerName || '').toLowerCase().includes(q);
      });
    }

    if (status && status !== 'all') {
      deduplicated = deduplicated.filter(o => (o.status || '').toLowerCase() === status.toLowerCase());
    }

    return {
      success: true,
      orders: deduplicated
    };
  },

  getOrderById: async (orderId) => {
    if (!orderId) return null;
    const cleanId = String(orderId).trim();
    try {
      const res = await api.getOrders(cleanId);
      if (res && res.orders && res.orders.length > 0) {
        const match = res.orders.find(o => String(o.id).toLowerCase() === cleanId.toLowerCase());
        if (match) return match;
        return res.orders[0];
      }
    } catch (e) {
      console.warn('getOrderById error:', e);
    }
    return null;
  },

  updateOrderStatus: async (id, status, token, note = '') => {
    const validStatuses = ['Pending', 'Accepted', 'Packing', 'Out for Delivery', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return { success: false, error: `Invalid order status: ${status}` };
    }

    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/orders/${encodeURIComponent(id)}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status, note })
        });
        if (res.ok) return await res.json();
        return { success: false, error: await readHttpError(res, 'Failed to update order status') };
      } catch (err) {
        console.warn('Falling back to local order status update:', err.message);
      }
    }

    const orders = mergeOrdersById(
      getLocalStore('orders', []),
      readRawJson('gs_order_history', []),
      getLocalStore('gs_order_history', [])
    );
    const order = orders.find(o => String(o.id) === String(id));
    if (!order) return { success: false, error: 'Order not found' };

    const now = new Date().toISOString();
    const updatedOrder = {
      ...order,
      status,
      updatedAt: now,
      ...(note ? { adminNote: note } : {}),
      statusHistory: [
        ...(Array.isArray(order.statusHistory) ? order.statusHistory : []),
        { status, timestamp: now, note: note || `Order marked as ${status}` }
      ]
    };

    const nextOrders = orders.map(o => (String(o.id) === String(id) ? updatedOrder : o));
    const saved = setLocalStore('orders', nextOrders);
    if (!saved.ok) return { success: false, error: saved.error };

    // Keep customer history in sync
    const history = readRawJson('gs_order_history', []);
    if (Array.isArray(history) && history.length > 0) {
      const nextHistory = history.map(o => (String(o.id) === String(id) ? { ...o, ...updatedOrder } : o));
      writeRawJson('gs_order_history', nextHistory);
    }

    return { success: true, message: 'Order status updated', order: updatedOrder };
  },

  // ==========================================
  // OFFERS & FESTIVAL DEALS (Admin Customization)
  // ==========================================
  getOffers: async (activeOnly = false) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/offers?activeOnly=${activeOnly}`);
        if (res.ok) return await res.json();
      } catch (err) {
        console.warn('Falling back to local offers:', err.message);
      }
    }
    const all = getLocalStore('offers', defaultData.offers || []);
    const offers = activeOnly ? all.filter(o => o.isActive) : all;
    return { success: true, count: offers.length, offers };
  },

  createOffer: async (offerData, token) => {
    if (!offerData?.title || !offerData.title.trim()) {
      return { success: false, error: 'Offer title is required' };
    }
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/offers`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(offerData)
        });
        if (res.ok) return await res.json();
        return { success: false, error: await readHttpError(res, 'Failed to create offer') };
      } catch (err) {
        console.warn('Falling back to local createOffer:', err.message);
      }
    }

    const stored = getLocalStore('offers', defaultData.offers || []);
    const offers = Array.isArray(stored) ? [...stored] : [];
    const newOffer = {
      ...offerData,
      id: `offer-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      title: (offerData.title || '').trim(),
      tagline: (offerData.tagline || '').trim(),
      code: (offerData.code || '').trim().toUpperCase(),
      type: offerData.type || 'percent',
      discountValue: Number(offerData.discountValue) || 0,
      bogoBuyQty: Math.max(1, Number(offerData.bogoBuyQty) || 1),
      bogoGetQty: Math.max(1, Number(offerData.bogoGetQty) || 1),
      scope: offerData.scope || 'all',
      targetCategory: offerData.targetCategory || 'all',
      targetProductIds: Array.isArray(offerData.targetProductIds) ? offerData.targetProductIds : [],
      minOrderAmount: Math.max(0, Number(offerData.minOrderAmount) || 0),
      maxDiscount: offerData.maxDiscount !== null && offerData.maxDiscount !== undefined && offerData.maxDiscount !== '' ? Number(offerData.maxDiscount) : null,
      badgeText: (offerData.badgeText || '').trim(),
      bannerTheme: offerData.bannerTheme || 'festival',
      showInAnnouncement: Boolean(offerData.showInAnnouncement),
      showHeroBanner: Boolean(offerData.showHeroBanner),
      isActive: Boolean(offerData.isActive),
      startDate: offerData.startDate || null,
      endDate: offerData.endDate || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    offers.unshift(newOffer);
    const saved = setLocalStore('offers', offers);
    if (!saved.ok) return { success: false, error: saved.error };
    setLocalStore('offers_initialized', true);
    return { success: true, message: `Offer "${newOffer.title}" created successfully!`, offer: newOffer };
  },

  updateOffer: async (id, offerData, token) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/offers/${encodeURIComponent(id)}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(offerData)
        });
        if (res.ok) return await res.json();
        return { success: false, error: await readHttpError(res, 'Failed to update offer') };
      } catch (err) {
        console.warn('Falling back to local updateOffer:', err.message);
      }
    }

    const stored = getLocalStore('offers', defaultData.offers || []);
    const offers = Array.isArray(stored) ? [...stored] : [];
    const idx = offers.findIndex(o => String(o.id) === String(id));
    if (idx !== -1) {
      const existing = offers[idx];
      const updated = {
        ...existing,
        ...offerData,
        id: existing.id,
        createdAt: existing.createdAt,
        title: offerData.title !== undefined ? String(offerData.title).trim() : existing.title,
        tagline: offerData.tagline !== undefined ? String(offerData.tagline).trim() : existing.tagline,
        code: offerData.code !== undefined ? String(offerData.code || '').trim().toUpperCase() : existing.code,
        discountValue: offerData.discountValue !== undefined ? (Number(offerData.discountValue) || 0) : existing.discountValue,
        bogoBuyQty: offerData.bogoBuyQty !== undefined ? Math.max(1, Number(offerData.bogoBuyQty) || 1) : existing.bogoBuyQty,
        bogoGetQty: offerData.bogoGetQty !== undefined ? Math.max(1, Number(offerData.bogoGetQty) || 1) : existing.bogoGetQty,
        targetProductIds: Array.isArray(offerData.targetProductIds) ? offerData.targetProductIds : existing.targetProductIds,
        minOrderAmount: offerData.minOrderAmount !== undefined ? Math.max(0, Number(offerData.minOrderAmount) || 0) : existing.minOrderAmount,
        maxDiscount: offerData.maxDiscount !== undefined
          ? (offerData.maxDiscount === '' || offerData.maxDiscount === null ? null : Number(offerData.maxDiscount))
          : existing.maxDiscount,
        badgeText: offerData.badgeText !== undefined ? String(offerData.badgeText).trim() : existing.badgeText,
        updatedAt: new Date().toISOString()
      };
      offers[idx] = updated;
      const saved = setLocalStore('offers', offers);
      if (!saved.ok) return { success: false, error: saved.error };
      return { success: true, message: `Offer "${updated.title}" updated successfully!`, offer: updated };
    }
    return { success: false, error: 'Offer not found' };
  },

  toggleOfferLive: async (id, token) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/offers/${encodeURIComponent(id)}/toggle-live`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        });
        if (res.ok) return await res.json();
        return { success: false, error: await readHttpError(res, 'Failed to update offer status') };
      } catch (err) {
        console.warn('Falling back to local toggleOfferLive:', err.message);
      }
    }

    const stored = getLocalStore('offers', defaultData.offers || []);
    const offers = Array.isArray(stored) ? [...stored] : [];
    const offer = offers.find(o => String(o.id) === String(id));
    if (offer) {
      offer.isActive = !offer.isActive;
      offer.updatedAt = new Date().toISOString();
      const saved = setLocalStore('offers', offers);
      if (!saved.ok) return { success: false, error: saved.error };
      return {
        success: true,
        message: offer.isActive ? `Offer "${offer.title}" is now LIVE! 🎉` : `Offer "${offer.title}" is now PAUSED.`,
        isActive: offer.isActive,
        offer
      };
    }
    return { success: false, error: 'Offer not found' };
  },

  deleteOffer: async (id, token) => {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/offers/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (res.ok) return await res.json();
        return { success: false, error: await readHttpError(res, 'Failed to delete offer') };
      } catch (err) {
        console.warn('Falling back to local deleteOffer:', err.message);
      }
    }

    const stored = getLocalStore('offers', defaultData.offers || []);
    const offers = Array.isArray(stored) ? [...stored] : [];
    const idx = offers.findIndex(o => String(o.id) === String(id));
    if (idx !== -1) {
      const removed = offers.splice(idx, 1)[0];
      const saved = setLocalStore('offers', offers);
      if (!saved.ok) return { success: false, error: saved.error };
      setLocalStore('offers_initialized', true);
      return { success: true, message: `Offer "${removed.title}" deleted.`, offer: removed };
    }
    return { success: false, error: 'Offer not found' };
  }
};
