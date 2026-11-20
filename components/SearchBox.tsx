'use client';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/client';
import { useDebounced } from '@/lib/hooks';
import { recentSearches, rememberSearch } from '@/lib/store';
import { btnPrimary, cx } from '@/lib/ui';
import type { Suggestion } from '@/lib/types';
import { Icon } from './Icon';

type Row = Suggestion | { type: 'recent'; value: string; label: string };

export function SearchBox({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [text, setText] = useState(sp.get('q') || '');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [found, setFound] = useState<Suggestion[]>([]);
  const recent = recentSearches.use();
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLFormElement>(null);
  const term = useDebounced(text.trim(), 140);

  useEffect(() => { setText(sp.get('q') || ''); }, [sp]);

  useEffect(() => {
    if (!term) { setFound([]); return; }
    let alive = true;
    api.suggest(term).then((r) => alive && setFound(r.suggestions)).catch(() => {});
    return () => { alive = false; };
  }, [term]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const typing = ['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName);
      if (e.key === '/' && !typing && compact) { e.preventDefault(); input.current?.focus(); }
    };
    const onDown = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); };
  }, [compact]);

  const rows: Row[] = text.trim() ? found : recent.map((r) => ({ type: 'recent' as const, value: r, label: r }));

  const go = (row?: Row) => {
    setOpen(false);
    input.current?.blur();
    if (row?.type === 'category') return router.push(`/category/${row.value}`);
    if (row?.type === 'tag') return router.push(`/tag/${encodeURIComponent(row.value)}`);
    const q = (row?.value ?? text).trim();
    if (!q) return router.push('/explore');
    rememberSearch(q);
    router.push(`/explore?q=${encodeURIComponent(q)}`);
  };

  const onSubmit = (e: FormEvent) => { e.preventDefault(); go(active >= 0 ? rows[active] : undefined); };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, rows.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
    else if (e.key === 'Escape') { setOpen(false); input.current?.blur(); }
  };

  return (
    <form ref={box} onSubmit={onSubmit} role="search"
      className={cx('relative flex items-center gap-2.5 rounded-full border transition-[border-color,box-shadow] duration-300',
        'focus-within:border-[color-mix(in_srgb,var(--a1)_70%,transparent)] focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--a1)_22%,transparent),var(--shadow)]',
        compact
          ? 'h-11 border-line bg-surface pr-1.5 pl-3.5'
          : 'h-14 border-line-2 bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] pr-2 pl-4 shadow-soft backdrop-blur-xl md:h-16 md:pl-[22px]')}>
      <Icon name="search" size={compact ? 18 : 22} className="flex-none text-muted" />
      <input ref={input} value={text} aria-label="Search wallpapers" autoComplete="off" spellCheck={false}
        placeholder={compact ? 'Search wallpapers' : 'Search 3D, neon, mountains, 4K…'}
        onChange={(e) => { setText(e.target.value); setOpen(true); setActive(-1); }}
        onFocus={() => setOpen(true)} onKeyDown={onKeyDown}
        className={cx('h-full min-w-0 flex-1 border-0 bg-transparent outline-none placeholder:text-faint', compact ? 'text-[14.5px]' : 'text-[17px]')} />
      {text && (
        <button type="button" aria-label="Clear search" onClick={() => { setText(''); input.current?.focus(); }}
          className="grid size-[30px] flex-none place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-fg">
          <Icon name="close" size={16} />
        </button>
      )}
      {!compact && <button className={cx(btnPrimary, 'h-12 max-md:hidden')} type="submit">Search</button>}
      {compact && !text && <kbd className="mr-2 rounded-md border border-line-2 px-[7px] py-px text-xs font-semibold text-faint">/</kbd>}
      {open && rows.length > 0 && (
        <ul role="listbox" className="absolute top-[calc(100%+8px)] right-0 left-0 z-50 m-0 animate-menu list-none rounded-[20px] border border-line-2 bg-surface p-2 text-left shadow-soft">
          {!text.trim() && <li className="cursor-default px-3 pt-2.5 pb-1 text-[11.5px] font-bold uppercase tracking-widest text-faint">Recent searches</li>}
          {rows.map((row, i) => (
            <li key={row.type + row.value} role="option" aria-selected={i === active}
              onPointerDown={(e) => { e.preventDefault(); go(row); }} onPointerEnter={() => setActive(i)}
              className={cx('flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-muted', i === active && 'bg-surface-2')}>
              <Icon name={row.type === 'category' ? 'layers' : row.type === 'tag' ? 'tag' : 'clock'} size={16} />
              <span className="flex-1 font-semibold text-fg">{row.label}</span>
              {row.type === 'category' && <em className="text-xs not-italic text-faint">Category</em>}
              {'count' in row && row.count ? <em className="text-xs not-italic text-faint">{row.count}</em> : null}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
