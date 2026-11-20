'use client';
import { useSyncExternalStore } from 'react';
import { Icon } from './Icon';

let current: { text: string; icon: string; id: number } | null = null;
let timer: ReturnType<typeof setTimeout>;
const subs = new Set<() => void>();

export function toast(text: string, icon = 'check') {
  current = { text, icon, id: Date.now() };
  subs.forEach((fn) => fn());
  clearTimeout(timer);
  timer = setTimeout(() => { current = null; subs.forEach((fn) => fn()); }, 3200);
}

export function Toaster() {
  const t = useSyncExternalStore((fn) => { subs.add(fn); return () => { subs.delete(fn); }; }, () => current, () => null);
  if (!t) return null;
  return (
    <div key={t.id} role="status"
      className="fixed bottom-[calc(28px+env(safe-area-inset-bottom))] left-1/2 z-200 flex max-w-[calc(100vw-32px)] -translate-x-1/2 animate-[k-toast_0.45s_var(--ease-soft)] items-center gap-2.5 rounded-full bg-fg px-[18px] py-3 text-sm font-semibold text-bg shadow-soft">
      <Icon name={t.icon} size={18} />{t.text}
    </div>
  );
}
