export type KitchenShape = 'Straight' | 'L-Shape' | 'U-Shape' | 'Parallel';

export type KitchenWallId = 'back' | 'left' | 'right' | 'island';

export type KitchenModuleZone = 'base' | 'upper' | 'tall';

export type KitchenModuleType =
  | 'base_shutter'
  | 'drawer_stack'
  | 'sink'
  | 'stove'
  | 'open_shelf'
  | 'glass_upper'
  | 'plain_upper'
  | 'tall_unit'
  | 'fridge'
  | 'corner_base'
  | 'corner_upper'
  | 'chimney';

export type CabinetStyle = 'flat' | 'shaker' | 'frame-glass' | 'grooved';
export type HandleStyle = 'bar' | 'gola' | 'knob' | 'recessed';
export type LedStyle = 'none' | 'under-wall' | 'inside-glass' | 'plinth' | 'both';

export interface KitchenModule {
  id: string;
  label: string;
  wall: KitchenWallId;
  zone: KitchenModuleZone;
  type: KitchenModuleType;
  /** Starting offset from left/corner edge of wall in inches */
  offsetIn: number;
  /** Module width along the wall in inches */
  widthIn: number;
  /** Module depth perpendicular to wall in inches */
  depthIn: number;
  /** Module height in inches */
  heightIn: number;
  /** Bottom elevation from finished floor in inches */
  elevIn: number;
  shutters: number;
  drawers: number;
  shelves: number;
  hasGlass?: boolean;
  isCorner?: boolean;
}

export interface KitchenDesignPreset {
  id: string;
  name: string;
  tag: string;
  colour: string;
  secondaryColour: string;
  cabinetStyle: CabinetStyle;
  handleStyle: HandleStyle;
  handleColorHex: number;
  countertopName: string;
  countertopHex: number;
  countertopPattern: 'marble' | 'granite' | 'quartz' | 'concrete' | 'wood';
  backsplashHex: number;
  upperGlassRatio: number; // 0..1
  openShelfCount: number;
  hasTallUnit: boolean;
  hasLoft: boolean;
  ledStyle: LedStyle;
  sinkSide: 'left' | 'center' | 'right';
  stoveSide: 'left' | 'center' | 'right';
  roughness: number;
  metalness: number;
  woodGrain?: boolean;
  wallHex: number;
  floorHex: number;
}

export interface KitchenColourOption {
  id: string;
  label: string;
  swatch: string;
  hex: number;
  secondaryHex: number;
  metalness: number;
  roughness: number;
  woodGrain?: boolean;
}

export const KITCHEN_SHAPES: Array<{ id: KitchenShape; label: string; desc: string }> = [
  { id: 'L-Shape', label: 'L-Shape', desc: 'Back + Side Wall' },
  { id: 'Straight', label: 'Straight', desc: 'Seedhi (1 Wall)' },
  { id: 'U-Shape', label: 'U-Shape', desc: '3 Walls Full' },
  { id: 'Parallel', label: 'Parallel', desc: '2 Taraf (Galley)' }
];

export const KITCHEN_COLOURS: KitchenColourOption[] = [
  { id: 'Cream', label: 'Cream', swatch: '#efe5d0', hex: 0xefe5d0, secondaryHex: 0xdfd0b4, metalness: 0.14, roughness: 0.34 },
  { id: 'Silver', label: 'Silver (Chandi)', swatch: '#d1d8e0', hex: 0xd1d8e0, secondaryHex: 0x9aa5b1, metalness: 0.84, roughness: 0.22 },
  { id: 'Champagne', label: 'Champagne / Golden Light', swatch: '#d6ba8a', hex: 0xd6ba8a, secondaryHex: 0xb69562, metalness: 0.80, roughness: 0.24 },
  { id: 'Golden Dark', label: 'Golden Dark', swatch: '#a97e2f', hex: 0xa97e2f, secondaryHex: 0x7d5a1c, metalness: 0.82, roughness: 0.25 },
  { id: 'Bronze', label: 'Bronze', swatch: '#6d503a', hex: 0x6d503a, secondaryHex: 0x4d3726, metalness: 0.72, roughness: 0.28 },
  { id: 'Black', label: 'Black (Matte Black)', swatch: '#1d222b', hex: 0x1d222b, secondaryHex: 0x11151b, metalness: 0.45, roughness: 0.44 },
  { id: 'White', label: 'White', swatch: '#f3f6fa', hex: 0xf3f6fa, secondaryHex: 0xdbe3ee, metalness: 0.18, roughness: 0.26 },
  { id: 'Grey', label: 'Grey', swatch: '#788699', hex: 0x788699, secondaryHex: 0x546070, metalness: 0.48, roughness: 0.32 },
  { id: 'Dark Grey', label: 'Dark Grey', swatch: '#3d4652', hex: 0x3d4652, secondaryHex: 0x262d36, metalness: 0.56, roughness: 0.30 },
  { id: 'Wooden - Walnut', label: 'Wooden - Walnut', swatch: '#5e3c24', hex: 0x5e3c24, secondaryHex: 0x3f2715, metalness: 0.08, roughness: 0.52, woodGrain: true },
  { id: 'Wooden - Teak', label: 'Wooden - Teak', swatch: '#9c6230', hex: 0x9c6230, secondaryHex: 0x73451d, metalness: 0.08, roughness: 0.50, woodGrain: true },
  { id: 'Wooden - Oak', label: 'Wooden - Oak / Light Wood', swatch: '#c9a473', hex: 0xc9a473, secondaryHex: 0xa27e50, metalness: 0.08, roughness: 0.54, woodGrain: true },
  { id: 'Wooden - Dark Brown', label: 'Wooden - Dark Brown', swatch: '#42291a', hex: 0x42291a, secondaryHex: 0x29180d, metalness: 0.10, roughness: 0.52, woodGrain: true },
  { id: 'Wooden', label: 'Wooden', swatch: '#8b5a2b', hex: 0x8b5a2b, secondaryHex: 0x6f431d, metalness: 0.10, roughness: 0.54, woodGrain: true },
  { id: 'Blue Grey', label: 'Blue Grey', swatch: '#556c82', hex: 0x556c82, secondaryHex: 0x3a4d5f, metalness: 0.52, roughness: 0.32 },
  { id: 'Powder Red', label: 'Powder Red', swatch: '#9f2a2b', hex: 0x9f2a2b, secondaryHex: 0x741b1c, metalness: 0.28, roughness: 0.36 },
  { id: 'Powder Blue', label: 'Powder Blue', swatch: '#1d4f91', hex: 0x1d4f91, secondaryHex: 0x123668, metalness: 0.28, roughness: 0.36 },
  { id: 'Powder Green', label: 'Powder Green', swatch: '#1f6149', hex: 0x1f6149, secondaryHex: 0x134231, metalness: 0.28, roughness: 0.36 }
];

