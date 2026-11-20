'use client';
import { useImageLoaded } from '@/lib/hooks';
import { cx } from '@/lib/ui';

/** An <img> that fades in once it has loaded, instead of popping in. */
export function FadeImg({ src, alt = '', className, eager = false, external = true }: {
  src: string; alt?: string; className?: string; eager?: boolean; external?: boolean;
}) {
  const { ref, loaded, onLoad } = useImageLoaded();
  return (
    // eslint-disable-next-line @next/next/no-img-element -- thumbnails come straight from the source CDNs
    <img ref={ref} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async"
      referrerPolicy={external ? 'no-referrer' : undefined} onLoad={onLoad}
      className={cx('k-fade', loaded && 'is-in', className)} />
  );
}
