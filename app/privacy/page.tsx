import type { Metadata } from 'next';
import { h2, pageTitle } from '@/lib/ui';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'What Kaleido’s website and apps store, what the ads in the Android app use, and your choices.',
  alternates: { canonical: '/privacy' },
};

const UPDATED = '10 December 2026';

export default function PrivacyPage() {
  const p = 'max-w-[68ch] text-muted';
  const li = 'max-w-[68ch] text-muted';
  const a = 'font-semibold text-fg underline underline-offset-3';
  return (
    <div className="mx-auto grid w-[calc(100%-32px)] max-w-[860px] gap-5 pt-[34px]">
      <h1 className={pageTitle}>Privacy policy</h1>
      <p className="text-sm text-faint">Last updated {UPDATED}. Applies to the Kaleido website and the Kaleido desktop and Android apps.</p>

      <h2 className={h2}>The short version</h2>
      <p className={p}>
        Kaleido has no accounts and never asks for your name, email, contacts or location. The Android app is free and shows ads
        from Google AdMob; those ads are the only part of Kaleido that uses information about your device, as described below.
        The website and the desktop app show no ads.
      </p>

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

      <h2 className={h2}>Ads in the Android app</h2>
      <p className={p}>
        The Android app shows banner and full-screen ads served by Google AdMob. To show, measure and limit ads, and to prevent fraud,
        Google’s ads SDK may collect and process:
      </p>
      <ul className="grid list-disc gap-2 pl-5">
        <li className={li}>Your device’s advertising ID and other device identifiers</li>
        <li className={li}>Your IP address and the approximate location derived from it</li>
        <li className={li}>Information about how you interact with ads, and diagnostic data such as app crashes and ad load times</li>
      </ul>
      <p className={p}>
        This information goes to Google, not to us, and is handled under{' '}
        <a className={a} href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">How Google uses information from sites or apps that use its services</a>{' '}
        and the{' '}
        <a className={a} href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google Privacy Policy</a>.
      </p>
      <p className={p}>
        <b className="text-fg">Your choices.</b> In the European Economic Area, the UK and Switzerland the app asks for your consent before
        showing personalised ads, and you can change your choice at any time in Settings → Privacy &amp; ad choices. Anywhere, you can reset
        or delete your advertising ID, or opt out of ads personalisation, in your Android settings (Settings → Privacy → Ads, or Google → Ads).
        With personalisation off you still see ads, but they are not based on your interests.
      </p>

      <h2 className={h2}>Third parties</h2>
      <p className={p}>
        Wallpaper thumbnails load directly from their source sites (such as Wallhaven and Wikimedia Commons), so those sites receive normal image requests.
        Fonts on the website are served by Google Fonts. Ads in the Android app are served by Google AdMob, as above. Links to authors and sources
        open those sites, which have their own policies.
      </p>

      <h2 className={h2}>Android permissions</h2>
      <p className={p}>
        The Android app uses Internet and network state (to load wallpapers and ads), Set Wallpaper (to apply the one you choose), and the
        advertising ID permissions that Google’s ads SDK needs. It does not ask for your contacts, camera, microphone, files or location.
      </p>

      <h2 className={h2}>Children</h2>
      <p className={p}>
        Kaleido is not directed at children under 13 and only shows wallpapers marked safe for work. We do not knowingly collect information
        from children.
      </p>

      <h2 className={h2}>Changes and contact</h2>
      <p className={p}>If this policy changes, the date above changes with it. Questions or removal requests can be sent through the contact address listed on the app’s store page.</p>
    </div>
  );
}
