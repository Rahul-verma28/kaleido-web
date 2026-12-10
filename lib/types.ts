export type Wallpaper = {
  id: string;
  title: string;
  category: string;
  categoryName: string;
  width: number;
  height: number;
  ratio: number;
  orientation: 'landscape' | 'portrait' | 'square';
  colors: string[];
  tags: string[];
  thumb: string;
  fileSize: number | null;
  fileType: string | null;
  source: string;
  sourceUrl: string | null;
  originUrl: string | null;
  author: string | null;
  authorUrl: string | null;
  license: string | null;
  likes: number;
  downloads: number;
  createdAt: string | null;
};
export type WallpaperDetail = Wallpaper & { related: Wallpaper[] };
export type ListParams = {
  q?: string; category?: string; style?: string; device?: string; color?: string; tag?: string; res?: string;
  sort?: string; seed?: number; ids?: string; limit?: number; page?: number;
  /** Only freely licensed photos (the Google Play build of the app asks for this). */
  licensed?: boolean;
};
export type ListResult = { total: number; page: number; limit: number; hasMore: boolean; items: Wallpaper[] };
export type Category = { slug: string; name: string; blurb: string; photo: boolean; count: number; covers: Wallpaper[] };
export type Meta = {
  categories: Category[];
  tags: { tag: string; n: number }[];
  totals: { wallpapers: number; downloads: number; uhd: number; photos: number };
  colors: { name: string; hex: string }[];
  devices: { id: string; label: string; target: [number, number] }[];
  resolutions: string[];
};
export type Suggestion = { type: 'category' | 'tag'; value: string; label: string; count?: number };
export type Featured = { daily: Wallpaper | null; hero: Wallpaper[] };
