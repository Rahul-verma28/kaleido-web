import type { Metadata } from 'next';
import { FavoritesView } from '@/components/FavoritesView';

export const metadata: Metadata = { title: 'Your favorites', robots: { index: false, follow: false } };

export default function FavoritesPage() {
  return <FavoritesView />;
}
