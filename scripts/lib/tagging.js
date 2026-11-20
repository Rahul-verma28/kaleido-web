// Turns raw source metadata into searchable tags, colour names and a readable title.

const POETIC = {
  red: ['Crimson', 'Scarlet', 'Ember', 'Ruby'],
  orange: ['Amber', 'Copper', 'Sunset', 'Tangerine'],
  yellow: ['Golden', 'Honey', 'Solar', 'Saffron'],
  green: ['Emerald', 'Moss', 'Jade', 'Verdant'],
  teal: ['Teal', 'Lagoon', 'Aqua', 'Glacier'],
  blue: ['Azure', 'Cobalt', 'Midnight', 'Sapphire'],
  purple: ['Violet', 'Amethyst', 'Indigo', 'Ultraviolet'],
  pink: ['Magenta', 'Rose', 'Orchid', 'Blush'],
  white: ['Ivory', 'Frost', 'Pearl', 'Snow'],
  gray: ['Slate', 'Ash', 'Graphite', 'Silver'],
  black: ['Obsidian', 'Onyx', 'Noir', 'Shadow'],
};

export function hexToBucket(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (l < 0.12) return 'black';
  if (s < 0.16) return l > 0.85 ? 'white' : 'gray';
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  if (h < 15 || h >= 345) return 'red';
  if (h < 42) return 'orange';
  if (h < 68) return 'yellow';
  if (h < 165) return 'green';
  if (h < 195) return 'teal';
  if (h < 255) return 'blue';
  if (h < 290) return 'purple';
  return 'pink';
}

export function colorNames(colors) {
  return [...new Set(colors.map(hexToBucket))];
}

export function normalizeTag(t) {
  return String(t).toLowerCase().replace(/[^a-z0-9 +&'.-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
}

export function orientationOf(w, h) {
  const r = w / h;
  if (r > 1.1) return 'landscape';
  if (r < 0.9) return 'portrait';
  return 'square';
}

/** Tags we can derive without asking the source for anything extra. */
export function derivedTags({ width, height, colors, category, query }) {
  const tags = new Set();
  const px = width * height;
  const ratio = width / height;
  tags.add(category.slug);
  for (const word of category.name.toLowerCase().split(/[^a-z0-9]+/)) if (word.length > 2) tags.add(word);
  if (query) tags.add(normalizeTag(query));
  if (ratio >= 2.1) tags.add('ultrawide');
  if (ratio <= 0.8) { tags.add('mobile'); tags.add('portrait'); tags.add('phone'); }
  else if (ratio >= 1.3) { tags.add('desktop'); tags.add('landscape'); }
  if (px >= 7680 * 4320) tags.add('8k');
  else if (px >= 5120 * 2880) tags.add('5k');
  else if (px >= 3840 * 2160 || width >= 3840) tags.add('4k');
  else if (px >= 2560 * 1440) tags.add('2k');
  if (px >= 1920 * 1080) tags.add('hd');
  for (const c of colorNames(colors || [])) tags.add(c);
  if (colors?.length && colors.every((c) => ['black', 'gray'].includes(hexToBucket(c)))) tags.add('amoled');
  return [...tags].filter(Boolean);
}

// Capitalise the first letter of each word. Word starts are found by whitespace or punctuation,
// not \b, because \b treats accented letters (ü, é…) as word breaks: "Dülmen" must not become "DüLmen".
export const titleCase = (s) => s.replace(/(^|[\s(\-–/"'])(\p{Ll})/gu, (m, pre, c) => pre + c.toUpperCase());

/** Strip camera/file-name noise from a photo title: "Lake -- 2026 -- 0837", "Peak DSC_0042", "IMG 1234". */
export function cleanTitle(s) {
  return String(s)
    .replace(/\s+--\s+.*$/, '')
    .replace(/\s*[-–,(]?\s*\b(DSC|IMG|PXL|P\d{6,}|DJI)[\s_-]*\d+.*$/i, '')
    .replace(/\s*[-–,]\s*\d{4}[-_.]\d{2}([-_.]\d{2})?.*$/, '')
    .replace(/\s+\d{5,}.*$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
const BORING = new Set(['hd', '2k', '4k', '5k', '8k', 'desktop', 'mobile', 'portrait', 'landscape', 'phone', 'ultrawide',
  'digital art', 'artwork', 'wallpaper', 'portrait display', 'vertical', 'amoled', 'simple background', 'watermarked']);

export function makeTitle({ id, category, colors, sourceTags = [], given }) {
  const cleaned = given ? cleanTitle(given) : '';
  if (cleaned.length > 2) return titleCase(cleaned).slice(0, 80);
  let seed = 0;
  for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const bucket = colors?.length ? hexToBucket(colors[0]) : 'black';
  const adjective = POETIC[bucket][seed % 4];
  const good = sourceTags.filter((t) => !BORING.has(t) && !POETIC[t] && t.length > 2 && t.length < 22 && t !== category.slug);
  if (good.length) return `${adjective} ${titleCase(good[0])}`;
  return `${adjective} ${category.name.replace(' & AMOLED', '').replace(/s$/, '')}`;
}
