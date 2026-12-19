import type { KitchenShape } from './kitchenEngine';

export const CATALOG_TOTAL = 120;

export type HandleStyle = 'bar' | 'gola' | 'knob' | 'recessed' | 'long-pull';
export type LedStyle = 'warm-under' | 'golden-glass' | 'full-halo' | 'cool-strip' | 'none';
export type ShutterStyle = 'framed-glass' | 'plain' | 'fluted-glass' | 'louver' | 'grid-mullion';

export interface CatalogDesign {
  id: string;
  number: number; // 1..120
  total: number; // 120
  workType: string;
  name: string;
  styleTag: string;
  colour: string;
  glass: string;
  profile: string;
  handleStyle: HandleStyle;
  handleLabel: string;
  handleColorHex: number;
  shutterStyle: ShutterStyle;
  shutterStyleLabel: string;
  ledStyle: LedStyle;
  ledLabel: string;
  countertopName: string;
  countertopHex: number;
  shutters: number;
  shelves: number;
  drawers: number;
  hasJali: boolean;
  kitchenShape?: KitchenShape;
  photoUrl: string;
  description: string;
}

const STYLE_ADJECTIVES = [
  'Royal', 'Modern', 'Luxury', 'Classic', 'Signature', 'Imperial',
  'Milano', 'Venetian', 'Executive', 'Minimalist', 'Prestige', 'Grand',
  'Elite', 'Architectural', 'Artisan', 'Studio', 'Panorama', 'Sovereign',
  'Heritage', 'Contemporary'
];

const STYLE_TAGS = [
  'Modern Luxury', 'Italian Minimal', 'Royal Classic', 'Warm Contemporary',
  'Architectural Pro', 'Showroom Edition', 'Executive Suite', 'Natural Timber',
  'Monochrome Chic', 'Golden Accent', 'Acoustic Clear', 'Ultra Slim'
];

const COLOURS_POOL = [
  'Cream', 'Black', 'Champagne / Golden Light', 'Wooden - Walnut', 'Silver',
  'White', 'Golden Dark', 'Bronze', 'Grey', 'Dark Grey',
  'Wooden - Teak', 'Wooden - Oak', 'Wooden - Dark Brown', 'Blue Grey',
  'Powder Blue', 'Powder Green', 'Powder Red'
];

const GLASS_POOL = ['Clear', 'Bronze', 'Black', 'Blue', 'Frosted', 'Mirror', 'Green'];

const HANDLE_OPTIONS: { style: HandleStyle; label: string; colorHex: number }[] = [
  { style: 'bar', label: 'Slim Bar Handle', colorHex: 0x161920 },
  { style: 'gola', label: 'Handleless Gola Profile', colorHex: 0xc9a86a },
  { style: 'long-pull', label: 'SS Long Pull Handle', colorHex: 0xd4dbe3 },
  { style: 'recessed', label: 'Recessed Flush Pull', colorHex: 0x1e242d },
  { style: 'knob', label: 'Brushed Brass Knob', colorHex: 0xcda45e }
];

const LED_OPTIONS: { style: LedStyle; label: string }[] = [
  { style: 'warm-under', label: 'Warm Under-Cabinet LED' },
  { style: 'golden-glass', label: 'Golden Inner Glass LED' },
  { style: 'full-halo', label: 'Full Halo Backlit LED' },
  { style: 'cool-strip', label: 'Daylight Profile Strip' },
  { style: 'none', label: 'Natural Daylight Only' }
];

const SHUTTER_STYLE_OPTIONS: { style: ShutterStyle; label: string }[] = [
  { style: 'framed-glass', label: 'Slim Framed Glass' },
  { style: 'plain', label: 'Smooth Seamless Panel' },
  { style: 'grid-mullion', label: 'Designer Grid Mullion' },
  { style: 'fluted-glass', label: 'Fluted Glass Look' },
  { style: 'louver', label: 'Architectural Louver' }
];

