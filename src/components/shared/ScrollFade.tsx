'use client';

import { useRef, useState, useEffect } from 'react';

export function ScrollFade({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [fadeLeft, setFadeLeft] = useState(false);
  const [fadeRight, setFadeRight] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    function check() {
      if (!el) return;
      setFadeLeft(el.scrollLeft > 4);
      setFadeRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
    }
    check();
    el.addEventListener('scroll', check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', check); ro.disconnect(); };
  }, []);

  return (
    <div className={`relative ${className}`}>
      {fadeLeft && (
        <div className="absolute left-0 top-0 bottom-0 w-8 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to right, var(--bg-primary), transparent)' }} />
      )}
      <div ref={ref} className="overflow-x-auto scrollbar-none" style={{ scrollbarWidth: 'none' }}>
        {children}
      </div>
      {fadeRight && (
        <div className="absolute right-0 top-0 bottom-0 w-8 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to left, var(--bg-primary), transparent)' }} />
      )}
    </div>
  );
}