export const KITCHEN_PRESETS: KitchenDesignPreset[] = [
  {
    id: 'modern-minimal', name: 'Modern Minimal', tag: 'Modern',
    colour: 'White', secondaryColour: 'Grey', cabinetStyle: 'flat', handleStyle: 'gola', handleColorHex: 0x334155,
    countertopName: 'Grey Quartz', countertopHex: 0x9aa3ad, countertopPattern: 'quartz', backsplashHex: 0xe5e7eb,
    upperGlassRatio: 0.4, openShelfCount: 1, hasTallUnit: true, hasLoft: false, ledStyle: 'under-wall',
    sinkSide: 'center', stoveSide: 'right', roughness: 0.25, metalness: 0.18, wallHex: 0x263142, floorHex: 0x333c4b
  },
  {
    id: 'royal-gold', name: 'Royal Champagne', tag: 'Royal',
    colour: 'Champagne', secondaryColour: 'Cream', cabinetStyle: 'shaker', handleStyle: 'bar', handleColorHex: 0xf5c542,
    countertopName: 'White Marble', countertopHex: 0xf3f1ec, countertopPattern: 'marble', backsplashHex: 0xf4ead7,
    upperGlassRatio: 0.5, openShelfCount: 1, hasTallUnit: true, hasLoft: true, ledStyle: 'both',
    sinkSide: 'left', stoveSide: 'center', roughness: 0.28, metalness: 0.62, wallHex: 0x2b2623, floorHex: 0x3a322c
  },
  {
    id: 'black-white', name: 'Black & White Luxe', tag: 'Black + White',
    colour: 'Black', secondaryColour: 'White', cabinetStyle: 'flat', handleStyle: 'gola', handleColorHex: 0xe2e8f0,
    countertopName: 'White Marble', countertopHex: 0xf5f5f4, countertopPattern: 'marble', backsplashHex: 0xd1d5db,
    upperGlassRatio: 0.5, openShelfCount: 0, hasTallUnit: true, hasLoft: true, ledStyle: 'both',
    sinkSide: 'center', stoveSide: 'left', roughness: 0.28, metalness: 0.36, wallHex: 0x1e2430, floorHex: 0x2b313e
  },
  {
    id: 'warm-wooden', name: 'Warm Wooden Oak', tag: 'Wooden Look',
    colour: 'Wooden', secondaryColour: 'Cream', cabinetStyle: 'grooved', handleStyle: 'bar', handleColorHex: 0x1f2937,
    countertopName: 'Beige Quartz', countertopHex: 0xdccbb0, countertopPattern: 'quartz', backsplashHex: 0xede3d2,
    upperGlassRatio: 0.35, openShelfCount: 2, hasTallUnit: true, hasLoft: false, ledStyle: 'under-wall',
    sinkSide: 'right', stoveSide: 'center', roughness: 0.52, metalness: 0.10, woodGrain: true, wallHex: 0x2d2620, floorHex: 0x3c342d
  },
  {
    id: 'luxury-marble', name: 'Luxury Statuario', tag: 'Luxury',
    colour: 'White', secondaryColour: 'Champagne', cabinetStyle: 'frame-glass', handleStyle: 'bar', handleColorHex: 0xd4af37,
    countertopName: 'White Marble', countertopHex: 0xf7f6f2, countertopPattern: 'marble', backsplashHex: 0xebe8e0,
    upperGlassRatio: 0.75, openShelfCount: 0, hasTallUnit: true, hasLoft: true, ledStyle: 'both',
    sinkSide: 'center', stoveSide: 'right', roughness: 0.22, metalness: 0.22, wallHex: 0x242c38, floorHex: 0x313844
  },
  {
    id: 'matte-grey', name: 'Matte Grey Urban', tag: 'Grey',
    colour: 'Grey', secondaryColour: 'Black', cabinetStyle: 'flat', handleStyle: 'recessed', handleColorHex: 0x0f172a,
    countertopName: 'Black Granite', countertopHex: 0x1f242c, countertopPattern: 'granite', backsplashHex: 0x9ca3af,
    upperGlassRatio: 0.25, openShelfCount: 1, hasTallUnit: true, hasLoft: false, ledStyle: 'under-wall',
    sinkSide: 'left', stoveSide: 'right', roughness: 0.44, metalness: 0.26, wallHex: 0x1f2937, floorHex: 0x2c3646
  },
  {
    id: 'cream-classic', name: 'Cream Classic', tag: 'Cream',
    colour: 'Cream', secondaryColour: 'Wooden', cabinetStyle: 'shaker', handleStyle: 'knob', handleColorHex: 0xb08d57,
    countertopName: 'Warm Concrete', countertopHex: 0xc2b6a3, countertopPattern: 'concrete', backsplashHex: 0xf2e9dc,
    upperGlassRatio: 0.5, openShelfCount: 1, hasTallUnit: false, hasLoft: true, ledStyle: 'under-wall',
    sinkSide: 'center', stoveSide: 'right', roughness: 0.38, metalness: 0.14, wallHex: 0x312b26, floorHex: 0x413831
  },
  {
    id: 'simple-clean', name: 'Simple Clean Silver', tag: 'Simple',
    colour: 'Silver', secondaryColour: 'White', cabinetStyle: 'flat', handleStyle: 'bar', handleColorHex: 0x334155,
    countertopName: 'Black Granite', countertopHex: 0x242933, countertopPattern: 'granite', backsplashHex: 0xdbeafe,
    upperGlassRatio: 0.3, openShelfCount: 0, hasTallUnit: false, hasLoft: false, ledStyle: 'none',
    sinkSide: 'right', stoveSide: 'left', roughness: 0.28, metalness: 0.68, wallHex: 0x232f3e, floorHex: 0x313e4f
  },
  {
    id: 'nordic-oak', name: 'Nordic Oak & White', tag: 'Wooden Look',
    colour: 'Wooden', secondaryColour: 'White', cabinetStyle: 'flat', handleStyle: 'gola', handleColorHex: 0xcbd5e1,
    countertopName: 'White Marble', countertopHex: 0xf2f2ef, countertopPattern: 'marble', backsplashHex: 0xf3f4f6,
    upperGlassRatio: 0.3, openShelfCount: 2, hasTallUnit: true, hasLoft: false, ledStyle: 'under-wall',
    sinkSide: 'center', stoveSide: 'left', roughness: 0.48, metalness: 0.12, woodGrain: true, wallHex: 0x27303c, floorHex: 0x363f4c
  },
  {
    id: 'midnight-slate', name: 'Midnight Slate', tag: 'Modern',
    colour: 'Black', secondaryColour: 'Grey', cabinetStyle: 'grooved', handleStyle: 'bar', handleColorHex: 0xd4b587,
    countertopName: 'Grey Quartz', countertopHex: 0x6b7280, countertopPattern: 'quartz', backsplashHex: 0x4b5563,
    upperGlassRatio: 0.6, openShelfCount: 1, hasTallUnit: true, hasLoft: true, ledStyle: 'inside-glass',
    sinkSide: 'left', stoveSide: 'center', roughness: 0.32, metalness: 0.45, wallHex: 0x161c26, floorHex: 0x232b38
  },
  {
    id: 'espresso-luxe', name: 'Espresso Luxe', tag: 'Luxury',
    colour: 'Wooden', secondaryColour: 'Champagne', cabinetStyle: 'shaker', handleStyle: 'bar', handleColorHex: 0xe5b96f,
    countertopName: 'Beige Quartz', countertopHex: 0xdfd3be, countertopPattern: 'quartz', backsplashHex: 0xccb89d,
    upperGlassRatio: 0.55, openShelfCount: 1, hasTallUnit: true, hasLoft: true, ledStyle: 'both',
    sinkSide: 'center', stoveSide: 'right', roughness: 0.42, metalness: 0.18, woodGrain: true, wallHex: 0x241d19, floorHex: 0x332a24
  },
  {
    id: 'pearl-gloss', name: 'Pearl Gloss Studio', tag: 'Modern',
    colour: 'White', secondaryColour: 'Cream', cabinetStyle: 'flat', handleStyle: 'gola', handleColorHex: 0x94a3b8,
    countertopName: 'Beige Quartz', countertopHex: 0xe6dac5, countertopPattern: 'quartz', backsplashHex: 0xf8fafc,
    upperGlassRatio: 0.45, openShelfCount: 0, hasTallUnit: true, hasLoft: true, ledStyle: 'plinth',
    sinkSide: 'left', stoveSide: 'right', roughness: 0.18, metalness: 0.22, wallHex: 0x263041, floorHex: 0x343f52
  },
  {
    id: 'industrial-loft', name: 'Industrial Concrete', tag: 'Grey',
    colour: 'Grey', secondaryColour: 'Wooden', cabinetStyle: 'grooved', handleStyle: 'bar', handleColorHex: 0x111827,
    countertopName: 'Warm Concrete', countertopHex: 0x737373, countertopPattern: 'concrete', backsplashHex: 0x52525b,
    upperGlassRatio: 0.4, openShelfCount: 2, hasTallUnit: true, hasLoft: false, ledStyle: 'under-wall',
    sinkSide: 'right', stoveSide: 'center', roughness: 0.50, metalness: 0.30, wallHex: 0x1f2329, floorHex: 0x2d323b
  },
  {
    id: 'royal-ivory', name: 'Royal Ivory Classic', tag: 'Royal',
    colour: 'Cream', secondaryColour: 'Champagne', cabinetStyle: 'frame-glass', handleStyle: 'knob', handleColorHex: 0xd4af37,
    countertopName: 'White Marble', countertopHex: 0xf5f0e6, countertopPattern: 'marble', backsplashHex: 0xebe0cb,
    upperGlassRatio: 0.7, openShelfCount: 0, hasTallUnit: true, hasLoft: true, ledStyle: 'both',
    sinkSide: 'center', stoveSide: 'left', roughness: 0.30, metalness: 0.20, wallHex: 0x2f2922, floorHex: 0x3e362e
  },
  {
    id: 'graphite-pro', name: 'Graphite Pro Chef', tag: 'Black + White',
    colour: 'Grey', secondaryColour: 'White', cabinetStyle: 'flat', handleStyle: 'gola', handleColorHex: 0xf59e0b,
    countertopName: 'Black Granite', countertopHex: 0x111827, countertopPattern: 'granite', backsplashHex: 0xd4d4d8,
    upperGlassRatio: 0.5, openShelfCount: 1, hasTallUnit: true, hasLoft: false, ledStyle: 'under-wall',
    sinkSide: 'center', stoveSide: 'right', roughness: 0.34, metalness: 0.42, wallHex: 0x1b2330, floorHex: 0x273142
  },
  {
    id: 'champagne-chic', name: 'Champagne Chic', tag: 'Champagne',
    colour: 'Champagne', secondaryColour: 'White', cabinetStyle: 'flat', handleStyle: 'recessed', handleColorHex: 0x854d0e,
    countertopName: 'White Marble', countertopHex: 0xf3f4f6, countertopPattern: 'marble', backsplashHex: 0xefe5d0,
    upperGlassRatio: 0.6, openShelfCount: 1, hasTallUnit: true, hasLoft: false, ledStyle: 'inside-glass',
    sinkSide: 'right', stoveSide: 'left', roughness: 0.26, metalness: 0.68, wallHex: 0x292522, floorHex: 0x38332f
  },
  {
    id: 'walnut-heritage', name: 'Walnut Heritage', tag: 'Classic',
    colour: 'Wooden', secondaryColour: 'Black', cabinetStyle: 'shaker', handleStyle: 'knob', handleColorHex: 0xd4b587,
    countertopName: 'Black Granite', countertopHex: 0x262626, countertopPattern: 'granite', backsplashHex: 0xd6cfc4,
    upperGlassRatio: 0.4, openShelfCount: 1, hasTallUnit: true, hasLoft: true, ledStyle: 'under-wall',
    sinkSide: 'left', stoveSide: 'center', roughness: 0.56, metalness: 0.08, woodGrain: true, wallHex: 0x261f1a, floorHex: 0x352c25
  },
  {
    id: 'classic-shaker', name: 'Classic White Shaker', tag: 'Classic',
    colour: 'White', secondaryColour: 'Wooden', cabinetStyle: 'shaker', handleStyle: 'knob', handleColorHex: 0x475569,
    countertopName: 'Wood Butcherblock', countertopHex: 0xb07d4f, countertopPattern: 'wood', backsplashHex: 0xe2e8f0,
    upperGlassRatio: 0.5, openShelfCount: 1, hasTallUnit: false, hasLoft: true, ledStyle: 'under-wall',
    sinkSide: 'center', stoveSide: 'right', roughness: 0.34, metalness: 0.14, wallHex: 0x24303e, floorHex: 0x333f4f
  },
  {
    id: 'smoked-glass', name: 'Smoked Glass Modern', tag: 'Luxury',
    colour: 'Black', secondaryColour: 'Champagne', cabinetStyle: 'frame-glass', handleStyle: 'gola', handleColorHex: 0xd4b587,
    countertopName: 'Grey Quartz', countertopHex: 0x52525b, countertopPattern: 'quartz', backsplashHex: 0x3f3f46,
    upperGlassRatio: 0.85, openShelfCount: 0, hasTallUnit: true, hasLoft: true, ledStyle: 'inside-glass',
    sinkSide: 'center', stoveSide: 'left', roughness: 0.28, metalness: 0.46, wallHex: 0x171c24, floorHex: 0x232934
  },
  {
    id: 'porcelain-soft', name: 'Porcelain Soft-Close', tag: 'Simple',
    colour: 'Cream', secondaryColour: 'White', cabinetStyle: 'flat', handleStyle: 'recessed', handleColorHex: 0x94a3b8,
    countertopName: 'Beige Quartz', countertopHex: 0xe9e1cf, countertopPattern: 'quartz', backsplashHex: 0xf7f3ea,
    upperGlassRatio: 0.2, openShelfCount: 1, hasTallUnit: false, hasLoft: false, ledStyle: 'under-wall',
    sinkSide: 'left', stoveSide: 'right', roughness: 0.26, metalness: 0.12, wallHex: 0x2e2b27, floorHex: 0x3d3833
  },
  {
    id: 'silver-aero', name: 'Silver Aero Tech', tag: 'Modern',
    colour: 'Silver', secondaryColour: 'Grey', cabinetStyle: 'grooved', handleStyle: 'gola', handleColorHex: 0x38bdf8,
    countertopName: 'Black Granite', countertopHex: 0x181f2a, countertopPattern: 'granite', backsplashHex: 0xcbd5e1,
    upperGlassRatio: 0.65, openShelfCount: 1, hasTallUnit: true, hasLoft: false, ledStyle: 'both',
    sinkSide: 'right', stoveSide: 'center', roughness: 0.22, metalness: 0.78, wallHex: 0x1c2738, floorHex: 0x2a3548
  },
  {
    id: 'two-tone-cream-wood', name: 'Cream & Teak Two-Tone', tag: 'Cream',
    colour: 'Cream', secondaryColour: 'Wooden', cabinetStyle: 'grooved', handleStyle: 'bar', handleColorHex: 0x5c3d22,
    countertopName: 'White Marble', countertopHex: 0xf4f1ea, countertopPattern: 'marble', backsplashHex: 0xe7dec8,
    upperGlassRatio: 0.45, openShelfCount: 2, hasTallUnit: true, hasLoft: false, ledStyle: 'under-wall',
    sinkSide: 'center', stoveSide: 'left', roughness: 0.36, metalness: 0.14, wallHex: 0x2d2822, floorHex: 0x3b342d
  },
  {
    id: 'obsidian-gold', name: 'Obsidian Royal Gold', tag: 'Royal',
    colour: 'Black', secondaryColour: 'Champagne', cabinetStyle: 'shaker', handleStyle: 'bar', handleColorHex: 0xfbbf24,
    countertopName: 'White Marble', countertopHex: 0xf5f5f5, countertopPattern: 'marble', backsplashHex: 0x27272a,
    upperGlassRatio: 0.55, openShelfCount: 0, hasTallUnit: true, hasLoft: true, ledStyle: 'both',
    sinkSide: 'right', stoveSide: 'center', roughness: 0.28, metalness: 0.44, wallHex: 0x131720, floorHex: 0x1f2532
  },
  {
    id: 'urban-champagne', name: 'Urban Champagne Glass', tag: 'Luxury',
    colour: 'Champagne', secondaryColour: 'Grey', cabinetStyle: 'frame-glass', handleStyle: 'gola', handleColorHex: 0x1e293b,
    countertopName: 'Grey Quartz', countertopHex: 0x8d95a0, countertopPattern: 'quartz', backsplashHex: 0xd8cbb4,
    upperGlassRatio: 0.7, openShelfCount: 1, hasTallUnit: true, hasLoft: true, ledStyle: 'both',
    sinkSide: 'left', stoveSide: 'center', roughness: 0.26, metalness: 0.64, wallHex: 0x252830, floorHex: 0x333742
  }
];

