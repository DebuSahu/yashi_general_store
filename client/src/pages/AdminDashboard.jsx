import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Package,
  Truck,
  Plus,
  Trash2,
  Edit,
  MapPin,
  ExternalLink,
  Phone,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  LogOut,
  Sliders,
  Carrot,
  ShoppingBag,
  Store,
  ArrowLeft,
  Upload,
  Image as ImageIcon,
  Camera,
  X,
  Check,
  Shield,
  KeyRound,
  UserPlus,
  Lock,
  Eye,
  EyeOff,
  UserCheck,
  Users,
  XCircle,
  Minus,
  Sun,
  Moon,
  Tag,
  Sparkles,
  Gift,
  Percent,
  Calendar,
  Flame,
  PartyPopper,
  CheckSquare,
  Square,
  Search,
  Copy,
  Mail
} from 'lucide-react';
import YGSLogo from '../components/YGSLogo';
import AppSelect from '../components/AppSelect';
import { registerBackHandler } from '../utils/backHandler';
import { useScrollLock } from '../utils/scrollLock';
import { api } from '../api';
import AdminOffersManager from '../components/AdminOffersManager';

export default function AdminDashboard({ onBackToStore, shopSettings, onSettingsUpdated, onLogoutAdmin, adminUser, theme, toggleTheme }) {
  const [token, setToken] = useState(() => {
    try {
      return adminUser?.token || sessionStorage.getItem('gs_admin_token') || localStorage.getItem('gs_admin_token') || '';
    } catch {
      return '';
    }
  });
  const [currentAdminUser, setCurrentAdminUser] = useState(() => {
    try {
      return adminUser?.username || adminUser?.email || sessionStorage.getItem('gs_admin_user') || localStorage.getItem('gs_admin_user') || '';
    } catch {
      return '';
    }
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Tabs: 'orders', 'products', 'settings', 'admins'
  const [activeTab, setActiveTab] = useState('orders');

  // Admin Accounts states
  const [adminsList, setAdminsList] = useState([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [adminActionMsg, setAdminActionMsg] = useState({ type: '', text: '' });

  // Self password change form
  const [selfPwdForm, setSelfPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showSelfCurrent, setShowSelfCurrent] = useState(false);
  const [showSelfNew, setShowSelfNew] = useState(false);
  const [showSelfConfirm, setShowSelfConfirm] = useState(false);
  const [selfPwdLoading, setSelfPwdLoading] = useState(false);
  const [selfPwdMsg, setSelfPwdMsg] = useState({ type: '', text: '' });

  // Add new admin modal (Passwordless via Gmail)
  const [addAdminModalOpen, setAddAdminModalOpen] = useState(false);
  const [newAdminForm, setNewAdminForm] = useState({ email: '', name: '', role: 'admin' });
  const [addAdminLoading, setAddAdminLoading] = useState(false);
  const [addAdminError, setAddAdminError] = useState('');

  // Reset another admin password modal
  const [resetPwdModalOpen, setResetPwdModalOpen] = useState(false);
  const [targetAdminToReset, setTargetAdminToReset] = useState(null);
  const [resetPwdForm, setResetPwdForm] = useState({ newPassword: '', confirmPassword: '' });
  const [showResetPwd, setShowResetPwd] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetPwdLoading, setResetPwdLoading] = useState(false);
  const [resetPwdError, setResetPwdError] = useState('');

  // Data states
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [orderFilter, setOrderFilter] = useState('all');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');

  // Add/Edit Product Modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'vegetables',
    price: '',
    unit: '1 kg',
    stock: 50,
    image: '',
    description: '',
    inStock: true
  });
  const [productFormError, setProductFormError] = useState('');

  // Local Photo Browse states
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  // Offers & Festival Deals states
  const [offers, setOffers] = useState([]);
  const [loadingOffers, setLoadingOffers] = useState(false);
  const [offerFilter, setOfferFilter] = useState('all');
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [offerProductSearch, setOfferProductSearch] = useState('');
  const [savingOffer, setSavingOffer] = useState(false);
  const [offerFormError, setOfferFormError] = useState('');
  const [offerActionMsg, setOfferActionMsg] = useState({ type: '', text: '' });
  const [offerForm, setOfferForm] = useState({
    title: '',
    tagline: '',
    code: '',
    type: 'percent',
    discountValue: 20,
    bogoBuyQty: 1,
    bogoGetQty: 1,
    scope: 'all',
    targetCategory: 'all',
    targetProductIds: [],
    minOrderAmount: 0,
    maxDiscount: '',
    badgeText: '',
    bannerTheme: 'festival',
    showInAnnouncement: true,
    showHeroBanner: true,
    isActive: true
  });
  const [imageMode, setImageMode] = useState('browse'); // 'browse' | 'url'
  const fileInputRef = useRef(null);

  // Shop Settings form
  const [settingsForm, setSettingsForm] = useState({
    storeName: shopSettings?.storeName || 'Yashi General Store',
    phone: shopSettings?.phone || '+91 98765 43210',
    email: shopSettings?.email || 'debusahu121@gmail.com',
    address: shopSettings?.address || '510, Elliot Lane, Near Water Tank, Mirpur Cantonment, Kanpur, Uttar Pradesh - 208004',
    latitude: shopSettings?.latitude || 26.4519124,
    longitude: shopSettings?.longitude || 80.3537057,
    mapsUrl: shopSettings?.mapsUrl || 'https://maps.app.goo.gl/36DwR1dGU2bfv7KD9',
    maxDeliveryRadiusKm: shopSettings?.maxDeliveryRadiusKm || 5,
    minOrderAmount: shopSettings?.minOrderAmount || 100,
    fast2smsApiKey: shopSettings?.fast2smsApiKey || '',
    twilioAccountSid: shopSettings?.twilioAccountSid || '',
    twilioAuthToken: shopSettings?.twilioAuthToken || '',
    twilioPhoneNumber: shopSettings?.twilioPhoneNumber || '',
    googleClientId: shopSettings?.googleClientId || localStorage.getItem('ygs_google_client_id') || '',
    emailWebhookUrl: shopSettings?.emailWebhookUrl || localStorage.getItem('ygs_email_webhook_url') || 'https://script.google.com/macros/s/AKfycbxGQA2IyTH85cT2I0FLZcH3I2-rcwmZUcdNM0h6JRi4RyYfswOEhDkJvK3ChGzNEDDb/exec'
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  useScrollLock(Boolean(productModalOpen || addAdminModalOpen || resetPwdModalOpen));

  // Android Back button inside Admin Portal: close modal -> go to Orders tab -> return to storefront
  useEffect(() => {
    return registerBackHandler(() => {
      if (resetPwdModalOpen) { setResetPwdModalOpen(false); return true; }
      if (addAdminModalOpen) { setAddAdminModalOpen(false); return true; }
      if (productModalOpen) { setProductModalOpen(false); return true; }
      if (activeTab !== 'orders') { setActiveTab('orders'); return true; }
      onBackToStore?.();
      return true;
    });
  }, [resetPwdModalOpen, addAdminModalOpen, productModalOpen, activeTab, onBackToStore]);

  // Handle Admin Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await api.adminLogin(username, password);
      if (res.success && res.token) {
        sessionStorage.setItem('gs_admin_token', res.token);
        const loggedUser = res.user?.username || res.admin?.username || username;
        sessionStorage.setItem('gs_admin_user', loggedUser);
        localStorage.removeItem('gs_admin_token');
        localStorage.removeItem('gs_admin_user');
        setCurrentAdminUser(loggedUser);
        setToken(res.token);
      } else {
        setLoginError(res.error || 'Invalid credentials');
      }
    } catch (err) {
      setLoginError('Error connecting to server');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('gs_admin_token');
    localStorage.removeItem('gs_admin_user');
    setToken('');
    if (onLogoutAdmin) {
      onLogoutAdmin();
    } else {
      onBackToStore?.();
    }
  };

  // Fetch Admins
  const loadAdmins = async () => {
    if (!token) return;
    setLoadingAdmins(true);
    try {
      const res = await api.getAdmins(token);
      if (res.success && res.admins) {
        setAdminsList(res.admins);
      }
    } catch (err) {
      console.error('Failed to load admins:', err);
    } finally {
      setLoadingAdmins(false);
    }
  };

  // Change Self Password
  const handleChangeSelfPassword = async (e) => {
    e.preventDefault();
    setSelfPwdMsg({ type: '', text: '' });

    if (!selfPwdForm.currentPassword || !selfPwdForm.newPassword) {
      setSelfPwdMsg({ type: 'error', text: 'Please fill in all password fields.' });
      return;
    }
    if (selfPwdForm.newPassword.length < 4) {
      setSelfPwdMsg({ type: 'error', text: 'New password must be at least 4 characters long.' });
      return;
    }
    if (selfPwdForm.newPassword !== selfPwdForm.confirmPassword) {
      setSelfPwdMsg({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }

    setSelfPwdLoading(true);
    try {
      const res = await api.changeSelfPassword(
        selfPwdForm.currentPassword,
        selfPwdForm.newPassword,
        token,
        currentAdminUser
      );
      if (res.success) {
        setSelfPwdMsg({ type: 'success', text: 'Your password was changed successfully! Please use your new password next time you sign in.' });
        setSelfPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        setSelfPwdMsg({ type: 'error', text: res.error || 'Failed to update password.' });
      }
    } catch (err) {
      setSelfPwdMsg({ type: 'error', text: 'Error connecting to server.' });
    } finally {
      setSelfPwdLoading(false);
    }
  };

  // Create New Admin User
  // Create / Authorize New Admin by Gmail ID
  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setAddAdminError('');

    const email = (newAdminForm.email || newAdminForm.username || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      setAddAdminError('Please enter a valid Gmail address (e.g. manager@gmail.com).');
      return;
    }

    setAddAdminLoading(true);
    try {
      const res = await api.addAdmin({
        email,
        username: email,
        name: newAdminForm.name?.trim() || email.split('@')[0],
        role: newAdminForm.role || 'admin'
      }, token);

      if (res.success) {
        setAddAdminModalOpen(false);
        setNewAdminForm({ email: '', name: '', role: 'admin' });
        setAdminActionMsg({ type: 'success', text: `Admin access granted to '${email}'! They can now log in via Gmail to access the Admin Portal.` });
        loadAdmins();
      } else {
        setAddAdminError(res.error || 'Failed to grant admin access.');
      }
    } catch (err) {
      setAddAdminError('Error connecting to server.');
    } finally {
      setAddAdminLoading(false);
    }
  };

  // Reset Another Admin's Password
  const handleResetAdminPassword = async (e) => {
    e.preventDefault();
    setResetPwdError('');

    if (!targetAdminToReset) return;
    if (!resetPwdForm.newPassword || resetPwdForm.newPassword.length < 4) {
      setResetPwdError('New password must be at least 4 characters.');
      return;
    }
    if (resetPwdForm.newPassword !== resetPwdForm.confirmPassword) {
      setResetPwdError('Passwords do not match.');
      return;
    }

    if (!targetAdminToReset) return;
    setResetPwdLoading(true);
    try {
      const res = await api.updateAdminPassword(targetAdminToReset?.id, resetPwdForm.newPassword, token);
      if (res.success) {
        setResetPwdModalOpen(false);
        setResetPwdForm({ newPassword: '', confirmPassword: '' });
        setAdminActionMsg({ type: 'success', text: `Password for admin '${targetAdminToReset?.username || 'admin'}' updated successfully!` });
        setTargetAdminToReset(null);
      } else {
        setResetPwdError(res.error || 'Failed to update password.');
      }
    } catch (err) {
      setResetPwdError('Error connecting to server.');
    } finally {
      setResetPwdLoading(false);
    }
  };

  // Delete Admin User
  const handleDeleteAdmin = async (adminId, adminUsername) => {
    if (!window.confirm(`Are you sure you want to remove admin user '${adminUsername}'?`)) return;

    try {
      const res = await api.deleteAdmin(adminId, token, currentAdminUser);
      if (res.success) {
        setAdminActionMsg({ type: 'success', text: `Admin user '${adminUsername}' removed successfully.` });
        loadAdmins();
      } else {
        alert(res.error || 'Failed to delete admin.');
      }
    } catch (err) {
      alert('Error connecting to server.');
    }
  };

  // Fetch Orders
  const loadOrders = async () => {
    if (!token) return;
    setLoadingOrders(true);
    try {
      const res = await api.getOrders('', orderFilter, token);
      if (res.success) {
        setOrders(res.orders || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingOrders(false);
    }
  };

  // Fetch Products
  const loadProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await api.getProducts(productCategoryFilter, '');
      if (res.success) {
        setProducts(res.products || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const loadOffers = async () => {
    setLoadingOffers(true);
    try {
      const res = await api.getOffers();
      if (res?.offers) {
        setOffers(res.offers);
      }
    } catch (err) {
      console.error('Error fetching offers:', err);
    } finally {
      setLoadingOffers(false);
    }
  };

  const handleToggleOfferLive = async (offerId) => {
    try {
      const res = await api.toggleOfferLive(offerId, token);
      if (res?.success) {
        setOffers(prev => prev.map(o => o.id === offerId ? { ...o, isActive: res.isActive } : o));
        setOfferActionMsg({
          type: 'success',
          text: res.message || 'Offer status updated'
        });
        setTimeout(() => setOfferActionMsg({ type: '', text: '' }), 4000);
      }
    } catch (err) {
      alert('Failed to toggle offer: ' + err.message);
    }
  };

  const handleDeleteOffer = async (offerId) => {
    const target = offers.find(o => o.id === offerId);
    if (!window.confirm(`Are you sure you want to delete the offer "${target?.title || 'this deal'}"?`)) return;
    try {
      const res = await api.deleteOffer(offerId, token);
      if (res?.success) {
        setOffers(prev => prev.filter(o => o.id !== offerId));
        setOfferActionMsg({
          type: 'success',
          text: `Offer deleted successfully.`
        });
        setTimeout(() => setOfferActionMsg({ type: '', text: '' }), 4000);
      }
    } catch (err) {
      alert('Failed to delete offer: ' + err.message);
    }
  };

  const openCreateOffer = (preset = null) => {
    setEditingOffer(null);
    setOfferProductSearch('');
    setOfferFormError('');
    if (preset) {
      setOfferForm({
        title: preset.title || '',
        tagline: preset.tagline || '',
        code: preset.code || '',
        type: preset.type || 'percent',
        discountValue: preset.discountValue ?? 20,
        bogoBuyQty: preset.bogoBuyQty || 1,
        bogoGetQty: preset.bogoGetQty || 1,
        scope: preset.scope || 'all',
        targetCategory: preset.targetCategory || 'all',
        targetProductIds: preset.targetProductIds || [],
        minOrderAmount: preset.minOrderAmount || 0,
        maxDiscount: preset.maxDiscount || '',
        badgeText: preset.badgeText || '',
        bannerTheme: preset.bannerTheme || 'festival',
        showInAnnouncement: preset.showInAnnouncement ?? true,
        showHeroBanner: preset.showHeroBanner ?? true,
        isActive: preset.isActive ?? true
      });
    } else {
      setOfferForm({
        title: '',
        tagline: '',
        code: '',
        type: 'percent',
        discountValue: 20,
        bogoBuyQty: 1,
        bogoGetQty: 1,
        scope: 'all',
        targetCategory: 'all',
        targetProductIds: [],
        minOrderAmount: 0,
        maxDiscount: '',
        badgeText: '',
        bannerTheme: 'festival',
        showInAnnouncement: true,
        showHeroBanner: true,
        isActive: true
      });
    }
    setOfferModalOpen(true);
  };

  const openEditOffer = (offer) => {
    setEditingOffer(offer);
    setOfferProductSearch('');
    setOfferFormError('');
    setOfferForm({
      title: offer.title || '',
      tagline: offer.tagline || '',
      code: offer.code || '',
      type: offer.type || 'percent',
      discountValue: offer.discountValue ?? 0,
      bogoBuyQty: offer.bogoBuyQty || 1,
      bogoGetQty: offer.bogoGetQty || 1,
      scope: offer.scope || 'all',
      targetCategory: offer.targetCategory || 'all',
      targetProductIds: offer.targetProductIds || [],
      minOrderAmount: offer.minOrderAmount || 0,
      maxDiscount: offer.maxDiscount ?? '',
      badgeText: offer.badgeText || '',
      bannerTheme: offer.bannerTheme || 'festival',
      showInAnnouncement: offer.showInAnnouncement ?? true,
      showHeroBanner: offer.showHeroBanner ?? true,
      isActive: offer.isActive ?? true
    });
    setOfferModalOpen(true);
  };

  const toggleProductInOffer = (productId) => {
    setOfferForm(prev => {
      const exists = prev.targetProductIds.includes(productId);
      return {
        ...prev,
        targetProductIds: exists
          ? prev.targetProductIds.filter(id => id !== productId)
          : [...prev.targetProductIds, productId]
      };
    });
  };

  const handleSaveOffer = async (e) => {
    e.preventDefault();
    setOfferFormError('');

    if (!offerForm.title.trim()) {
      setOfferFormError('Please enter an Offer / Festival title');
      return;
    }

    if (offerForm.scope === 'product' && (!offerForm.targetProductIds || offerForm.targetProductIds.length === 0)) {
      setOfferFormError('Please select at least 1 product for product-specific offer');
      return;
    }

    setSavingOffer(true);
    try {
      const payload = {
        ...offerForm,
        title: offerForm.title.trim(),
        tagline: offerForm.tagline.trim(),
        code: offerForm.code.trim().toUpperCase(),
        discountValue: Number(offerForm.discountValue) || 0,
        bogoBuyQty: Number(offerForm.bogoBuyQty) || 1,
        bogoGetQty: Number(offerForm.bogoGetQty) || 1,
        minOrderAmount: Number(offerForm.minOrderAmount) || 0,
        maxDiscount: offerForm.maxDiscount !== '' && offerForm.maxDiscount !== null ? Number(offerForm.maxDiscount) : null,
        badgeText: offerForm.badgeText.trim()
      };

      if (editingOffer) {
        const res = await api.updateOffer(editingOffer.id, payload, token);
        if (res?.success) {
          setOffers(prev => prev.map(o => o.id === editingOffer.id ? res.offer : o));
          setOfferModalOpen(false);
          setOfferActionMsg({ type: 'success', text: `Offer "${payload.title}" updated successfully!` });
          setTimeout(() => setOfferActionMsg({ type: '', text: '' }), 4000);
        } else {
          setOfferFormError(res?.error || 'Failed to update offer');
        }
      } else {
        const res = await api.createOffer(payload, token);
        if (res?.success) {
          setOffers(prev => [res.offer, ...prev]);
          setOfferModalOpen(false);
          setOfferActionMsg({ type: 'success', text: `Offer "${payload.title}" created & Live!` });
          setTimeout(() => setOfferActionMsg({ type: '', text: '' }), 4000);
        } else {
          setOfferFormError(res?.error || 'Failed to create offer');
        }
      }
    } catch (err) {
      setOfferFormError('Error saving offer: ' + err.message);
    } finally {
      setSavingOffer(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadOrders();
      loadProducts();
      loadAdmins();
      loadOffers();
    }
  }, [token, orderFilter, productCategoryFilter]);

  useEffect(() => {
    if (token && (activeTab === 'admins' || activeTab === 'offers')) {
      if (activeTab === 'admins') loadAdmins();
      if (activeTab === 'offers') loadOffers();
    }
  }, [activeTab]);

  // Update Order Status
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await api.updateOrderStatus(orderId, newStatus, token);
      if (res?.success) {
        loadOrders();
      } else {
        alert(res?.error || 'Failed to update status');
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  // Open Product Modal (New or Edit)
  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      category: 'dairy',
      price: '',
      unit: '1 kg',
      stock: 50,
      image: '',
      description: '',
      inStock: true
    });
    setSelectedFile(null);
    setImagePreview('');
    setImageMode('browse');
    setProductFormError('');
    setProductModalOpen(true);
  };

  const openEditProduct = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name || '',
      category: prod.category || 'dairy',
      price: prod.price ?? '',
      unit: prod.unit || '1 pc',
      stock: prod.stock ?? 50,
      image: prod.image || '',
      description: prod.description || '',
      inStock: prod.inStock !== false
    });
    setSelectedFile(null);
    setImagePreview(prod.image || '');
    setImageMode(prod.image && prod.image.startsWith('http') ? 'url' : 'browse');
    setProductFormError('');
    setProductModalOpen(true);
  };

  // Compress oversized local photos so Android/browser localStorage quota is never exceeded
  const compressImageFile = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read image file'));
      reader.onload = (event) => {
        const dataUrl = event.target.result;
        if (file.type === 'image/gif' || file.type === 'image/svg+xml' || file.size <= 120 * 1024) {
          resolve(dataUrl);
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(dataUrl);
        img.onload = () => {
          const maxDim = 800;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const scale = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });

  // Local file selection from device
  const handleLocalFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setProductFormError('Please select a valid image file (JPEG, PNG, WEBP, GIF, etc.)');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setProductFormError('Image size exceeds 15 MB limit. Please select a smaller photo.');
      return;
    }

    setProductFormError('');
    setSelectedFile(file);

    try {
      const compressed = await compressImageFile(file);
      setImagePreview(compressed);
    } catch {
      setProductFormError('Could not load the selected photo. Please try another image.');
    }
  };

  // Remove selected local image
  const handleRemoveSelectedImage = () => {
    setSelectedFile(null);
    setImagePreview('');
    setProductForm((prev) => ({ ...prev, image: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setProductFormError('');
    if (!productForm.name || !productForm.price || !productForm.unit) {
      setProductFormError('Please fill item name, price and unit');
      return;
    }

    let finalImageUrl = productForm.image;

    // If admin picked a local photo from device, upload it first
    if (selectedFile && imagePreview && imagePreview.startsWith('data:image')) {
      setUploadingImage(true);
      try {
        const uploadRes = await api.uploadImage(imagePreview, selectedFile?.name || 'photo.jpg', token);
        if (uploadRes.success && uploadRes.url) {
          finalImageUrl = uploadRes.url;
        } else {
          setProductFormError(uploadRes.error || 'Failed to upload photo from your local device');
          setUploadingImage(false);
          return;
        }
      } catch (err) {
        setProductFormError('Server error while uploading photo');
        setUploadingImage(false);
        return;
      } finally {
        setUploadingImage(false);
      }
    } else if (imageMode === 'url' && productForm.image) {
      finalImageUrl = productForm.image.trim();
    } else if (!finalImageUrl && imagePreview) {
      finalImageUrl = imagePreview;
    }

    if (!finalImageUrl) {
      setProductFormError('Please browse a local photo or provide an image URL');
      return;
    }

    const parsedPrice = Number(productForm.price);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setProductFormError('Please enter a valid price greater than 0.');
      return;
    }
    const parsedStock = productForm.stock !== '' && productForm.stock !== undefined
      ? Math.max(0, parseInt(productForm.stock, 10) || 0)
      : 0;

    const payload = {
      ...productForm,
      name: productForm.name.trim(),
      unit: productForm.unit.trim(),
      description: (productForm.description || '').trim(),
      price: parsedPrice,
      stock: parsedStock,
      inStock: Boolean(productForm.inStock),
      image: finalImageUrl
    };

    try {
      if (editingProduct) {
        const res = await api.updateProduct(editingProduct?.id, payload, token);
        const ok = Boolean(res && (res.success || res.product || res.id));
        if (ok) {
          const updatedItem = res.product || (res.id ? res : { ...editingProduct, ...payload });
          setProducts((prev) => prev.map((p) => (String(p.id) === String(editingProduct.id) ? { ...p, ...updatedItem } : p)));
          setProductModalOpen(false);
          loadProducts();
        } else {
          setProductFormError(res?.error || 'Failed to update product');
        }
      } else {
        const res = await api.addProduct(payload, token);
        const ok = Boolean(res && (res.success || res.product || res.id));
        if (ok) {
          setProductModalOpen(false);
          loadProducts();
        } else {
          setProductFormError(res?.error || 'Failed to add product');
        }
      }
    } catch (err) {
      setProductFormError('Server error while saving product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to remove this product from catalog?')) return;
    try {
      const res = await api.deleteProduct(id, token);
      if (res?.success) {
        setProducts((prev) => prev.filter((p) => String(p.id) !== String(id)));
        loadProducts();
      } else {
        alert(res?.error || 'Failed to delete product');
      }
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  // Direct In-Stock / Out-of-Stock Button Handler
  const handleSetStockStatus = async (productId, targetInStock) => {
    const targetProd = products.find((p) => String(p.id) === String(productId));
    const updatedStock = targetInStock ? (targetProd?.stock > 0 ? targetProd.stock : 25) : 0;

    // 1. Optimistic UI update for instant feedback
    setProducts((prev) =>
      prev.map((p) => (String(p.id) === String(productId) ? { ...p, inStock: targetInStock, stock: updatedStock } : p))
    );

    // 2. Persist update to backend / storage
    try {
      const res = await api.updateProduct(productId, { inStock: targetInStock, stock: updatedStock }, token);
      if (!res?.success && !res?.product && !res?.id) {
        loadProducts();
        alert(res?.error || 'Failed to update stock status');
      }
    } catch (err) {
      console.error('Failed to update stock status:', err);
      loadProducts();
      alert('Failed to update stock status');
    }
  };

  // Direct quick stock quantity adjuster (+10 / -5)
  const handleQuickStockQty = async (productId, newQty) => {
    const safeQty = Math.max(0, parseInt(newQty, 10) || 0);
    const inStock = safeQty > 0;
    setProducts((prev) =>
      prev.map((p) => (String(p.id) === String(productId) ? { ...p, stock: safeQty, inStock } : p))
    );
    try {
      const res = await api.updateProduct(productId, { stock: safeQty, inStock }, token);
      if (!res?.success && !res?.product && !res?.id) {
        loadProducts();
        alert(res?.error || 'Failed to update stock quantity');
      }
    } catch (err) {
      console.error('Failed to update stock quantity:', err);
      loadProducts();
      alert('Failed to update stock quantity');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const radius = parseFloat(settingsForm.maxDeliveryRadiusKm);
    const minOrder = parseFloat(settingsForm.minOrderAmount);
    const lat = parseFloat(settingsForm.latitude);
    const lon = parseFloat(settingsForm.longitude);
    if (!Number.isFinite(radius) || radius <= 0) {
      alert('Delivery radius must be a positive number.');
      return;
    }
    if (!Number.isFinite(minOrder) || minOrder < 0) {
      alert('Minimum order amount cannot be negative.');
      return;
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      alert('Please enter valid store GPS latitude and longitude.');
      return;
    }
    const payload = {
      ...settingsForm,
      latitude: lat,
      longitude: lon,
      maxDeliveryRadiusKm: radius,
      minOrderAmount: minOrder
    };
    try {
      const res = await api.updateSettings(payload, token);
      if (res?.success) {
        setSettingsSaved(true);
        if (res.settings) {
          setSettingsForm((prev) => ({ ...prev, ...res.settings }));
          onSettingsUpdated?.(res.settings);
        }
        setTimeout(() => setSettingsSaved(false), 3000);
      } else {
        alert(res?.error || 'Failed to update store settings');
      }
    } catch (err) {
      alert('Failed to update store settings');
    }
  };

  // If not authenticated as Admin, show restricted access notice
  if (!token) {
    return (
      <div className="min-h-screen bg-linen-50 dark:bg-[#0D1411] flex flex-col justify-center items-center py-12 px-4 text-ink-900 dark:text-linen-50 transition-colors">
        <div className="max-w-md w-full bg-white dark:bg-[#151E1A] p-8 rounded-3xl shadow-xl border border-linen-200 dark:border-[#24302A] text-center">
          <div className="flex justify-center mb-4">
            <YGSLogo size="lg" />
          </div>
          <div className="inline-flex p-3 bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 rounded-2xl mb-4">
            <Shield className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-ink-900 dark:text-white mb-2">
            Admin Portal Restricted
          </h2>
          <p className="text-xs text-ink-500 dark:text-[#9CA6A1] mb-6 leading-relaxed">
            The Admin Portal is exclusively for authorized store management. Only verified store administrators can access this system.
          </p>
          <button
            onClick={onBackToStore}
            className="w-full py-3 bg-pine-700 hover:bg-pine-800 text-white font-bold text-xs rounded-xl shadow-lg transition active:scale-95 flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Storefront</span>
          </button>
        </div>
      </div>
    );
  }

  // Calculate statistics
  const pendingCount = orders.filter(o => o.status === 'Pending').length;
  const deliveredCount = orders.filter(o => o.status === 'Delivered').length;
  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  return (
    <div className="min-h-screen bg-linen-50 dark:bg-[#0D1411] text-ink-900 dark:text-linen-50 pb-16 transition-colors">
      
      {/* Admin Top Navbar */}
      <header className="sticky top-0 z-30 bg-pine-900 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
              <YGSLogo size="sm" />
              <div className="min-w-0">
                <h1 className="text-xs sm:text-base font-extrabold leading-tight truncate">
                  YGS • Admin Portal
                </h1>
                <p className="text-[10px] sm:text-[11px] text-pine-200 truncate">
                  Radius: <strong>{shopSettings?.maxDeliveryRadiusKm || 5} km</strong> • Mirpur Cantt
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
              {toggleTheme && (
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="p-1.5 sm:p-2 text-pine-200 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg transition"
                  title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-pine-200" />}
                </button>
              )}
              <button
                onClick={onBackToStore}
                className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-lg transition flex items-center gap-1"
              >
                <Store className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">View Store</span>
              </button>
              <button
                onClick={handleLogout}
                className="px-2 py-1.5 sm:px-3 sm:py-1.5 bg-red-600/80 hover:bg-red-600 text-white text-xs font-bold rounded-lg transition flex items-center gap-1"
                title="Logout Admin"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        
        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4 mb-5 sm:mb-6">
          <div className="bg-white dark:bg-[#151E1A] p-3 sm:p-4 rounded-2xl border border-linen-200 dark:border-[#24302A] shadow-sm">
            <span className="text-[10px] sm:text-xs font-semibold text-ink-500 dark:text-[#9CA6A1] uppercase tracking-wider block truncate">Total Requests</span>
            <p className="text-xl sm:text-2xl font-bold text-ink-900 dark:text-white mt-0.5 sm:mt-1 tabular-nums">{orders.length}</p>
          </div>
          <div className="bg-harvest-50 dark:bg-[#231B15] p-3 sm:p-4 rounded-2xl border border-harvest-200 dark:border-[#4A3626] shadow-sm">
            <span className="text-[10px] sm:text-xs font-semibold text-harvest-700 dark:text-harvest-400 uppercase tracking-wider block truncate">Pending Delivery</span>
            <p className="text-xl sm:text-2xl font-bold text-harvest-700 dark:text-harvest-400 mt-0.5 sm:mt-1 tabular-nums">{pendingCount}</p>
          </div>
          <div className="bg-pine-50/70 dark:bg-[#14231D] p-3 sm:p-4 rounded-2xl border border-pine-200 dark:border-[#244034] shadow-sm">
            <span className="text-[10px] sm:text-xs font-semibold text-pine-700 dark:text-pine-400 uppercase tracking-wider block truncate">Delivered</span>
            <p className="text-xl sm:text-2xl font-bold text-pine-800 dark:text-pine-300 mt-0.5 sm:mt-1 tabular-nums">{deliveredCount}</p>
          </div>
          <div className="bg-white dark:bg-[#151E1A] p-3 sm:p-4 rounded-2xl border border-linen-200 dark:border-[#24302A] shadow-sm">
            <span className="text-[10px] sm:text-xs font-semibold text-pine-700 dark:text-pine-300 uppercase tracking-wider block truncate">Total Products</span>
            <p className="text-xl sm:text-2xl font-bold text-ink-900 dark:text-white mt-0.5 sm:mt-1 tabular-nums">{products.length}</p>
          </div>
        </div>

        {/* Navigation Tabs (Responsive 2x2 Grid on Mobile, Full Bar on Desktop) */}
        <div className="grid grid-cols-2 sm:flex gap-1.5 sm:gap-2 mb-5 sm:mb-6 bg-white dark:bg-[#151E1A] rounded-2xl p-1.5 shadow-sm border border-linen-200 dark:border-[#24302A]">
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-2 sm:py-2.5 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition whitespace-nowrap ${
              activeTab === 'orders'
                ? 'bg-pine-700 text-white shadow-sm'
                : 'text-ink-500 dark:text-linen-200 hover:text-pine-700 dark:hover:text-pine-300 hover:bg-linen-50 dark:hover:bg-pine-800'
            }`}
          >
            <Truck className="w-4 h-4 shrink-0" />
            <span>Orders ({pendingCount})</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`py-2 sm:py-2.5 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition whitespace-nowrap ${
              activeTab === 'products'
                ? 'bg-pine-700 text-white shadow-sm'
                : 'text-ink-500 dark:text-linen-200 hover:text-pine-700 dark:hover:text-pine-300 hover:bg-linen-50 dark:hover:bg-pine-800'
            }`}
          >
            <Package className="w-4 h-4 shrink-0" />
            <span>Inventory ({products.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('offers');
              loadOffers();
            }}
            className={`py-2 sm:py-2.5 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition whitespace-nowrap ${
              activeTab === 'offers'
                ? 'bg-pine-700 text-white shadow-sm'
                : 'text-ink-500 dark:text-linen-200 hover:text-pine-700 dark:hover:text-pine-300 hover:bg-linen-50 dark:hover:bg-pine-800'
            }`}
          >
            <Tag className="w-4 h-4 shrink-0" />
            <span>Offers ({offers.filter(o => o.isActive).length})</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`py-2 sm:py-2.5 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-pine-700 text-white shadow-sm'
                : 'text-ink-500 dark:text-linen-200 hover:text-pine-700 dark:hover:text-pine-300 hover:bg-linen-50 dark:hover:bg-pine-800'
            }`}
          >
            <Sliders className="w-4 h-4 shrink-0" />
            <span>Zone &amp; Settings</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('admins');
              loadAdmins();
            }}
            className={`col-span-2 sm:col-span-1 py-2 sm:py-2.5 px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition whitespace-nowrap ${
              activeTab === 'admins'
                ? 'bg-pine-700 text-white shadow-sm'
                : 'text-ink-500 dark:text-linen-200 hover:text-pine-700 dark:hover:text-pine-300 hover:bg-linen-50 dark:hover:bg-pine-800'
            }`}
          >
            <Shield className="w-4 h-4 shrink-0" />
            <span>Admins & Security</span>
          </button>
        </div>

        {/* TAB 1: DELIVERY REQUESTS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            
            {/* Filter and Refresh */}
            <div className="flex items-center justify-between flex-wrap gap-2">
              {/* Mobile: Clean Themed Dropdown Menu */}
              <div className="sm:hidden flex-1 min-w-[140px]">
                <AppSelect
                  value={orderFilter}
                  onChange={setOrderFilter}
                  label="Filter orders"
                  options={[
                    { value: 'all', label: 'All Orders' },
                    { value: 'Pending', label: 'Pending' },
                    { value: 'Accepted', label: 'Accepted' },
                    { value: 'Out for Delivery', label: 'Out for Delivery' },
                    { value: 'Delivered', label: 'Delivered' }
                  ]}
                  className="text-xs font-semibold bg-white dark:bg-[#1D2823] border border-linen-200 dark:border-[#2B3A32] rounded-xl px-3.5 py-2.5 text-ink-900 dark:text-linen-100 shadow-sm"
                />
              </div>

              {/* Desktop: Button pills */}
              <div className="hidden sm:flex items-center space-x-2">
                <span className="text-xs font-bold text-ink-500 dark:text-[#9CA6A1]">Filter Status:</span>
                {['all', 'Pending', 'Accepted', 'Out for Delivery', 'Delivered'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setOrderFilter(st)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition ${
                      orderFilter === st
                        ? 'bg-pine-700 text-white shadow-sm'
                        : 'bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#24302A] text-ink-700 dark:text-linen-200 hover:bg-linen-100 dark:hover:bg-pine-800'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <button
                onClick={loadOrders}
                className="px-3 py-1.5 bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#24302A] hover:bg-linen-50 dark:hover:bg-pine-800 text-ink-700 dark:text-linen-200 text-xs font-bold rounded-lg flex items-center gap-1.5 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
                <span>Refresh Requests</span>
              </button>
            </div>

            {/* Orders Cards List */}
            {orders.length === 0 ? (
              <div className="bg-white dark:bg-[#151E1A] rounded-3xl p-12 text-center text-ink-400 dark:text-[#9CA6A1] border border-linen-200 dark:border-[#24302A]">
                <Truck className="w-12 h-12 mx-auto mb-2 text-gray-300 dark:text-[#9CA6A1]" />
                <p className="font-bold text-base text-ink-500 dark:text-linen-100">No delivery requests found</p>
                <p className="text-xs text-ink-400 dark:text-[#9CA6A1] mt-1">
                  Incoming user delivery requests with GPS location will appear here in real time.
                </p>
              </div>
            ) : (
              (orders || []).filter(Boolean).map((order) => {
                const latNum = Number(order?.latitude);
                const lonNum = Number(order?.longitude);
                const latStr = !isNaN(latNum) && latNum !== 0 ? latNum.toFixed(4) : (order?.latitude || '-');
                const lonStr = !isNaN(lonNum) && lonNum !== 0 ? lonNum.toFixed(4) : (order?.longitude || '-');
                const mapUrl = `https://www.google.com/maps?q=${order?.latitude || ''},${order?.longitude || ''}`;
                const waUrl = `https://wa.me/91${order?.customerPhone || ''}?text=Hello%20${encodeURIComponent(order?.customerName || 'Customer')},%20regarding%20your%20Yashi%20General%20Store%20YGS%20order%20${order?.id || ''}`;

                return (
                  <div
                    key={order?.id}
                    className="bg-white dark:bg-[#151E1A] rounded-2xl border border-linen-200 dark:border-[#24302A] p-3.5 sm:p-5 shadow-sm hover:border-pine-200 dark:hover:border-pine-700 transition"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-linen-100 dark:border-[#24302A]">
                      <div>
                        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                          <span className="text-xs sm:text-sm font-bold text-pine-900 dark:text-pine-200 bg-pine-100 dark:bg-pine-950/80 px-2.5 py-0.5 rounded-md">
                            {order?.id}
                          </span>
                          <span className="text-[11px] sm:text-xs text-ink-500 dark:text-[#9CA6A1]">
                            {new Date(order?.createdAt || Date.now()).toLocaleString()}
                          </span>
                          <span className="text-[11px] sm:text-xs font-bold text-pine-700 dark:text-pine-300 bg-pine-100 dark:bg-pine-950/70 px-2 py-0.5 rounded-full">
                            📍 {order?.distanceKm || '≤ 5.0'} km (≤5km)
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-ink-900 dark:text-white mt-2">
                          Customer: {order?.customerName || 'Valued Customer'}
                        </h3>
                      </div>

                      {/* Status Update Dropdown */}
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-ink-500 dark:text-[#9CA6A1]">Update Status:</span>
                        <AppSelect
                          fullWidth={false}
                          value={order.status}
                          onChange={(val) => handleStatusChange(order.id, val)}
                          label={`Status for #${order.id}`}
                          options={[
                            { value: 'Pending', label: 'Pending' },
                            { value: 'Accepted', label: 'Accepted' },
                            { value: 'Packing', label: 'Packing' },
                            { value: 'Out for Delivery', label: 'Out for Delivery' },
                            { value: 'Delivered', label: 'Delivered' },
                            { value: 'Cancelled', label: 'Cancelled' }
                          ]}
                          className={`text-xs font-semibold px-3 py-2 rounded-xl border min-w-[150px] ${
                            order.status === 'Pending'
                              ? 'bg-harvest-50 dark:bg-[#231B15] text-harvest-700 dark:text-harvest-400 border-harvest-200 dark:border-[#4A3626]'
                              : order.status === 'Delivered'
                              ? 'bg-pine-50 dark:bg-[#14231D] text-pine-800 dark:text-pine-300 border-pine-200 dark:border-[#244034]'
                              : order.status === 'Out for Delivery'
                              ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 border-blue-200 dark:border-blue-800'
                              : 'bg-linen-100 dark:bg-[#1D2823] text-ink-900 dark:text-white border-linen-300 dark:border-[#2B3A32]'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Customer Contact & Address info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-xs">
                      
                      {/* Customer Contact Actions */}
                      <div className="space-y-1.5">
                        <p className="font-bold text-ink-700 dark:text-[#9CA6A1] uppercase tracking-wider text-[11px]">
                          Customer Contact
                        </p>
                        <p className="text-sm font-bold text-ink-900 dark:text-white">
                          +91 {order.customerPhone}
                        </p>
                        {order.customerEmail && (
                          <p className="text-xs text-pine-700 dark:text-pine-400 font-bold truncate">
                            ✉️ {order.customerEmail}
                          </p>
                        )}
                        <div className="flex items-center gap-2 pt-1">
                          <a
                            href={`tel:${order.customerPhone}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-linen-100 dark:bg-[#1D2823] hover:bg-linen-200 dark:hover:bg-[#2B3A32] text-ink-900 dark:text-linen-100 rounded-lg font-bold text-xs transition"
                          >
                            <Phone className="w-3.5 h-3.5 text-pine-700 dark:text-pine-400" /> Call
                          </a>
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 dark:bg-green-950/50 hover:bg-green-100 dark:hover:bg-green-900/50 text-green-800 dark:text-green-300 rounded-lg font-bold text-xs transition border border-green-200 dark:border-green-800"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-green-600 dark:text-green-400" /> WhatsApp
                          </a>
                        </div>
                      </div>

                      {/* Location & GPS Map */}
                      <div className="space-y-1.5">
                        <p className="font-bold text-ink-700 dark:text-[#9CA6A1] uppercase tracking-wider text-[11px]">
                          Delivery Location
                        </p>
                        <p className="text-ink-900 dark:text-linen-100 font-medium">
                          {order.address}
                        </p>
                        <a
                          href={mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-pine-700 dark:text-pine-400 hover:text-pine-800 dark:hover:text-pine-300 font-bold underline text-xs pt-1"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Open in Google Maps ({latStr}, {lonStr})</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      {/* Items & Total */}
                      <div className="space-y-1.5 bg-linen-50 dark:bg-[#1D2823]/80 p-3 rounded-xl border border-linen-200 dark:border-[#2B3A32]">
                        <div className="flex justify-between font-bold text-ink-700 dark:text-linen-200 uppercase tracking-wider text-[11px]">
                          <span>Ordered Items</span>
                          <span className="text-ink-900 dark:text-white">₹{order?.totalAmount || 0}</span>
                        </div>
                        <ul className="space-y-1 text-ink-500 dark:text-linen-200 text-[11px]">
                          {(order?.items || []).map((i, idx) => (
                            <li key={idx} className="flex justify-between">
                              <span>{i?.quantity || 1}x {i?.name || 'Item'} ({i?.unit || 'unit'})</span>
                              <span className="font-semibold text-ink-900 dark:text-white">₹{(i?.price || 0) * (i?.quantity || 1)}</span>
                            </li>
                          ))}
                        </ul>
                        {order.notes && (
                          <p className="text-[10px] text-ink-500 dark:text-[#9CA6A1] italic pt-1 border-t border-linen-200 dark:border-[#2B3A32]">
                            Note: "{order.notes}"
                          </p>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })
            )}

          </div>
        )}

        {/* TAB 2: INVENTORY & CATALOG MANAGEMENT */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            
            {/* Header controls */}
            <div className="flex items-center justify-between flex-wrap gap-2">
              {/* Mobile: Category Select Dropdown */}
              <div className="sm:hidden flex-1 min-w-[140px]">
                <AppSelect
                  value={productCategoryFilter}
                  onChange={setProductCategoryFilter}
                  label="Filter category"
                  options={[
                    { value: 'all', label: 'All Categories' },
                    { value: 'dairy', label: 'Dairy Products' },
                    { value: 'icecream', label: 'Ice Cream' },
                    { value: 'vegetables', label: 'Vegetables' },
                    { value: 'grocery', label: 'Grocery' },
                    { value: 'stationery', label: 'Stationery' },
                    { value: 'general store', label: 'General Store' }
                  ]}
                  className="text-xs font-semibold bg-white dark:bg-[#1D2823] border border-linen-200 dark:border-[#2B3A32] rounded-xl px-3.5 py-2.5 text-ink-900 dark:text-linen-100 shadow-sm"
                />
              </div>

              {/* Desktop: Horizontal Pill Bar */}
              <div className="hidden sm:flex items-center space-x-2 overflow-x-auto no-scrollbar py-1">
                <span className="text-xs font-bold text-ink-500 dark:text-[#9CA6A1] whitespace-nowrap">Category:</span>
                {[
                  { id: 'all', label: 'All Items' },
                  { id: 'dairy', label: 'Dairy Products' },
                  { id: 'icecream', label: 'Ice Cream' },
                  { id: 'vegetables', label: 'Vegetables' },
                  { id: 'grocery', label: 'Grocery' },
                  { id: 'stationery', label: 'Stationery' },
                  { id: 'general store', label: 'General Store' }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setProductCategoryFilter(cat.id)}
                    className={`flex-shrink-0 px-3 py-1 rounded-lg text-xs font-bold transition ${
                      productCategoryFilter === cat.id
                        ? 'bg-pine-700 text-white shadow-sm'
                        : 'bg-white dark:bg-[#151E1A] border border-linen-200 dark:border-[#24302A] text-ink-700 dark:text-linen-200 hover:bg-linen-100 dark:hover:bg-pine-800'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <button
                onClick={openAddProduct}
                className="px-4 py-2 bg-pine-700 hover:bg-pine-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md flex items-center gap-1.5 transition flex-shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Item</span>
              </button>
            </div>

            {/* Products Table & Mobile Cards */}
            <div className="bg-white dark:bg-[#151E1A] rounded-2xl border border-linen-200 dark:border-[#24302A] overflow-hidden shadow-sm">
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-linen-50 dark:bg-[#1D2823]/80 border-b border-linen-200 dark:border-[#2B3A32] text-ink-500 dark:text-linen-200 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="p-3.5">Product</th>
                      <th className="p-3.5">Category</th>
                      <th className="p-3.5">Price & Unit</th>
                      <th className="p-3.5">Stock</th>
                      <th className="p-3.5">Stock Status (Direct Update)</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800 font-medium">
                    {products.map((prod) => (
                      <tr key={prod.id} className="hover:bg-linen-50/80 dark:hover:bg-pine-800/60 transition">
                        <td className="p-3.5 flex items-center space-x-3">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-10 h-10 object-cover rounded-lg bg-linen-100 dark:bg-[#1D2823] flex-shrink-0"
                          />
                          <div>
                            <span className="font-bold text-ink-900 dark:text-white text-sm block">
                              {prod.name}
                            </span>
                            <span className="text-[11px] text-ink-400 dark:text-[#9CA6A1] line-clamp-1">
                              {prod.description}
                            </span>
                          </div>
                        </td>

                        <td className="p-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              prod.category === 'dairy'
                                ? 'bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300'
                                : prod.category === 'icecream'
                                ? 'bg-pink-100 dark:bg-pink-950/70 text-pink-800 dark:text-pink-300'
                                : prod.category === 'vegetables'
                                ? 'bg-green-100 dark:bg-green-950/70 text-green-800 dark:text-green-300'
                                : prod.category === 'grocery'
                                ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                                : prod.category === 'stationery'
                                ? 'bg-indigo-100 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300'
                                : 'bg-pine-100 dark:bg-pine-950/70 text-pine-800 dark:text-pine-200'
                            }`}
                          >
                            {prod.category === 'dairy' ? 'Dairy Products' : prod.category === 'icecream' ? 'Ice Cream' : prod.category}
                          </span>
                        </td>

                        <td className="p-3.5">
                          <span className="font-bold text-pine-700 dark:text-pine-400 text-sm">
                            ₹{prod.price}
                          </span>
                          <span className="text-ink-400 dark:text-[#9CA6A1] ml-1">/ {prod.unit}</span>
                        </td>

                        <td className="p-3.5">
                          <div className="flex items-center space-x-1.5">
                            <button
                              type="button"
                              onClick={() => handleQuickStockQty(prod.id, Math.max(0, (prod.stock || 0) - 5))}
                              className="w-6 h-6 rounded-md bg-linen-100 dark:bg-[#1D2823] hover:bg-linen-200 dark:hover:bg-[#2B3A32] text-ink-700 dark:text-linen-100 font-bold flex items-center justify-center text-xs transition active:scale-90"
                              title="Decrease stock quantity by 5"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className={`w-8 text-center font-bold text-xs ${prod.inStock ? 'text-ink-900 dark:text-white' : 'text-red-500 line-through'}`}>
                              {prod.stock || 0}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuickStockQty(prod.id, (prod.stock || 0) + 10)}
                              className="w-6 h-6 rounded-md bg-linen-100 dark:bg-[#1D2823] hover:bg-linen-200 dark:hover:bg-[#2B3A32] text-ink-700 dark:text-linen-100 font-bold flex items-center justify-center text-xs transition active:scale-90"
                              title="Add 10 to stock quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </td>

                        <td className="p-3.5">
                          <div className="inline-flex rounded-xl bg-linen-100 dark:bg-[#1D2823] p-0.5 border border-linen-200 dark:border-[#2B3A32]">
                            {/* Direct In Stock Button */}
                            <button
                              type="button"
                              onClick={() => handleSetStockStatus(prod.id, true)}
                              className={`px-2.5 py-1 text-[11px] font-extrabold rounded-lg flex items-center gap-1 transition ${
                                prod.inStock
                                  ? 'bg-pine-700 text-white shadow-sm'
                                  : 'text-ink-500 dark:text-[#9CA6A1] hover:text-pine-700 dark:hover:text-pine-400'
                              }`}
                              title="Directly mark product In Stock"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>In Stock</span>
                            </button>

                            {/* Direct Out of Stock Button */}
                            <button
                              type="button"
                              onClick={() => handleSetStockStatus(prod.id, false)}
                              className={`px-2.5 py-1 text-[11px] font-extrabold rounded-lg flex items-center gap-1 transition ${
                                !prod.inStock
                                  ? 'bg-red-600 text-white shadow-sm'
                                  : 'text-ink-500 dark:text-[#9CA6A1] hover:text-red-700 dark:hover:text-red-400'
                              }`}
                              title="Directly mark product Out of Stock"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Out of Stock</span>
                            </button>
                          </div>
                        </td>

                        <td className="p-3.5 text-right space-x-2">
                          <button
                            onClick={() => openEditProduct(prod)}
                            className="p-1.5 text-ink-500 dark:text-[#9CA6A1] hover:text-pine-700 dark:hover:text-pine-300 hover:bg-pine-50 dark:hover:bg-pine-800 rounded-lg transition"
                            title="Edit Product"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="p-1.5 text-ink-400 dark:text-[#9CA6A1] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-pine-800 rounded-lg transition"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List View (<md) */}
              <div className="md:hidden divide-y divide-gray-100 dark:divide-slate-800 font-medium">
                {products.map((prod) => (
                  <div key={prod.id} className="p-3 space-y-2.5 bg-white dark:bg-[#151E1A]">
                    <div className="flex items-start space-x-2.5">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-12 h-12 object-cover rounded-xl bg-linen-100 dark:bg-[#1D2823] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="font-bold text-ink-900 dark:text-white text-xs leading-snug line-clamp-2">
                            {prod.name}
                          </h4>
                          <span className="font-bold text-pine-700 dark:text-pine-400 text-xs sm:text-sm shrink-0">
                            ₹{prod.price}
                          </span>
                        </div>
                        <p className="text-[10px] text-ink-400 dark:text-[#9CA6A1] mt-0.5 truncate">
                          Unit: {prod.unit}
                        </p>
                        <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                            prod.category === 'dairy' ? 'bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300' :
                            prod.category === 'icecream' ? 'bg-pink-100 dark:bg-pink-950/70 text-pink-800 dark:text-pink-300' :
                            prod.category === 'vegetables' ? 'bg-green-100 dark:bg-green-950/70 text-green-800 dark:text-green-300' :
                            prod.category === 'grocery' ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300' :
                            prod.category === 'stationery' ? 'bg-indigo-100 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300' :
                            'bg-pine-100 dark:bg-pine-950/70 text-pine-800 dark:text-pine-200'
                          }`}>
                            {prod.category}
                          </span>
                          <span className={`text-[10px] font-bold ${prod.inStock ? 'text-pine-700 dark:text-pine-400' : 'text-red-600 dark:text-red-400'}`}>
                            {prod.inStock ? '✓ In Stock' : '✕ Out'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Mobile Stock Status Controls & Quick Stepper */}
                    <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-linen-100 dark:border-[#24302A]">
                      <div className="flex items-center space-x-1">
                        <span className="text-[10px] text-ink-500 dark:text-[#9CA6A1] font-bold">Qty:</span>
                        <button
                          type="button"
                          onClick={() => handleQuickStockQty(prod.id, Math.max(0, (prod.stock || 0) - 5))}
                          className="w-6 h-6 rounded-md bg-linen-100 dark:bg-[#1D2823] hover:bg-linen-200 dark:hover:bg-[#2B3A32] text-ink-700 dark:text-linen-100 font-bold flex items-center justify-center text-xs active:scale-90"
                          title="Decrease 5"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className={`w-7 text-center font-bold text-xs ${prod.inStock ? 'text-ink-900 dark:text-white' : 'text-red-500 line-through'}`}>
                          {prod.stock || 0}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuickStockQty(prod.id, (prod.stock || 0) + 10)}
                          className="w-6 h-6 rounded-md bg-linen-100 dark:bg-[#1D2823] hover:bg-linen-200 dark:hover:bg-[#2B3A32] text-ink-700 dark:text-linen-100 font-bold flex items-center justify-center text-xs active:scale-90"
                          title="Increase 10"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>

                      <div className="inline-flex rounded-lg bg-linen-100 dark:bg-[#1D2823] p-0.5 border border-linen-200 dark:border-[#2B3A32] shrink-0">
                        <button
                          type="button"
                          onClick={() => handleSetStockStatus(prod.id, true)}
                          className={`px-2 py-0.5 text-[10px] font-extrabold rounded-md flex items-center gap-1 transition ${
                            prod.inStock ? 'bg-pine-700 text-white shadow-sm' : 'text-ink-500 dark:text-[#9CA6A1]'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>In</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetStockStatus(prod.id, false)}
                          className={`px-2 py-0.5 text-[10px] font-extrabold rounded-md flex items-center gap-1 transition ${
                            !prod.inStock ? 'bg-red-600 text-white shadow-sm' : 'text-ink-500 dark:text-[#9CA6A1]'
                          }`}
                        >
                          <XCircle className="w-3 h-3" />
                          <span>Out</span>
                        </button>
                      </div>

                      <div className="flex items-center space-x-1 shrink-0">
                        <button
                          onClick={() => openEditProduct(prod)}
                          className="p-1.5 text-ink-500 dark:text-[#9CA6A1] hover:text-pine-700 dark:hover:text-pine-300 hover:bg-pine-50 dark:hover:bg-pine-800 rounded-lg"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod.id)}
                          className="p-1.5 text-ink-400 dark:text-[#9CA6A1] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-pine-800 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: STORE GPS & 5KM RADIUS SETTINGS */}
        {activeTab === 'settings' && (
          <div className="bg-white dark:bg-[#151E1A] rounded-3xl border border-linen-200 dark:border-[#24302A] p-6 max-w-2xl shadow-sm">
            <h3 className="text-base font-extrabold text-ink-900 dark:text-white mb-1">
              Shop Location & Delivery Zone Settings
            </h3>
            <p className="text-xs text-ink-500 dark:text-[#9CA6A1] mb-5">
              The 5km delivery radius restriction is dynamically calculated based on the Shop GPS Coordinates set below.
            </p>

            {settingsSaved && (
              <div className="mb-4 p-3 bg-green-50 dark:bg-green-950/60 border border-green-200 dark:border-green-800 rounded-xl text-green-800 dark:text-green-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                <span>Store coordinates and delivery settings updated successfully!</span>
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  Store Name
                </label>
                <input
                  type="text"
                  value={settingsForm.storeName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, storeName: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl text-ink-900 dark:text-white"
                />
              </div>

              {/* Store Mobile Number & Store Gmail */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-pine-700 dark:text-pine-400" />
                    <span>Store Contact Mobile Number / Phone *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98765 43210"
                    value={settingsForm.phone}
                    onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl font-semibold text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                  />
                  <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1] mt-1">Displayed to customers across store for support calls</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Store Official Gmail / Contact Email *</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="yashigeneralstore@gmail.com"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl font-semibold text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                  />
                  <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1] mt-1">Customer support and official store inquiries</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  Shop Physical Address
                </label>
                <input
                  type="text"
                  value={settingsForm.address}
                  onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl text-ink-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  Google Maps Location Link
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={settingsForm.mapsUrl || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, mapsUrl: e.target.value })}
                    placeholder="https://maps.app.goo.gl/..."
                    className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl font-mono text-xs text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                  />
                  <a
                    href={settingsForm.mapsUrl || 'https://maps.app.goo.gl/36DwR1dGU2bfv7KD9'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 bg-pine-700 hover:bg-pine-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition whitespace-nowrap shadow-sm"
                  >
                    <span>View on Maps ↗</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                    Shop GPS Latitude
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={settingsForm.latitude}
                    onChange={(e) => setSettingsForm({ ...settingsForm, latitude: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl text-ink-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                    Shop GPS Longitude
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={settingsForm.longitude}
                    onChange={(e) => setSettingsForm({ ...settingsForm, longitude: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl text-ink-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  Strict Max Delivery Radius (in Kilometers)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="50"
                    value={settingsForm.maxDeliveryRadiusKm}
                    onChange={(e) => setSettingsForm({ ...settingsForm, maxDeliveryRadiusKm: e.target.value })}
                    className="w-32 px-3.5 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl font-bold text-ink-900 dark:text-white"
                  />
                  <span className="text-xs text-ink-500 dark:text-[#9CA6A1] font-semibold">
                    km (Default requirement: 5 km)
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  Minimum Order Value (₹)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="5"
                    min="1"
                    value={settingsForm.minOrderAmount || 100}
                    onChange={(e) => setSettingsForm({ ...settingsForm, minOrderAmount: Number(e.target.value) })}
                    className="w-32 px-3.5 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl font-bold text-ink-900 dark:text-white"
                  />
                  <span className="text-xs text-ink-500 dark:text-[#9CA6A1] font-semibold">
                    ₹ (Required: Min ₹100 order value for delivery)
                  </span>
                </div>
              </div>

              {/* SMS Gateway Configuration */}
              <div className="pt-4 border-t border-linen-100 dark:border-[#24302A]">
                <h4 className="text-sm font-bold text-ink-900 dark:text-white mb-1 flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-pine-700 dark:text-pine-400" />
                  <span>Real SMS Gateway (Customer Mobile OTP Delivery)</span>
                </h4>
                <p className="text-xs text-ink-500 dark:text-[#9CA6A1] mb-4 leading-relaxed">
                  By default, the store operates in <strong>Free Demo Mode</strong> with instant on-screen OTP verification (123456). To dispatch real SMS text messages to customer mobile phones, configure your Fast2SMS or Twilio API key below.
                </p>

                <div className="space-y-4 bg-linen-50 dark:bg-[#1D2823]/60 p-4 rounded-2xl border border-linen-200 dark:border-[#2B3A32]">
                  <div>
                    <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                      Fast2SMS API Key (Recommended for Indian Mobile Numbers)
                    </label>
                    <input
                      type="password"
                      value={settingsForm.fast2smsApiKey || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, fast2smsApiKey: e.target.value })}
                      placeholder="Paste your Fast2SMS authorization key..."
                      className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white dark:bg-[#151E1A] border border-linen-300 dark:border-[#2B3A32] rounded-xl font-mono text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                    />
                    <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1] mt-1">
                      Supports instant Quick OTP route across India. Get an API key from <a href="https://www.fast2sms.com" target="_blank" rel="noreferrer" className="text-pine-700 dark:text-pine-400 font-bold underline">fast2sms.com</a>.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-linen-200 dark:border-[#2B3A32]">
                    <div>
                      <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                        Twilio Account SID (Optional)
                      </label>
                      <input
                        type="text"
                        value={settingsForm.twilioAccountSid || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, twilioAccountSid: e.target.value })}
                        placeholder="ACxxxxxxxx..."
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-[#151E1A] border border-linen-300 dark:border-[#2B3A32] rounded-xl font-mono text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                        Twilio Auth Token
                      </label>
                      <input
                        type="password"
                        value={settingsForm.twilioAuthToken || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, twilioAuthToken: e.target.value })}
                        placeholder="Twilio Auth Token..."
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-[#151E1A] border border-linen-300 dark:border-[#2B3A32] rounded-xl font-mono text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                        Twilio Phone Number
                      </label>
                      <input
                        type="text"
                        value={settingsForm.twilioPhoneNumber || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, twilioPhoneNumber: e.target.value })}
                        placeholder="+1xxxxxxxxxx"
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-[#151E1A] border border-linen-300 dark:border-[#2B3A32] rounded-xl font-mono text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Store Gmail Direct PDF Dispatch (Google Apps Script Webhook) */}
              <div className="pt-4 border-t border-linen-100 dark:border-[#24302A]">
                <h4 className="text-sm font-bold text-ink-900 dark:text-white mb-1 flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-pine-700 dark:text-pine-400" />
                  <span>Store Gmail Direct Dispatcher ({settingsForm.email || 'debusahu121@gmail.com'} with PDF Attachment)</span>
                </h4>
                <p className="text-xs text-ink-500 dark:text-[#9CA6A1] mb-3 leading-relaxed">
                  Sends customer bills and PDF invoices directly from your personal Store Gmail (<strong>{settingsForm.email || 'debusahu121@gmail.com'}</strong>) with the generated PDF attached, without using any third-party application.
                </p>

                <div className="p-3.5 bg-linen-50 dark:bg-[#17201C] rounded-2xl border border-linen-200 dark:border-[#2B3A32] space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                      Google Apps Script Web App URL (Optional / Free)
                    </label>
                    <input
                      type="url"
                      value={settingsForm.emailWebhookUrl || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSettingsForm({ ...settingsForm, emailWebhookUrl: val });
                        localStorage.setItem('ygs_email_webhook_url', val);
                      }}
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white dark:bg-[#151E1A] border border-linen-300 dark:border-[#2B3A32] rounded-xl font-mono text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                    />
                  </div>

                  <div className="p-2.5 bg-pine-50 dark:bg-pine-950/40 rounded-xl border border-pine-200 dark:border-pine-900 text-[11px] text-pine-950 dark:text-pine-200 space-y-1">
                    <p className="font-bold">1-Minute Setup Guide for Store Gmail:</p>
                    <ol className="list-decimal list-inside space-y-0.5 text-[10px] text-pine-900 dark:text-pine-300">
                      <li>Open <a href="https://script.google.com/home/start" target="_blank" rel="noopener noreferrer" className="underline font-bold">script.google.com</a> signed in as <strong>{settingsForm.email || 'debusahu121@gmail.com'}</strong></li>
                      <li>Click <strong>New project</strong> and paste this exact script:</li>
                    </ol>
                    <div className="bg-pine-900 text-slate-100 p-2 rounded-lg font-mono text-[9px] overflow-x-auto select-all">
                      {`function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var blob = Utilities.newBlob(Utilities.base64Decode(data.pdfBase64), 'application/pdf', data.filename || 'Invoice.pdf');
    GmailApp.sendEmail(data.to, data.subject, data.body, {
      name: 'Yashi General Store',
      replyTo: '${settingsForm.email || 'debusahu121@gmail.com'}',
      attachments: [blob]
    });
    return ContentService.createTextOutput(JSON.stringify({ success: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ error: err.message })).setMimeType(ContentService.MimeType.JSON);
  }
}`}
                    </div>
                    <ol start={3} className="list-decimal list-inside space-y-0.5 text-[10px] text-pine-900 dark:text-pine-300">
                      <li>Click <strong>Deploy &gt; New deployment</strong> &gt; Select type: <strong>Web app</strong></li>
                      <li>Set <strong>Who has access: Anyone</strong> and click <strong>Deploy</strong></li>
                      <li>Copy the Web App URL, paste it above, and click <strong>Save Store Settings</strong></li>
                    </ol>
                  </div>
                </div>
              </div>

              {/* Google OAuth & Google Identity Services (GIS) Configuration */}
              <div className="pt-4 border-t border-linen-100 dark:border-[#24302A]">
                <h4 className="text-sm font-bold text-ink-900 dark:text-white mb-1 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Real Google Sign-In (Google Identity Services OAuth)</span>
                </h4>
                <p className="text-xs text-ink-500 dark:text-[#9CA6A1] mb-3 leading-relaxed">
                  Enables real Google OAuth account chooser popup &amp; One Tap on web, and verifies native Android Google Sign-In.
                </p>

                <div className="p-3.5 bg-linen-50 dark:bg-[#17201C] rounded-2xl border border-linen-200 dark:border-[#2B3A32] space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                      Google OAuth Web Client ID
                    </label>
                    <input
                      type="text"
                      value={settingsForm.googleClientId || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSettingsForm({ ...settingsForm, googleClientId: val });
                        localStorage.setItem('ygs_google_client_id', val);
                      }}
                      placeholder="e.g. 1234567890-abcdefg.apps.googleusercontent.com"
                      className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white dark:bg-[#151E1A] border border-linen-300 dark:border-[#2B3A32] rounded-xl font-mono text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                    />
                  </div>

                  <div className="p-2.5 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-900 text-[11px] text-blue-950 dark:text-blue-200 space-y-1">
                    <p className="font-bold">Setup Instructions for Web &amp; Android:</p>
                    <ol className="list-decimal list-inside space-y-0.5 text-[10px] text-blue-900 dark:text-blue-300">
                      <li>Go to Google Cloud Console (<a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" className="underline font-bold">console.cloud.google.com/apis/credentials</a>)</li>
                      <li>Web Client Authorized origins: <code>https://debusahu.github.io</code></li>
                      <li>Android Client: package <code>com.yashigeneralstore.app</code> + your release SHA-1 fingerprint</li>
                      <li>Paste the Web Client ID above and click <strong>Save Store Settings</strong></li>
                    </ol>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-pine-700 hover:bg-pine-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition"
                >
                  Save Store Settings
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 4: ADMIN USERS & SECURITY */}
        {activeTab === 'admins' && (
          <div className="space-y-6 max-w-4xl">
            {/* Action Feedback Banner */}
            {adminActionMsg.text && (
              <div
                className={`p-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 ${
                  adminActionMsg.type === 'success'
                    ? 'bg-pine-50 text-pine-800 border border-pine-200 dark:bg-pine-950/60 dark:text-pine-300 dark:border-pine-800'
                    : 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  {adminActionMsg.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-pine-700 dark:text-pine-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                  )}
                  <span>{adminActionMsg.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAdminActionMsg({ type: '', text: '' })}
                  className="text-xs hover:opacity-75 font-bold p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* CARD 1: CHANGE SELF PASSWORD */}
            <div className="bg-white dark:bg-[#151E1A] rounded-3xl border border-linen-200 dark:border-[#24302A] p-6 shadow-sm">
              <div className="flex items-start justify-between flex-wrap gap-2 pb-4 border-b border-linen-100 dark:border-[#24302A] mb-5">
                <div>
                  <h3 className="text-base font-extrabold text-ink-900 dark:text-white flex items-center gap-2">
                    <KeyRound className="w-5 h-5 text-pine-700 dark:text-pine-300" />
                    <span>Change My Account Password</span>
                  </h3>
                  <p className="text-xs text-ink-500 dark:text-[#9CA6A1] mt-1">
                    Logged in as: <strong className="text-pine-700 dark:text-pine-200">@{currentAdminUser}</strong>. Update your login credentials. Passwords are encrypted with bcrypt and are strictly never shown to visitors.
                  </p>
                </div>
                <span className="px-3 py-1 bg-pine-50 dark:bg-pine-950/60 text-pine-700 dark:text-pine-200 font-bold text-xs rounded-full border border-pine-200 dark:border-pine-800 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Hidden & Encrypted</span>
                </span>
              </div>

              {selfPwdMsg.text && (
                <div
                  className={`mb-4 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    selfPwdMsg.type === 'success'
                      ? 'bg-pine-50 text-pine-800 border border-pine-200 dark:bg-pine-950/60 dark:text-pine-300 dark:border-pine-800'
                      : 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800'
                  }`}
                >
                  {selfPwdMsg.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-pine-700 dark:text-pine-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                  )}
                  <span>{selfPwdMsg.text}</span>
                </div>
              )}

              <form onSubmit={handleChangeSelfPassword} className="space-y-4 max-w-lg">
                <div>
                  <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                    Current Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showSelfCurrent ? 'text' : 'password'}
                      required
                      placeholder="Enter your current password"
                      value={selfPwdForm.currentPassword}
                      onChange={(e) => setSelfPwdForm({ ...selfPwdForm, currentPassword: e.target.value })}
                      className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl focus:ring-2 focus:ring-pine-700 text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSelfCurrent(!showSelfCurrent)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 dark:text-[#9CA6A1] hover:text-ink-500 dark:hover:text-linen-100 p-0.5"
                      title={showSelfCurrent ? 'Hide password' : 'Show password'}
                    >
                      {showSelfCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                      New Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showSelfNew ? 'text' : 'password'}
                        required
                        minLength={4}
                        placeholder="At least 4 characters"
                        value={selfPwdForm.newPassword}
                        onChange={(e) => setSelfPwdForm({ ...selfPwdForm, newPassword: e.target.value })}
                        className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl focus:ring-2 focus:ring-pine-700 text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSelfNew(!showSelfNew)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 dark:text-[#9CA6A1] hover:text-ink-500 dark:hover:text-linen-100 p-0.5"
                      >
                        {showSelfNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                      Confirm New Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showSelfConfirm ? 'text' : 'password'}
                        required
                        minLength={4}
                        placeholder="Repeat new password"
                        value={selfPwdForm.confirmPassword}
                        onChange={(e) => setSelfPwdForm({ ...selfPwdForm, confirmPassword: e.target.value })}
                        className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl focus:ring-2 focus:ring-pine-700 text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSelfConfirm(!showSelfConfirm)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 dark:text-[#9CA6A1] hover:text-ink-500 dark:hover:text-linen-100 p-0.5"
                      >
                        {showSelfConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={selfPwdLoading}
                    className="px-5 py-2.5 bg-pine-700 hover:bg-pine-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition disabled:opacity-50 flex items-center gap-2"
                  >
                    {selfPwdLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                    <span>{selfPwdLoading ? 'Updating Password...' : 'Update My Password'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* CARD 2: MANAGE STORE ADMIN ACCOUNTS */}
            <div className="bg-white dark:bg-[#151E1A] rounded-3xl border border-linen-200 dark:border-[#24302A] p-6 shadow-sm">
              <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-linen-100 dark:border-[#24302A] mb-5">
                <div>
                  <h3 className="text-base font-extrabold text-ink-900 dark:text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-pine-700 dark:text-pine-300" />
                    <span>Store Administrator Accounts</span>
                  </h3>
                  <p className="text-xs text-ink-500 dark:text-[#9CA6A1] mt-0.5">
                    Authorized staff and store managers who can accept delivery requests, manage stock, and add items.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAddAdminError('');
                    setNewAdminForm({ email: '', name: '', role: 'admin' });
                    setAddAdminModalOpen(true);
                  }}
                  className="px-4 py-2 bg-pine-700 hover:bg-pine-800 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5 shrink-0"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>+ Add Admin by Gmail</span>
                </button>
              </div>

              {loadingAdmins ? (
                <div className="py-10 text-center text-xs text-ink-500 dark:text-[#9CA6A1] flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-pine-700 dark:text-pine-300" />
                  <span>Loading admin accounts...</span>
                </div>
              ) : adminsList.length === 0 ? (
                <div className="py-8 text-center text-xs text-ink-500 dark:text-[#9CA6A1]">
                  No additional admin accounts found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-linen-100 dark:border-[#24302A] text-ink-500 dark:text-[#9CA6A1] font-bold uppercase tracking-wider">
                        <th className="py-3 px-3">Admin Gmail & Name</th>
                        <th className="py-3 px-3">Role</th>
                        <th className="py-3 px-3">Authentication</th>
                        <th className="py-3 px-3">Date Added</th>
                        <th className="py-3 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                      {adminsList.map((adm) => {
                        const adminEmail = (adm.email || adm.username || '').toLowerCase();
                        const isOwner = adminEmail === 'debusahu121@gmail.com';
                        const isSelf = adminEmail === currentAdminUser.toLowerCase();
                        return (
                          <tr key={adm.id} className="hover:bg-linen-50/70 dark:hover:bg-pine-800/60 transition">
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-pine-100 dark:bg-pine-950/80 text-pine-700 dark:text-pine-200 font-bold flex items-center justify-center text-xs shrink-0">
                                  {adminEmail.substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-extrabold text-ink-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                                    <span>{adminEmail}</span>
                                    {isOwner && (
                                      <span className="px-1.5 py-0.5 bg-pine-100 dark:bg-pine-950/80 text-pine-800 dark:text-pine-200 text-[10px] font-bold rounded">
                                        Owner 👑
                                      </span>
                                    )}
                                    {isSelf && !isOwner && (
                                      <span className="px-1.5 py-0.5 bg-pine-100 dark:bg-pine-950/80 text-pine-800 dark:text-pine-300 text-[10px] font-bold rounded">
                                        You
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-ink-500 dark:text-[#9CA6A1] text-[11px]">{adm.name || 'Store Admin'}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                                  adm.role === 'superadmin' || isOwner
                                    ? 'bg-pine-100 dark:bg-pine-950/80 text-pine-800 dark:text-pine-200'
                                    : 'bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300'
                                }`}
                              >
                                <ShieldCheck className="w-3 h-3" />
                                <span>{adm.role === 'superadmin' || isOwner ? 'Super Admin' : 'Store Admin'}</span>
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <span className="font-semibold text-pine-700 dark:text-pine-300 bg-pine-50 dark:bg-pine-950/60 px-2 py-0.5 rounded text-[11px] inline-flex items-center gap-1">
                                <span>Gmail Login (Passwordless)</span>
                              </span>
                            </td>
                            <td className="py-3 px-3 text-ink-500 dark:text-[#9CA6A1] text-[11px]">
                              {adm.createdAt ? new Date(adm.createdAt).toLocaleDateString() : 'Active'}
                            </td>
                            <td className="py-3 px-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {isOwner ? (
                                  <span className="text-[11px] font-bold text-ink-400 dark:text-[#9CA6A1] italic">Primary Owner</span>
                                ) : isSelf ? (
                                  <span className="text-[11px] font-bold text-ink-400 dark:text-[#9CA6A1] italic">Active Session</span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteAdmin(adm.id, adminEmail)}
                                    className="px-2.5 py-1 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 font-bold rounded-lg transition text-[11px] flex items-center gap-1"
                                    title="Revoke admin access for this Gmail"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Revoke Access</span>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: OFFERS & FESTIVAL DEALS */}
        {activeTab === 'offers' && (
          <AdminOffersManager
            offers={offers}
            loadingOffers={loadingOffers}
            products={products}
            token={token}
            onOffersUpdated={(newOffers) => setOffers(newOffers)}
          />
        )}

      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden overscroll-contain bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#151E1A] rounded-3xl shadow-2xl max-w-lg w-full max-h-[90dvh] flex flex-col overflow-hidden border border-linen-200 dark:border-[#24302A]">
            <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 border-b border-linen-100 dark:border-[#24302A] flex items-center justify-between gap-2 shrink-0">
              <h3 className="text-base font-extrabold text-ink-900 dark:text-white">
                {editingProduct ? 'Edit Catalog Item' : 'Add New Item to Catalog'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-full text-ink-400 dark:text-[#9CA6A1] hover:text-ink-900 dark:hover:text-white hover:bg-linen-100 dark:hover:bg-[#1D2823] transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain flex-1">
            {productFormError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs">
                {productFormError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fresh Tomatoes / Royal Basmati Rice"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84] focus:ring-2 focus:ring-pine-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                    Category *
                  </label>
                  <AppSelect
                    value={productForm.category}
                    onChange={(val) => setProductForm({ ...productForm, category: val })}
                    label="Product category"
                    options={[
                      { value: 'dairy', label: 'Dairy' },
                      { value: 'icecream', label: 'Ice Cream' },
                      { value: 'vegetables', label: 'Vegetables' },
                      { value: 'grocery', label: 'Grocery' },
                      { value: 'stationery', label: 'Stationery' },
                      { value: 'general store', label: 'General' }
                    ]}
                    className="px-3 py-2.5 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl font-semibold text-ink-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="35"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84] focus:ring-2 focus:ring-pine-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                    Unit *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="1 kg, 500g, 1 pc, pack"
                    value={productForm.unit}
                    onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84] focus:ring-2 focus:ring-pine-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84] focus:ring-2 focus:ring-pine-700"
                  />
                </div>
              </div>

              {/* Product Photo: Browse from Local or Web URL */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 whitespace-nowrap shrink-0">
                    Product Photo *
                  </label>
                  <div className="flex items-center space-x-1 bg-linen-100 dark:bg-[#1D2823] p-0.5 rounded-lg text-[11px] shrink-0">
                    <button
                      type="button"
                      onClick={() => setImageMode('browse')}
                      className={`px-2.5 py-1 rounded-md font-bold whitespace-nowrap transition ${
                        imageMode === 'browse'
                          ? 'bg-white dark:bg-[#28362F] text-pine-700 dark:text-pine-200 shadow-sm'
                          : 'text-ink-500 dark:text-[#9CA6A1] hover:text-ink-900 dark:hover:text-linen-50'
                      }`}
                    >
                      Local photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageMode('url')}
                      className={`px-2.5 py-1 rounded-md font-bold whitespace-nowrap transition ${
                        imageMode === 'url'
                          ? 'bg-white dark:bg-[#28362F] text-pine-700 dark:text-pine-200 shadow-sm'
                          : 'text-ink-500 dark:text-[#9CA6A1] hover:text-ink-900 dark:hover:text-linen-50'
                      }`}
                    >
                      Web URL
                    </button>
                  </div>
                </div>

                {/* Hidden File Input for Local Browse */}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                  onChange={handleLocalFileSelect}
                  className="hidden"
                />

                {imageMode === 'browse' ? (
                  imagePreview ? (
                    <div className="relative border border-pine-200 dark:border-pine-800 bg-pine-50/50 dark:bg-pine-950/40 rounded-2xl p-3 flex items-center gap-3">
                      <img
                        src={imagePreview}
                        alt="Product preview"
                        className="w-20 h-20 rounded-xl object-cover border border-pine-300 dark:border-pine-700 shadow-sm flex-shrink-0 bg-white dark:bg-[#1D2823]"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-pine-800 dark:text-pine-300 bg-pine-100 dark:bg-pine-950/80 px-2 py-0.5 rounded-full mb-1">
                          <Check className="w-3 h-3 text-pine-700 dark:text-pine-400" />
                          {selectedFile ? 'Local Photo Selected' : 'Product Photo'}
                        </span>
                        <p className="text-xs font-bold text-ink-900 dark:text-linen-100 truncate">
                          {selectedFile ? selectedFile?.name : 'Image loaded'}
                        </p>
                        {selectedFile && (
                          <p className="text-[10px] text-ink-500 dark:text-[#9CA6A1]">
                            Size: {((selectedFile?.size || 0) / 1024).toFixed(1)} KB
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="px-2.5 py-1 text-[11px] font-bold text-pine-700 dark:text-pine-200 bg-pine-50 dark:bg-pine-950/60 hover:bg-pine-100 dark:hover:bg-pine-900/60 border border-pine-200 dark:border-pine-800 rounded-lg transition"
                          >
                            Browse Another Photo
                          </button>
                          <button
                            type="button"
                            onClick={handleRemoveSelectedImage}
                            className="px-2 py-1 text-[11px] font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60 rounded-lg transition"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          handleLocalFileSelect({ target: { files: e.dataTransfer.files } });
                        }
                      }}
                      className="border-2 border-dashed border-linen-300 dark:border-[#2B3A32] hover:border-pine-600 dark:hover:border-pine-300 rounded-2xl p-4 sm:p-5 text-center cursor-pointer bg-linen-50/70 dark:bg-[#1D2823]/40 hover:bg-pine-50/40 dark:hover:bg-pine-950/30 transition group"
                    >
                      <div className="w-11 h-11 mx-auto rounded-2xl bg-pine-100 dark:bg-pine-950/80 text-pine-700 dark:text-pine-200 flex items-center justify-center mb-2 group-hover:scale-105 transition">
                        <Upload className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-extrabold text-ink-900 dark:text-linen-100 mb-0.5">
                        Click to Browse Photo from Local Storage / Device
                      </p>
                      <p className="text-[11px] text-ink-500 dark:text-[#9CA6A1] mb-2.5">
                        Supports PNG, JPG, JPEG, WEBP up to 15 MB
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          fileInputRef.current?.click();
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-pine-700 hover:bg-pine-800 text-white text-xs font-bold rounded-xl shadow-sm transition"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Browse Photo File</span>
                      </button>
                    </div>
                  )
                ) : (
                  <div className="space-y-2">
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={productForm.image}
                      onChange={(e) => {
                        setProductForm({ ...productForm, image: e.target.value });
                        setImagePreview(e.target.value);
                      }}
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84] focus:ring-2 focus:ring-pine-700"
                    />
                    {productForm.image && (
                      <div className="flex items-center gap-2 p-2 bg-linen-50 dark:bg-[#1D2823] rounded-xl border border-linen-200 dark:border-[#2B3A32]">
                        <img
                          src={productForm.image}
                          alt="Preview"
                          className="w-12 h-12 rounded-lg object-cover"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                        <span className="text-[11px] text-ink-500 dark:text-[#9CA6A1] truncate flex-1">
                          {productForm.image}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  Description
                </label>
                <textarea
                  rows="2"
                  placeholder="Short details about quality or origin..."
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84] focus:ring-2 focus:ring-pine-700"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="inStockCheck"
                  checked={productForm.inStock}
                  onChange={(e) => setProductForm({ ...productForm, inStock: e.target.checked })}
                  className="rounded text-pine-700 focus:ring-pine-600 dark:bg-[#1D2823] dark:border-[#2B3A32]"
                />
                <label htmlFor="inStockCheck" className="text-xs font-bold text-ink-700 dark:text-linen-200 cursor-pointer">
                  Mark as Available in Stock
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-linen-100 dark:border-[#24302A]">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2 bg-linen-100 dark:bg-[#1D2823] hover:bg-linen-200 dark:hover:bg-[#2B3A32] text-ink-700 dark:text-linen-200 font-bold text-xs rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingImage}
                  className="px-5 py-2 bg-pine-700 hover:bg-pine-800 text-white font-bold text-xs rounded-xl shadow-md disabled:opacity-50 flex items-center gap-1.5"
                >
                  {uploadingImage && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {uploadingImage
                      ? 'Uploading Photo...'
                      : editingProduct
                      ? 'Update Product'
                      : 'Add to Catalog'}
                  </span>
                </button>
              </div>
            </form>
            </div>
          </div>
        </div>
      )}

      {/* ADD NEW ADMIN MODAL (Passwordless Gmail authorization) */}
      {addAdminModalOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden overscroll-contain bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#151E1A] rounded-3xl shadow-2xl max-w-md w-full max-h-[90dvh] flex flex-col overflow-hidden border border-linen-200 dark:border-[#24302A] p-4 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-linen-100 dark:border-[#24302A] mb-4 shrink-0">
              <h3 className="text-base font-extrabold text-ink-900 dark:text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-pine-700 dark:text-pine-300" />
                <span>Add Admin by Gmail ID</span>
              </h3>
              <button
                type="button"
                onClick={() => setAddAdminModalOpen(false)}
                className="text-ink-400 dark:text-[#9CA6A1] hover:text-ink-500 dark:hover:text-linen-100 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto overscroll-contain flex-1">
            {addAdminError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{addAdminError}</span>
              </div>
            )}

            <form onSubmit={handleCreateAdmin} className="space-y-3.5">
              <div className="p-3 bg-pine-50 dark:bg-pine-950/60 rounded-2xl border border-pine-100 dark:border-pine-800 text-pine-900 dark:text-pine-200 text-xs leading-relaxed">
                ✨ <strong>Passwordless Admin Access:</strong> Enter the user's Gmail address. When they sign in with this Gmail, the Admin Portal will automatically unlock for them!
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  Admin Gmail Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. storemanager@gmail.com"
                  value={newAdminForm.email}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, email: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl focus:ring-2 focus:ring-pine-700 text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  Display / Staff Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Store Manager Ravi"
                  value={newAdminForm.name}
                  onChange={(e) => setNewAdminForm({ ...newAdminForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl focus:ring-2 focus:ring-pine-700 text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  Admin Privileges
                </label>
                <AppSelect
                  value={newAdminForm.role}
                  onChange={(val) => setNewAdminForm({ ...newAdminForm, role: val })}
                  label="Admin privileges"
                  options={[
                    { value: 'admin', label: 'Store Admin (Orders & Products)' },
                    { value: 'superadmin', label: 'Super Admin (Full Access)' }
                  ]}
                  className="px-3.5 py-2.5 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl font-semibold text-ink-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-linen-100 dark:border-[#24302A]">
                <button
                  type="button"
                  onClick={() => setAddAdminModalOpen(false)}
                  className="px-4 py-2 bg-linen-100 dark:bg-[#1D2823] hover:bg-linen-200 dark:hover:bg-[#2B3A32] text-ink-700 dark:text-linen-200 font-bold text-xs rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addAdminLoading}
                  className="px-5 py-2 bg-pine-700 hover:bg-pine-800 text-white font-bold text-xs rounded-xl shadow-md disabled:opacity-50 flex items-center gap-1.5"
                >
                  {addAdminLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{addAdminLoading ? 'Granting...' : 'Grant Admin Access'}</span>
                </button>
              </div>
            </form>
            </div>
          </div>
        </div>
      )}

      {/* RESET ADMIN PASSWORD MODAL */}
      {resetPwdModalOpen && targetAdminToReset && (
        <div className="fixed inset-0 z-50 overflow-hidden overscroll-contain bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#151E1A] rounded-3xl shadow-2xl max-w-md w-full max-h-[90dvh] flex flex-col overflow-hidden border border-linen-200 dark:border-[#24302A] p-4 sm:p-6">
            <div className="flex items-center justify-between pb-3 border-b border-linen-100 dark:border-[#24302A] mb-4 shrink-0">
              <h3 className="text-base font-extrabold text-ink-900 dark:text-white flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-pine-700 dark:text-pine-300" />
                <span>Reset Admin Password</span>
              </h3>
              <button
                type="button"
                onClick={() => setResetPwdModalOpen(false)}
                className="text-ink-400 dark:text-[#9CA6A1] hover:text-ink-500 dark:hover:text-linen-100 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto overscroll-contain flex-1">
            <div className="mb-4 p-3 bg-pine-50 dark:bg-pine-950/60 border border-pine-200 dark:border-pine-800 rounded-xl text-xs text-pine-900 dark:text-pine-200">
              Resetting password for admin account: <strong>@{targetAdminToReset?.username || 'admin'}</strong> ({targetAdminToReset?.name || 'Store Admin'})
            </div>

            {resetPwdError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{resetPwdError}</span>
              </div>
            )}

            <form onSubmit={handleResetAdminPassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  New Password *
                </label>
                <div className="relative">
                  <input
                    type={showResetPwd ? 'text' : 'password'}
                    required
                    minLength={4}
                    placeholder="Enter new password (min 4 chars)"
                    value={resetPwdForm.newPassword}
                    onChange={(e) => setResetPwdForm({ ...resetPwdForm, newPassword: e.target.value })}
                    className="w-full pl-3.5 pr-10 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl focus:ring-2 focus:ring-pine-700 text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPwd(!showResetPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 dark:text-[#9CA6A1] hover:text-ink-500 dark:hover:text-linen-100 p-0.5"
                  >
                    {showResetPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-700 dark:text-linen-200 mb-1">
                  Confirm New Password *
                </label>
                <div className="relative">
                  <input
                    type={showResetConfirm ? 'text' : 'password'}
                    required
                    minLength={4}
                    placeholder="Confirm new password"
                    value={resetPwdForm.confirmPassword}
                    onChange={(e) => setResetPwdForm({ ...resetPwdForm, confirmPassword: e.target.value })}
                    className="w-full pl-3.5 pr-10 py-2 text-xs sm:text-sm bg-linen-50 dark:bg-[#1D2823] border border-linen-300 dark:border-[#2B3A32] rounded-xl focus:ring-2 focus:ring-pine-700 text-ink-900 dark:text-white placeholder:text-ink-400 dark:placeholder:text-[#7E8A84]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(!showResetConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 dark:text-[#9CA6A1] hover:text-ink-500 dark:hover:text-linen-100 p-0.5"
                  >
                    {showResetConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-linen-100 dark:border-[#24302A]">
                <button
                  type="button"
                  onClick={() => setResetPwdModalOpen(false)}
                  className="px-4 py-2 bg-linen-100 dark:bg-[#1D2823] hover:bg-linen-200 dark:hover:bg-[#2B3A32] text-ink-700 dark:text-linen-200 font-bold text-xs rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetPwdLoading}
                  className="px-5 py-2 bg-pine-700 hover:bg-pine-800 text-white font-bold text-xs rounded-xl shadow-md disabled:opacity-50 flex items-center gap-1.5"
                >
                  {resetPwdLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{resetPwdLoading ? 'Saving...' : 'Save New Password'}</span>
                </button>
              </div>
            </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

