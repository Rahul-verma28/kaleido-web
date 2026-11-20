'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/client';
import { favorites } from '@/lib/store';
import { btn, btnPrimary, pageTitle } from '@/lib/ui';
import type { Wallpaper } from '@/lib/types';
import { Icon } from './Icon';
import { GridMessage, Masonry, SkeletonGrid } from './WallGrid';

export function FavoritesView() {
  const ids = favorites.use();
  const [byId, setById] = useState<Map<string, Wallpaper>>(new Map());
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  // Fetch only ids we haven't loaded yet; removing a favourite just filters locally.
  const missing = useMemo(() => ids.filter((id) => !byId.has(id)), [ids, byId]);

  useEffect(() => {
    if (!missing.length) return;
    let alive = true;
    setError(null);
    api.list({ ids: missing.join(','), limit: 200 }).then(
      (r) => alive && setById((m) => {
        const next = new Map(m);
        r.items.forEach((w) => next.set(w.id, w));
        // Ids the library no longer has: remember them as gone so we don't refetch forever.
        missing.forEach((id) => { if (!next.has(id)) next.set(id, null as unknown as Wallpaper); });
        return next;
      }),
      (e) => alive && setError(e.message),
    );
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missing.join(','), tick]);

  const items = ids.map((id) => byId.get(id)).filter((w): w is Wallpaper => Boolean(w));
  const loading = missing.length > 0 && !error;

  return (
    <div className="mx-auto w-[calc(100%-32px)] pt-[34px] md:w-[min(1440px,100%-48px)]">
      <div className="mb-[26px] grid gap-1.5">
        <h1 className={pageTitle}>Favorites</h1>
        <p className="text-muted">{ids.length ? `${ids.length} saved on this device` : 'Saved on this device — no account needed.'}</p>
      </div>
      {error && <GridMessage title="Couldn’t load your favorites" action={<button className={btn} onClick={() => setTick((t) => t + 1)}>Try again</button>}>{error}</GridMessage>}
      {loading && !items.length && <SkeletonGrid count={Math.min(ids.length, 8)} />}
      {items.length > 0 && <Masonry items={items} />}
      {!ids.length && (
        <GridMessage title="No favorites yet" action={<Link className={btnPrimary} href="/explore">Explore wallpapers</Link>}>
          <span className="mb-2 grid place-items-center"><Icon name="heart" size={40} /></span>
          Tap the heart on any wallpaper and it will be waiting for you here.
        </GridMessage>
      )}
    </div>
  );
}