export function pickThreeUniquePresets(excludeIds: string[] = [], seed?: number): KitchenDesignPreset[] {
  const pool = KITCHEN_PRESETS.filter(p => !excludeIds.includes(p.id));
  const source = pool.length >= 3 ? pool : [...KITCHEN_PRESETS];
  const arr = [...source];
  // Deterministic or random shuffle
  let s = seed ?? (Date.now() % 999983);
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = Math.floor((s / 4294967296) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, 3);
}

export function findPreset(idOrName?: string): KitchenDesignPreset {
  if (!idOrName) return KITCHEN_PRESETS[0];
  return (
    KITCHEN_PRESETS.find(p => p.id === idOrName || p.name.toLowerCase() === idOrName.toLowerCase()) ||
    KITCHEN_PRESETS[0]
  );
}

export function findColour(name?: string): KitchenColourOption {
  if (!name) return KITCHEN_COLOURS[0];
  const low = name.toLowerCase();
  const exact = KITCHEN_COLOURS.find(c => c.id.toLowerCase() === low || c.label.toLowerCase() === low);
  if (exact) return exact;
  const partial = KITCHEN_COLOURS.find(c => low.includes(c.id.toLowerCase()) || c.label.toLowerCase().includes(low));
  return partial || KITCHEN_COLOURS[0];
}