const COUNTERTOPS: { name: string; hex: number }[] = [
  { name: 'Statuario White Marble', hex: 0xf6f3ee },
  { name: 'Calacatta Gold Marble', hex: 0xf2ede3 },
  { name: 'Nero Marquina Black', hex: 0x20242a },
  { name: 'Taj Mahal Cream Quartz', hex: 0xe8dfd1 },
  { name: 'Carrara Silver Marble', hex: 0xe4e8ed },
  { name: 'Emerald Vein Marble', hex: 0x243832 },
  { name: 'Warm Travertine Stone', hex: 0xdfd3c2 },
  { name: 'Smoked Pietra Grey', hex: 0x4b5159 }
];

const KITCHEN_SHAPES: KitchenShape[] = ['L-Shape', 'Straight', 'U-Shape', 'Parallel'];

export function getRealPhotoForWorkType(wt: string): string {
  const key = (wt || '').toLowerCase();
  if (key.includes('kitchen')) return '/designs/kitchen.jpg';
  if (key.includes('window') || key.includes('ventilat') || key.includes('skylight') || key.includes('jali')) {
    return '/designs/window.jpg';
  }
  if (key.includes('wardrobe') || key.includes('showcase') || key.includes('bed') || key.includes('charpai') || key.includes('laundry') || key.includes('washing')) {
    return '/designs/wardrobe.jpg';
  }
  if (key.includes('shop') || key.includes('curtain') || key.includes('railing') || key.includes('ladder')) {
    return '/designs/shop_curtain.jpg';
  }
  if (key.includes('mirror') || key.includes('dressing') || key.includes('table') || key.includes('counter')) {
    return '/designs/vanity.jpg';
  }
  return '/designs/door_partition.jpg';
}

function getProfilePoolForWorkType(wt: string): string[] {
  const key = (wt || '').toLowerCase();
  if (key.includes('sliding window')) return ['3" Sliding', '4" Sliding', 'Casement 38mm'];
  if (key.includes('sliding door')) return ['4" Sliding', '3" Sliding', 'Door 3"/4"'];
  if (key.includes('window') || key.includes('ventilat') || key.includes('jali')) return ['Casement 38mm', '3" Sliding', '4" Sliding'];
  if (key.includes('curtain') || key.includes('skylight')) return ['Curtain Wall 150mm', 'Door 3"/4"'];
  if (key.includes('railing')) return ['Railing 50mm', 'Door 3"/4"'];
  if (key.includes('ladder')) return ['Ladder Heavy', 'Railing 50mm'];
  if (key.includes('door') || key.includes('partition') || key.includes('shop') || key.includes('bed')) return ['Door 3"/4"', '4" Sliding', 'Curtain Wall 150mm'];
  return ['Kitchen 45mm', 'Casement 38mm', 'Door 3"/4"'];
}

function getShutterPoolForWorkType(wt: string): number[] {
  const key = (wt || '').toLowerCase();
  if (key.includes('ventilat') || key.includes('hinged') || key.includes('bathroom') || key.includes('ladder') || key.includes('bed')) return [1, 2];
  if (key.includes('folding')) return [3, 4, 5, 6];
  if (key.includes('partition') || key.includes('shop') || key.includes('curtain')) return [3, 4, 5, 6];
  if (key.includes('wardrobe') || key.includes('laundry') || key.includes('washing')) return [2, 3, 4];
  if (key.includes('sliding window')) return [2, 3, 4];
  if (key.includes('casement') || key.includes('fixed') || key.includes('sliding door')) return [2, 3, 4];
  return [2, 3, 4];
}

