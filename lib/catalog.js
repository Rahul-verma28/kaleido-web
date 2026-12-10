// The category catalogue. The collector uses `queries` to find wallpapers,
// the API uses the rest to describe categories to the website and the app.
export const CATEGORIES = [
  { slug: '3d', name: '3D Renders', blurb: 'CGI, Blender and sculpted light', queries: ['3D', 'CGI', 'render', 'Blender', '3D Abstract'], weight: 2 },
  { slug: 'abstract', name: 'Abstract', blurb: 'Fluid shapes and gradients', queries: ['abstract', 'fluid', 'gradient'] },
  { slug: 'space', name: 'Space', blurb: 'Galaxies, nebulae and planets', queries: ['space', 'galaxy', 'nebula', 'planet'], photoQueries: ['galaxy', 'nebula', 'milky way', 'earth from space'] },
  { slug: 'nature', name: 'Nature', blurb: 'Forests, peaks and wild light', queries: ['nature', 'forest', 'mountains'], queries2: ['+photography +forest', '+photography +waterfall', '+photography +flowers', '+photography +nature'], photoQueries: ['forest', 'waterfall', 'flower', 'tree', 'autumn'] },
  { slug: 'cyberpunk', name: 'Cyberpunk', blurb: 'Neon streets after the rain', queries: ['cyberpunk', 'neon', 'futuristic city'] },
  { slug: 'minimal', name: 'Minimal', blurb: 'Quiet, clean, uncluttered', queries: ['minimalism', 'simple background'] },
  { slug: 'scifi', name: 'Sci-Fi', blurb: 'Ships, robots and far futures', queries: ['science fiction', 'spaceship', 'robot'] },
  { slug: 'cars', name: 'Cars', blurb: 'Supercars and night drives', queries: ['car', 'supercars', 'motorcycle', 'JDM'], queries2: ['+photography +car'], photoQueries: ['sports car', 'vintage car'] },
  { slug: 'architecture', name: 'Architecture', blurb: 'Skylines and bold structures', queries: ['architecture', 'cityscape', 'skyscraper'], queries2: ['+photography +architecture', '+photography +bridge', '+photography +building'], photoQueries: ['architecture', 'cathedral interior', 'bridge', 'castle', 'temple'] },
  { slug: 'dark', name: 'Dark & AMOLED', blurb: 'True blacks that save battery', queries: ['dark', 'black background', 'dark fantasy', 'gothic', '+dark +minimalism', '+dark +landscape'] },
  { slug: 'fantasy', name: 'Fantasy', blurb: 'Dragons, castles and lost worlds', queries: ['fantasy art', 'dragon', 'castle'] },
  { slug: 'gaming', name: 'Gaming', blurb: 'Worlds worth pausing for', queries: ['video games', 'video game art', 'Elden Ring', 'The Legend of Zelda', 'Cyberpunk 2077', 'God of War', 'Red Dead Redemption 2', 'Ghost of Tsushima', 'Halo (game)', 'Minecraft', 'Assassin\'s Creed', 'The Witcher 3: Wild Hunt'] },
  { slug: 'superheroes', name: 'Superheroes', blurb: 'Marvel, DC and the dark side of heroics', weight: 2,
    queries: ['Spider-Man', 'Avengers', 'Iron Man', 'Batman', 'Marvel Comics', 'DC Comics', 'Venom', 'Deadpool', 'Joker', 'superhero', 'Thor', 'Black Panther', 'Superman', 'Wolverine'],
    queries2: ['+Spider-Man +dark', '+Batman +dark', '+Marvel Comics +dark', '+Avengers +dark'] },
  { slug: 'movies', name: 'Movies & TV', blurb: 'Frames from the big and small screen', queries: ['movies', 'Star Wars', 'The Lord of the Rings', 'Game of Thrones', 'Dune (2021)', 'Interstellar', 'Blade Runner 2049', 'Harry Potter', 'John Wick', 'Stranger Things', 'Breaking Bad', 'The Mandalorian'] },
  { slug: 'anime', name: 'Anime', blurb: 'Studio skies and legendary fights', wallhavenCategories: '010',
    queries: ['anime', 'Studio Ghibli', 'Naruto (anime)', 'One Piece', 'Demon Slayer: Kimetsu no Yaiba', 'Attack on Titan', 'Jujutsu Kaisen', 'Dragon Ball', 'anime landscape', 'Your Name'] },
  { slug: 'sports', name: 'Sports', blurb: 'Speed, sweat and stadium lights', queries: ['sport', 'Formula 1', 'soccer', 'basketball', 'skateboarding', 'surfing', 'boxing'], queries2: ['+photography +sport'] },
  { slug: 'geometric', name: 'Geometric', blurb: 'Low-poly, lines and symmetry', queries: ['geometry', 'low poly', 'shapes'] },
  { slug: 'ocean', name: 'Ocean', blurb: 'Waves, reefs and deep water', queries: ['sea', 'waves', 'underwater'], queries2: ['+photography +beach', '+photography +coast', '+photography +sea'], photoQueries: ['beach', 'coast', 'ocean waves', 'lighthouse', 'underwater'] },
  { slug: 'technology', name: 'Technology', blurb: 'Circuits, hardware and code', queries: ['technology', 'hardware', 'circuit board'] },
  { slug: 'animals', name: 'Animals', blurb: 'Wildlife up close', queries: ['animals', 'wildlife'], queries2: ['+photography +animals', '+photography +birds', '+photography +wildlife'], photoQueries: ['bird', 'wildlife', 'mammal', 'butterfly', 'big cat'] },
  // ---- real-world photography ----
  { slug: 'landscapes', name: 'Landscapes', blurb: 'Real places, real light', photo: true, queries: ['+photography +landscape', '+photography +mountains', '+photography +lake', '+photography +sunset', '+photography +snow'], photoQueries: ['mountain landscape', 'lake', 'valley', 'sunset', 'desert', 'glacier', 'canyon'], weight: 2 },
  { slug: 'cities', name: 'Cities & Streets', blurb: 'Skylines, alleys and night lights', photo: true, queries: ['+photography +city', '+photography +street', '+photography +cityscape', '+photography +night +city'], photoQueries: ['skyline', 'city at night', 'street', 'old town', 'harbour'] },
  { slug: 'sky', name: 'Sky & Weather', blurb: 'Clouds, storms and auroras', photo: true, queries: ['+photography +clouds', '+photography +sky', '+aurorae', '+photography +stars'], photoQueries: ['aurora', 'lightning', 'clouds', 'sunrise', 'night sky', 'rainbow'] },
  { slug: 'macro', name: 'Macro', blurb: 'The small world, up close', photo: true, queries: ['+photography +macro', '+macro +insect', '+macro +water drops'], photoQueries: ['macro insect', 'macro flower', 'dragonfly', 'spider', 'dew'] },
  { slug: 'aerial', name: 'Aerial', blurb: 'The world from above', photo: true, queries: ['+photography +aerial view', '+drone photo', '+aerial'], photoQueries: ['aerial view', 'aerial photograph'] },
];