let _modCounter = 1;
function makeModId(prefix: string): string {
  _modCounter += 1;
  return `${prefix}_${_modCounter}_${Math.random().toString(36).slice(2, 5)}`;
}

export interface KitchenLayoutParams {
  shape: KitchenShape;
  lengthIn: number; // Back wall length (inches)
  widthIn: number;  // Side wall return / galley width (inches)
  heightIn: number; // Ceiling / total kitchen height (inches)
  preset: KitchenDesignPreset;
  includeOpenShelves?: boolean;
  includeTallUnit?: boolean;
  includeFridge?: boolean;
  overrideSinkWall?: KitchenWallId;
  overrideStoveWall?: KitchenWallId;
  upperGlassCount?: number;
  drawerCount?: number;
}

const BASE_H = 34;     // inches (countertop adds 1.5" -> 35.5" total working height)
const BASE_D = 24;     // inches standard kitchen base depth
const UPPER_H = 28;    // inches wall cabinet height
const UPPER_D = 14;    // inches wall cabinet depth
const UPPER_ELEV = 54; // inches off floor (18.5" backsplash gap)
const TALL_D = 24;
const FRIDGE_W = 32;   // inches alcove

function distributeBaseSlots(
  runStart: number,
  runLen: number,
  wantItems: Array<{ type: KitchenModuleType; label: string; prefW: number; drawers?: number; shutters?: number; shelves?: number }>,
  wall: KitchenWallId,
  baseH: number,
  baseD: number,
  allowOpenShelf: boolean
): KitchenModule[] {
  const mods: KitchenModule[] = [];
  if (runLen < 12) return mods;

  const filtered = wantItems.filter(it => !(it.type === 'open_shelf' && !allowOpenShelf));
  const minUnit = 15;
  const slots: Array<{ type: KitchenModuleType; label: string; w: number; drawers?: number; shutters?: number; shelves?: number }> = [];
  let used = 0;

  for (const it of filtered) {
    const w = Math.min(it.prefW, Math.max(minUnit, runLen - used));
    if (used + w <= runLen + 0.5 && runLen - used >= minUnit) {
      slots.push({ ...it, w });
      used += w;
    }
  }

  // Fill remaining run with balanced base shutters / drawers
  let rem = runLen - used;
  let fillIdx = 1;
  while (rem >= 16) {
    const chunk = rem <= 36 ? rem : Math.min(28, rem / Math.ceil(rem / 26));
    const isDrw = fillIdx % 3 === 2 && chunk >= 18;
    slots.push({
      type: isDrw ? 'drawer_stack' : 'base_shutter',
      label: isDrw ? `Drawers` : `Base Cab`,
      w: chunk,
      drawers: isDrw ? 3 : 0,
      shutters: isDrw ? 0 : (chunk >= 24 ? 2 : 1),
      shelves: isDrw ? 0 : 1
    });
    rem -= chunk;
    fillIdx++;
  }

  // Stretch slightly to eliminate tiny leftover gaps so wall looks tight & exact
  if (slots.length > 0 && Math.abs(rem) > 0.25) {
    const delta = rem / slots.length;
    slots.forEach(s => { s.w = Math.max(12, s.w + delta); });
  }

  // Exact cursor walk
  let cur = runStart;
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    const wRound = Math.round(s.w * 10) / 10;
    const isTall = s.type === 'tall_unit' || s.type === 'fridge';
    mods.push({
      id: makeModId(`${wall[0]}${s.type.slice(0, 2)}`),
      label: s.label,
      wall,
      zone: isTall ? 'tall' : 'base',
      type: s.type,
      offsetIn: Math.round(cur * 10) / 10,
      widthIn: wRound,
      depthIn: s.type === 'fridge' ? Math.max(baseD, 26) : (isTall ? TALL_D : baseD),
      heightIn: isTall ? Math.min(84, baseH + 50) : baseH,
      elevIn: 0,
      shutters: s.shutters ?? (s.type === 'drawer_stack' || s.type === 'open_shelf' ? 0 : (wRound >= 24 ? 2 : 1)),
      drawers: s.drawers ?? (s.type === 'drawer_stack' ? 3 : 0),
      shelves: s.shelves ?? (s.type === 'tall_unit' ? 4 : (s.type === 'open_shelf' ? 2 : 1)),
      hasGlass: false
    });
    cur += s.w;
  }
  return mods;
}

function populateUpperRun(
  baseMods: KitchenModule[],
  wall: KitchenWallId,
  runStart: number,
  runLen: number,
  upperH: number,
  upperElev: number,
  glassRatio: number,
  allowOpenShelf: boolean,
  openShelfQuota: number
): KitchenModule[] {
  const uppers: KitchenModule[] = [];
  if (runLen < 12) return uppers;

  // Skip ranges occupied by tall units or fridge
  const blockers = baseMods
    .filter(m => m.wall === wall && (m.zone === 'tall' || m.type === 'tall_unit' || m.type === 'fridge'))
    .map(m => ({ s: m.offsetIn, e: m.offsetIn + m.widthIn }))
    .sort((a, b) => a.s - b.s);

  const stove = baseMods.find(m => m.wall === wall && m.type === 'stove');

  const segments: Array<{ s: number; e: number }> = [];
  let cursor = runStart;
  const runEnd = runStart + runLen;
  for (const b of blockers) {
    if (b.s > cursor + 10) segments.push({ s: cursor, e: Math.min(b.s, runEnd) });
    cursor = Math.max(cursor, b.e);
  }
  if (runEnd > cursor + 10) segments.push({ s: cursor, e: runEnd });

  let openUsed = 0;
  let uIdx = 0;
  for (const seg of segments) {
    const segLen = seg.e - seg.s;
    const count = Math.max(1, Math.round(segLen / 24));
    const unitW = segLen / count;
    for (let i = 0; i < count; i++) {
      const ox = seg.s + i * unitW;
      const center = ox + unitW / 2;
      const overStove = stove && center >= stove.offsetIn && center <= stove.offsetIn + stove.widthIn;
      let type: KitchenModuleType = 'plain_upper';
      let label = 'Upper Cab';
      let hasGlass = false;
      let shelves = 2;

      if (overStove) {
        type = 'chimney';
        label = 'Chimney Hood';
        shelves = 0;
      } else if (allowOpenShelf && openUsed < openShelfQuota && i === count - 1 && unitW >= 14) {
        type = 'open_shelf';
        label = 'Open Shelf';
        openUsed++;
        shelves = 2;
      } else if (((uIdx + 1) / Math.max(1, count)) <= glassRatio || (glassRatio >= 0.5 && uIdx % 2 === 0)) {
        type = 'glass_upper';
        label = 'Glass Upper';
        hasGlass = true;
      }

      uppers.push({
        id: makeModId(`${wall[0]}u`),
        label,
        wall,
        zone: 'upper',
        type,
        offsetIn: Math.round(ox * 10) / 10,
        widthIn: Math.round(unitW * 10) / 10,
        depthIn: UPPER_D,
        heightIn: type === 'chimney' ? Math.round(upperH * 0.65) : upperH,
        elevIn: type === 'chimney' ? upperElev + 4 : upperElev,
        shutters: type === 'open_shelf' || type === 'chimney' ? 0 : (unitW >= 24 ? 2 : 1),
        drawers: 0,
        shelves,
        hasGlass
      });
      uIdx++;
    }
  }
  return uppers;
}