function hashWorkType(wt: string): number {
  let h = 2166136261;
  for (let i = 0; i < wt.length; i++) {
    h ^= wt.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const catalogCache = new Map<string, CatalogDesign[]>();

export function getDesignsForWorkType(wt: string): CatalogDesign[] {
  const norm = wt || 'Kitchen Cabinet';
  const cached = catalogCache.get(norm);
  if (cached) return cached;

  const seed = hashWorkType(norm);
  const photoUrl = getRealPhotoForWorkType(norm);
  const profiles = getProfilePoolForWorkType(norm);
  const shutterPool = getShutterPoolForWorkType(norm);
  const isKitchen = /kitchen/i.test(norm);
  const isWindowOrDoor = /window|door|ventilat|jali/i.test(norm);
  const isStorage = /wardrobe|showcase|laundry|washing|kitchen|vanity|mirror|dressing|office|counter/i.test(norm);

  // Coprime strides ensure 120 unique combinations without repeating patterns
  const list: CatalogDesign[] = [];
  for (let i = 0; i < CATALOG_TOTAL; i++) {
    const n = i + 1;
    const adj = STYLE_ADJECTIVES[(i * 7 + seed) % STYLE_ADJECTIVES.length];
    const tag = STYLE_TAGS[(i * 5 + seed) % STYLE_TAGS.length];
    const colour = COLOURS_POOL[(i * 11 + seed) % COLOURS_POOL.length];
    const glass = GLASS_POOL[(i * 3 + seed) % GLASS_POOL.length];
    const profile = profiles[(i + Math.floor(i / 4) + seed) % profiles.length];
    const handleObj = HANDLE_OPTIONS[(i * 2 + Math.floor(i / 5) + seed) % HANDLE_OPTIONS.length];
    const ledObj = LED_OPTIONS[(i * 3 + Math.floor(i / 7) + seed) % LED_OPTIONS.length];
    const shutterStyleObj = SHUTTER_STYLE_OPTIONS[(i * 4 + Math.floor(i / 3) + seed) % SHUTTER_STYLE_OPTIONS.length];
    const countertop = COUNTERTOPS[(i * 5 + Math.floor(i / 6) + seed) % COUNTERTOPS.length];
    const shutters = shutterPool[(i + Math.floor(i / 2) + seed) % shutterPool.length];
    const shelves = isStorage ? 2 + ((i * 3 + seed) % 5) : 0;
    const drawers = isStorage ? 1 + ((i * 2 + seed) % 4) : 0;
    const hasJali = isWindowOrDoor ? ((i + seed) % 2 === 0 || /jali|ventilat/i.test(norm)) : false;
    const kitchenShape = isKitchen ? KITCHEN_SHAPES[(i + seed) % KITCHEN_SHAPES.length] : undefined;

    // Pick contrasting handle hardware when frame is dark vs light
    const isDarkFrame = /black|dark|bronze|walnut|red/i.test(colour);
    const handleColorHex = handleObj.style === 'gola'
      ? (isDarkFrame ? 0xd9b87a : 0x1e242d)
      : isDarkFrame && handleObj.colorHex === 0x161920
        ? 0xd9b87a
        : handleObj.colorHex;

    const shortWt = norm.split('/')[0].trim();
    const name = `${adj} ${colour.replace('Wooden - ', '')} ${shortWt}`;
    const descParts = [
      `${profile} frame`,
      `${glass} glass`,
      handleObj.label,
      ledObj.label
    ];
    if (isKitchen || /vanity|mirror|counter|table/i.test(norm)) {
      descParts.push(countertop.name);
    }

    list.push({
      id: `${norm.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-d${String(n).padStart(3, '0')}`,
      number: n,
      total: CATALOG_TOTAL,
      workType: norm,
      name,
      styleTag: tag,
      colour,
      glass,
      profile,
      handleStyle: handleObj.style,
      handleLabel: handleObj.label,
      handleColorHex,
      shutterStyle: shutterStyleObj.style,
      shutterStyleLabel: shutterStyleObj.label,
      ledStyle: ledObj.style,
      ledLabel: ledObj.label,
      countertopName: countertop.name,
      countertopHex: countertop.hex,
      shutters,
      shelves,
      drawers,
      hasJali,
      kitchenShape,
      photoUrl,
      description: descParts.join(' · ')
    });
  }

  catalogCache.set(norm, list);
  return list;
}

export function getDesignAt(wt: string, number1Based: number): CatalogDesign {
  const list = getDesignsForWorkType(wt);
  const clamped = ((Math.round(number1Based) - 1) % list.length + list.length) % list.length;
  return list[clamped];
}
