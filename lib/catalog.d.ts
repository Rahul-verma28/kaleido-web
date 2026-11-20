export type CategoryDef = {
  slug: string; name: string; blurb: string; queries: string[];
  queries2?: string[]; photoQueries?: string[]; photo?: boolean; weight?: number;
};
export const CATEGORIES: CategoryDef[];
export const CATEGORY_BY_SLUG: Record<string, CategoryDef>;
export const COLORS: { name: string; hex: string }[];
export const DEVICES: Record<string, { label: string; where: string; target: [number, number] }>;
export const RESOLUTIONS: Record<string, number>;
export function refineCategory(slug: string, title?: string, tags?: string[]): string;