export function generateKitchenLayout(params: KitchenLayoutParams): KitchenModule[] {
  const shape = params.shape || 'L-Shape';
  const L = Math.max(60, Math.min(360, Number(params.lengthIn) || 120)); // Back wall length (in)
  const W = Math.max(48, Math.min(240, Number(params.widthIn) || 84));   // Side return / room width (in)
  const H = Math.max(72, Math.min(132, Number(params.heightIn) || 96));  // Kitchen height (in)
  const p = params.preset;

  const allowOpenShelf = params.includeOpenShelves !== undefined ? params.includeOpenShelves : p.openShelfCount > 0;
  const wantTall = params.includeTallUnit !== undefined ? params.includeTallUnit : p.hasTallUnit;
  const wantFridge = params.includeFridge !== undefined ? params.includeFridge : L >= 96;

  const baseH = BASE_H;
  const tallH = Math.min(H - 6, 84);
  const upperH = Math.max(20, Math.min(36, H - UPPER_ELEV - (p.hasLoft ? 10 : 6)));
  const all: KitchenModule[] = [];

  if (shape === 'Straight') {
    const wants: Array<{ type: KitchenModuleType; label: string; prefW: number; drawers?: number; shutters?: number; shelves?: number }> = [];
    if (wantFridge && L >= 96) wants.push({ type: 'fridge', label: 'Fridge Space', prefW: FRIDGE_W, shutters: 0, drawers: 0, shelves: 0 });
    wants.push({ type: 'drawer_stack', label: 'Drawers', prefW: 20, drawers: params.drawerCount || 3 });
    if (p.sinkSide === 'left') wants.push({ type: 'sink', label: 'Sink Unit', prefW: 30, shutters: 2, shelves: 0 });
    if (p.stoveSide === 'left') wants.push({ type: 'stove', label: 'Stove Unit', prefW: 30, drawers: 2, shutters: 0 });
    if (p.sinkSide === 'center') wants.push({ type: 'sink', label: 'Sink Unit', prefW: 30, shutters: 2, shelves: 0 });
    if (p.stoveSide === 'center') wants.push({ type: 'stove', label: 'Stove Unit', prefW: 30, drawers: 2, shutters: 0 });
    if (p.sinkSide === 'right') wants.push({ type: 'sink', label: 'Sink Unit', prefW: 30, shutters: 2, shelves: 0 });
    if (p.stoveSide === 'right') wants.push({ type: 'stove', label: 'Stove Unit', prefW: 30, drawers: 2, shutters: 0 });
    if (wantTall && L >= 108) wants.push({ type: 'tall_unit', label: 'Tall Unit', prefW: 24, shutters: 2, shelves: 4 });

    const baseMods = distributeBaseSlots(0, L, wants, 'back', baseH, BASE_D, allowOpenShelf);
    baseMods.forEach(m => { if (m.zone === 'tall') m.heightIn = tallH; });
    all.push(...baseMods);
    all.push(...populateUpperRun(baseMods, 'back', 0, L, upperH, UPPER_ELEV, p.upperGlassRatio, allowOpenShelf, p.openShelfCount));
  } else if (shape === 'L-Shape') {
    // Corner at Back-Left (offsetIn = 0 on both back & left walls)
    const cornerSize = 24;
    all.push({
      id: makeModId('bc'),
      label: 'Corner Base',
      wall: 'back',
      zone: 'base',
      type: 'corner_base',
      offsetIn: 0,
      widthIn: cornerSize,
      depthIn: BASE_D,
      heightIn: baseH,
      elevIn: 0,
      shutters: 2,
      drawers: 0,
      shelves: 1,
      isCorner: true
    });
    all.push({
      id: makeModId('uc'),
      label: 'Corner Upper',
      wall: 'back',
      zone: 'upper',
      type: 'corner_upper',
      offsetIn: 0,
      widthIn: cornerSize,
      depthIn: UPPER_D,
      heightIn: upperH,
      elevIn: UPPER_ELEV,
      shutters: 1,
      drawers: 0,
      shelves: 2,
      hasGlass: p.upperGlassRatio >= 0.6,
      isCorner: true
    });

    const backStart = cornerSize;
    const backLen = Math.max(36, L - cornerSize);
    const backWants: Array<{ type: KitchenModuleType; label: string; prefW: number; drawers?: number; shutters?: number; shelves?: number }> = [
      { type: 'drawer_stack', label: 'Drawers', prefW: 20, drawers: params.drawerCount || 3 },
      { type: 'sink', label: 'Sink Unit', prefW: 30, shutters: 2, shelves: 0 }
    ];
    if (wantTall && backLen >= 72) backWants.push({ type: 'tall_unit', label: 'Tall Unit', prefW: 24, shutters: 2, shelves: 4 });
    const backBases = distributeBaseSlots(backStart, backLen, backWants, 'back', baseH, BASE_D, allowOpenShelf);
    backBases.forEach(m => { if (m.zone === 'tall') m.heightIn = tallH; });
    all.push(...backBases);
    all.push(...populateUpperRun(backBases, 'back', backStart, backLen, upperH, UPPER_ELEV, p.upperGlassRatio, allowOpenShelf, p.openShelfCount));

    // Left wall return from corner outward
    const leftStart = BASE_D;
    const leftLen = Math.max(24, W - BASE_D);
    const leftWants: Array<{ type: KitchenModuleType; label: string; prefW: number; drawers?: number; shutters?: number; shelves?: number }> = [
      { type: 'stove', label: 'Stove Unit', prefW: 30, drawers: 2, shutters: 0 }
    ];
    if (wantFridge && leftLen >= 60) leftWants.push({ type: 'fridge', label: 'Fridge Space', prefW: FRIDGE_W, shutters: 0, drawers: 0, shelves: 0 });
    const leftBases = distributeBaseSlots(leftStart, leftLen, leftWants, 'left', baseH, BASE_D, allowOpenShelf);
    leftBases.forEach(m => { if (m.zone === 'tall') m.heightIn = tallH; });
    all.push(...leftBases);
    all.push(...populateUpperRun(leftBases, 'left', leftStart, leftLen, upperH, UPPER_ELEV, p.upperGlassRatio * 0.8, allowOpenShelf, Math.max(0, p.openShelfCount - 1)));
  } else if (shape === 'U-Shape') {
    const cornerSize = 24;
    // Two back corners
    all.push({
      id: makeModId('bcl'),
      label: 'Left Corner',
      wall: 'back',
      zone: 'base',
      type: 'corner_base',
      offsetIn: 0,
      widthIn: cornerSize,
      depthIn: BASE_D,
      heightIn: baseH,
      elevIn: 0,
      shutters: 2,
      drawers: 0,
      shelves: 1,
      isCorner: true
    });
    all.push({
      id: makeModId('bcr'),
      label: 'Right Corner',
      wall: 'back',
      zone: 'base',
      type: 'corner_base',
      offsetIn: Math.max(cornerSize, L - cornerSize),
      widthIn: cornerSize,
      depthIn: BASE_D,
      heightIn: baseH,
      elevIn: 0,
      shutters: 2,
      drawers: 0,
      shelves: 1,
      isCorner: true
    });

    const midLen = Math.max(30, L - cornerSize * 2);
    const backBases = distributeBaseSlots(
      cornerSize,
      midLen,
      [{ type: 'sink', label: 'Sink Unit', prefW: 32, shutters: 2, shelves: 0 }],
      'back',
      baseH,
      BASE_D,
      allowOpenShelf
    );
    all.push(...backBases);
    all.push(...populateUpperRun(backBases, 'back', cornerSize, midLen, upperH, UPPER_ELEV, p.upperGlassRatio, allowOpenShelf, p.openShelfCount));

    // Left run: Stove + Drawers
    const sideStart = BASE_D;
    const sideLen = Math.max(24, W - BASE_D);
    const leftBases = distributeBaseSlots(
      sideStart,
      sideLen,
      [
        { type: 'stove', label: 'Stove Unit', prefW: 30, drawers: 2, shutters: 0 },
        { type: 'drawer_stack', label: 'Drawers', prefW: 20, drawers: params.drawerCount || 3 }
      ],
      'left',
      baseH,
      BASE_D,
      allowOpenShelf
    );
    all.push(...leftBases);
    all.push(...populateUpperRun(leftBases, 'left', sideStart, sideLen, upperH, UPPER_ELEV, p.upperGlassRatio * 0.7, allowOpenShelf, 1));

    // Right run: Fridge + Tall Unit + Base
    const rightWants: Array<{ type: KitchenModuleType; label: string; prefW: number; drawers?: number; shutters?: number; shelves?: number }> = [];
    if (wantTall && sideLen >= 48) rightWants.push({ type: 'tall_unit', label: 'Tall Unit', prefW: 24, shutters: 2, shelves: 4 });
    if (wantFridge && sideLen >= 58) rightWants.push({ type: 'fridge', label: 'Fridge Space', prefW: FRIDGE_W, shutters: 0, drawers: 0, shelves: 0 });
    const rightBases = distributeBaseSlots(sideStart, sideLen, rightWants, 'right', baseH, BASE_D, allowOpenShelf);
    rightBases.forEach(m => { if (m.zone === 'tall') m.heightIn = tallH; });
    all.push(...rightBases);
    all.push(...populateUpperRun(rightBases, 'right', sideStart, sideLen, upperH, UPPER_ELEV, p.upperGlassRatio * 0.8, allowOpenShelf, 0));
  } else {
    // Parallel (Galley — Back wall + opposite island/wall run facing it)
    const backWants: Array<{ type: KitchenModuleType; label: string; prefW: number; drawers?: number; shutters?: number; shelves?: number }> = [
      { type: 'drawer_stack', label: 'Drawers', prefW: 20, drawers: params.drawerCount || 3 },
      { type: 'sink', label: 'Sink Unit', prefW: 30, shutters: 2, shelves: 0 }
    ];
    if (wantFridge && L >= 96) backWants.push({ type: 'fridge', label: 'Fridge Space', prefW: FRIDGE_W, shutters: 0, drawers: 0, shelves: 0 });
    const backBases = distributeBaseSlots(0, L, backWants, 'back', baseH, BASE_D, allowOpenShelf);
    backBases.forEach(m => { if (m.zone === 'tall') m.heightIn = tallH; });
    all.push(...backBases);
    all.push(...populateUpperRun(backBases, 'back', 0, L, upperH, UPPER_ELEV, p.upperGlassRatio, allowOpenShelf, p.openShelfCount));

    const frontWants: Array<{ type: KitchenModuleType; label: string; prefW: number; drawers?: number; shutters?: number; shelves?: number }> = [
      { type: 'stove', label: 'Stove Unit', prefW: 30, drawers: 2, shutters: 0 }
    ];
    if (wantTall && L >= 96) frontWants.push({ type: 'tall_unit', label: 'Tall Unit', prefW: 24, shutters: 2, shelves: 4 });
    const frontBases = distributeBaseSlots(0, L, frontWants, 'island', baseH, BASE_D, allowOpenShelf);
    frontBases.forEach(m => { if (m.zone === 'tall') m.heightIn = tallH; });
    all.push(...frontBases);
    all.push(...populateUpperRun(frontBases, 'island', 0, L, upperH, UPPER_ELEV, p.upperGlassRatio * 0.6, allowOpenShelf, 1));
  }

  // Optional loft row above uppers when preset enables loft and ceiling height allows
  if (p.hasLoft && H >= 92) {
    const loftH = Math.max(12, Math.min(20, H - (UPPER_ELEV + upperH) - 2));
    if (loftH >= 12) {
      const upperWallGroups = new Map<KitchenWallId, KitchenModule[]>();
      all.filter(m => m.zone === 'upper' && m.type !== 'chimney' && !m.isCorner).forEach(u => {
        const list = upperWallGroups.get(u.wall) || [];
        list.push(u);
        upperWallGroups.set(u.wall, list);
      });
      // Loft cabinets grouped neatly in pairs per wall
      upperWallGroups.forEach((list, wall) => {
        list.slice(0, 4).forEach((u, idx) => {
          all.push({
            id: makeModId(`${wall[0]}lf${idx}`),
            label: 'Loft Cab',
            wall,
            zone: 'upper',
            type: 'plain_upper',
            offsetIn: u.offsetIn,
            widthIn: u.widthIn,
            depthIn: UPPER_D + 2,
            heightIn: loftH,
            elevIn: UPPER_ELEV + upperH + 1,
            shutters: u.widthIn >= 24 ? 2 : 1,
            drawers: 0,
            shelves: 1,
            hasGlass: false
          });
        });
      });
    }
  }

  return all;
}

