import type { Metadata } from 'next';
import { h2, pageTitle } from '@/lib/ui';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'What Kaleido’s website and apps store, and what they don’t.',
  alternates: { canonical: '/privacy' },
};

const UPDATED = '19 November 2026';

export default function PrivacyPage() {
  const p = 'max-w-[68ch] text-muted';
  const li = 'max-w-[68ch] text-muted';
  return (
    <div className="mx-auto grid w-[calc(100%-32px)] max-w-[860px] gap-5 pt-[34px]">
      <h1 className={pageTitle}>Privacy policy</h1>
      <p className="text-sm text-faint">Last updated {UPDATED}. Applies to the Kaleido website and the Kaleido desktop and Android apps.</p>
      <h2 className={h2}>The short version</h2>
      <p className={p}>Kaleido has no accounts, no ads and no tracking. We don’t collect your name, email, contacts, location or anything that identifies you.</p>
      <h2 className={h2}>What stays on your device</h2>
      <ul className="grid list-disc gap-2 pl-5">
        <li className={li}>Your favorites, recent searches and settings (theme, accent colour, auto-change timer) are saved only in your browser or app storage. Clearing it removes them.</li>
        <li className={li}>Wallpapers you download or set are saved to your device: Downloads or Pictures/Kaleido on a computer, the Pictures/Kaleido album on Android.</li>
      </ul>
      <h2 className={h2}>What our server sees</h2>
      <ul className="grid list-disc gap-2 pl-5">
        <li className={li}>Normal web requests (which pages and images were asked for, and from which IP address), kept only in short-lived server logs for running and protecting the service.</li>
        <li className={li}>A download counter per wallpaper, used for the “most downloaded” sort. It is not linked to you.</li>
      </ul>
      <h2 className={h2}>Third parties</h2>
      <p className={p}>
        Wallpaper thumbnails load directly from their source sites (such as Wallhaven and Wikimedia Commons), so those sites receive normal image requests from your browser.
        Fonts are served by Google Fonts. Links to authors and sources open those sites, which have their own policies.
      </p>
      <h2 className={h2}>Android permissions</h2>
      <p className={p}>The Android app uses Internet access (to load wallpapers) and Set Wallpaper (to apply the one you choose). It asks for nothing else.</p>
      <h2 className={h2}>Children</h2>
      <p className={p}>Kaleido only shows wallpapers marked safe for work and does not knowingly collect any information from anyone, including children.</p>
      <h2 className={h2}>Changes and contact</h2>
      <p className={p}>If this policy changes, the date above changes with it. Questions or removal requests can be sent through the contact address listed on the app’s store page.</p>
    </div>
  );
}
