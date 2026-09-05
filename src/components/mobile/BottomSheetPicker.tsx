'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Check } from 'lucide-react';

export interface PickerOption {
  value: string;
  label: string;
}

interface Props {
  options: PickerOption[];
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  title?: string;
}

export function BottomSheetPicker({ options, value, onChange, onClose, title }: Props) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    // Trigger slide-in
    requestAnimationFrame(() => {
      el.style.transform = 'translateY(0)';
    });
  }, []);

  function handleSelect(v: string) {
    onChange(v);
    dismiss();
  }

  function dismiss() {
    const el = sheetRef.current;
    if (!el) { onClose(); return; }
    el.style.transition = 'transform 0.25s cubic-bezier(0.4,0,1,1)';
    el.style.transform = 'translateY(100%)';
    setTimeout(onClose, 250);
  }

  return createPortal(
    <div className="fixed inset-0 z-[200] flex flex-col justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={dismiss}
      />
      {/* Sheet */}
      <div
        ref={sheetRef}
        className="relative z-10 bg-[var(--bg-secondary)] rounded-t-2xl flex flex-col max-h-[70vh]"
        style={{ transform: 'translateY(100%)', transition: 'transform 0.3s cubic-bezier(0.32,0.72,0,1)', paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-9 h-1 rounded-full bg-[var(--border)]" />
        </div>

        {/* Title */}
        {title && (
          <p className="text-center text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-widest px-4 pt-1 pb-3 shrink-0">
            {title}
          </p>
        )}

        {/* Options — scrollable */}
        <div className="flex flex-col overflow-y-auto pb-2">
          {options.map((opt, i) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                onClick={() => handleSelect(opt.value)}
                className={`flex items-center justify-between px-6 py-4 text-left transition-colors active:bg-[var(--bg-hover)] ${
                  i < options.length - 1 ? 'border-b border-[var(--border-subtle)]' : ''
                }`}
              >
                <span className={`text-[16px] ${isSelected ? 'font-semibold text-[var(--accent-blue)]' : 'font-medium text-[var(--text-primary)]'}`}>
                  {opt.label}
                </span>
                {isSelected && <Check size={18} className="text-[var(--accent-blue)] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