/**
 * Adds a module cleanly into an existing kitchen layout (for quick buttons & AI describe actions)
 */
export function addModuleToKitchen(
  modules: KitchenModule[],
  kind: 'drawer' | 'tall' | 'open_shelf' | 'sink' | 'stove' | 'glass_upper' | 'fridge' | 'base_shutter' | 'plain_upper',
  shape: KitchenShape,
  lengthIn: number,
  widthIn: number,
  heightIn: number,
  wallPref?: KitchenWallId,
  posPref?: 'left' | 'center' | 'right'
): KitchenModule[] {
  const next = JSON.parse(JSON.stringify(modules)) as KitchenModule[];
  const defaultWall: KitchenWallId =
    wallPref && (shape === 'U-Shape' || wallPref === 'back' || (shape === 'L-Shape' && wallPref === 'left') || (shape === 'Parallel' && wallPref === 'island'))
      ? wallPref
      : 'back';

  const isUpper = kind === 'glass_upper' || kind === 'plain_upper';
  const isTall = kind === 'tall' || kind === 'fridge';
  const modW = kind === 'fridge' ? 32 : kind === 'sink' || kind === 'stove' ? 30 : kind === 'drawer' ? 22 : 24;
  const wallMaxLen = defaultWall === 'back' || defaultWall === 'island' ? lengthIn : widthIn;

  // Find zone modules on target wall
  const sameWall = next.filter(m => m.wall === defaultWall && (isUpper ? m.zone === 'upper' : m.zone !== 'upper'));
  let insertOffset = 0;

  if (posPref === 'left') {
    insertOffset = 0;
  } else if (posPref === 'right') {
    insertOffset = Math.max(0, wallMaxLen - modW);
  } else {
    // End of existing run or middle
    const maxEnd = sameWall.reduce((mx, m) => Math.max(mx, m.offsetIn + m.widthIn), 0);
    insertOffset = maxEnd + modW <= wallMaxLen + 2 ? maxEnd : Math.max(0, (wallMaxLen - modW) / 2);
  }

  // If adding sink/stove/fridge when user says "yahan rakho" on center/left/right, replace matching slot or push neighbors
  if (kind === 'sink' || kind === 'stove') {
    const existing = next.find(m => m.type === kind);
    if (existing && posPref) {
      // Reposition existing sink/stove by swapping with nearest base cabinet in preferred region
      const targetX = posPref === 'left' ? 20 : posPref === 'right' ? Math.max(20, wallMaxLen - 30) : wallMaxLen / 2;
      const candidates = next.filter(m => m.wall === defaultWall && m.zone === 'base' && !m.isCorner && m.id !== existing.id);
      candidates.sort((a, b) => Math.abs((a.offsetIn + a.widthIn / 2) - targetX) - Math.abs((b.offsetIn + b.widthIn / 2) - targetX));
      if (candidates[0]) {
        const swap = candidates[0];
        const tmpWall = existing.wall;
        const tmpOff = existing.offsetIn;
        const tmpW = existing.widthIn;
        existing.wall = swap.wall;
        existing.offsetIn = swap.offsetIn;
        existing.widthIn = Math.max(24, swap.widthIn);
        swap.wall = tmpWall;
        swap.offsetIn = tmpOff;
        swap.widthIn = tmpW;
        return next;
      }
    }
  }

  const modType: KitchenModuleType =
    kind === 'drawer' ? 'drawer_stack' :
    kind === 'tall' ? 'tall_unit' :
    kind === 'glass_upper' ? 'glass_upper' :
    kind === 'plain_upper' ? 'plain_upper' :
    kind;

  const newMod: KitchenModule = {
    id: makeModId(`${defaultWall[0]}${kind.slice(0, 2)}`),
    label:
      kind === 'drawer' ? 'Drawers' :
      kind === 'tall' ? 'Tall Unit' :
      kind === 'open_shelf' ? 'Open Shelf' :
      kind === 'sink' ? 'Sink Unit' :
      kind === 'stove' ? 'Stove Unit' :
      kind === 'glass_upper' ? 'Glass Upper' :
      kind === 'fridge' ? 'Fridge Space' :
      kind === 'plain_upper' ? 'Upper Cab' : 'Base Cab',
    wall: defaultWall,
    zone: isUpper ? 'upper' : (isTall ? 'tall' : 'base'),
    type: modType,
    offsetIn: Math.min(Math.max(0, insertOffset), Math.max(0, wallMaxLen - modW)),
    widthIn: modW,
    depthIn: isUpper ? UPPER_D : (kind === 'fridge' ? 26 : BASE_D),
    heightIn: isUpper ? UPPER_H : (isTall ? Math.min(84, heightIn - 6) : BASE_H),
    elevIn: isUpper ? UPPER_ELEV : 0,
    shutters: kind === 'drawer' || kind === 'open_shelf' || kind === 'fridge' ? 0 : (modW >= 24 ? 2 : 1),
    drawers: kind === 'drawer' ? 3 : (kind === 'stove' ? 2 : 0),
    shelves: kind === 'tall' ? 4 : (kind === 'open_shelf' ? 2 : (kind === 'fridge' || kind === 'sink' ? 0 : 1)),
    hasGlass: kind === 'glass_upper'
  };

  // Shift overlapping modules on the same wall/zone gently right if space allows, else insert cleanly
  next.push(newMod);
  // Keep modules packed neatly without ugly overlaps if adding on same wall
  const packed = next.filter(m => m.wall === defaultWall && m.zone === newMod.zone && !m.isCorner);
  packed.sort((a, b) => a.offsetIn - b.offsetIn);
  const startMin = (shape === 'L-Shape' || shape === 'U-Shape') && defaultWall === 'back' ? 24 :
    ((shape === 'L-Shape' || shape === 'U-Shape') && (defaultWall === 'left' || defaultWall === 'right') ? 24 : 0);
  let cur = startMin;
  for (const m of packed) {
    if (m.offsetIn < cur) m.offsetIn = Math.round(cur * 10) / 10;
    cur = Math.max(cur, m.offsetIn + m.widthIn);
  }
  return next;
}

