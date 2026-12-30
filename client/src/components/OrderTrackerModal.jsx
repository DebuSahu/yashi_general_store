import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Search,
  Package,
  Clock,
  CheckCircle2,
  Truck,
  AlertCircle,
  MapPin,
  ExternalLink,
  PhoneCall,
  Printer,
  Sparkles,
  Navigation,
  ShieldCheck,
  Mail,
  ArrowRight,
  FileText
} from 'lucide-react';
import { api } from '../api';
import { GoogleGLogo } from './GoogleAuthModal';
import { downloadInvoicePdf } from '../utils/pdfInvoiceGenerator';

export default function OrderTrackerModal({
  isOpen,
  onClose,
  user = null,
  targetOrder = null,
  onOpenGoogleAuth = null,
  shopSettings = null
}) {
  const [searchQuery, setSearchQuery] = useState(() => user?.email || '');
  const [orders, setOrders] = useState(targetOrder ? [targetOrder] : []);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(Boolean(targetOrder || user?.email));
  const [error, setError] = useState('');
  const [showManualSearch, setShowManualSearch] = useState(false);

  const storePhone = (shopSettings?.phone || '9876543210').replace(/[^0-9]/g, '').slice(-10);

  const fetchOrders = async (queryToSearch) => {
    const q = (queryToSearch || '').trim();
    if (!q) {
      setError('Please enter your Gmail address or Order ID');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await api.getOrders(q);
      const matched = res?.orders || (Array.isArray(res) ? res : []);
      setOrders(matched);
      setSearched(true);
    } catch (err) {
      // Fallback to local order history
      try {
        const local = JSON.parse(localStorage.getItem('gs_order_history') || '[]');
        const cleanQ = q.toLowerCase();
        const matched = local.filter((o) =>
          (o.customerEmail || '').toLowerCase() === cleanQ ||
          (o.id || '').toLowerCase().includes(cleanQ) ||
          (o.customerPhone || '').includes(cleanQ)
        );
        setOrders(matched);
        setSearched(true);
      } catch (e) {
        setError('Error loading orders: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // Auto-load orders whenever modal opens
  useEffect(() => {
    if (!isOpen) {
      setError('');
      setShowManualSearch(false);
      return;
    }

    if (targetOrder) {
      setOrders([targetOrder]);
      setSearched(true);
      return;
    }

    if (user?.email) {
      setSearchQuery(user.email);
      fetchOrders(user.email);
    } else {
      // Merge local order history & store orders so Admin status updates appear immediately
      try {
        const history = JSON.parse(localStorage.getItem('gs_order_history') || '[]');
        const storeOrders = JSON.parse(localStorage.getItem('ygs_orders') || '[]');
        const byId = new Map();
        for (const o of [...(Array.isArray(history) ? history : []), ...(Array.isArray(storeOrders) ? storeOrders : [])]) {
          if (!o || !o.id) continue;
          const k = String(o.id);
          const ex = byId.get(k);
          const tsN = new Date(o.updatedAt || o.createdAt || o.placedAt || 0).getTime() || 0;
          const tsO = ex ? (new Date(ex.updatedAt || ex.createdAt || ex.placedAt || 0).getTime() || 0) : -1;
          if (!ex || tsN >= tsO) byId.set(k, ex ? { ...ex, ...o } : o);
        }
        const local = Array.from(byId.values());
        if (local.length > 0) {
          setOrders(local);
          setSearched(true);
        } else {
          setOrders([]);
          setSearched(false);
        }
      } catch (e) {
        setOrders([]);
      }
    }
  }, [isOpen, targetOrder, user]);

  if (!isOpen) return null;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOrders(searchQuery);
  };

  const getStatusStep = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 1;
      case 'accepted':
      case 'confirmed':
        return 2;
      case 'packing':
        return 3;
      case 'out for delivery':
        return 4;
      case 'delivered':
        return 5;
      default:
        return 2;
    }
  };

  const stepsList = [
    { num: 1, label: 'Order Placed', desc: 'Received at store' },
    { num: 2, label: 'Confirmed', desc: 'Accepted by store' },
    { num: 3, label: 'Packing', desc: 'Freshly packed' },
    { num: 4, label: 'Out for Delivery', desc: 'Rider on route' },
    { num: 5, label: 'Delivered', desc: 'At your doorstep' }
  ];

  const handlePrint = (order) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Order Receipt - ${order.id}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 24px; color: #0f172a; max-width: 550px; margin: auto; }
            .header { text-align: center; border-bottom: 2px dashed #94a3b8; padding-bottom: 16px; margin-bottom: 20px; }
            h1 { font-size: 20px; color: #047857; margin: 0; font-weight: 900; }
            .info { font-size: 12px; margin-bottom: 6px; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
            th { text-align: left; padding: 8px 4px; border-bottom: 2px solid #cbd5e1; }
            td { padding: 8px 4px; border-bottom: 1px solid #f1f5f9; }
            .total { font-size: 16px; font-weight: 900; color: #047857; text-align: right; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>YASHI GENERAL STORE (YGS)</h1>
            <p style="font-size: 12px; color: #64748b; margin: 4px 0 0;">Mirpur Cantt, Kanpur - 208004 • Call: +91 98765 43210</p>
          </div>
          <div class="info"><strong>Order ID:</strong> ${order.id}</div>
          <div class="info"><strong>Customer:</strong> ${order.customerName || 'Customer'} (+91 ${order.customerPhone || ''})</div>
          <div class="info"><strong>Gmail:</strong> ${order.customerEmail || 'Guest'}</div>
          <div class="info"><strong>Delivery Address:</strong> ${order.address || ''}</div>
          <div class="info"><strong>Distance from Shop:</strong> ${order.distanceKm || '≤ 5.0'} km (Verified ≤5km)</div>

          <table>
            <thead>
              <tr><th>Item</th><th>Qty</th><th style="text-align: right;">Total</th></tr>
            </thead>
            <tbody>
              ${(order.items || []).map(i => `<tr><td>${i.name || i.id}</td><td>${i.quantity || 1}</td><td style="text-align: right;">₹${i.itemTotal || ((i.price || 0) * (i.quantity || 1)) || 0}</td></tr>`).join('')}
              <tr>
                <td colspan="2" style="font-weight: 800; padding-top: 12px;">Total Paid / Payable:</td>
                <td class="total" style="padding-top: 12px;">₹${order.totalAmount || 0}</td>
              </tr>
            </tbody>
          </table>
          <p style="text-align: center; font-size: 11px; color: #94a3b8; margin-top: 24px;">Thank you for shopping at Yashi General Store!</p>
          <script>window.onload = function() { window.print(); }</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-[2px] flex sm:items-center justify-center p-0 sm:p-4 overflow-hidden overscroll-contain animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#151E1A] w-full sm:max-w-2xl h-[100dvh] sm:h-auto sm:max-h-[92vh] sm:rounded-3xl shadow-2xl flex flex-col border-0 sm:border border-linen-200 dark:border-[#24302A] transition-colors overflow-hidden text-ink-900 dark:text-white">
        
        {/* Header */}
        <div className="bg-pine-900 text-white p-4 pt-[max(1rem,env(safe-area-inset-top))] sm:p-5 flex items-center justify-between shrink-0 border-b border-pine-900/60">
          <div className="flex items-center space-x-2.5">
            <span className="p-1.5 rounded-xl bg-pine-600/20 text-pine-400 border border-pine-600/30">
              <Package className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white leading-tight">Live Order Tracking</h3>
              <p className="text-[11px] text-pine-300 mt-0.5">
                Real-time delivery status for Yashi General Store
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-ink-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Identity / Search Bar */}
        <div className="p-3.5 sm:p-4 bg-linen-50 dark:bg-[#17201C] border-b border-linen-200 dark:border-[#24302A] shrink-0 space-y-2.5">
          {user ? (
            /* USER IS ALREADY LOGGED IN: Auto-Track Directly without asking! */
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 bg-pine-50 dark:bg-pine-950/60 rounded-2xl border border-pine-200 dark:border-pine-800">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-white dark:bg-[#1D2823] flex items-center justify-center shrink-0 shadow-sm border border-pine-200 dark:border-pine-700">
                    <GoogleGLogo className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink-900 dark:text-white truncate">
                      Auto-tracking for {user?.name || 'Customer'}
                    </p>
                    <p className="text-[11px] text-pine-700 dark:text-pine-400 font-bold truncate">
                      {user?.email}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowManualSearch(!showManualSearch)}
                  className="text-[11px] font-bold text-ink-500 hover:text-pine-700 dark:text-[#9CA6A1] underline shrink-0 ml-2"
                >
                  {showManualSearch ? 'Hide Search' : 'Search by Order ID / Email'}
                </button>
              </div>

              {showManualSearch && (
                <form onSubmit={handleSearchSubmit} className="flex gap-2 animate-in fade-in duration-150">
                  <input
                    type="text"
                    placeholder="Enter Order ID (ORD-1234) or other Gmail"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 px-3.5 py-2 text-xs bg-white dark:bg-[#1D2823] border border-linen-200 dark:border-[#2B3A32] rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-pine-600"
                  />
                  <button
                    type="submit"
                    disabled={loading || !searchQuery.trim()}
                    className="px-4 py-2 bg-pine-700 hover:bg-pine-800 text-white font-bold text-xs rounded-xl shadow-sm disabled:opacity-50"
                  >
                    {loading ? 'Searching...' : 'Search'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            /* USER NOT LOGGED IN: Provide 1-tap Google sign-in OR search by Gmail/Order ID */
            <div className="space-y-2.5">
              <div className="flex items-center justify-between p-3 bg-white dark:bg-[#1D2823] rounded-2xl border border-linen-200 dark:border-[#2B3A32] shadow-sm">
                <div className="min-w-0 pr-2">
                  <p className="text-xs font-bold text-ink-900 dark:text-white">
                    Signed in with Google?
                  </p>
                  <p className="text-[10px] text-ink-500 dark:text-[#9CA6A1]">
                    Instantly load all orders linked to your Gmail account
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGoogleAuth?.();
                  }}
                  className="px-3 py-1.5 bg-pine-50 dark:bg-pine-950/80 hover:bg-pine-100 text-pine-900 dark:text-pine-300 font-bold text-xs rounded-xl border border-pine-300 dark:border-pine-700 flex items-center gap-1.5 shrink-0 shadow-sm active:scale-95 transition"
                >
                  <GoogleGLogo className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Enter your Gmail address or Order ID (e.g. ORD-1234)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white dark:bg-[#1D2823] border border-linen-200 dark:border-[#2B3A32] rounded-xl focus:ring-2 focus:ring-pine-600 font-bold text-ink-900 dark:text-white placeholder:text-ink-400"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !searchQuery.trim()}
                  className="px-4 py-2 bg-pine-700 hover:bg-pine-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition disabled:opacity-50 active:scale-95"
                >
                  {loading ? 'Tracking...' : 'Track'}
                </button>
              </form>
            </div>
          )}

          {error && <p className="text-xs text-rose-600 dark:text-rose-400 font-bold">{error}</p>}
        </div>

        {/* Orders list */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4 pb-24 sm:pb-6 overscroll-contain">
          {loading ? (
            <div className="py-12 text-center text-ink-400 dark:text-[#9CA6A1] text-sm font-semibold">
              Fetching live delivery status from store...
            </div>
          ) : searched && orders.length === 0 ? (
            <div className="py-12 text-center text-ink-500 dark:text-[#9CA6A1] space-y-2">
              <Package className="w-12 h-12 text-linen-300 dark:text-[#4B5A53] mx-auto" />
              <p className="font-bold text-ink-900 dark:text-linen-100">No orders found for this account</p>
              <p className="text-xs text-ink-400 dark:text-[#9CA6A1] max-w-xs mx-auto">
                No orders match <strong>{searchQuery || 'this account'}</strong>. Place an order or check the Gmail address used.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-4 py-2 bg-pine-700 hover:bg-pine-800 text-white font-bold text-xs rounded-full shadow-sm transition"
              >
                Start Shopping Now
              </button>
            </div>
          ) : (
            orders.map((order) => {
              const currentStep = getStatusStep(order.status);
              const isCancelled = (order.status || '').toLowerCase() === 'cancelled';
              const isDelivered = (order.status || '').toLowerCase() === 'delivered';

              return (
                <div
                  key={order.id}
                  className="bg-white dark:bg-[#1D2823]/90 rounded-2xl border border-linen-200 dark:border-[#2B3A32] p-4 shadow-sm hover:border-pine-300 dark:hover:border-pine-700 transition space-y-4"
                >
                  {/* Top order metadata */}
                  <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-linen-100 dark:border-[#2B3A32]">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-ink-900 dark:text-white bg-linen-100 dark:bg-[#28362F] px-2.5 py-1 rounded-lg">
                        #{order.id}
                      </span>
                      <span className="text-xs text-ink-500 dark:text-[#9CA6A1] font-medium">
                        {new Date(order.createdAt || Date.now()).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                        isDelivered
                          ? 'bg-pine-100 dark:bg-pine-950 text-pine-800 dark:text-pine-300 border border-pine-300 dark:border-pine-800'
                          : isCancelled
                          ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                          : 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300  border border-amber-300 dark:border-amber-800'
                      }`}
                    >
                      {order.status || 'Received'}
                    </span>
                  </div>

                  {/* Visual Delivery Stepper */}
                  {!isCancelled && (
                    <div className="py-2 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-ink-900 dark:text-linen-100 flex items-center gap-1.5">
                          <Truck className="w-4 h-4 text-pine-700 dark:text-pine-400" />
                          <span>Delivery Progress</span>
                        </span>
                        {!isDelivered && (
                          <span className="text-[11px] font-bold text-pine-700 dark:text-pine-300 bg-pine-50 dark:bg-pine-950/60 px-2.5 py-0.5 rounded-full border border-pine-200 dark:border-pine-800">
                            ⚡ ETA: ~15-30 mins
                          </span>
                        )}
                      </div>

                      {/* Step Bubbles & Connecting Line */}
                      <div className="relative pt-2 pb-1">
                        <div className="absolute top-5 left-3 right-3 h-1.5 bg-linen-100 dark:bg-[#28362F] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-pine-700 to-pine-500 transition-all duration-700 rounded-full"
                            style={{ width: `${((currentStep - 1) / 4) * 100}%` }}
                          />
                        </div>

                        <div className="relative flex justify-between">
                          {stepsList.map((step) => {
                            const isDone = currentStep >= step.num;
                            const isCurrent = currentStep === step.num;
                            return (
                              <div
                                key={step.num}
                                className="flex flex-col items-center text-center max-w-[64px]"
                              >
                                <div
                                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow-sm transition-all ${
                                    isDone
                                      ? 'bg-pine-700 text-white ring-4 ring-pine-100 dark:ring-pine-950'
                                      : 'bg-linen-200 dark:bg-[#28362F] text-ink-500 dark:text-[#9CA6A1]'
                                  } ${isCurrent ? 'scale-110 ' : ''}`}
                                >
                                  {isDone && !isCurrent ? (
                                    <CheckCircle2 className="w-4 h-4" />
                                  ) : (
                                    step.num
                                  )}
                                </div>
                                <span className={`text-[10px] font-bold mt-1.5 leading-tight ${isDone ? 'text-ink-900 dark:text-white' : 'text-ink-400 dark:text-[#9CA6A1]'}`}>
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Delivery Partner Assigned Card */}
                      {currentStep >= 3 && !isDelivered && (
                        <div className="p-3 rounded-2xl bg-pine-50 dark:bg-pine-900/30 border border-pine-200 dark:border-pine-800 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-pine-700 text-white flex items-center justify-center font-bold">
                              🛵
                            </div>
                            <div>
                              <p className="font-bold text-ink-900 dark:text-white">
                                Delivery Partner Assigned & En Route
                              </p>
                              <p className="text-[11px] text-pine-800 dark:text-pine-300">
                                Dispatched from Mirpur Cantt to your doorstep (≤ 5km)
                              </p>
                            </div>
                          </div>
                          <a
                            href={`tel:+91${storePhone}`}
                            className="px-3 py-1.5 bg-white dark:bg-[#1D2823] hover:bg-pine-700 hover:text-white text-pine-800 dark:text-pine-300 border border-pine-300 dark:border-pine-700 rounded-xl font-bold transition flex items-center gap-1 shadow-sm"
                          >
                            <PhoneCall className="w-3 h-3" />
                            <span>Call</span>
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Order Details & Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-ink-500 dark:text-[#9CA6A1]">
                    <div className="space-y-1">
                      <p className="font-bold text-ink-900 dark:text-linen-100 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-pine-700 dark:text-pine-400" />
                        <span>Delivery Address</span>
                      </p>
                      <p className="text-ink-700 dark:text-linen-200">{order?.address}</p>
                      {order?.customerPhone && (
                        <p className="text-ink-500 dark:text-[#9CA6A1] font-semibold">
                          Contact: +91 {order.customerPhone}
                        </p>
                      )}
                      {order?.customerEmail && (
                        <p className="text-ink-500 dark:text-[#9CA6A1] font-semibold flex items-center gap-1">
                          <Mail className="w-3 h-3 text-pine-700" />
                          <span>{order.customerEmail}</span>
                        </p>
                      )}
                      {order?.distanceKm && (
                        <p className="text-[11px] text-pine-700 dark:text-pine-400 font-bold">
                          Perimeter Distance: {order.distanceKm} km (Verified ≤5km)
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="font-bold text-ink-900 dark:text-linen-100">Order Items Summary</p>
                      <div className="mt-0.5 space-y-1 max-h-32 overflow-y-auto">
                        {(order?.items || []).map((item, idx) => (
                          <div key={idx} className="flex justify-between text-ink-700 dark:text-linen-200">
                            <span className="truncate pr-2">{item?.quantity || 1}x {item?.name || item?.id || 'Item'}</span>
                            <span className="font-bold text-ink-900 dark:text-white shrink-0">
                              ₹{item?.itemTotal || ((item?.price || 0) * (item?.quantity || 1)) || 0}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-between font-bold text-ink-900 dark:text-white pt-1.5 border-t border-linen-100 dark:border-[#2B3A32] mt-1">
                        <span>Total Payable:</span>
                        <span className="text-pine-700 dark:text-pine-400 font-bold text-sm">
                          ₹{order?.totalAmount || 0}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions: Download PDF Bill, Print, Call Store */}
                  <div className="pt-2 border-t border-linen-100 dark:border-[#2B3A32] flex flex-wrap items-center justify-end gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => downloadInvoicePdf({ order, shopSettings })}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-pine-800 dark:text-pine-300 hover:text-white hover:bg-pine-700 bg-pine-50 dark:bg-pine-950/70 border border-pine-300 dark:border-pine-700 px-3 py-1.5 rounded-xl transition shadow-sm active:scale-95"
                        title="Download official PDF Tax Bill"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Download PDF Bill</span>
                      </button>

                      <button
                        onClick={() => handlePrint(order)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-ink-700 dark:text-linen-200 hover:text-ink-900 dark:hover:text-white bg-linen-100 dark:bg-[#28362F] hover:bg-linen-200 px-2.5 py-1.5 rounded-xl transition"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print</span>
                      </button>

                      <a
                        href={`tel:+91${storePhone}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-ink-700 dark:text-linen-200 bg-linen-100 dark:bg-[#28362F] hover:bg-linen-200 px-2.5 py-1.5 rounded-xl transition"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>Call Store</span>
                      </a>
                    </div>
                  </div>

                </div>
              );
            })
          )}
        </div>

      </div>
    </div>,
    document.body
  );
}
