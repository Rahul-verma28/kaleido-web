'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { iconBtn, cx } from '@/lib/ui';
import { Icon } from './Icon';

/** Overlay for a wallpaper opened from a grid. Closing goes back, so the grid keeps its scroll. */
export function Modal({ title, children }: { title: string; children: React.ReactNode }) {
  const router = useRouter();
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') router.back(); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [router]);
  // Opening a related wallpaper inside the overlay starts it at the top again.
  useEffect(() => { scroller.current?.scrollTo(0, 0); }, [title]);

  return (
    <div ref={scroller} onClick={(e) => { if (e.target === e.currentTarget) router.back(); }}
      className="fixed inset-0 z-150 animate-[k-modal-bg_0.35s_var(--ease-soft)] overflow-y-auto overscroll-contain bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] backdrop-blur-[22px] backdrop-saturate-120 md:px-6 md:pt-7 md:pb-[60px]">
      <button className={cx(iconBtn, 'fixed top-2.5 right-3 z-5 md:top-4 md:right-[22px]')} onClick={() => router.back()} aria-label="Close"><Icon name="close" /></button>
      <div role="dialog" aria-modal="true" aria-label={title}
        className="mx-auto min-h-full w-full animate-[k-modal-in_0.55s_var(--ease-soft)] bg-bg px-3.5 pt-[60px] pb-[90px] shadow-soft md:min-h-0 md:w-[min(1380px,100%)] md:rounded-[30px] md:border md:border-line md:p-[22px]">
        {children}
      </div>
    </div>
  );
}
