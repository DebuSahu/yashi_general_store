// Lightweight LIFO back-button handler stack for Android hardware/gesture Back.
// Components register a handler while open; topmost handler runs first.

const handlers = [];

export function registerBackHandler(handler) {
  if (typeof handler !== 'function') return () => {};
  const entry = { handler };
  handlers.push(entry);
  return () => {
    const idx = handlers.indexOf(entry);
    if (idx !== -1) handlers.splice(idx, 1);
  };
}

export function runTopBackHandler() {
  for (let i = handlers.length - 1; i >= 0; i--) {
    try {
      const handled = handlers[i].handler();
      if (handled !== false) {
        return true;
      }
    } catch (err) {
      console.warn('Back handler error:', err);
    }
  }
  return false;
}

if (typeof window !== 'undefined') {
  window.__ygsHandleBack = () => runTopBackHandler();
}
