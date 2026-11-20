import Link from 'next/link';
import { btnPrimary } from '@/lib/ui';

export default function NotFound() {
  return (
    <div className="grid justify-items-center gap-3 px-5 py-[90px] text-center text-muted">
      <h1 className="font-display text-[clamp(34px,5vw,60px)] font-extrabold text-fg">Lost in the void</h1>
      <p>That page or wallpaper doesn’t exist — it may have been removed.</p>
      <Link className={btnPrimary} href="/">Back home</Link>
    </div>
  );
}