export interface KitchenAiCommand {
  shape?: KitchenShape;
  colour?: string;
  removeOpenShelves?: boolean;
  deleteSelected?: boolean;
  addActions?: Array<{
    kind: 'drawer' | 'tall' | 'open_shelf' | 'sink' | 'stove' | 'glass_upper' | 'fridge' | 'base_shutter' | 'plain_upper';
    qty?: number;
    wall?: KitchenWallId;
    position?: 'left' | 'center' | 'right';
    zone?: KitchenModuleZone;
  }>;
  deleteTypes?: KitchenModuleType[];
  note?: string;
}

/**
 * Built-in Tri-lingual (Roman Urdu / Urdu / English) Deterministic Kitchen Command Parser
 */
export function parseKitchenPromptOffline(text: string): KitchenAiCommand {
  const raw = String(text || '').trim();
  const s = raw.toLowerCase();
  const cmd: KitchenAiCommand = { addActions: [], deleteTypes: [] };

  // Shape detection
  if (/\b(u[\s-]*shape|u\s+shakal|teen\s+taraf|3\s+wall)\b|یو\s*شیپ/.test(s)) cmd.shape = 'U-Shape';
  else if (/\b(l[\s-]*shape|l\s+shakal|do\s+taraf\s+corner|corner\s+kitchen)\b|ایل\s*شیپ/.test(s)) cmd.shape = 'L-Shape';
  else if (/\b(parallel|galley|2\s+taraf|do\s+taraf|amne\s+samne)\b|پیرالل/.test(s)) cmd.shape = 'Parallel';
  else if (/\b(straight|seedhi|sidhi|ek\s+wall|1\s+wall|single\s+wall)\b|سیدھی/.test(s)) cmd.shape = 'Straight';

  // Colour detection (supports all Aluminium & Wood finishes)
  if (/\b(walnut)\b/.test(s)) cmd.colour = 'Wooden - Walnut';
  else if (/\b(teak|sagwan)\b/.test(s)) cmd.colour = 'Wooden - Teak';
  else if (/\b(oak|light wood)\b/.test(s)) cmd.colour = 'Wooden - Oak';
  else if (/\b(dark brown)\b/.test(s)) cmd.colour = 'Wooden - Dark Brown';
  else if (/\b(cream|krim|ivory)\b|کریم/.test(s)) cmd.colour = 'Cream';
  else if (/\b(wood|wooden|lakri)\b|لکڑی/.test(s)) cmd.colour = 'Wooden - Teak';
  else if (/\b(blue grey|blue gray)\b/.test(s)) cmd.colour = 'Blue Grey';
  else if (/\b(dark grey|dark gray|charcoal)\b/.test(s)) cmd.colour = 'Dark Grey';
  else if (/\b(grey|gray|slate|surmai)\b|گرے/.test(s)) cmd.colour = 'Grey';
  else if (/\b(black|kala|kali|matte black)\b|کالا/.test(s)) cmd.colour = 'Black';
  else if (/\b(white|safed|sufaid)\b|سفید/.test(s)) cmd.colour = 'White';
  else if (/\b(golden dark|dark gold|antique gold)\b/.test(s)) cmd.colour = 'Golden Dark';
  else if (/\b(bronze|brown metal)\b|کانسی/.test(s)) cmd.colour = 'Bronze';
  else if (/\b(champagne|gold|golden|sunehri)\b|شیمپین|سنہری/.test(s)) cmd.colour = 'Champagne';
  else if (/\b(silver|chandi)\b|چاندی/.test(s)) cmd.colour = 'Silver';
  else if (/\b(red|laal|lal)\b|سرخ/.test(s)) cmd.colour = 'Powder Red';
  else if (/\b(blue|neela|nila)\b|نیلا/.test(s)) cmd.colour = 'Powder Blue';
  else if (/\b(green|hara|sabz)\b|سبز/.test(s)) cmd.colour = 'Powder Green';

  // Delete selected cabinet ("ye wala cabinet hata do", "remove this", "delete selected")
  if (/(ye\s+wala|is\s+cabinet|selected|this\s+cabinet|یہ\s*والا).*(hata|delete|remove|nikal|ہٹا|ڈیلیٹ)|(hata\s+do|delete\s+this|remove\s+this)/.test(s)) {
    cmd.deleteSelected = true;
  }

  // Negations ("open shelf mat rakho", "no open shelf", "open shelf na ho")
  if (/(open\s*shelf|khuli\s*shelf|اوپن\s*شیلف).*(mat|nahi|na|no|hata|remove|delete|بغیر|نہ|مت)|((no|without|remove)\s+(open\s*shelf|khuli\s*shelf))/.test(s)) {
    cmd.removeOpenShelves = true;
    cmd.deleteTypes!.push('open_shelf');
  }
  if (/(tall\s*unit|pantry).*(mat|nahi|na|no|hata|remove|delete|نہ|مت)/.test(s)) {
    cmd.deleteTypes!.push('tall_unit');
  }
  if (/(fridge|refrigerator|فریج).*(mat|nahi|na|no|hata|remove|delete|نہ|مت)/.test(s)) {
    cmd.deleteTypes!.push('fridge');
  }

  // Break into clauses so each clause preserves its own wall/position/count
  const clauses = s.split(/[,،;\n]|(?:\band\b|\baur\b|\bاور\b)/g).map(c => c.trim()).filter(Boolean);
  for (const cl of clauses) {
    if (/(mat|nahi|na\s+rakho|no\s+|without|hata|delete|remove|نہ\s*رکھو|مت|ہٹا)/.test(cl)) continue;

    let pos: 'left' | 'center' | 'right' | undefined;
    if (/(left|bayan|bayen|بایاں|لیفٹ)/.test(cl)) pos = 'left';
    else if (/(right|dayan|dayen|دایاں|رائٹ)/.test(cl)) pos = 'right';
    else if (/(center|centre|beech|bich|middle|درمیان|بیچ)/.test(cl)) pos = 'center';

    let wall: KitchenWallId | undefined;
    if (pos === 'left' && /(wall|deewar|corner|side)/.test(cl)) wall = 'back';
    if (pos === 'right' && /(wall|deewar|corner|side)/.test(cl)) wall = 'back';

    const numMatch = cl.match(/\b([1-6])\b/);
    const qty = numMatch ? Number(numMatch[1]) : 1;

    if (/(drawer|draz|drawers|دراز)/.test(cl)) {
      cmd.addActions!.push({ kind: 'drawer', qty: Math.min(4, qty), position: pos, wall });
    } else if (/(tall\s*unit|tall|pantry|lambai\s*unit|ٹال\s*یونٹ)/.test(cl)) {
      cmd.addActions!.push({ kind: 'tall', qty: Math.min(2, qty), position: pos || 'right', wall });
    } else if (/(glass|sheesha|shisha|شیشہ|گلاس)/.test(cl)) {
      cmd.addActions!.push({ kind: 'glass_upper', qty: Math.min(4, qty), position: pos, wall, zone: 'upper' });
    } else if (/(sink|basin|wash|سنک|دھونے)/.test(cl)) {
      cmd.addActions!.push({ kind: 'sink', qty: 1, position: pos || 'center', wall });
    } else if (/(stove|chulha|chula|hob|burner|چولہا)/.test(cl)) {
      cmd.addActions!.push({ kind: 'stove', qty: 1, position: pos || 'right', wall });
    } else if (/(fridge|refrigerator|فریج)/.test(cl)) {
      cmd.addActions!.push({ kind: 'fridge', qty: 1, position: pos || 'right', wall });
    } else if (/(open\s*shelf|khuli\s*shelf|اوپن\s*شیلف)/.test(cl)) {
      cmd.addActions!.push({ kind: 'open_shelf', qty: Math.min(3, qty), position: pos, wall });
    } else if (/(upper|upar|اوپر)/.test(cl)) {
      cmd.addActions!.push({ kind: 'plain_upper', qty: Math.min(3, qty), position: pos, wall, zone: 'upper' });
    }
  }

  return cmd;
}