export const CATEGORY_BY_SLUG = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c]));

// Photo searches for places sometimes return the animals living there.
// Anything whose title or tags name an animal is filed under Animals instead.
const ANIMAL_WORDS = /\b(birds?|eagles?|owls?|hawks?|falcons?|herons?|egrets?|ducks?|geese|goose|swans?|parrots?|kingfishers?|hummingbirds?|pelicans?|penguins?|bison|buffalo|deer|elks?|moose|wolf|wolves|foxe?s?|coyotes?|bears?|lions?|tigers?|leopards?|cheetahs?|jaguars?|zebras?|giraffes?|elephants?|rhinos?|rhinoceros|hippos?|wildebeest|antelopes?|gazelles?|impalas?|monkeys?|apes?|gorillas?|chimpanzees?|baboons?|squirrels?|rabbits?|hares?|horses?|cows?|cattle|sheep|goats?|ibex|camels?|kangaroos?|koalas?|seals?|whales?|dolphins?|otters?|turtles?|tortoises?|lizards?|snakes?|frogs?|crocodiles?|alligators?|marmots?|meerkats?|wildlife|mammals?|animals?)\b/i;
const PLACE_CATEGORIES = new Set(['landscapes', 'cities', 'sky', 'aerial', 'architecture', 'nature']);

/** Pick the category a wallpaper really belongs in, given the one its search was for. */
export function refineCategory(slug, title = '', tags = []) {
  if (!PLACE_CATEGORIES.has(slug)) return slug;
  return ANIMAL_WORDS.test(`${title} ${tags.join(' ')}`) ? 'animals' : slug;
}

// Colour buckets used for "search by colour".
export const COLORS = [
  { name: 'red', hex: '#e5484d' },
  { name: 'orange', hex: '#f76b15' },
  { name: 'yellow', hex: '#f5d90a' },
  { name: 'green', hex: '#30a46c' },
  { name: 'teal', hex: '#12a594' },
  { name: 'blue', hex: '#3e63dd' },
  { name: 'purple', hex: '#8e4ec6' },
  { name: 'pink', hex: '#d6409f' },
  { name: 'white', hex: '#f4f4f5' },
  { name: 'gray', hex: '#8b8d98' },
  { name: 'black', hex: '#111113' },
];

// Device presets: how each device class maps onto image shape.
export const DEVICES = {
  desktop: { label: 'Desktop', where: 'ratio >= 1.3 AND ratio < 2.1', target: [3840, 2160] },
  mobile: { label: 'Mobile', where: 'ratio <= 0.8', target: [1440, 3120] },
  tablet: { label: 'Tablet', where: 'ratio > 0.6 AND ratio < 1.65 AND MIN(width, height) >= 1500', target: [2732, 2048] },
  ultrawide: { label: 'Ultrawide', where: 'ratio >= 2.1', target: [5120, 2160] },
};

export const RESOLUTIONS = {
  hd: 1920 * 1080,
  '2k': 2560 * 1440,
  '4k': 3840 * 2160,
  '5k': 5120 * 2880,
  '8k': 7680 * 4320,
};
