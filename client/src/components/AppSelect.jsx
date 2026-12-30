import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, X } from 'lucide-react';
import { registerBackHandler } from '../utils/backHandler';
import { useScrollLock } from '../utils/scrollLock';

export default function AppSelect({
  value,
  onChange,
  options = [],
  label = 'Choose an option',
  placeholder = 'Select...',
  className = '',
  fullWidth = true,
  ariaLabel
}) {
  const [open, setOpen] = useState(false);

  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    return registerBackHandler(() => {
      setOpen(false);
      return true;
    });
  }, [open]);

  const normalized = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );
  const selected = normalized.find((o) => String(o.value) === String(value));

  const handlePick = (val) => {
    onChange?.(val);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={ariaLabel || label}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`inline-flex items-center justify-between gap-2 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-pine-600/30 ${
          fullWidth ? 'w-full' : ''
        } ${className}`}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
      </button>

      {open && typeof document !== 'undefined' && createPortal(
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[200] bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="listbox"
            aria-label={ariaLabel || label}
            className="w-full sm:max-w-sm bg-white dark:bg-[#151E1A] rounded-t-3xl sm:rounded-2xl border border-linen-200 dark:border-[#2B3A32] shadow-2xl overflow-hidden animate-modal-in"
          >
            <div className="px-5 pt-3 pb-3 border-b border-linen-100 dark:border-[#24302A]">
              <div className="w-10 h-1 bg-linen-200 dark:bg-[#2F3E37] rounded-full mx-auto mb-2.5 sm:hidden" />
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-ink-900 dark:text-linen-50 truncate">
                  {label}
                </h3>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close options"
                  className="p-1.5 rounded-full text-ink-400 hover:text-ink-900 dark:hover:text-white hover:bg-linen-100 dark:hover:bg-[#1D2823] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] max-h-[60dvh] overflow-y-auto overscroll-contain space-y-1">
              {normalized.map((opt) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handlePick(opt.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-left text-sm flex items-center justify-between gap-3 transition-colors ${
                      isSelected
                        ? 'bg-pine-50 dark:bg-pine-900/50 text-pine-800 dark:text-pine-200 font-semibold'
                        : 'text-ink-900 dark:text-linen-100 hover:bg-linen-50 dark:hover:bg-[#1D2823] font-medium'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-pine-700 dark:bg-pine-500 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
