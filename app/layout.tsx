import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { Manrope, Syne } from 'next/font/google';
import { Header, Intro, RouteBar, TabBar } from '@/components/Chrome';
import { Logo } from '@/components/Icon';
import { Toaster } from '@/components/Toast';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import './globals.css';

const syne = Syne({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-syne', display: 'swap' });
const manrope = Manrope({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-manrope', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — 3D, 4K & HD wallpapers for every screen`, template: `%s · ${SITE_NAME}` },
  description: 'Thousands of 3D renders, digital art and real-world photographs in 4K, 5K and 8K for desktop, mobile and tablet. Search by tag, colour or theme and download in the exact size of your screen.',
  applicationName: SITE_NAME,
  keywords: ['wallpapers', '4K wallpapers', '3D wallpapers', 'HD wallpapers', 'phone wallpapers', 'desktop wallpapers', 'AMOLED wallpapers', 'photography'],
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#07070b' }, { media: '(prefers-color-scheme: light)', color: '#f5f4f9' }],
  viewportFit: 'cover',
};

// Applies the saved theme before first paint (no light/dark flash) and skips the intro after the first visit.
const bootScript = `(function(){try{var d=document.documentElement,s=JSON.parse(localStorage.getItem('kaleido.settings')||'{}');if(s.theme)d.dataset.theme=s.theme;if(s.accent)d.dataset.accent=s.accent;if(sessionStorage.getItem('kaleido.intro'))d.dataset.intro='seen'}catch(e){}})()`;

function Footer() {
  const link = 'transition-colors hover:text-fg';
  return (
    <footer className="mt-[110px] border-t border-line bg-bg-2">
      <div className="mx-auto grid w-[calc(100%-32px)] gap-x-10 gap-y-[26px] py-[46px] pb-[100px] md:w-[min(1440px,100%-48px)] md:grid-cols-[1.2fr_1fr] md:pb-[46px]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 font-display text-[21px] font-extrabold"><Logo size={26} />Kaleido</Link>
          <p className="mt-3 max-w-[44ch] text-muted">3D renders, digital art and real-world photography for desktop, mobile and tablet — sized for the screen in front of you.</p>
        </div>
        <nav className="flex flex-wrap content-start gap-x-[22px] gap-y-2.5 font-semibold text-muted md:justify-end" aria-label="Footer">
          <Link className={link} href="/category/3d">3D renders</Link>
          <Link className={link} href="/explore?style=photo">Real photos</Link>
          <Link className={link} href="/explore?device=mobile">For phones</Link>
          <Link className={link} href="/explore?device=desktop&res=4k">4K desktop</Link>
          <Link className={link} href="/categories">All categories</Link>
          <Link className={link} href="/about">Credits &amp; licences</Link>
          <Link className={link} href="/privacy">Privacy</Link>
        </nav>
        <p className="border-t border-line pt-5 text-[12.5px] text-faint md:col-span-2">
          Wallpapers belong to their original artists and photographers. Every wallpaper links back to its source.
        </p>
      </div>
    </footer>
  );
}

export default function RootLayout({ children, modal }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="dark" data-accent="prism" suppressHydrationWarning className={`${syne.variable} ${manrope.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <Intro />
        <RouteBar />
        <Header />
        <main className="min-h-[70vh]">{children}</main>
        {modal}
        <Footer />
        <TabBar />
        <Toaster />
      </body>
    </html>
  );
}
