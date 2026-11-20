'use client';
// Tiny persisted stores (favourites, settings, recent searches) backed by localStorage.
// The server render uses the defaults; real values appear right after hydration.
import { useSyncExternalStore } from 'react';

function persisted<T>(key: string, initial: T) {
  let value = initial;
  let loaded = false;
  const subs = new Set<() => void>();
  const load = () => {
    if (loaded || typeof window === 'undefined') return;
    loaded = true;
    try {
      const raw = localStorage.getItem(key);
      if (raw) value = typeof initial === 'object' && !Array.isArray(initial) ? { ...initial, ...JSON.parse(raw) } : JSON.parse(raw);
    } catch { /* storage blocked — stay in memory */ }
  };
  const store = {
    get: () => { load(); return value; },
    set(next: T | ((prev: T) => T)) {
      load();
      value = typeof next === 'function' ? (next as (p: T) => T)(value) : next;
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
      subs.forEach((fn) => fn());
    },
    subscribe(fn: () => void) { subs.add(fn); return () => { subs.delete(fn); }; },
    use: () => useSyncExternalStore(store.subscribe, store.get, () => initial),
  };
  return store;
}

export const favorites = persisted<string[]>('kaleido.favorites', []);
export function toggleFavorite(id: string) {
  favorites.set((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]));
}

export type Settings = { theme: 'dark' | 'light'; accent: 'prism' | 'ember' | 'aurora' | 'mono' };
export const settings = persisted<Settings>('kaleido.settings', { theme: 'dark', accent: 'prism' });
export const ACCENTS: Settings['accent'][] = ['prism', 'ember', 'aurora', 'mono'];

if (typeof window !== 'undefined') {
  settings.subscribe(() => {
    const s = settings.get();
    document.documentElement.dataset.theme = s.theme;
    document.documentElement.dataset.accent = s.accent;
  });
}

export const recentSearches = persisted<string[]>('kaleido.recent', []);
export function rememberSearch(q: string) {
  const v = q.trim();
  if (v) recentSearches.set((list) => [v, ...list.filter((x) => x.toLowerCase() !== v.toLowerCase())].slice(0, 6));
}
