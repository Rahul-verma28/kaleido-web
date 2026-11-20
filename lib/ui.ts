// Shared Tailwind class recipes, so buttons and chips look identical everywhere.
export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

const press = 'transition duration-300 ease-soft hover:-translate-y-px active:translate-y-0 active:scale-[.98]';

export const btn = cx(
  'inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface-2 px-5 font-semibold text-fg',
  'hover:border-line-2 disabled:pointer-events-none disabled:opacity-55', press,
);
export const btnPrimary = cx(btn,
  'border-transparent bg-prism bg-size-[180%_100%] text-on-accent shadow-[0_10px_30px_-12px_var(--a1)]',
  'hover:border-transparent hover:bg-position-[100%_0] hover:shadow-[0_14px_36px_-12px_var(--a1)]');
export const btnGhost = cx(btn, 'bg-transparent');
export const btnSmall = 'h-9 px-3.5 text-[13.5px]';
/** Light-on-photo button used over wallpapers. */
export const btnGlass = cx(btn, 'border-white/25 bg-white/15 text-white backdrop-blur-md hover:border-white/40');

export const iconBtn = cx(
  'inline-grid size-[42px] flex-none place-items-center rounded-full border border-line bg-surface-2',
  'transition duration-300 ease-soft hover:-translate-y-px hover:border-line-2',
);

export const chip = (on = false) => cx(
  'inline-flex h-9 flex-none items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[13.5px] font-semibold transition',
  on ? 'border-transparent bg-a1 text-on-accent' : 'border-line bg-surface text-muted hover:border-line-2 hover:text-fg',
);

export const swatch = (on = false) => cx(
  'size-[26px] flex-none rounded-full border-2 border-bg transition duration-200 ease-soft hover:scale-115',
  on ? 'scale-112 outline-2 outline-fg' : 'outline-1 outline-line-2',
);

export const segmented = 'no-scrollbar inline-flex max-w-full overflow-x-auto rounded-full border border-line bg-surface p-1';
export const segBtn = (on = false) => cx(
  'inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-[15px] text-[13.5px] font-semibold transition',
  on ? 'bg-surface-2 text-fg shadow-[inset_0_0_0_1px_var(--line-2)]' : 'text-muted hover:text-fg',
);

export const eyebrow = 'inline-flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.12em] text-muted';
export const wrap = 'mx-auto w-[min(1440px,100%-32px)] md:w-[min(1440px,100%-48px)]';
export const sectionHead = 'mb-[22px] flex flex-wrap items-center justify-between gap-4';
export const h2 = 'font-display text-[clamp(24px,3vw,34px)] font-bold';
export const pageTitle = 'font-display text-[clamp(34px,5vw,60px)] font-extrabold';
export const label = 'text-[11.5px] font-bold uppercase tracking-[0.12em] text-faint';