export function applyKitchenCommand(
  current: {
    shape: KitchenShape;
    lengthIn: number;
    widthIn: number;
    heightIn: number;
    colour: string;
    preset: KitchenDesignPreset;
    modules: KitchenModule[];
    selectedModuleId?: string;
    includeOpenShelves?: boolean;
  },
  cmd: KitchenAiCommand
): {
  shape: KitchenShape;
  colour: string;
  modules: KitchenModule[];
  includeOpenShelves: boolean;
  selectedModuleId: string;
  changes: string[];
} {
  let shape = cmd.shape || current.shape;
  let colour = cmd.colour || current.colour;
  let includeOpenShelves = current.includeOpenShelves !== false;
  let selectedModuleId = current.selectedModuleId || '';
  const changes: string[] = [];

  let modules: KitchenModule[];
  if (cmd.shape && cmd.shape !== current.shape) {
    modules = generateKitchenLayout({
      shape: cmd.shape,
      lengthIn: current.lengthIn,
      widthIn: current.widthIn,
      heightIn: current.heightIn,
      preset: current.preset,
      includeOpenShelves: cmd.removeOpenShelves ? false : includeOpenShelves
    });
    changes.push(`Shape → ${cmd.shape}`);
  } else {
    modules = JSON.parse(JSON.stringify(current.modules)) as KitchenModule[];
  }

  if (cmd.colour && cmd.colour !== current.colour) {
    changes.push(`Colour → ${cmd.colour}`);
  }

  if (cmd.deleteSelected && selectedModuleId) {
    const target = modules.find(m => m.id === selectedModuleId);
    if (target) {
      modules = modules.filter(m => m.id !== selectedModuleId);
      changes.push(`Deleted ${target.label}`);
      selectedModuleId = '';
    }
  }

  if (cmd.removeOpenShelves) {
    includeOpenShelves = false;
    const before = modules.length;
    modules = modules.filter(m => m.type !== 'open_shelf');
    if (modules.length < before) changes.push(`Removed ${before - modules.length} Open Shelf`);
  }

  if (Array.isArray(cmd.deleteTypes) && cmd.deleteTypes.length > 0) {
    for (const dt of cmd.deleteTypes) {
      const before = modules.length;
      modules = modules.filter(m => m.type !== dt);
      if (modules.length < before) changes.push(`Removed ${dt.replace('_', ' ')}`);
    }
  }

  if (Array.isArray(cmd.addActions)) {
    for (const act of cmd.addActions) {
      const qty = Math.max(1, Math.min(4, Number(act.qty || 1)));
      for (let i = 0; i < qty; i++) {
        modules = addModuleToKitchen(
          modules,
          act.kind,
          shape,
          current.lengthIn,
          current.widthIn,
          current.heightIn,
          act.wall,
          act.position
        );
      }
      changes.push(`Added ${qty > 1 ? qty + '× ' : ''}${act.kind.replace('_', ' ')}${act.position ? ' (' + act.position + ')' : ''}`);
    }
  }

  return { shape, colour, modules, includeOpenShelves, selectedModuleId, changes };
}
