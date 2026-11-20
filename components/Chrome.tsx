'use client';
// The page frame: header, mobile tab bar, route progress bar and first-visit intro.
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { ACCENTS, favorites, settings } from '@/lib/store';
import { cx, iconBtn } from '@/lib/ui';
import { Icon, Logo } from './Icon';
import { SearchBox } from './SearchBox';

function NavLink({ href, children, exact = false, className, activeClass }: {
  href: string; children: React.ReactNode; exact?: boolean; className: string; activeClass: string;
}) {
  const path = usePathname();
  const on = exact ? path === href : path === href || path.startsWith(`${href}/`) || (href === '/explore' && /^\/(category|tag)\//.test(path));
  return <Link href={href} className={cx(className, on && activeClass)} aria-current={on ? 'page' : undefined}>{children}</Link>;
}

export function Header() {
  const s = settings.use();
  const favCount = favorites.use().length;
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const nextAccent = () => settings.set((v) => ({ ...v, accent: ACCENTS[(ACCENTS.indexOf(v.accent) + 1) % ACCENTS.length] }));
  const navItem = 'inline-flex items-center gap-[7px] rounded-full px-3.5 py-2 font-semibold text-muted transition-colors hover:text-fg';

  return (
    <header className={cx('sticky top-0 z-100 border-b transition-[background-color,border-color] duration-300',
      scrolled ? 'border-line bg-[color-mix(in_srgb,var(--bg)_78%,transparent)] backdrop-blur-[18px] backdrop-saturate-140' : 'border-transparent')}>
      <div className="mx-auto flex h-[60px] w-[calc(100%-32px)] items-center gap-3 md:h-[68px] md:w-[min(1440px,100%-48px)] md:gap-[26px]">
        <Link href="/" aria-label="Kaleido home" className="group inline-flex items-center gap-2.5 font-display text-[21px] font-extrabold tracking-tight">
          <Logo size={30} className="transition-transform duration-700 ease-soft group-hover:rotate-120" />
          <span className="hidden sm:inline">Kaleido</span>
        </Link>
        <nav className="hidden gap-1 md:flex">
          <NavLink href="/explore" className={navItem} activeClass="bg-surface-2 text-fg">Explore</NavLink>
          <NavLink href="/categories" className={navItem} activeClass="bg-surface-2 text-fg">Categories</NavLink>
          <NavLink href="/favorites" className={navItem} activeClass="bg-surface-2 text-fg">
            Favorites
            {favCount > 0 && <i className="inline-grid h-[19px] min-w-[19px] place-items-center rounded-full bg-a1 px-[5px] text-[11px] font-bold not-italic text-on-accent">{favCount}</i>}
          </NavLink>
        </nav>
        {path !== '/' && (
          <div className="ml-auto max-w-none flex-1 md:max-w-[420px]">
            <Suspense><SearchBox compact /></Suspense>
          </div>
        )}
        <div className={cx('flex gap-2', path === '/' && 'ml-auto')}>
          <button className={cx(iconBtn, 'hidden md:inline-grid')} onClick={nextAccent} title="Change accent colour" aria-label={`Accent colour: ${s.accent}. Change`}>
            <span className="size-[18px] rounded-full bg-[conic-gradient(from_210deg,var(--a1),var(--a2),var(--a3),var(--a1))]" />
          </button>
          <button className={iconBtn} title="Light / dark" aria-label={s.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={() => settings.set((v) => ({ ...v, theme: v.theme === 'dark' ? 'light' : 'dark' }))}>
            <Icon name={s.theme === 'dark' ? 'sun' : 'moon'} size={19} />
          </button>
        </div>
      </div>
    </header>
  );
}

export function TabBar() {
  const item = 'grid place-items-center content-center gap-0.5 text-[10.5px] font-semibold text-faint transition-colors';
  const on = 'text-fg [&_svg]:text-a2';
  return (
    <nav className="fixed right-3 bottom-[calc(10px+env(safe-area-inset-bottom))] left-3 z-110 grid h-[62px] grid-cols-4 rounded-[22px] border border-line-2 bg-[color-mix(in_srgb,var(--surface)_86%,transparent)] shadow-soft backdrop-blur-[22px] backdrop-saturate-150 md:hidden">
      <NavLink href="/" exact className={item} activeClass={on}><Icon name="home" /><span>Home</span></NavLink>
      <NavLink href="/explore" className={item} activeClass={on}><Icon name="compass" /><span>Explore</span></NavLink>
      <NavLink href="/categories" className={item} activeClass={on}><Icon name="grid" /><span>Categories</span></NavLink>
      <NavLink href="/favorites" className={item} activeClass={on}><Icon name="heart" /><span>Favorites</span></NavLink>
    </nav>
  );
}

/** Thin prism line that sweeps across the top on every navigation. */
function RouteBarInner() {
  const path = usePathname();
  const sp = useSearchParams();
  return <div key={`${path}?${sp}`} className="pointer-events-none fixed inset-x-0 top-0 z-120 h-0.5 origin-left animate-[k-route_0.7s_var(--ease-soft)_forwards] bg-prism" />;
}
export function RouteBar() {
  return <Suspense><RouteBarInner /></Suspense>;
}

/** First visit in a session: the shards fly in, lock together, then the page irises open. */
export function Intro() {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    try { sessionStorage.setItem('kaleido.intro', '1'); } catch { /* ignore */ }
    const t = setTimeout(() => setGone(true), 2100);
    return () => clearTimeout(t);
  }, []);
  if (gone) return null;
  return (
    <div className="intro fixed inset-0 z-500 grid place-content-center justify-items-center gap-[26px] bg-bg" aria-hidden="true">
      <div className="intro-mark"><Logo size={92} /></div>
      <div className="intro-word flex gap-[0.42em] pl-[0.3em] font-display text-[15px] font-bold tracking-[0.3em]">
        {'KALEIDO'.split('').map((ch, i) => <span key={i} style={{ animationDelay: `${0.5 + i * 0.05}s` }}>{ch}</span>)}
      </div>
    </div>
  );
}
