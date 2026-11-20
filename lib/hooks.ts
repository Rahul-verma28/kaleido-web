'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './client';
import type { ListParams, ListResult, Wallpaper } from './types';

type Infinite = { items: Wallpaper[]; page: number; total: number; hasMore: boolean; loading: boolean; error: string | null };

/**
 * Paged list that keeps appending as `loadMore` is called and resets whenever the params change.
 * `initial` is the first page the server already rendered, so nothing flashes on first load.
 */
export function useInfinite(params: ListParams, initial?: ListResult) {
  const key = JSON.stringify(params);
  const [state, setState] = useState<Infinite>(() => initial
    ? { items: initial.items, page: 1, total: initial.total, hasMore: initial.hasMore, loading: false, error: null }
    : { items: [], page: 0, total: 0, hasMore: true, loading: true, error: null });
  const live = useRef({ key, state, busy: false, firstKey: key, usedInitial: false });
  live.current.state = state;

  const load = useCallback(async (reset: boolean) => {
    const ctx = live.current;
    if (ctx.busy && !reset) return;
    if (!reset && !ctx.state.hasMore) return;
    const page = reset ? 1 : ctx.state.page + 1;
    ctx.busy = true;
    setState((s) => (reset
      ? { items: [], page: 0, total: s.total, hasMore: true, loading: true, error: null }
      : { ...s, loading: true, error: null }));
    try {
      const r = await api.list({ ...JSON.parse(key), page });
      if (live.current.key !== key) return;
      setState((s) => {
        const seen = new Set(reset ? [] : s.items.map((i) => i.id));
        const fresh = r.items.filter((i) => !seen.has(i.id));
        return { items: reset ? r.items : [...s.items, ...fresh], page, total: r.total, hasMore: r.hasMore, loading: false, error: null };
      });
    } catch (e) {
      if (live.current.key === key) setState((s) => ({ ...s, loading: false, error: (e as Error).message }));
    } finally {
      if (live.current.key === key) live.current.busy = false;
    }
  }, [key]);

  useEffect(() => {
    live.current.key = key;
    live.current.busy = false;
    // The server already rendered page 1 for the first params — don't fetch it again.
    if (initial && key === live.current.firstKey && !live.current.usedInitial) {
      live.current.usedInitial = true;
      return;
    }
    load(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, load]);

  const loadMore = useCallback(() => load(false), [load]);
  const retry = useCallback(() => load(live.current.state.page === 0), [load]);
  return { ...state, loadMore, retry };
}

export function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Real pixel size of this screen (0×0 until mounted, so server and client render the same). */
export function useScreenPixels(): [number, number] {
  const [size, setSize] = useState<[number, number]>([0, 0]);
  useEffect(() => {
    const dpr = window.devicePixelRatio || 1;
    setSize([Math.round(window.screen.width * dpr), Math.round(window.screen.height * dpr)]);
  }, []);
  return size;
}

/** Track whether an <img> has loaded — including when it finished before React hydrated. */
export function useImageLoaded() {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, []);
  return { ref, loaded, setLoaded, onLoad: () => setLoaded(true) };
}
