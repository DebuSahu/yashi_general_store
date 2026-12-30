import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import 'leaflet/dist/leaflet.css';
import './index.css';

// Register Service Worker for offline caching & PWA installability (skip inside native Capacitor shell)
if (
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  !window.Capacitor?.isNativePlatform?.() &&
  (window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1')
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('YGS React ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-linen-50 flex items-center justify-center p-4 font-sans text-ink-900">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-linen-200 text-center space-y-4">
            <div className="w-14 h-14 bg-pine-700 text-linen-50 rounded-2xl flex items-center justify-center mx-auto text-lg font-display font-semibold">
              Y<span className="text-harvest-400">G</span>S
            </div>
            <h1 className="font-display text-2xl font-semibold text-ink-900">
              Yashi General Store
            </h1>
            <p className="text-xs sm:text-sm text-ink-500 leading-relaxed">
              We ran into a display issue while loading the store. Please reload to refresh.
            </p>
            {this.state.error?.message && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs text-left font-mono break-all max-h-24 overflow-y-auto">
                {this.state.error.message}
              </div>
            )}
            <button
              onClick={() => {
                try {
                  localStorage.removeItem('gs_cart');
                } catch {}
                window.location.reload();
              }}
              className="w-full h-11 bg-pine-700 hover:bg-pine-800 text-white font-semibold text-sm rounded-full transition-colors"
            >
              Reload Store
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
