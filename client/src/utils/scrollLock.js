import { useEffect } from 'react';

// Ref-counted body scroll lock (prevents background scroll on Android WebView, Chrome, and iOS Safari).
// Uses position: fixed + saved scrollY so touch-dragging backdrops or overscrolling modals NEVER moves the page behind.
let lockCount = 0;
let savedScrollY = 0;
let prevBodyStyle = null;
let prevHtmlOverflow = '';

export function acquireScrollLock() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  if (lockCount === 0) {
    savedScrollY = window.scrollY || window.pageYOffset || 0;
    const body = document.body;
    const html = document.documentElement;

    prevBodyStyle = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      overscrollBehavior: body.style.overscrollBehavior
    };
    prevHtmlOverflow = html.style.overflow;

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    body.style.position = 'fixed';
    body.style.top = `-${savedScrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';
  }

  lockCount += 1;
  let released = false;

  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);

    if (lockCount === 0) {
      const body = document.body;
      const html = document.documentElement;
      const restoreY = savedScrollY;

      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = '';
      if (prevBodyStyle) {
        body.style.position = prevBodyStyle.position;
        body.style.top = prevBodyStyle.top;
        body.style.left = prevBodyStyle.left;
        body.style.right = prevBodyStyle.right;
        body.style.width = prevBodyStyle.width;
        body.style.overflow = prevBodyStyle.overflow;
        body.style.overscrollBehavior = prevBodyStyle.overscrollBehavior;
      }
      prevBodyStyle = null;

      window.scrollTo({ top: restoreY, left: 0, behavior: 'instant' });
    }
  };
}

export function useScrollLock(isLocked) {
  useEffect(() => {
    if (!isLocked) return;
    return acquireScrollLock();
  }, [isLocked]);
}
