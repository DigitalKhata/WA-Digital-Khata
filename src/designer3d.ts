import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  KITCHEN_SHAPES,
  KITCHEN_COLOURS,
  KITCHEN_PRESETS,
  pickThreeUniquePresets,
  findPreset,
  findColour,
  generateKitchenLayout,
  addModuleToKitchen,
  parseKitchenPromptOffline,
  applyKitchenCommand,
  type KitchenShape,
  type KitchenModule,
  type KitchenDesignPreset,
  type KitchenWallId,
  type KitchenModuleType
} from './kitchenEngine';
import { buildUniqueWorkModel, type AnimPartLike } from './workModels3d';
import {
  CATALOG_TOTAL,
  getRealPhotoForWorkType,
  getDesignsForWorkType,
  getDesignAt,
  type CatalogDesign
} from './designCatalog';

export {
  KITCHEN_SHAPES,
  KITCHEN_COLOURS,
  KITCHEN_PRESETS,
  pickThreeUniquePresets,
  findPreset,
  findColour,
  generateKitchenLayout,
  addModuleToKitchen,
  parseKitchenPromptOffline,
  applyKitchenCommand,
  CATALOG_TOTAL,
  getRealPhotoForWorkType,
  getDesignsForWorkType,
  getDesignAt
};
export type { KitchenShape, KitchenModule, KitchenDesignPreset, KitchenWallId, KitchenModuleType, CatalogDesign };

export type WorkType =
  | 'Kitchen Cabinet'
  | 'Sliding Window'
  | 'Casement Window'
  | 'Fixed Window'
  | 'Ventilation / Ventilator'
  | 'Ventilation'
  | 'Sliding Door'
  | 'Hinged Door'
  | 'Folding Door'
  | 'Bathroom Door'
  | 'Aluminium Wardrobe'
  | 'Showcase / Display Rack'
  | 'Partition'
  | 'Shop Front'
  | 'Curtain Wall / Glass Front'
  | 'Aluminium Railing / Grill'
  | 'Aluminium Ladder / Seeri'
  | 'LED Mirror / Dressing Table'
  | 'Office Table / Counter'
  | 'Mosquito Jali Door / Window'
  | 'Skylight / Roof Window'
  | 'Aluminium Bed / Charpai Frame'
  | 'Washing Area / Laundry Cabinet';

export type ProfileSpec = {
  id: string;
  label: string;
  frameThicknessIn: number;
  jointCuttingIn: number;
  overlapIn: number;
  defaultRatePerFt: number;
};

export const WORK_TYPES: WorkType[] = [
  'Kitchen Cabinet',
  'Sliding Window',
  'Casement Window',
  'Fixed Window',
  'Ventilation / Ventilator',
  'Sliding Door',
  'Hinged Door',
  'Folding Door',
  'Bathroom Door',
  'Aluminium Wardrobe',
  'Showcase / Display Rack',
  'Partition',
  'Shop Front',
  'Curtain Wall / Glass Front',
  'Aluminium Railing / Grill',
  'Aluminium Ladder / Seeri',
  'LED Mirror / Dressing Table',
  'Office Table / Counter',
  'Mosquito Jali Door / Window',
  'Skylight / Roof Window',
  'Aluminium Bed / Charpai Frame',
  'Washing Area / Laundry Cabinet'
];

export function getDefaultDimensionsForWorkType(wt: string): { lengthFt: number; widthFt: number; heightFt: number; shutters: number; profile: string; hasJali: boolean } {
  switch (wt) {
    case 'Kitchen Cabinet': return { lengthFt: 10, widthFt: 8, heightFt: 8, shutters: 2, profile: 'Kitchen 45mm', hasJali: false };
    case 'Sliding Window': return { lengthFt: 5, widthFt: 0.4, heightFt: 4, shutters: 2, profile: '3" Sliding', hasJali: true };
    case 'Casement Window': return { lengthFt: 4, widthFt: 0.4, heightFt: 4, shutters: 2, profile: 'Casement 38mm', hasJali: false };
    case 'Fixed Window': return { lengthFt: 6, widthFt: 0.4, heightFt: 4, shutters: 3, profile: 'Casement 38mm', hasJali: false };
    case 'Ventilation / Ventilator':
    case 'Ventilation': return { lengthFt: 2, widthFt: 0.4, heightFt: 2, shutters: 1, profile: 'Casement 38mm', hasJali: true };
    case 'Sliding Door': return { lengthFt: 6, widthFt: 0.45, heightFt: 7, shutters: 2, profile: '4" Sliding', hasJali: true };
    case 'Hinged Door': return { lengthFt: 3.5, widthFt: 0.4, heightFt: 7, shutters: 1, profile: 'Door 3"/4"', hasJali: false };
    case 'Folding Door': return { lengthFt: 8, widthFt: 0.45, heightFt: 7, shutters: 4, profile: 'Door 3"/4"', hasJali: false };
    case 'Bathroom Door': return { lengthFt: 2.5, widthFt: 0.35, heightFt: 6.8, shutters: 1, profile: 'Door 3"/4"', hasJali: false };
    case 'Aluminium Wardrobe': return { lengthFt: 6, widthFt: 2, heightFt: 7, shutters: 3, profile: 'Kitchen 45mm', hasJali: false };
    case 'Showcase / Display Rack': return { lengthFt: 5, widthFt: 1.5, heightFt: 6.5, shutters: 2, profile: 'Kitchen 45mm', hasJali: false };
    case 'Partition': return { lengthFt: 10, widthFt: 0.35, heightFt: 9, shutters: 4, profile: 'Door 3"/4"', hasJali: false };
    case 'Shop Front': return { lengthFt: 12, widthFt: 0.5, heightFt: 9, shutters: 4, profile: 'Door 3"/4"', hasJali: false };
    case 'Curtain Wall / Glass Front': return { lengthFt: 12, widthFt: 0.5, heightFt: 12, shutters: 4, profile: 'Curtain Wall 150mm', hasJali: false };
    case 'Aluminium Railing / Grill': return { lengthFt: 10, widthFt: 0.3, heightFt: 3.2, shutters: 3, profile: 'Railing 50mm', hasJali: false };
    case 'Aluminium Ladder / Seeri': return { lengthFt: 2, widthFt: 2.5, heightFt: 6, shutters: 1, profile: 'Ladder Heavy', hasJali: false };
    case 'LED Mirror / Dressing Table': return { lengthFt: 4, widthFt: 1.5, heightFt: 6, shutters: 2, profile: 'Kitchen 45mm', hasJali: false };
    case 'Office Table / Counter': return { lengthFt: 5, widthFt: 2.5, heightFt: 2.6, shutters: 2, profile: 'Kitchen 45mm', hasJali: false };
    case 'Mosquito Jali Door / Window': return { lengthFt: 3.5, widthFt: 0.35, heightFt: 7, shutters: 1, profile: 'Casement 38mm', hasJali: true };
    case 'Skylight / Roof Window': return { lengthFt: 8, widthFt: 5, heightFt: 3, shutters: 3, profile: 'Curtain Wall 150mm', hasJali: false };
    case 'Aluminium Bed / Charpai Frame': return { lengthFt: 6, widthFt: 6.5, heightFt: 3.2, shutters: 1, profile: 'Door 3"/4"', hasJali: false };
    case 'Washing Area / Laundry Cabinet': return { lengthFt: 6, widthFt: 2, heightFt: 7, shutters: 3, profile: 'Kitchen 45mm', hasJali: false };
    default: return { lengthFt: 5, widthFt: 0.4, heightFt: 4, shutters: 2, profile: '3" Sliding', hasJali: true };
  }
}

export const PROFILE_SPECS: Record<string, ProfileSpec> = {
  '3" Sliding': { id: '3" Sliding', label: '3" Sliding (76mm)', frameThicknessIn: 1.5, jointCuttingIn: 0.25, overlapIn: 1.0, defaultRatePerFt: 220 },
  '4" Sliding': { id: '4" Sliding', label: '4" Sliding (100mm)', frameThicknessIn: 2.0, jointCuttingIn: 0.25, overlapIn: 1.25, defaultRatePerFt: 280 },
  'Casement 38mm': { id: 'Casement 38mm', label: 'Casement 38mm', frameThicknessIn: 1.5, jointCuttingIn: 0.25, overlapIn: 0.5, defaultRatePerFt: 240 },
  'Kitchen 45mm': { id: 'Kitchen 45mm', label: 'Kitchen 45mm', frameThicknessIn: 1.75, jointCuttingIn: 0.25, overlapIn: 0.25, defaultRatePerFt: 260 },
  'Door 3"/4"': { id: 'Door 3"/4"', label: 'Door 3" / 4" Heavy', frameThicknessIn: 2.5, jointCuttingIn: 0.25, overlapIn: 0.75, defaultRatePerFt: 340 },
  'Curtain Wall 150mm': { id: 'Curtain Wall 150mm', label: 'Curtain Wall Heavy (150mm)', frameThicknessIn: 2.25, jointCuttingIn: 0.25, overlapIn: 0.5, defaultRatePerFt: 420 },
  'Railing 50mm': { id: 'Railing 50mm', label: 'Railing Pipe (50mm)', frameThicknessIn: 2.0, jointCuttingIn: 0.25, overlapIn: 0.25, defaultRatePerFt: 290 },
  'Ladder Heavy': { id: 'Ladder Heavy', label: 'Ladder Box Section', frameThicknessIn: 2.0, jointCuttingIn: 0.25, overlapIn: 0.25, defaultRatePerFt: 310 }
};

export const GLASS_OPTIONS: Record<string, { label: string; color: number; opacity: number; roughness: number; metalness: number; defaultRatePerSqFt: number }> = {
  'Clear': { label: 'Clear', color: 0xcbeeff, opacity: 0.30, roughness: 0.05, metalness: 0.14, defaultRatePerSqFt: 160 },
  'Bronze': { label: 'Bronze', color: 0x8b6239, opacity: 0.44, roughness: 0.07, metalness: 0.22, defaultRatePerSqFt: 195 },
  'Black': { label: 'Black', color: 0x161b22, opacity: 0.62, roughness: 0.06, metalness: 0.28, defaultRatePerSqFt: 215 },
  'Blue': { label: 'Blue', color: 0x3b82c4, opacity: 0.44, roughness: 0.06, metalness: 0.22, defaultRatePerSqFt: 210 },
  'Frosted': { label: 'Frosted', color: 0xe6eff5, opacity: 0.76, roughness: 0.62, metalness: 0.04, defaultRatePerSqFt: 220 },
  'Mirror': { label: 'Mirror', color: 0xe1e8ef, opacity: 1.0, roughness: 0.03, metalness: 0.96, defaultRatePerSqFt: 250 },
  'Green': { label: 'Green', color: 0x2f8f76, opacity: 0.44, roughness: 0.07, metalness: 0.20, defaultRatePerSqFt: 205 },
  // Legacy aliases for saved designs
  '5mm Clear': { label: '5mm Clear', color: 0xcbeeff, opacity: 0.32, roughness: 0.06, metalness: 0.14, defaultRatePerSqFt: 160 },
  '5mm Bronze': { label: '5mm Bronze', color: 0x8b6239, opacity: 0.46, roughness: 0.08, metalness: 0.20, defaultRatePerSqFt: 195 },
  '8mm': { label: '8mm Clear Heavy', color: 0x86c5da, opacity: 0.38, roughness: 0.05, metalness: 0.18, defaultRatePerSqFt: 260 }
};

export const COLOUR_FINISHES: Record<string, { label: string; hex: number; secondaryHex: number; swatch: string; metalness: number; roughness: number; woodGrain?: boolean }> = Object.fromEntries(
  KITCHEN_COLOURS.map(c => [
    c.id,
    { label: c.label, hex: c.hex, secondaryHex: c.secondaryHex, swatch: c.swatch, metalness: c.metalness, roughness: c.roughness, woodGrain: c.woodGrain }
  ])
);

export interface DesignRates {
  aluminiumPerFt: number;
  glassPerSqFt: number;
  lock: number;
  handle: number;
  hinges: number;
  roller: number;
  rubberPerFt: number;
  screwPerPc: number;
  siliconPerTube: number;
  jaliPerSqFt: number;
  labour: number;
  profitPercent: number;
}

export type QualityMode = 'low' | 'medium' | 'ultra';

export interface DesignInput {
  workType: WorkType;
  customerName: string;
  lengthFt: number;
  lengthIn: number;
  widthFt: number;
  widthIn: number;
  heightFt: number;
  heightIn: number;
  shutters: number;
  shelves?: number;
  drawers?: number;
  hasJali?: boolean;
  hasSink?: boolean;
  profile: string;
  glass: string;
  colour: string;
  rates?: Partial<DesignRates>;
  // Full Dynamic Kitchen Extensions (optional so old saved designs still work)
  kitchenShape?: KitchenShape;
  kitchenPresetId?: string;
  kitchenDesignOptions?: KitchenDesignPreset[];
  activeDesignIndex?: number;
  kitchenModules?: KitchenModule[];
  selectedModuleId?: string;
  kitchenIncludeOpenShelves?: boolean;
  kitchenOpenModuleIds?: string[];
  qualityMode?: QualityMode;
  // 120+ Catalog Design Style Overrides (optional, safe for old saved designs)
  designNumber?: number;
  handleStyle?: string;
  handleColorHex?: number;
  ledStyle?: string;
  shutterStyle?: string;
  countertopHex?: number;
  renderStyle?: '3d' | 'photo';
  onSelectModule?: (moduleId: string, isOpen: boolean) => void;
}

export interface CuttingRow {
  moduleId?: string;
  moduleLabel?: string;
  partName: string;
  qty: number;
  cuttingLengthIn: number;
  cuttingWidthIn: number;
  cuttingLengthLabel: string;
  cuttingWidthLabel: string;
  profileName: string;
  linearFeetTotal: number;
  formulaNote: string;
  isWastage?: boolean;
}

export interface MaterialItem {
  name: string;
  unit: string;
  qty: number;
  rateKey: keyof DesignRates;
  rate: number;
  amount: number;
}

export interface DesignCalculation {
  totalLengthIn: number;
  totalWidthIn: number;
  totalHeightIn: number;
  lengthDisplay: string;
  widthDisplay: string;
  heightDisplay: string;
  shutters: number;
  frameThicknessIn: number;
  jointCuttingIn: number;
  overlapIn: number;
  topFrameIn: number;
  bottomFrameIn: number;
  verticalSideIn: number;
  shutterWidthIn: number;
  shutterHeightIn: number;
  glassWidthIn: number;
  glassHeightIn: number;
  cuttingList: CuttingRow[];
  totalAluminiumFtNet: number;
  wastageAluminiumFt: number;
  totalAluminiumFtGross: number;
  totalGlassSqFt: number;
  totalJaliSqFt: number;
  moduleCount?: number;
  countertopSqFt?: number;
  materials: MaterialItem[];
  materialCost: number;
  labourCost: number;
  subTotal: number;
  profitAmount: number;
  totalPrice: number;
  rates: DesignRates;
}

export function fmtIn(inches: number): string {
  const val = Math.max(0, Number(inches) || 0);
  return `${val.toFixed(2)}"`;
}

export function fmtFtIn(totalInches: number): string {
  const safe = Math.max(0, Number(totalInches) || 0);
  const ft = Math.floor(safe / 12);
  const remIn = safe - ft * 12;
  const roundedIn = Math.round(remIn * 100) / 100;
  return `${ft}' ${roundedIn}"`;
}

export function getDefaultRates(profile: string, glass: string): DesignRates {
  const p = PROFILE_SPECS[profile] || PROFILE_SPECS['Kitchen 45mm'];
  const g = GLASS_OPTIONS[glass] || GLASS_OPTIONS['5mm Clear'];
  return {
    aluminiumPerFt: p.defaultRatePerFt,
    glassPerSqFt: g.defaultRatePerSqFt,
    lock: 450,
    handle: 250,
    hinges: 120,
    roller: 450, // per pair for kitchen drawer channels or sliding wheel
    rubberPerFt: 18,
    screwPerPc: 5,
    siliconPerTube: 650,
    jaliPerSqFt: 95,
    labour: 8500,
    profitPercent: 20
  };
}

function getEffectiveKitchenModules(input: DesignInput): KitchenModule[] {
  const totalL = Math.max(60, (Number(input.lengthFt) || 0) * 12 + (Number(input.lengthIn) || 0));
  const totalW = Math.max(48, (Number(input.widthFt) || 0) * 12 + (Number(input.widthIn) || 0));
  const totalH = Math.max(72, (Number(input.heightFt) || 0) * 12 + (Number(input.heightIn) || 0));
  if (Array.isArray(input.kitchenModules) && input.kitchenModules.length > 0) {
    return input.kitchenModules;
  }
  const preset = findPreset(input.kitchenPresetId);
  return generateKitchenLayout({
    shape: input.kitchenShape || 'L-Shape',
    lengthIn: totalL,
    widthIn: totalW,
    heightIn: totalH,
    preset,
    includeOpenShelves: input.kitchenIncludeOpenShelves
  });
}

function calculateFullKitchen(input: DesignInput): DesignCalculation {
  const spec = PROFILE_SPECS[input.profile] || PROFILE_SPECS['Kitchen 45mm'];
  const totalLengthIn = Math.max(60, (Number(input.lengthFt) || 0) * 12 + (Number(input.lengthIn) || 0));
  const totalWidthIn = Math.max(48, (Number(input.widthFt) || 0) * 12 + (Number(input.widthIn) || 0));
  const totalHeightIn = Math.max(72, (Number(input.heightFt) || 0) * 12 + (Number(input.heightIn) || 0));

  const modules = getEffectiveKitchenModules(input);
  const frameThick = spec.frameThicknessIn;
  const jointCutting = spec.jointCuttingIn;
  const overlap = spec.overlapIn;

  const cuttingList: CuttingRow[] = [];
  let handleQty = 0;
  let hingesQty = 0;
  let rollerPairs = 0;
  let lockQty = 0;
  let totalGlassSqFtNet = 0;
  let totalRubberFt = 0;
  let countertopSqFt = 0;
  let totalShutters = 0;

  modules.forEach((mod, idx) => {
    const tag = `${mod.wall[0].toUpperCase()}${idx + 1} ${mod.label}`;
    if (mod.type === 'fridge') {
      // Only alcove top frame + side dividers if surrounded by aluminium
      cuttingList.push({
        moduleId: mod.id,
        moduleLabel: tag,
        partName: `${tag} — Alcove Frame`,
        qty: 2,
        cuttingLengthIn: mod.heightIn,
        cuttingWidthIn: frameThick,
        cuttingLengthLabel: fmtIn(mod.heightIn),
        cuttingWidthLabel: fmtIn(frameThick),
        profileName: spec.label,
        linearFeetTotal: (mod.heightIn * 2 + mod.widthIn) / 12,
        formulaNote: `2×H (${mod.heightIn}") + W (${mod.widthIn}")`
      });
      return;
    }

    if (mod.type === 'chimney') {
      // Chimney box fascia trim only
      cuttingList.push({
        moduleId: mod.id,
        moduleLabel: tag,
        partName: `${tag} — Hood Surround Trim`,
        qty: 1,
        cuttingLengthIn: mod.widthIn,
        cuttingWidthIn: 2.0,
        cuttingLengthLabel: fmtIn(mod.widthIn),
        cuttingWidthLabel: fmtIn(2.0),
        profileName: 'Hood Trim',
        linearFeetTotal: (mod.widthIn + mod.heightIn * 2) / 12,
        formulaNote: `W + 2×H clearance trim`
      });
      return;
    }

    if (mod.zone === 'base') {
      countertopSqFt += ((mod.widthIn * (mod.depthIn + 1.5)) / 144);
    }

    const innerW = Math.max(4, mod.widthIn - jointCutting);
    const innerH = Math.max(6, mod.heightIn - frameThick);
    // 1) Carcass Frame (Top/Bot Rails + 4 Vertical Corner Posts)
    const carcassFt = ((innerW * 4) + (innerH * 4)) / 12;
    cuttingList.push({
      moduleId: mod.id,
      moduleLabel: tag,
      partName: `${tag} — Carcass Frame`,
      qty: 8,
      cuttingLengthIn: innerW,
      cuttingWidthIn: mod.depthIn,
      cuttingLengthLabel: `${fmtIn(innerW)}×${fmtIn(innerH)}`,
      cuttingWidthLabel: fmtIn(mod.depthIn),
      profileName: spec.label,
      linearFeetTotal: carcassFt,
      formulaNote: `4×(${mod.widthIn.toFixed(1)}"-${jointCutting}") + 4×(${mod.heightIn.toFixed(1)}"-${frameThick}")`
    });

    // 2) Internal Shelves
    if (mod.shelves > 0) {
      const shelfLen = Math.max(4, mod.widthIn - frameThick * 2);
      cuttingList.push({
        moduleId: mod.id,
        moduleLabel: tag,
        partName: `${tag} — Shelves`,
        qty: mod.shelves,
        cuttingLengthIn: shelfLen,
        cuttingWidthIn: Math.max(6, mod.depthIn - 1.5),
        cuttingLengthLabel: fmtIn(shelfLen),
        cuttingWidthLabel: fmtIn(Math.max(6, mod.depthIn - 1.5)),
        profileName: 'Cabinet Channel',
        linearFeetTotal: (shelfLen * 2 * mod.shelves) / 12,
        formulaNote: `${mod.shelves}×(${mod.widthIn.toFixed(1)}" - 2×${frameThick}")`
      });
    }

    // 3) Drawers
    if (mod.drawers > 0) {
      const drwW = Math.max(6, mod.widthIn - frameThick * 2 - overlap);
      const drwH = Math.max(5, Math.min(10, (mod.heightIn - frameThick * 2) / mod.drawers - 0.5));
      const drwPerimFt = (((drwW + drwH) * 2) + (mod.depthIn - 2) * 2) * mod.drawers / 12;
      cuttingList.push({
        moduleId: mod.id,
        moduleLabel: tag,
        partName: `${tag} — Drawer Boxes`,
        qty: mod.drawers,
        cuttingLengthIn: drwW,
        cuttingWidthIn: drwH,
        cuttingLengthLabel: fmtIn(drwW),
        cuttingWidthLabel: fmtIn(drwH),
        profileName: 'Drawer Profile',
        linearFeetTotal: drwPerimFt,
        formulaNote: `${mod.drawers}×(${fmtIn(drwW)}×${fmtIn(drwH)} + side runners)`
      });
      handleQty += mod.drawers;
      rollerPairs += mod.drawers;
      lockQty += mod.type === 'drawer_stack' ? 1 : 0;
    }

    // 4) Shutters / Lift-up Glass Doors
    if (mod.shutters > 0) {
      const shW = Math.max(4, (mod.widthIn / mod.shutters) - overlap);
      const shH = Math.max(6, mod.heightIn - frameThick * 2);
      const shFt = ((shW + shH) * 2 * mod.shutters) / 12;
      cuttingList.push({
        moduleId: mod.id,
        moduleLabel: tag,
        partName: `${tag} — ${mod.hasGlass ? 'Glass Shutter Frame' : 'Plain Shutter Frame'}`,
        qty: mod.shutters,
        cuttingLengthIn: shW,
        cuttingWidthIn: shH,
        cuttingLengthLabel: fmtIn(shW),
        cuttingWidthLabel: fmtIn(shH),
        profileName: `${spec.id} Shutter`,
        linearFeetTotal: shFt,
        formulaNote: `(${mod.widthIn.toFixed(1)}"/${mod.shutters})-${overlap}" × ${mod.heightIn.toFixed(1)}"-2×${frameThick}"`
      });
      totalShutters += mod.shutters;
      handleQty += mod.shutters;
      hingesQty += mod.shutters * (mod.heightIn >= 50 ? 3 : 2);
      if (mod.type === 'tall_unit' || mod.type === 'sink') lockQty += 1;

      if (mod.hasGlass || mod.type === 'glass_upper') {
        const gW = Math.max(2, shW - frameThick * 2);
        const gH = Math.max(2, shH - frameThick * 2);
        const gSq = ((gW * gH) / 144) * mod.shutters;
        totalGlassSqFtNet += gSq;
        totalRubberFt += Math.ceil(((gW + gH) * 2 * mod.shutters) / 12);
        cuttingList.push({
          moduleId: mod.id,
          moduleLabel: tag,
          partName: `${tag} — Glass (${input.glass})`,
          qty: mod.shutters,
          cuttingLengthIn: gW,
          cuttingWidthIn: gH,
          cuttingLengthLabel: fmtIn(gW),
          cuttingWidthLabel: fmtIn(gH),
          profileName: input.glass,
          linearFeetTotal: 0,
          formulaNote: `Shutter - (2×${frameThick}")`
        });
      }
    }
  });

  const totalAluminiumFtNet = cuttingList.reduce((s, r) => s + r.linearFeetTotal, 0);
  const wastageAluminiumFt = totalAluminiumFtNet * 0.05;
  const totalAluminiumFtGross = totalAluminiumFtNet + wastageAluminiumFt;
  const totalGlassSqFt = totalGlassSqFtNet > 0 ? totalGlassSqFtNet * 1.05 : 0;

  cuttingList.push({
    partName: '5% Wastage Allowance (Full Kitchen)',
    qty: 1,
    cuttingLengthIn: wastageAluminiumFt * 12,
    cuttingWidthIn: 0,
    cuttingLengthLabel: `${wastageAluminiumFt.toFixed(2)} ft`,
    cuttingWidthLabel: '5%',
    profileName: 'All Aluminium',
    linearFeetTotal: wastageAluminiumFt,
    formulaNote: `${totalAluminiumFtNet.toFixed(2)} ft × 5%`,
    isWastage: true
  });

  const screwQty = Math.ceil(totalAluminiumFtGross * 2.5 + modules.length * 8);
  const siliconTubes = Math.max(2, Math.ceil(modules.length / 3));

  const defaults = getDefaultRates(input.profile, input.glass);
  const rates: DesignRates = {
    aluminiumPerFt: Number(input.rates?.aluminiumPerFt ?? defaults.aluminiumPerFt),
    glassPerSqFt: Number(input.rates?.glassPerSqFt ?? defaults.glassPerSqFt),
    lock: Number(input.rates?.lock ?? defaults.lock),
    handle: Number(input.rates?.handle ?? defaults.handle),
    hinges: Number(input.rates?.hinges ?? defaults.hinges),
    roller: Number(input.rates?.roller ?? defaults.roller),
    rubberPerFt: Number(input.rates?.rubberPerFt ?? defaults.rubberPerFt),
    screwPerPc: Number(input.rates?.screwPerPc ?? defaults.screwPerPc),
    siliconPerTube: Number(input.rates?.siliconPerTube ?? defaults.siliconPerTube),
    jaliPerSqFt: Number(input.rates?.jaliPerSqFt ?? defaults.jaliPerSqFt),
    labour: Number(input.rates?.labour ?? defaults.labour),
    profitPercent: Number(input.rates?.profitPercent ?? defaults.profitPercent)
  };

  const materials: MaterialItem[] = [
    { name: `Aluminium (${spec.id}) + 5% Wastage`, unit: 'ft', qty: Number(totalAluminiumFtGross.toFixed(2)), rateKey: 'aluminiumPerFt', rate: rates.aluminiumPerFt, amount: Math.round(totalAluminiumFtGross * rates.aluminiumPerFt) },
    { name: `Glass (${input.glass}) + 5%`, unit: 'sq.ft', qty: Number(totalGlassSqFt.toFixed(2)), rateKey: 'glassPerSqFt', rate: rates.glassPerSqFt, amount: Math.round(totalGlassSqFt * rates.glassPerSqFt) },
    { name: 'Handles (Doors + Drawers)', unit: 'pcs', qty: handleQty, rateKey: 'handle', rate: rates.handle, amount: Math.round(handleQty * rates.handle) },
    { name: 'Soft-Close Hinges / Lift Struts', unit: 'pcs', qty: hingesQty, rateKey: 'hinges', rate: rates.hinges, amount: Math.round(hingesQty * rates.hinges) },
    { name: 'Drawer Channels / Rollers', unit: 'pair', qty: rollerPairs, rateKey: 'roller', rate: rates.roller, amount: Math.round(rollerPairs * rates.roller) },
    { name: 'Locks', unit: 'pcs', qty: lockQty, rateKey: 'lock', rate: rates.lock, amount: Math.round(lockQty * rates.lock) },
    { name: 'Rubber Gasket', unit: 'ft', qty: totalRubberFt, rateKey: 'rubberPerFt', rate: rates.rubberPerFt, amount: Math.round(totalRubberFt * rates.rubberPerFt) },
    { name: 'Screw & Rivet', unit: 'pcs', qty: screwQty, rateKey: 'screwPerPc', rate: rates.screwPerPc, amount: Math.round(screwQty * rates.screwPerPc) },
    { name: 'Silicon Sealant', unit: 'tube', qty: siliconTubes, rateKey: 'siliconPerTube', rate: rates.siliconPerTube, amount: Math.round(siliconTubes * rates.siliconPerTube) }
  ];

  const materialCost = materials.reduce((s, m) => s + m.amount, 0);
  const labourCost = Math.max(0, Math.round(rates.labour));
  const subTotal = materialCost + labourCost;
  const profitAmount = Math.round(subTotal * (Math.max(0, rates.profitPercent) / 100));
  const totalPrice = subTotal + profitAmount;

  return {
    totalLengthIn,
    totalWidthIn,
    totalHeightIn,
    lengthDisplay: fmtFtIn(totalLengthIn),
    widthDisplay: fmtFtIn(totalWidthIn),
    heightDisplay: fmtFtIn(totalHeightIn),
    shutters: Math.max(1, totalShutters),
    frameThicknessIn: frameThick,
    jointCuttingIn: jointCutting,
    overlapIn: overlap,
    topFrameIn: totalLengthIn - jointCutting,
    bottomFrameIn: totalLengthIn - jointCutting,
    verticalSideIn: totalHeightIn - frameThick,
    shutterWidthIn: 18,
    shutterHeightIn: 30,
    glassWidthIn: Math.max(4, 18 - frameThick * 2),
    glassHeightIn: Math.max(4, 24 - frameThick * 2),
    cuttingList,
    totalAluminiumFtNet: Number(totalAluminiumFtNet.toFixed(2)),
    wastageAluminiumFt: Number(wastageAluminiumFt.toFixed(2)),
    totalAluminiumFtGross: Number(totalAluminiumFtGross.toFixed(2)),
    totalGlassSqFt: Number(totalGlassSqFt.toFixed(2)),
    totalJaliSqFt: 0,
    moduleCount: modules.length,
    countertopSqFt: Number(countertopSqFt.toFixed(2)),
    materials,
    materialCost,
    labourCost,
    subTotal,
    profitAmount,
    totalPrice,
    rates
  };
}

export function calculateDesign(input: DesignInput): DesignCalculation {
  if (input.workType === 'Kitchen Cabinet') {
    return calculateFullKitchen(input);
  }
  const spec = PROFILE_SPECS[input.profile] || PROFILE_SPECS['3" Sliding'];
  const rawWt = input.workType === 'Ventilation' ? 'Ventilation / Ventilator' : input.workType;
  const workType: WorkType = WORK_TYPES.includes(rawWt as WorkType) ? (rawWt as WorkType) : 'Sliding Window';

  const totalLengthIn = Math.max(12, (Number(input.lengthFt) || 0) * 12 + (Number(input.lengthIn) || 0));
  const totalWidthIn = Math.max(2, (Number(input.widthFt) || 0) * 12 + (Number(input.widthIn) || 0));
  const totalHeightIn = Math.max(12, (Number(input.heightFt) || 0) * 12 + (Number(input.heightIn) || 0));

  const shutters = Math.max(1, Math.min(8, Math.round(Number(input.shutters) || 2)));
  const shelves = Math.max(0, Math.min(8, Math.round(Number(input.shelves ?? (workType === 'Aluminium Wardrobe' || workType === 'Showcase / Display Rack' ? 4 : 0)))));
  const drawers = Math.max(0, Math.min(8, Math.round(Number(input.drawers ?? (workType === 'Aluminium Wardrobe' || workType === 'LED Mirror / Dressing Table' || workType === 'Office Table / Counter' ? 2 : 0)))));
  const hasJali = input.hasJali !== undefined ? Boolean(input.hasJali) : (workType === 'Sliding Window' || workType === 'Sliding Door' || workType === 'Ventilation / Ventilator' || workType === 'Mosquito Jali Door / Window');

  const jointCutting = spec.jointCuttingIn;
  const frameThick = spec.frameThicknessIn;
  const overlap = spec.overlapIn;

  const topFrameIn = Math.max(1, totalLengthIn - jointCutting);
  const bottomFrameIn = Math.max(1, totalLengthIn - jointCutting);
  const verticalSideIn = Math.max(1, totalHeightIn - frameThick);
  const shutterWidthIn = Math.max(1, (totalLengthIn / shutters) - overlap);
  const shutterHeightIn = Math.max(1, totalHeightIn - (frameThick * 2));
  const glassWidthIn = Math.max(1, shutterWidthIn - (frameThick * 2));
  const glassHeightIn = Math.max(1, shutterHeightIn - (frameThick * 2));

  const cuttingList: CuttingRow[] = [];
  let customGlassSqFt: number | null = null;
  let customJaliSqFt: number | null = null;
  let lockQty = 1;
  let handleQty = shutters;
  let hingesQty = 0;
  let rollerQty = 0;
  let extraRubberFt = 0;
  let labourDefault = 3500;

  if (workType === 'Aluminium Ladder / Seeri') {
    const steps = Math.max(4, Math.min(12, Math.round(totalHeightIn / 12)));
    const railLen = totalHeightIn * 1.03;
    const stepW = Math.max(14, Math.min(28, totalLengthIn));
    cuttingList.push(
      { partName: 'Front Climbing Side Rails', qty: 2, cuttingLengthIn: railLen, cuttingWidthIn: 2.5, cuttingLengthLabel: fmtIn(railLen), cuttingWidthLabel: '2.50"', profileName: spec.label, linearFeetTotal: (railLen * 2) / 12, formulaNote: 'Height × 1.03 slope' },
      { partName: 'Rear Support Legs', qty: 2, cuttingLengthIn: railLen - 4, cuttingWidthIn: 2.0, cuttingLengthLabel: fmtIn(railLen - 4), cuttingWidthLabel: '2.00"', profileName: spec.label, linearFeetTotal: ((railLen - 4) * 2) / 12, formulaNote: 'Front Rail - 4"' },
      { partName: 'Ribbed Non-Slip Steps', qty: steps, cuttingLengthIn: stepW, cuttingWidthIn: 3.5, cuttingLengthLabel: fmtIn(stepW), cuttingWidthLabel: '3.50"', profileName: 'Step Channel', linearFeetTotal: (stepW * steps) / 12, formulaNote: `1 step per 12" (${steps} steps)` },
      { partName: 'Rear Brace Bars', qty: Math.max(2, Math.floor(steps / 2)), cuttingLengthIn: stepW, cuttingWidthIn: 1.25, cuttingLengthLabel: fmtIn(stepW), cuttingWidthLabel: '1.25"', profileName: 'Brace Tube', linearFeetTotal: (stepW * Math.max(2, Math.floor(steps / 2))) / 12, formulaNote: 'Cross stability braces' },
      { partName: 'Top Platform Cap Frame', qty: 1, cuttingLengthIn: stepW + 2, cuttingWidthIn: 10, cuttingLengthLabel: fmtIn(stepW + 2), cuttingWidthLabel: '10.00"', profileName: 'Top Cap', linearFeetTotal: (stepW + 2) / 12, formulaNote: 'Step W + 2"' }
    );
    customGlassSqFt = 0; customJaliSqFt = 0; lockQty = 0; handleQty = 2; hingesQty = 2; rollerQty = 0; labourDefault = 2500;
  } else if (workType === 'Aluminium Railing / Grill') {
    const posts = Math.max(3, Math.min(8, shutters + 1));
    const bays = posts - 1;
    const bayW = totalLengthIn / bays;
    cuttingList.push(
      { partName: 'Top Handrail Pipe', qty: 1, cuttingLengthIn: totalLengthIn, cuttingWidthIn: 2.5, cuttingLengthLabel: fmtIn(totalLengthIn), cuttingWidthLabel: '2.50"', profileName: spec.label, linearFeetTotal: totalLengthIn / 12, formulaNote: 'Full Length' },
      { partName: 'Bottom Shoe Rail', qty: 1, cuttingLengthIn: totalLengthIn, cuttingWidthIn: 1.75, cuttingLengthLabel: fmtIn(totalLengthIn), cuttingWidthLabel: '1.75"', profileName: spec.label, linearFeetTotal: totalLengthIn / 12, formulaNote: 'Full Length' },
      { partName: 'Vertical Square Posts', qty: posts, cuttingLengthIn: totalHeightIn, cuttingWidthIn: 2.0, cuttingLengthLabel: fmtIn(totalHeightIn), cuttingWidthLabel: '2.00"', profileName: 'Post 50mm', linearFeetTotal: (totalHeightIn * posts) / 12, formulaNote: `${posts} posts @ full height` },
      { partName: 'Mid Grill Safety Pipe', qty: bays, cuttingLengthIn: bayW - 2, cuttingWidthIn: 1.25, cuttingLengthLabel: fmtIn(bayW - 2), cuttingWidthLabel: '1.25"', profileName: 'Grill Tube', linearFeetTotal: ((bayW - 2) * bays) / 12, formulaNote: 'Bay W - Post 2"' },
      { partName: 'Gate Frame Stile/Rail', qty: 1, cuttingLengthIn: (bayW + totalHeightIn) * 2, cuttingWidthIn: 1.75, cuttingLengthLabel: fmtIn((bayW + totalHeightIn) * 2), cuttingWidthLabel: '1.75"', profileName: 'Gate Frame', linearFeetTotal: ((bayW + totalHeightIn) * 2) / 12, formulaNote: '1 Gate perimeter' }
    );
    customGlassSqFt = ((bayW - 2.5) * (totalHeightIn - 6) / 144) * bays * 1.05;
    lockQty = 1; handleQty = 1; hingesQty = 2; rollerQty = 0; labourDefault = 4500;
  } else if (workType === 'Aluminium Bed / Charpai Frame') {
    const legH = 18;
    const headH = 42;
    const bedL = Math.max(66, totalWidthIn);
    const slats = Math.max(6, Math.round(bedL / 9));
    cuttingList.push(
      { partName: 'Headboard Corner Legs', qty: 2, cuttingLengthIn: headH, cuttingWidthIn: 3.0, cuttingLengthLabel: fmtIn(headH), cuttingWidthLabel: '3.00"', profileName: spec.label, linearFeetTotal: (headH * 2) / 12, formulaNote: '42" headboard height' },
      { partName: 'Footboard Corner Legs', qty: 2, cuttingLengthIn: legH + 4, cuttingWidthIn: 3.0, cuttingLengthLabel: fmtIn(legH + 4), cuttingWidthLabel: '3.00"', profileName: spec.label, linearFeetTotal: ((legH + 4) * 2) / 12, formulaNote: '22" footboard height' },
      { partName: 'Side Heavy Channel Rails', qty: 2, cuttingLengthIn: bedL, cuttingWidthIn: 4.0, cuttingLengthLabel: fmtIn(bedL), cuttingWidthLabel: '4.00"', profileName: 'Bed Rail', linearFeetTotal: (bedL * 2) / 12, formulaNote: 'Bed Length' },
      { partName: 'Head & Foot Cross Rails', qty: 3, cuttingLengthIn: totalLengthIn, cuttingWidthIn: 3.0, cuttingLengthLabel: fmtIn(totalLengthIn), cuttingWidthLabel: '3.00"', profileName: 'Bed Rail', linearFeetTotal: (totalLengthIn * 3) / 12, formulaNote: 'Bed Width × 3' },
      { partName: 'Headboard Vertical Bars', qty: 5, cuttingLengthIn: headH - legH, cuttingWidthIn: 1.5, cuttingLengthLabel: fmtIn(headH - legH), cuttingWidthLabel: '1.50"', profileName: 'Design Bar', linearFeetTotal: ((headH - legH) * 5) / 12, formulaNote: 'Decorative bars' },
      { partName: 'Support Slat Cross Bars', qty: slats, cuttingLengthIn: totalLengthIn - 3, cuttingWidthIn: 2.0, cuttingLengthLabel: fmtIn(totalLengthIn - 3), cuttingWidthLabel: '2.00"', profileName: 'Slat Channel', linearFeetTotal: ((totalLengthIn - 3) * slats) / 12, formulaNote: 'Support slats @ 9"' }
    );
    customGlassSqFt = 0; customJaliSqFt = 0; lockQty = 0; handleQty = 2; hingesQty = 2; rollerQty = 0; labourDefault = 6000;
  } else if (workType === 'Skylight / Roof Window') {
    const spanD = Math.max(36, totalWidthIn);
    const rise = Math.max(12, totalLengthIn * 0.25);
    const rafterLen = Math.hypot(spanD / 2, rise);
    const cols = Math.max(2, Math.min(6, shutters + 1));
    cuttingList.push(
      { partName: 'Curb Base Perimeter Frame', qty: 1, cuttingLengthIn: (totalLengthIn + spanD) * 2, cuttingWidthIn: 3.0, cuttingLengthLabel: fmtIn((totalLengthIn + spanD) * 2), cuttingWidthLabel: '3.00"', profileName: spec.label, linearFeetTotal: ((totalLengthIn + spanD) * 2) / 12, formulaNote: '(L + W) × 2' },
      { partName: 'Ridge Center Beam', qty: 1, cuttingLengthIn: totalLengthIn, cuttingWidthIn: 3.0, cuttingLengthLabel: fmtIn(totalLengthIn), cuttingWidthLabel: '3.00"', profileName: 'Ridge Beam', linearFeetTotal: totalLengthIn / 12, formulaNote: 'Full skylight length' },
      { partName: 'Sloped Rafter Bars', qty: (cols + 1) * 2, cuttingLengthIn: rafterLen, cuttingWidthIn: 2.25, cuttingLengthLabel: fmtIn(rafterLen), cuttingWidthLabel: '2.25"', profileName: spec.label, linearFeetTotal: (rafterLen * (cols + 1) * 2) / 12, formulaNote: '√((W/2)² + rise²)' },
      { partName: 'Vent Sash Tilt Frame', qty: 1, cuttingLengthIn: (totalLengthIn / cols + rafterLen) * 2, cuttingWidthIn: 1.75, cuttingLengthLabel: fmtIn((totalLengthIn / cols + rafterLen) * 2), cuttingWidthLabel: '1.75"', profileName: 'Vent Sash', linearFeetTotal: ((totalLengthIn / cols + rafterLen) * 2) / 12, formulaNote: '1 operable roof vent' }
    );
    customGlassSqFt = ((totalLengthIn * rafterLen * 2) / 144) * 1.08;
    lockQty = 1; handleQty = 1; hingesQty = 2; rollerQty = 0; labourDefault = 9500;
  } else if (workType === 'Curtain Wall / Glass Front') {
    const cols = Math.max(3, Math.min(8, shutters + 1));
    const rows = Math.max(3, Math.min(6, Math.round(totalHeightIn / 34)));
    cuttingList.push(
      { partName: 'Vertical Curtain Mullions', qty: cols + 1, cuttingLengthIn: totalHeightIn, cuttingWidthIn: 2.5, cuttingLengthLabel: fmtIn(totalHeightIn), cuttingWidthLabel: '2.50"', profileName: spec.label, linearFeetTotal: (totalHeightIn * (cols + 1)) / 12, formulaNote: `${cols + 1} mullions @ full H` },
      { partName: 'Horizontal Transoms', qty: rows + 1, cuttingLengthIn: totalLengthIn, cuttingWidthIn: 2.25, cuttingLengthLabel: fmtIn(totalLengthIn), cuttingWidthLabel: '2.25"', profileName: spec.label, linearFeetTotal: (totalLengthIn * (rows + 1)) / 12, formulaNote: `${rows + 1} transoms @ full L` },
      { partName: 'Operable Awning Vent Sash', qty: 2, cuttingLengthIn: ((totalLengthIn / cols) + (totalHeightIn / rows)) * 2, cuttingWidthIn: 1.75, cuttingLengthLabel: fmtIn(((totalLengthIn / cols) + (totalHeightIn / rows)) * 2), cuttingWidthLabel: '1.75"', profileName: 'Vent Frame', linearFeetTotal: (((totalLengthIn / cols) + (totalHeightIn / rows)) * 4) / 12, formulaNote: '2 tilt-open vent bays' }
    );
    customGlassSqFt = ((totalLengthIn * totalHeightIn) / 144) * 1.08;
    extraRubberFt = Math.ceil(((cols + 1) * totalHeightIn + (rows + 1) * totalLengthIn) * 2 / 12);
    lockQty = 2; handleQty = 2; hingesQty = 4; rollerQty = 0; labourDefault = 14000;
  } else if (workType === 'LED Mirror / Dressing Table') {
    const deskW = totalLengthIn;
    const deskD = Math.max(16, totalWidthIn);
    const mirW = Math.min(deskW * 0.62, 36);
    const mirH = Math.max(24, totalHeightIn * 0.5);
    cuttingList.push(
      { partName: 'Vanity Carcass Frame', qty: 1, cuttingLengthIn: (deskW + deskD) * 4, cuttingWidthIn: 1.75, cuttingLengthLabel: fmtIn((deskW + deskD) * 4), cuttingWidthLabel: '1.75"', profileName: spec.label, linearFeetTotal: ((deskW + deskD) * 4) / 12, formulaNote: 'Desk cabinet frame' },
      { partName: 'Mirror Frame Perimeter', qty: 1, cuttingLengthIn: (mirW + mirH) * 2, cuttingWidthIn: 1.5, cuttingLengthLabel: fmtIn((mirW + mirH) * 2), cuttingWidthLabel: '1.50"', profileName: 'Mirror Profile', linearFeetTotal: ((mirW + mirH) * 2) / 12, formulaNote: '(Mirror W + H) × 2' },
      { partName: 'Drawer Front Frames', qty: Math.max(2, shutters), cuttingLengthIn: (deskW / Math.max(2, shutters)) - 1, cuttingWidthIn: 7, cuttingLengthLabel: fmtIn((deskW / Math.max(2, shutters)) - 1), cuttingWidthLabel: '7.00"', profileName: 'Drawer Profile', linearFeetTotal: (((deskW / Math.max(2, shutters)) + 6) * 2 * Math.max(2, shutters)) / 12, formulaNote: 'Pull-out vanity drawers' },
      { partName: 'LED Aluminium Diffuser Channel', qty: 2, cuttingLengthIn: mirW + 2, cuttingWidthIn: 0.75, cuttingLengthLabel: fmtIn(mirW + 2), cuttingWidthLabel: '0.75"', profileName: 'LED Channel', linearFeetTotal: ((mirW + 2) * 2) / 12, formulaNote: 'Top & bottom backlight' }
    );
    customGlassSqFt = ((mirW * mirH) / 144) * 1.1;
    lockQty = 0; handleQty = Math.max(2, shutters) + 1; hingesQty = 2; rollerQty = Math.max(2, shutters); labourDefault = 6500;
  } else if (workType === 'Office Table / Counter') {
    const deskD = Math.max(24, totalWidthIn);
    const deskH = Math.min(42, Math.max(28, totalHeightIn));
    cuttingList.push(
      { partName: 'Leg Frame Side Loops', qty: 2, cuttingLengthIn: (deskD + deskH) * 2, cuttingWidthIn: 2.0, cuttingLengthLabel: fmtIn((deskD + deskH) * 2), cuttingWidthLabel: '2.00"', profileName: spec.label, linearFeetTotal: ((deskD + deskH) * 4) / 12, formulaNote: '2 leg frames' },
      { partName: 'Top Support Perimeter', qty: 1, cuttingLengthIn: (totalLengthIn + deskD) * 2, cuttingWidthIn: 2.0, cuttingLengthLabel: fmtIn((totalLengthIn + deskD) * 2), cuttingWidthLabel: '2.00"', profileName: spec.label, linearFeetTotal: ((totalLengthIn + deskD) * 2) / 12, formulaNote: 'Desk top frame' },
      { partName: 'Modesty Panel Frame', qty: 1, cuttingLengthIn: totalLengthIn * 2 + deskH, cuttingWidthIn: 1.5, cuttingLengthLabel: fmtIn(totalLengthIn * 2 + deskH), cuttingWidthLabel: '1.50"', profileName: 'Panel Frame', linearFeetTotal: (totalLengthIn * 2 + deskH) / 12, formulaNote: 'Front modesty frame' },
      { partName: 'Pedestal Drawer Frames', qty: 3, cuttingLengthIn: 18, cuttingWidthIn: 7, cuttingLengthLabel: '18.00"', cuttingWidthLabel: '7.00"', profileName: 'Drawer Profile', linearFeetTotal: ((18 + 7) * 2 * 3) / 12, formulaNote: '3 side pedestal drawers' }
    );
    customGlassSqFt = ((totalLengthIn * deskD) / 144) * 1.05;
    lockQty = 1; handleQty = 3; hingesQty = 0; rollerQty = 3; labourDefault = 5500;
  } else if (workType === 'Washing Area / Laundry Cabinet') {
    const cabD = Math.max(20, totalWidthIn);
    const upDoors = Math.max(2, shutters);
    cuttingList.push(
      { partName: 'Lower Sink Cabinet Frame', qty: 1, cuttingLengthIn: (totalLengthIn / 2 + 34) * 2, cuttingWidthIn: 1.75, cuttingLengthLabel: fmtIn((totalLengthIn / 2 + 34) * 2), cuttingWidthLabel: '1.75"', profileName: spec.label, linearFeetTotal: ((totalLengthIn / 2 + 34) * 2) / 12, formulaNote: 'Sink cabinet carcass' },
      { partName: 'Overhead Cabinet Frame', qty: 1, cuttingLengthIn: (totalLengthIn + 28) * 2, cuttingWidthIn: 1.75, cuttingLengthLabel: fmtIn((totalLengthIn + 28) * 2), cuttingWidthLabel: '1.75"', profileName: spec.label, linearFeetTotal: ((totalLengthIn + 28) * 2) / 12, formulaNote: 'Upper laundry storage' },
      { partName: 'Lower + Upper Doors', qty: upDoors + 2, cuttingLengthIn: 28, cuttingWidthIn: totalLengthIn / upDoors, cuttingLengthLabel: '28.00"', cuttingWidthLabel: fmtIn(totalLengthIn / upDoors), profileName: 'Cabinet Shutter', linearFeetTotal: ((28 + totalLengthIn / upDoors) * 2 * (upDoors + 2)) / 12, formulaNote: 'Door shutter frames' },
      { partName: 'Stainless Drying Rod', qty: 1, cuttingLengthIn: totalLengthIn / 2, cuttingWidthIn: 1.0, cuttingLengthLabel: fmtIn(totalLengthIn / 2), cuttingWidthLabel: '1.00"', profileName: 'SS Pipe', linearFeetTotal: (totalLengthIn / 2) / 12, formulaNote: 'Laundry hanging rail' }
    );
    customGlassSqFt = 0; customJaliSqFt = 0; lockQty = 0; handleQty = upDoors + 2; hingesQty = (upDoors + 2) * 2; rollerQty = 0; labourDefault = 7500;
  } else {
    // Standard Frame + Shutter family (Sliding Window, Casement Window, Fixed Window, Ventilator,
    // Sliding Door, Hinged Door, Folding Door, Bathroom Door, Wardrobe, Showcase, Partition, Shop Front, Mosquito Jali)
    cuttingList.push(
      { partName: 'Top Frame', qty: 1, cuttingLengthIn: topFrameIn, cuttingWidthIn: frameThick, cuttingLengthLabel: fmtIn(topFrameIn), cuttingWidthLabel: fmtIn(frameThick), profileName: spec.label, linearFeetTotal: topFrameIn / 12, formulaNote: `${totalLengthIn.toFixed(1)}" - ${jointCutting}"` },
      { partName: 'Bottom Frame', qty: 1, cuttingLengthIn: bottomFrameIn, cuttingWidthIn: frameThick, cuttingLengthLabel: fmtIn(bottomFrameIn), cuttingWidthLabel: fmtIn(frameThick), profileName: spec.label, linearFeetTotal: bottomFrameIn / 12, formulaNote: `${totalLengthIn.toFixed(1)}" - ${jointCutting}"` },
      { partName: 'Vertical Side Frame', qty: 2, cuttingLengthIn: verticalSideIn, cuttingWidthIn: frameThick, cuttingLengthLabel: fmtIn(verticalSideIn), cuttingWidthLabel: fmtIn(frameThick), profileName: spec.label, linearFeetTotal: (verticalSideIn * 2) / 12, formulaNote: `${totalHeightIn.toFixed(1)}" - ${frameThick}"` },
      { partName: 'Shutter Horizontal (Top & Bottom)', qty: shutters * 2, cuttingLengthIn: shutterWidthIn, cuttingWidthIn: frameThick, cuttingLengthLabel: fmtIn(shutterWidthIn), cuttingWidthLabel: fmtIn(frameThick), profileName: `${spec.id} Shutter`, linearFeetTotal: (shutterWidthIn * shutters * 2) / 12, formulaNote: `(${totalLengthIn.toFixed(1)}" / ${shutters}) - ${overlap}"` },
      { partName: 'Shutter Vertical (Stiles)', qty: shutters * 2, cuttingLengthIn: shutterHeightIn, cuttingWidthIn: frameThick, cuttingLengthLabel: fmtIn(shutterHeightIn), cuttingWidthLabel: fmtIn(frameThick), profileName: `${spec.id} Shutter`, linearFeetTotal: (shutterHeightIn * shutters * 2) / 12, formulaNote: `${totalHeightIn.toFixed(1)}" - (${frameThick}" × 2)` }
    );

    if (workType === 'Aluminium Wardrobe') {
      if (shelves > 0) {
        const shelfLen = Math.max(1, totalLengthIn - (frameThick * 2));
        cuttingList.push({ partName: 'Shelf Support Rail', qty: shelves * 2, cuttingLengthIn: shelfLen, cuttingWidthIn: totalWidthIn, cuttingLengthLabel: fmtIn(shelfLen), cuttingWidthLabel: fmtIn(totalWidthIn), profileName: 'Cabinet Channel', linearFeetTotal: (shelfLen * shelves * 2) / 12, formulaNote: 'Interior shelves' });
      }
      if (drawers > 0) {
        const drwW = Math.max(6, (totalLengthIn / Math.max(2, shutters)) - overlap);
        cuttingList.push({ partName: 'Drawer Front Frame', qty: drawers, cuttingLengthIn: drwW, cuttingWidthIn: 7, cuttingLengthLabel: fmtIn(drwW), cuttingWidthLabel: '7.00"', profileName: 'Drawer Profile', linearFeetTotal: ((drwW + 7) * 2 * drawers) / 12, formulaNote: 'Interior drawers' });
      }
      cuttingList.push({ partName: 'Hanging Rod (SS)', qty: 1, cuttingLengthIn: Math.max(12, totalLengthIn / shutters), cuttingWidthIn: 1.0, cuttingLengthLabel: fmtIn(Math.max(12, totalLengthIn / shutters)), cuttingWidthLabel: '1.00"', profileName: 'SS Rod', linearFeetTotal: Math.max(12, totalLengthIn / shutters) / 12, formulaNote: 'Clothes hanger rail' });
      customGlassSqFt = 0; labourDefault = 9500;
    } else if (workType === 'Showcase / Display Rack') {
      const tiers = Math.max(3, shelves || 4);
      cuttingList.push({ partName: 'Glass Shelf Side Channels', qty: tiers * 2, cuttingLengthIn: totalWidthIn, cuttingWidthIn: 1.0, cuttingLengthLabel: fmtIn(totalWidthIn), cuttingWidthLabel: '1.00"', profileName: 'Shelf Support', linearFeetTotal: (totalWidthIn * tiers * 2) / 12, formulaNote: `${tiers} glass tiers` });
      customGlassSqFt = ((totalLengthIn * totalHeightIn * 0.8 + totalLengthIn * totalWidthIn * tiers) / 144) * 1.05;
      labourDefault = 7500;
    } else if (workType === 'Partition' || workType === 'Shop Front' || workType === 'Fixed Window') {
      const mullionQty = Math.max(1, shutters - 1);
      cuttingList.push({ partName: 'Center Mullion / Divider', qty: mullionQty, cuttingLengthIn: verticalSideIn, cuttingWidthIn: frameThick, cuttingLengthLabel: fmtIn(verticalSideIn), cuttingWidthLabel: fmtIn(frameThick), profileName: 'Partition Mullion', linearFeetTotal: (verticalSideIn * mullionQty) / 12, formulaNote: `${totalHeightIn.toFixed(1)}" - ${frameThick}"` });
      if (workType === 'Shop Front') {
        cuttingList.push({ partName: 'Top Signboard Fascia Box', qty: 1, cuttingLengthIn: totalLengthIn, cuttingWidthIn: 18, cuttingLengthLabel: fmtIn(totalLengthIn), cuttingWidthLabel: '18.00"', profileName: 'Fascia Channel', linearFeetTotal: (totalLengthIn * 2) / 12, formulaNote: 'Shop front header' });
        labourDefault = 11000;
      } else if (workType === 'Partition') {
        labourDefault = 8000;
      }
    } else if (workType === 'Ventilation / Ventilator') {
      const louverCount = Math.max(4, Math.floor(totalHeightIn / 3.5));
      const louverLen = Math.max(1, totalLengthIn - (frameThick * 2));
      cuttingList.push({ partName: 'Ventilation Louver Blade', qty: louverCount, cuttingLengthIn: louverLen, cuttingWidthIn: 2.5, cuttingLengthLabel: fmtIn(louverLen), cuttingWidthLabel: '2.50"', profileName: 'Louver Blade', linearFeetTotal: (louverLen * louverCount) / 12, formulaNote: `${louverCount} angled blades` });
      customGlassSqFt = 0; lockQty = 0; handleQty = 0; labourDefault = 1500;
    } else if (workType === 'Bathroom Door') {
      cuttingList.push({ partName: 'Waterproof Ribbed Panel', qty: 1, cuttingLengthIn: shutterHeightIn * 0.65, cuttingWidthIn: shutterWidthIn, cuttingLengthLabel: fmtIn(shutterHeightIn * 0.65), cuttingWidthLabel: fmtIn(shutterWidthIn), profileName: 'PVC / Alu Sheet', linearFeetTotal: (shutterHeightIn * 0.65) / 12, formulaNote: 'Lower waterproof panel' });
      customGlassSqFt = ((glassWidthIn * glassHeightIn * 0.3) / 144) * 1.05;
      labourDefault = 2800;
    } else if (workType === 'Folding Door') {
      cuttingList.push({ partName: 'Top Folding Track Rail', qty: 1, cuttingLengthIn: totalLengthIn, cuttingWidthIn: 2.5, cuttingLengthLabel: fmtIn(totalLengthIn), cuttingWidthLabel: '2.50"', profileName: 'Bi-Fold Track', linearFeetTotal: totalLengthIn / 12, formulaNote: 'Heavy sliding hanger track' });
      labourDefault = 7500;
    } else if (workType === 'Mosquito Jali Door / Window') {
      cuttingList.push({ partName: 'Center Mid-Rail Protector', qty: shutters, cuttingLengthIn: shutterWidthIn, cuttingWidthIn: 2.0, cuttingLengthLabel: fmtIn(shutterWidthIn), cuttingWidthLabel: '2.00"', profileName: 'Mid Rail', linearFeetTotal: (shutterWidthIn * shutters) / 12, formulaNote: 'Mesh support rail' });
      customGlassSqFt = 0;
      customJaliSqFt = ((totalLengthIn * totalHeightIn) / 144) * 1.08;
      labourDefault = 2200;
    }

    if (hasJali && customJaliSqFt === null && (workType === 'Sliding Window' || workType === 'Sliding Door' || workType === 'Ventilation / Ventilator')) {
      const jaliW = workType === 'Ventilation / Ventilator' ? glassWidthIn : shutterWidthIn;
      const jaliH = workType === 'Ventilation / Ventilator' ? Math.max(1, totalHeightIn - frameThick * 2) : shutterHeightIn;
      cuttingList.push({ partName: 'Jali / Mesh Frame', qty: 1, cuttingLengthIn: jaliW, cuttingWidthIn: jaliH, cuttingLengthLabel: fmtIn(jaliW), cuttingWidthLabel: fmtIn(jaliH), profileName: 'Mesh Frame', linearFeetTotal: ((jaliW + jaliH) * 2) / 12, formulaNote: 'Perimeter of mesh shutter' });
    }

    const effGlassSq = customGlassSqFt !== null ? customGlassSqFt : ((glassWidthIn * glassHeightIn) / 144) * shutters * 1.05;
    if (effGlassSq > 0.1) {
      cuttingList.push({ partName: `Glass Panel (${input.glass})`, qty: shutters, cuttingLengthIn: glassWidthIn, cuttingWidthIn: glassHeightIn, cuttingLengthLabel: fmtIn(glassWidthIn), cuttingWidthLabel: fmtIn(glassHeightIn), profileName: input.glass, linearFeetTotal: 0, formulaNote: `Shutter - (${frameThick}" × 2)` });
    }

    const isSliding = workType === 'Sliding Window' || workType === 'Sliding Door' || workType === 'Showcase / Display Rack';
    const isHinged = workType === 'Casement Window' || workType === 'Hinged Door' || workType === 'Bathroom Door' || workType === 'Aluminium Wardrobe' || workType === 'Partition' || workType === 'Shop Front' || workType === 'Folding Door' || workType === 'Mosquito Jali Door / Window';
    if (workType !== 'Ventilation / Ventilator') {
      lockQty = Math.max(1, Math.ceil(shutters / 2));
      handleQty = shutters;
    }
    hingesQty = isHinged ? shutters * (workType === 'Hinged Door' || workType === 'Aluminium Wardrobe' || workType === 'Shop Front' ? 3 : 2) : 0;
    rollerQty = isSliding ? shutters * 2 : (workType === 'Folding Door' ? shutters : 0);
  }

  const totalAluminiumFtNet = cuttingList.reduce((s, r) => s + r.linearFeetTotal, 0);
  const wastageAluminiumFt = totalAluminiumFtNet * 0.05;
  const totalAluminiumFtGross = totalAluminiumFtNet + wastageAluminiumFt;
  cuttingList.push({ partName: '5% Wastage Allowance', qty: 1, cuttingLengthIn: wastageAluminiumFt * 12, cuttingWidthIn: 0, cuttingLengthLabel: `${wastageAluminiumFt.toFixed(2)} ft`, cuttingWidthLabel: '5%', profileName: 'All Aluminium', linearFeetTotal: wastageAluminiumFt, formulaNote: `${totalAluminiumFtNet.toFixed(2)} ft × 5%`, isWastage: true });

  const totalGlassSqFt = customGlassSqFt !== null ? Number(customGlassSqFt.toFixed(2)) : Math.max(0, Number((((glassWidthIn * glassHeightIn) / 144) * shutters * 1.05).toFixed(2)));
  const totalJaliSqFt = customJaliSqFt !== null ? Number(customJaliSqFt.toFixed(2)) : (hasJali ? Number((((shutterWidthIn * shutterHeightIn) / 144) * 1.05).toFixed(2)) : 0);
  const rubberFt = extraRubberFt || Math.ceil(((glassWidthIn + glassHeightIn) * 2 * shutters) / 12);
  const screwQty = Math.ceil(totalAluminiumFtGross * 2.5 + 16);
  const siliconTubes = Math.max(1, Math.ceil((totalLengthIn + totalHeightIn) * 2 / 180));

  const defaults = getDefaultRates(input.profile, input.glass);
  const rates: DesignRates = {
    aluminiumPerFt: Number(input.rates?.aluminiumPerFt ?? defaults.aluminiumPerFt),
    glassPerSqFt: Number(input.rates?.glassPerSqFt ?? defaults.glassPerSqFt),
    lock: Number(input.rates?.lock ?? defaults.lock),
    handle: Number(input.rates?.handle ?? defaults.handle),
    hinges: Number(input.rates?.hinges ?? defaults.hinges),
    roller: Number(input.rates?.roller ?? defaults.roller),
    rubberPerFt: Number(input.rates?.rubberPerFt ?? defaults.rubberPerFt),
    screwPerPc: Number(input.rates?.screwPerPc ?? defaults.screwPerPc),
    siliconPerTube: Number(input.rates?.siliconPerTube ?? defaults.siliconPerTube),
    jaliPerSqFt: Number(input.rates?.jaliPerSqFt ?? defaults.jaliPerSqFt),
    labour: Number(input.rates?.labour ?? labourDefault),
    profitPercent: Number(input.rates?.profitPercent ?? defaults.profitPercent)
  };

  const materials: MaterialItem[] = [
    { name: `Aluminium (${spec.id}) + 5% Wastage`, unit: 'ft', qty: Number(totalAluminiumFtGross.toFixed(2)), rateKey: 'aluminiumPerFt', rate: rates.aluminiumPerFt, amount: Math.round(totalAluminiumFtGross * rates.aluminiumPerFt) },
    ...(totalGlassSqFt > 0 ? [{ name: `Glass (${input.glass}) + 5%`, unit: 'sq.ft', qty: totalGlassSqFt, rateKey: 'glassPerSqFt' as keyof DesignRates, rate: rates.glassPerSqFt, amount: Math.round(totalGlassSqFt * rates.glassPerSqFt) }] : []),
    ...(lockQty > 0 ? [{ name: 'Lock', unit: 'pcs', qty: lockQty, rateKey: 'lock' as keyof DesignRates, rate: rates.lock, amount: Math.round(lockQty * rates.lock) }] : []),
    ...(handleQty > 0 ? [{ name: 'Handle', unit: 'pcs', qty: handleQty, rateKey: 'handle' as keyof DesignRates, rate: rates.handle, amount: Math.round(handleQty * rates.handle) }] : []),
    ...(hingesQty > 0 ? [{ name: 'Hinges', unit: 'pcs', qty: hingesQty, rateKey: 'hinges' as keyof DesignRates, rate: rates.hinges, amount: Math.round(hingesQty * rates.hinges) }] : []),
    ...(rollerQty > 0 ? [{ name: 'Wheel / Roller / Channel', unit: 'pcs', qty: rollerQty, rateKey: 'roller' as keyof DesignRates, rate: rates.roller, amount: Math.round(rollerQty * rates.roller) }] : []),
    { name: 'Rubber Gasket', unit: 'ft', qty: rubberFt, rateKey: 'rubberPerFt', rate: rates.rubberPerFt, amount: Math.round(rubberFt * rates.rubberPerFt) },
    { name: 'Screw & Rivet', unit: 'pcs', qty: screwQty, rateKey: 'screwPerPc', rate: rates.screwPerPc, amount: Math.round(screwQty * rates.screwPerPc) },
    { name: 'Silicon Sealant', unit: 'tube', qty: siliconTubes, rateKey: 'siliconPerTube', rate: rates.siliconPerTube, amount: Math.round(siliconTubes * rates.siliconPerTube) },
    ...(totalJaliSqFt > 0 ? [{ name: 'Jali / Mesh', unit: 'sq.ft', qty: totalJaliSqFt, rateKey: 'jaliPerSqFt' as keyof DesignRates, rate: rates.jaliPerSqFt, amount: Math.round(totalJaliSqFt * rates.jaliPerSqFt) }] : [])
  ];

  const materialCost = materials.reduce((s, m) => s + m.amount, 0);
  const labourCost = Math.max(0, Math.round(rates.labour));
  const subTotal = materialCost + labourCost;
  const profitAmount = Math.round(subTotal * (Math.max(0, rates.profitPercent) / 100));
  const totalPrice = subTotal + profitAmount;

  return {
    totalLengthIn, totalWidthIn, totalHeightIn,
    lengthDisplay: fmtFtIn(totalLengthIn), widthDisplay: fmtFtIn(totalWidthIn), heightDisplay: fmtFtIn(totalHeightIn),
    shutters, frameThicknessIn: frameThick, jointCuttingIn: jointCutting, overlapIn: overlap,
    topFrameIn, bottomFrameIn, verticalSideIn, shutterWidthIn, shutterHeightIn, glassWidthIn, glassHeightIn,
    cuttingList,
    totalAluminiumFtNet: Number(totalAluminiumFtNet.toFixed(2)),
    wastageAluminiumFt: Number(wastageAluminiumFt.toFixed(2)),
    totalAluminiumFtGross: Number(totalAluminiumFtGross.toFixed(2)),
    totalGlassSqFt,
    totalJaliSqFt,
    materials, materialCost, labourCost, subTotal, profitAmount, totalPrice, rates
  };
}

// ---------- THREE.JS INTERACTIVE PBR STUDIO ENGINE ----------

const IN_TO_M = 0.0254; // Exact real-world scale: 1 inch = 0.0254 m

const isSoftwareGl = (() => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

type AnimPart = AnimPartLike;

interface MountedScene {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  modelGroup: THREE.Group;
  keyLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  rimLight: THREE.DirectionalLight;
  pmrem: THREE.PMREMGenerator;
  envRT: THREE.WebGLRenderTarget;
  resizeObserver: ResizeObserver;
  container: HTMLElement;
  rafId: number;
  timeoutId: number;
  lastTs: number;
  disposed: boolean;
  defaultCamPos: THREE.Vector3;
  defaultTarget: THREE.Vector3;
  renderBusy: boolean;
  renderDirty: boolean;
  animParts: AnimPart[];
  openSet: Set<string>;
  clickableMeshes: THREE.Object3D[];
  selectedBox: THREE.Box3Helper | null;
  lastInput: DesignInput | null;
  lastPointerDown: { x: number; y: number } | null;
  raycaster: THREE.Raycaster;
  ndc: THREE.Vector2;
  qualityMode: QualityMode;
  renderStyle: '3d' | 'photo';
  onCleanupPointer: () => void;
}

const scenesByContainer = new WeakMap<HTMLElement, MountedScene>();
let activeScene: MountedScene | null = null;

function getTextureSizeForQuality(mode: QualityMode): number {
  if (isSoftwareGl) return 256;
  if (mode === 'low') return 512;
  if (mode === 'medium') return 1024;
  return 2048; // True 4K Ultra HD crisp procedural PBR textures
}

function getSafePixelRatio(mode: QualityMode, cssW: number, cssH: number): number {
  if (isSoftwareGl) return 1;
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  let target = dpr;
  if (mode === 'low') target = Math.min(dpr, 1);
  else if (mode === 'medium') target = Math.min(dpr, 1.5);
  else target = Math.min(dpr * 2, 4); // Device Pixel Ratio x 2 (up to 4K clarity)
  // Guard max drawing buffer size so mobile GPUs never drop WebGL context
  const maxDim = Math.max(cssW, cssH, 1);
  const safeCap = 3840 / maxDim;
  return Math.max(1, Math.min(target, safeCap));
}

function createArchitecturalEnvScene(): THREE.Scene {
  // Bright architectural studio with large sunlit side window softboxes + ceiling bounce
  // Gives real moving window reflections across glass, glossy marble, and brushed aluminium!
  const envScene = new RoomEnvironment();
  const winMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 4.05, 3.7) });
  const sideWin = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 4.8), winMat);
  sideWin.position.set(8.5, 4.2, 3.0);
  sideWin.lookAt(0, 1.5, 0);
  envScene.add(sideWin);

  const skyMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 3.1, 3.5) });
  const fillWin = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 4.2), skyMat);
  fillWin.position.set(-8.0, 3.8, -2.5);
  fillWin.lookAt(0, 1.5, 0);
  envScene.add(fillWin);

  const topMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 3.3, 3.0) });
  const skylight = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 6.0), topMat);
  skylight.position.set(0, 8.8, 1.5);
  skylight.rotation.x = Math.PI / 2;
  envScene.add(skylight);

  const warmGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(6.0, 1.2),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 2.7, 1.4) })
  );
  warmGlow.position.set(0, 2.8, -7.2);
  envScene.add(warmGlow);
  return envScene;
}

function applyQualityToRenderer(ms: MountedScene, mode: QualityMode) {
  ms.qualityMode = mode;
  const w = Math.max(220, ms.container.clientWidth || 320);
  const h = Math.max(220, ms.container.clientHeight || 320);
  const pr = getSafePixelRatio(mode, w, h);
  ms.renderer.setPixelRatio(pr);
  ms.renderer.setSize(w, h, false);
  ms.renderer.domElement.style.width = '100%';
  ms.renderer.domElement.style.height = '100%';

  if (isSoftwareGl || mode === 'low') {
    ms.renderer.shadowMap.enabled = false;
    ms.keyLight.castShadow = false;
  } else {
    ms.renderer.shadowMap.enabled = true;
    ms.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    ms.keyLight.castShadow = true;
    const sz = mode === 'ultra' ? 2048 : 1024;
    if (ms.keyLight.shadow.mapSize.x !== sz || ms.keyLight.shadow.mapSize.y !== sz) {
      ms.keyLight.shadow.mapSize.set(sz, sz);
      if (ms.keyLight.shadow.map) {
        ms.keyLight.shadow.map.dispose();
        ms.keyLight.shadow.map = null;
      }
    }
    ms.keyLight.shadow.bias = mode === 'ultra' ? -0.00028 : -0.0005;
    ms.keyLight.shadow.normalBias = mode === 'ultra' ? 0.012 : 0.02;
    ms.keyLight.shadow.radius = mode === 'ultra' ? 3.5 : 2;
  }
  ms.renderer.toneMappingExposure = mode === 'ultra' ? 1.12 : 1.06;
}

// Pre-allocated scratch helpers (zero GC inside animation tick)
const _tmpBox = new THREE.Box3();
const _tmpCenter = new THREE.Vector3();
const _tmpSize = new THREE.Vector3();

function makeProceduralTexture(
  kind: 'marble' | 'granite' | 'quartz' | 'concrete' | 'wood' | 'tile' | 'floor' | 'mesh',
  baseHex: number,
  maxAniso: number,
  size = 1024
): THREE.CanvasTexture {
  const S = Math.max(256, Math.min(1024, size));
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const col = new THREE.Color(baseHex);
  const r = Math.round(col.r * 255), g = Math.round(col.g * 255), b = Math.round(col.b * 255);
  const sc = S / 256;

  if (kind === 'mesh') {
    ctx.clearRect(0, 0, S, S);
    ctx.strokeStyle = 'rgba(20, 184, 166, 0.88)';
    ctx.lineWidth = Math.max(2, 3.2 * sc);
    const step = 16 * sc;
    for (let i = 0; i <= S; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, S); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(S, i); ctx.stroke();
    }
  } else {
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, 0, S, S);

    if (kind === 'wood') {
      // High-density silky wood grain with subtle organic cathedral rings
      const bands = Math.round(140 * (S / 512));
      for (let i = 0; i < bands; i++) {
        const y = (i / bands) * S;
        const delta = Math.sin(i * 0.38) * 18 + Math.cos(i * 0.14) * 12 + (i % 7 === 0 ? -15 : 5);
        ctx.strokeStyle = `rgba(${Math.max(0, Math.min(255, r + delta - 18))},${Math.max(0, Math.min(255, g + delta - 14))},${Math.max(0, Math.min(255, b + delta - 10))},${i % 5 === 0 ? 0.52 : 0.34})`;
        ctx.lineWidth = Math.max(1, (1.1 + (i % 3) * 0.8) * (sc * 0.72));
        ctx.beginPath();
        ctx.moveTo(0, y);
        const amp = (5 + Math.sin(i * 0.25) * 4) * sc;
        ctx.bezierCurveTo(S * 0.33, y + amp, S * 0.66, y - amp, S, y);
        ctx.stroke();
      }
      // Subtle micro pores
      ctx.fillStyle = `rgba(${Math.max(0, r - 35)},${Math.max(0, g - 28)},${Math.max(0, b - 20)},0.18)`;
      const pores = Math.round(380 * (S / 512));
      for (let p = 0; p < pores; p++) {
        const px = (p * 173 + (p % 17) * 31) % S;
        const py = (p * 97 + (p % 11) * 19) % S;
        ctx.fillRect(px, py, (6 + (p % 8)) * sc * 0.5, Math.max(1, sc * 0.55));
      }
    } else if (kind === 'marble') {
      // Soft cloudy marble base
      for (let cIdx = 0; cIdx < 16; cIdx++) {
        const gx = (cIdx * 97) % S;
        const gy = (cIdx * 151) % S;
        const gr = (45 + (cIdx % 5) * 24) * sc;
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
        const shade = cIdx % 2 === 0 ? 22 : -18;
        grad.addColorStop(0, `rgba(${Math.max(0, Math.min(255, r + shade))},${Math.max(0, Math.min(255, g + shade))},${Math.max(0, Math.min(255, b + shade))},0.16)`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
      }
      // Fine multi-layered marble veins (Italian Statuario / Calacatta with grey + golden veins)
      const isLightStone = (r + g + b) / 3 > 165;
      for (let v = 0; v < 18; v++) {
        if (v % 4 === 0 && isLightStone) {
          ctx.strokeStyle = 'rgba(184, 142, 68, 0.30)'; // Golden Calacatta vein
        } else if (v % 3 === 0) {
          ctx.strokeStyle = isLightStone ? 'rgba(51, 65, 85, 0.30)' : 'rgba(226, 232, 240, 0.28)';
        } else if (v % 2 === 0) {
          ctx.strokeStyle = isLightStone ? 'rgba(100, 116, 139, 0.20)' : 'rgba(198, 166, 102, 0.24)';
        } else {
          ctx.strokeStyle = isLightStone ? 'rgba(148, 163, 184, 0.16)' : 'rgba(255, 255, 255, 0.16)';
        }
        ctx.lineWidth = (0.65 + (v % 4) * 0.62) * sc * 0.68;
        ctx.beginPath();
        let px = (v * 59 * sc) % S;
        let py = 0;
        ctx.moveTo(px, py);
        const segs = 20;
        for (let s = 1; s <= segs; s++) {
          px += Math.sin(v * 2.1 + s * 1.15) * (15 * sc) + Math.cos(v * 0.9 + s * 0.7) * (5 * sc);
          py = (s / segs) * S;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    } else if (kind === 'granite' || kind === 'quartz' || kind === 'concrete') {
      const count = Math.round((kind === 'granite' ? 2400 : 1200) * (S / 512));
      for (let i = 0; i < count; i++) {
        const x = (i * 127 + (i % 19) * 23) % S;
        const y = (i * 233 + (i % 29) * 17) % S;
        const bright = (i % 4 === 0) ? 38 : ((i % 3 === 0) ? 18 : -28);
        const sz = (i % 7 === 0 ? 2.2 : 1.2) * sc * 0.55;
        ctx.fillStyle = `rgba(${Math.min(255, Math.max(0, r + bright))},${Math.min(255, Math.max(0, g + bright))},${Math.min(255, Math.max(0, b + bright))},0.34)`;
        ctx.fillRect(x, y, sz, sz);
      }
    } else if (kind === 'tile') {
      const rowH = 32 * sc;
      const colW = 64 * sc;
      // Subtle bevel tint per tile
      for (let y = 0; y < S; y += rowH) {
        const row = Math.round(y / rowH);
        const off = row % 2 === 0 ? 0 : colW / 2;
        for (let x = -colW; x < S + colW; x += colW) {
          const tint = ((row * 7 + Math.round(x / colW) * 13) % 5 - 2) * 5;
          ctx.fillStyle = `rgba(${Math.min(255, Math.max(0, r + tint))},${Math.min(255, Math.max(0, g + tint))},${Math.min(255, Math.max(0, b + tint))},0.9)`;
          ctx.fillRect(x + off + sc, y + sc, colW - 2 * sc, rowH - 2 * sc);
        }
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = Math.max(1.5, 1.8 * sc);
      for (let y = 0; y <= S; y += rowH) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
        const off = Math.round(y / rowH) % 2 === 0 ? 0 : colW / 2;
        for (let x = off; x <= S; x += colW) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rowH); ctx.stroke();
        }
      }
    } else if (kind === 'floor') {
      // Crisp large porcelain tile grid with soft stone texture
      for (let i = 0; i < 650; i++) {
        const x = (i * 197) % S;
        const y = (i * 313 + (i % 13) * 17) % S;
        const d = i % 2 === 0 ? 10 : -10;
        ctx.fillStyle = `rgba(${Math.min(255, Math.max(0, r + d))},${Math.min(255, Math.max(0, g + d))},${Math.min(255, Math.max(0, b + d))},0.16)`;
        ctx.fillRect(x, y, 5 * sc, 5 * sc);
      }
      ctx.strokeStyle = 'rgba(148,163,184,0.34)';
      ctx.lineWidth = Math.max(2, 2.2 * sc);
      ctx.strokeRect(sc, sc, S - 2 * sc, S - 2 * sc);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = Math.max(1, 1.1 * sc);
      ctx.strokeRect(S / 2, 0, S / 2, S / 2);
      ctx.strokeRect(0, S / 2, S / 2, S / 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.max(1, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

function makeSurfaceBumpTexture(
  kind: 'metal' | 'wood' | 'tile',
  maxAniso: number,
  size = 1024
): THREE.CanvasTexture {
  const S = Math.max(256, Math.min(1024, size));
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, S, S);
  const sc = S / 256;

  if (kind === 'metal') {
    // Ultra-fine linear brushed anodized aluminium sheen
    const lines = Math.round(520 * (S / 512));
    for (let i = 0; i < lines; i++) {
      const y = (i / lines) * S;
      const v = 112 + ((i * 29) % 34);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = Math.max(1, 0.8 * sc);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(S, y);
      ctx.stroke();
    }
  } else if (kind === 'wood') {
    const bands = Math.round(140 * (S / 512));
    for (let i = 0; i < bands; i++) {
      const y = (i / bands) * S;
      const v = Math.round(128 + Math.sin(i * 0.42) * 32 + Math.cos(i * 0.17) * 18);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = Math.max(1, 1.4 * sc * 0.65);
      ctx.beginPath();
      ctx.moveTo(0, y);
      const amp = (5 + Math.sin(i * 0.25) * 4) * sc;
      ctx.bezierCurveTo(S * 0.33, y + amp, S * 0.66, y - amp, S, y);
      ctx.stroke();
    }
  } else if (kind === 'tile') {
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(0, 0, S, S);
    const rowH = 32 * sc;
    const colW = 64 * sc;
    ctx.strokeStyle = '#383838';
    ctx.lineWidth = Math.max(2, 2.4 * sc);
    for (let y = 0; y <= S; y += rowH) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
      const off = Math.round(y / rowH) % 2 === 0 ? 0 : colW / 2;
      for (let x = off; x <= S; x += colW) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rowH); ctx.stroke();
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  // Data texture: keep linear / NoColorSpace per Three.js PBR standard
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(16, Math.max(1, maxAniso));
  tex.needsUpdate = true;
  return tex;
}

function createLabelSprite(text: string, subText: string, bgHex: string, textHex = '#ffffff', maxAniso = 8): THREE.Sprite {
  // Ultra-sharp 2048x512 canvas so dimensions ("10ft x 8ft") read razor-clear from every angle & in 4K PDF
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 2048, 512);
    ctx.fillStyle = bgHex;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(36, 36, 1976, 440, 88);
    else ctx.rect(36, 36, 1976, 440);
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(251,191,36,0.65)';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(54, 54, 1940, 404, 72);
    else ctx.rect(54, 54, 1940, 404);
    ctx.stroke();
    ctx.fillStyle = textHex;
    ctx.font = '800 168px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.48)';
    ctx.shadowBlur = 18;
    ctx.fillText(text.slice(0, 26), 1024, subText ? 186 : 256);
    if (subText) {
      ctx.font = '700 124px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      ctx.fillText(subText.slice(0, 32), 1024, 356);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(16, Math.max(1, maxAniso));
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.82, 0.205, 1);
  sprite.renderOrder = 25;
  sprite.userData.isDimLabel = true;
  return sprite;
}

function makeBox(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, cast = true): THREE.Mesh {
  const geo = new THREE.BoxGeometry(Math.max(0.004, w), Math.max(0.004, h), Math.max(0.004, d));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  return mesh;
}

function makeBeveledBox(w: number, h: number, d: number, radius: number, mat: THREE.Material, x = 0, y = 0, z = 0, cast = true): THREE.Mesh {
  const rw = Math.max(0.006, w);
  const rh = Math.max(0.006, h);
  const rd = Math.max(0.006, d);
  const safeR = Math.min(radius, Math.min(rw, rh, rd) * 0.26);
  const geo = isSoftwareGl
    ? new THREE.BoxGeometry(rw, rh, rd)
    : new RoundedBoxGeometry(rw, rh, rd, 2, safeR);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  return mesh;
}

const _kitchenGasketMat = new THREE.MeshStandardMaterial({ color: 0x14171d, roughness: 0.72, metalness: 0.1 });

function buildFrameRect(group: THREE.Group, W: number, H: number, D: number, T: number, mat: THREE.Material, z = 0, yOffset = 0) {
  const bR = Math.min(0.0035, Math.min(T, D) * 0.18);
  group.add(makeBeveledBox(W, T, D, bR, mat, 0, yOffset + H / 2 - T / 2, z));
  group.add(makeBeveledBox(W, T, D, bR, mat, 0, yOffset - H / 2 + T / 2, z));
  group.add(makeBeveledBox(T, H - T * 2, D, bR, mat, -W / 2 + T / 2, yOffset, z));
  group.add(makeBeveledBox(T, H - T * 2, D, bR, mat, W / 2 - T / 2, yOffset, z));
}

function tagClickable(obj: THREE.Object3D, moduleId: string, clickableList: THREE.Object3D[]) {
  obj.userData.moduleId = moduleId;
  obj.traverse((ch) => {
    ch.userData.moduleId = moduleId;
    if ((ch as THREE.Mesh).isMesh) clickableList.push(ch);
  });
}

interface PropSharedCache {
  shelfMat: THREE.MeshStandardMaterial;
  pipeMat: THREE.MeshStandardMaterial;
  propMats: THREE.MeshStandardMaterial[];
  cupGeo: THREE.CylinderGeometry;
  jarGeo: THREE.CylinderGeometry;
  boxGeo: THREE.BoxGeometry;
  pipeGeo: THREE.CylinderGeometry;
}

function makePropSharedCache(): PropSharedCache {
  const palette = [0xf59e0b, 0x38bdf8, 0xf43f5e, 0x10b981, 0xe2e8f0, 0xfbbf24, 0xa855f7];
  return {
    shelfMat: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.12 }),
    pipeMat: new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.25 }),
    propMats: palette.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.32, metalness: 0.15 })),
    cupGeo: new THREE.CylinderGeometry(0.032, 0.026, 0.075, 14),
    jarGeo: new THREE.CylinderGeometry(0.036, 0.036, 0.11, 14),
    boxGeo: new THREE.BoxGeometry(0.075, 0.12, 0.085),
    pipeGeo: new THREE.CylinderGeometry(0.025, 0.025, 0.42, 12)
  };
}

function addInteriorProps(
  interiorGroup: THREE.Group,
  mod: KitchenModule,
  w: number,
  h: number,
  d: number,
  shelfCount: number,
  cache: PropSharedCache
) {
  const levels = Math.max(1, shelfCount + 1);
  for (let lv = 0; lv < levels; lv++) {
    const sy = -h / 2 + 0.04 + ((h - 0.08) / levels) * lv;
    if (lv > 0) {
      interiorGroup.add(makeBox(w - 0.04, 0.018, d - 0.06, cache.shelfMat, 0, sy, -0.01, false));
    }
    const itemCount = mod.type === 'sink' ? 2 : Math.max(2, Math.min(5, Math.floor(w / 0.13)));
    for (let k = 0; k < itemCount; k++) {
      const px = -w / 2 + 0.09 + ((w - 0.18) / Math.max(1, itemCount - 1)) * (itemCount === 1 ? 0.5 : k);
      const mat = cache.propMats[(lv * 3 + k + mod.label.length) % cache.propMats.length];
      if (mod.type === 'glass_upper' || mod.type === 'open_shelf') {
        const cup = new THREE.Mesh(cache.cupGeo, mat);
        cup.position.set(px, sy + 0.048, 0.02);
        interiorGroup.add(cup);
      } else if (k % 2 === 0) {
        const jar = new THREE.Mesh(cache.jarGeo, mat);
        jar.position.set(px, sy + 0.065, -0.01);
        interiorGroup.add(jar);
      } else {
        const box = new THREE.Mesh(cache.boxGeo, mat);
        box.position.set(px, sy + 0.07, -0.01);
        interiorGroup.add(box);
      }
    }
  }
  if (mod.type === 'sink') {
    const pipe = new THREE.Mesh(cache.pipeGeo, cache.pipeMat);
    pipe.position.set(0, 0.05, -0.06);
    interiorGroup.add(pipe);
  }
}

function buildKitchenScene(ms: MountedScene, input: DesignInput, calc: DesignCalculation) {
  const group = ms.modelGroup;
  clearGroup(group);
  ms.animParts = [];
  ms.clickableMeshes = [];
  if (ms.selectedBox) {
    ms.scene.remove(ms.selectedBox);
    ms.selectedBox = null;
  }

  const maxAniso = ms.renderer.capabilities.getMaxAnisotropy();
  const texRes = getTextureSizeForQuality(ms.qualityMode);
  const propCache = makePropSharedCache();
  const shape: KitchenShape = input.kitchenShape || 'L-Shape';
  const preset = findPreset(input.kitchenPresetId);
  const colOpt = findColour(input.colour || preset.colour);
  const modules = getEffectiveKitchenModules(input);

  const Lm = calc.totalLengthIn * IN_TO_M;  // Back wall length (m)
  const Wm = calc.totalWidthIn * IN_TO_M;   // Side wall length (m)
  const Hm = calc.totalHeightIn * IN_TO_M;  // Ceiling height (m)
  const wallT = 0.09;

  // Shared PBR Materials with crisp 4K Ultra procedural textures & sunlit real-life reflections
  const activeHandleStyle = input.handleStyle || preset.handleStyle;
  const activeLedStyle = input.ledStyle || preset.ledStyle;
  const activeCounterHex = input.countertopHex ?? preset.countertopHex;
  const woodTex = colOpt.woodGrain ? makeProceduralTexture('wood', colOpt.hex, maxAniso, texRes) : null;
  const shutterBump = isSoftwareGl || ms.qualityMode === 'low'
    ? null
    : makeSurfaceBumpTexture(colOpt.woodGrain ? 'wood' : 'metal', maxAniso, Math.min(1024, texRes));
  const shutterMat = new THREE.MeshPhysicalMaterial({
    color: woodTex ? 0xffffff : colOpt.hex,
    map: woodTex,
    bumpMap: shutterBump,
    bumpScale: colOpt.woodGrain ? 0.0045 : 0.0014,
    metalness: colOpt.woodGrain ? 0.08 : Math.min(0.95, colOpt.metalness),
    roughness: colOpt.woodGrain ? 0.38 : Math.max(0.14, colOpt.roughness),
    clearcoat: isSoftwareGl || ms.qualityMode === 'low' ? 0 : (colOpt.woodGrain ? 0.35 : 0.65),
    clearcoatRoughness: 0.11,
    envMapIntensity: colOpt.woodGrain ? 1.05 : 1.72
  });
  const bodyMat = new THREE.MeshStandardMaterial({
    color: colOpt.secondaryHex,
    metalness: Math.max(0.14, colOpt.metalness * 0.78),
    roughness: Math.min(0.56, colOpt.roughness + 0.08),
    envMapIntensity: 1.35
  });
  const interiorMat = new THREE.MeshStandardMaterial({
    color: 0xfaf8f5,
    roughness: 0.44,
    metalness: 0.05
  });
  const handleMat = new THREE.MeshPhysicalMaterial({
    color: input.handleColorHex ?? preset.handleColorHex,
    metalness: 0.96,
    roughness: 0.13,
    clearcoat: isSoftwareGl || ms.qualityMode === 'low' ? 0 : 0.6,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.9
  });
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x161a21,
    roughness: 0.38,
    metalness: 0.42
  });
  const glassOpt = GLASS_OPTIONS[input.glass] || GLASS_OPTIONS['5mm Clear'];
  const isMirrorGlass = /mirror/i.test(glassOpt.label);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: isMirrorGlass ? 0xe5ebf2 : glassOpt.color,
    transparent: !isMirrorGlass,
    opacity: isMirrorGlass ? 1.0 : (isSoftwareGl ? Math.max(0.38, glassOpt.opacity) : Math.max(0.24, glassOpt.opacity)),
    roughness: isMirrorGlass ? 0.015 : Math.min(0.05, glassOpt.roughness),
    metalness: isMirrorGlass ? 0.98 : Math.max(0.18, glassOpt.metalness),
    clearcoat: isSoftwareGl || ms.qualityMode === 'low' ? 0 : 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0,
    envMapIntensity: 2.1,
    depthWrite: isMirrorGlass,
    side: THREE.DoubleSide
  });
  const counterTex = makeProceduralTexture(input.countertopHex ? 'marble' : preset.countertopPattern, activeCounterHex, maxAniso, texRes);
  counterTex.repeat.set(3, 1);
  const counterMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: counterTex,
    roughness: preset.countertopPattern === 'wood' && !input.countertopHex ? 0.38 : 0.08,
    metalness: 0.08,
    clearcoat: isSoftwareGl || ms.qualityMode === 'low' ? 0 : 0.92,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.5
  });
  const steelMat = new THREE.MeshPhysicalMaterial({ color: 0xe7ecf2, metalness: 0.96, roughness: 0.12, clearcoat: isSoftwareGl ? 0 : 0.4, envMapIntensity: 1.85 });
  const hobGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x090d16, metalness: 0.72, roughness: 0.06, clearcoat: isSoftwareGl ? 0 : 1.0, clearcoatRoughness: 0.03, envMapIntensity: 1.7 });
  const burnerMat = new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.76, roughness: 0.42 });
  // Emissive glowing warm golden LED strips
  const ledWarmMat = new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xffd06e, emissiveIntensity: 2.45, roughness: 0.14 });
  const ledCoolMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x7dd3fc, emissiveIntensity: 1.85, roughness: 0.14 });

  const tileTex = makeProceduralTexture('tile', 0xf3efe9, maxAniso, texRes);
  tileTex.repeat.set(Math.max(2, Math.round(Lm * 1.5)), 2);
  const tileBump = isSoftwareGl || ms.qualityMode === 'low' ? null : makeSurfaceBumpTexture('tile', maxAniso, Math.min(1024, texRes));
  if (tileBump) tileBump.repeat.set(Math.max(2, Math.round(Lm * 1.5)), 2);
  const backsplashMat = new THREE.MeshPhysicalMaterial({
    map: tileTex,
    bumpMap: tileBump,
    bumpScale: 0.005,
    roughness: 0.14,
    metalness: 0.05,
    clearcoat: isSoftwareGl || ms.qualityMode === 'low' ? 0 : 0.62,
    clearcoatRoughness: 0.09,
    envMapIntensity: 1.3
  });

  // Warm sunlit cream plaster walls & glossy reflective white marble floor
  const wallCol = new THREE.Color(preset.wallHex).lerp(new THREE.Color(0xf2ede4), 0.72);
  const wallMat = new THREE.MeshStandardMaterial({ color: wallCol, roughness: 0.86, metalness: 0.02 });
  const floorTex = makeProceduralTexture('marble', 0xf1ece3, maxAniso, texRes);
  floorTex.repeat.set(Math.max(4, Math.round((Lm + 2) / 1.15)), Math.max(4, Math.round((Wm + 2) / 1.15)));
  const floorMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: floorTex,
    roughness: ms.qualityMode === 'low' ? 0.30 : 0.10,
    metalness: 0.06,
    clearcoat: isSoftwareGl || ms.qualityMode === 'low' ? 0 : 0.92,
    clearcoatRoughness: 0.08,
    reflectivity: 0.96,
    envMapIntensity: 1.38
  });

  const roomCenterX = Lm / 2;
  const roomCenterZ = (shape === 'Straight') ? 0.9 : Wm / 2;

  // Room Floor (centered around kitchen footprint, extends smoothly)
  const fW = Math.max(Lm + 2.8, 5.2);
  const fD = Math.max(Wm + 2.8, 4.6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(fW, fD), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(roomCenterX, 0, roomCenterZ);
  floor.receiveShadow = true;
  group.add(floor);

  // Back Wall + Backsplash
  group.add(makeBox(Lm + wallT * 2, Hm, wallT, wallMat, Lm / 2, Hm / 2, -wallT / 2, false));
  group.add(makeBox(Lm, 0.56, 0.015, backsplashMat, Lm / 2, 1.18, 0.008, false));

  // Left Wall (L-Shape, U-Shape)
  if (shape === 'L-Shape' || shape === 'U-Shape') {
    group.add(makeBox(wallT, Hm, Wm, wallMat, -wallT / 2, Hm / 2, Wm / 2, false));
    group.add(makeBox(0.015, 0.56, Wm, backsplashMat, 0.008, 1.18, Wm / 2, false));
  }
  // Right Wall (U-Shape)
  if (shape === 'U-Shape') {
    group.add(makeBox(wallT, Hm, Wm, wallMat, Lm + wallT / 2, Hm / 2, Wm / 2, false));
    group.add(makeBox(0.015, 0.56, Wm, backsplashMat, Lm - 0.008, 1.18, Wm / 2, false));
  }
  // Opposite Wall for Parallel Kitchen (Galley)
  if (shape === 'Parallel') {
    group.add(makeBox(Lm + wallT * 2, Hm, wallT, wallMat, Lm / 2, Hm / 2, Wm + wallT / 2, false));
    group.add(makeBox(Lm, 0.56, 0.015, backsplashMat, Lm / 2, 1.18, Wm - 0.008, false));
  }

  // LED Ceiling / Ambient accent bar + warm glowing PointLight in Medium/Ultra
  if (activeLedStyle !== 'none') {
    const stripMat = activeLedStyle === 'cool-strip' ? ledCoolMat : ledWarmMat;
    group.add(makeBox(Lm, 0.02, 0.022, stripMat, Lm / 2, 1.48, 0.32, false));
    if (activeLedStyle === 'plinth' || activeLedStyle === 'both' || activeLedStyle === 'full-halo') {
      group.add(makeBox(Lm, 0.022, 0.022, ledWarmMat, Lm / 2, 0.04, 0.56, false));
    }
    if (activeLedStyle === 'golden-glass' || activeLedStyle === 'full-halo') {
      group.add(makeBox(Lm * 0.88, 0.018, 0.018, ledWarmMat, Lm / 2, Hm - 0.14, 0.24, false));
    }
  }
  if (!isSoftwareGl && ms.qualityMode !== 'low' && activeLedStyle !== 'none') {
    const ledColor = activeLedStyle === 'cool-strip' ? 0xe0f2fe : 0xffd78e;
    const ledGlow1 = new THREE.PointLight(ledColor, 1.55, Math.max(4.8, Lm * 0.95), 1.8);
    ledGlow1.position.set(Lm * 0.35, 1.42, 0.44);
    group.add(ledGlow1);
    if (ms.qualityMode === 'ultra') {
      const ledGlow2 = new THREE.PointLight(ledColor, 1.35, Math.max(4.2, Lm * 0.85), 1.8);
      ledGlow2.position.set(Lm * 0.72, 1.42, 0.44);
      group.add(ledGlow2);
    }
  }

  // Build Every Module in Local Coordinates, Then Position on Its Wall
  let selectedObjRef: THREE.Object3D | null = null;
  for (const mod of modules) {
    const mw = Math.max(0.25, mod.widthIn * IN_TO_M);
    const mh = Math.max(0.3, mod.heightIn * IN_TO_M);
    const md = Math.max(0.28, mod.depthIn * IN_TO_M);
    const offM = mod.offsetIn * IN_TO_M;
    const elevM = mod.elevIn * IN_TO_M;

    const unit = new THREE.Group();
    unit.name = `mod_${mod.id}`;

    // Local coordinates: front faces +Z, center X = 0, bottom Y = 0, back wall at Z = -md/2
    const toeH = mod.zone === 'upper' ? 0 : 0.1;
    const bodyH = mh - toeH;
    const bodyY = toeH + bodyH / 2;

    if (mod.type === 'fridge') {
      // Composite French-Door Stainless Refrigerator
      const frBody = makeBox(mw - 0.04, mh - 0.06, md - 0.02, bodyMat, 0, mh / 2, 0);
      unit.add(frBody);
      const frH = mh - 0.12;
      const sideW = (mw - 0.08) / 2;
      const leftPivot = new THREE.Group();
      leftPivot.position.set(-sideW, frH / 2 + 0.04, md / 2 - 0.01);
      leftPivot.add(makeBox(sideW - 0.008, frH * 0.66, 0.04, steelMat, sideW / 2, frH * 0.17, 0));
      leftPivot.add(makeBox(0.018, 0.34, 0.03, handleMat, sideW - 0.05, frH * 0.16, 0.035));
      unit.add(leftPivot);

      const rightPivot = new THREE.Group();
      rightPivot.position.set(sideW, frH / 2 + 0.04, md / 2 - 0.01);
      rightPivot.add(makeBox(sideW - 0.008, frH * 0.66, 0.04, steelMat, -sideW / 2, frH * 0.17, 0));
      rightPivot.add(makeBox(0.018, 0.34, 0.03, handleMat, -sideW + 0.05, frH * 0.16, 0.035));
      // Water dispenser on right door
      rightPivot.add(makeBox(0.14, 0.22, 0.02, plinthMat, -sideW * 0.55, frH * 0.16, 0.024));
      unit.add(rightPivot);

      // Freezer drawer at bottom
      const fzPivot = new THREE.Group();
      fzPivot.position.set(0, frH * 0.16 + 0.02, md / 2 - 0.01);
      fzPivot.add(makeBox(mw - 0.08, frH * 0.31, 0.04, steelMat, 0, 0, 0));
      fzPivot.add(makeBox(mw * 0.5, 0.02, 0.03, handleMat, 0, frH * 0.11, 0.035));
      unit.add(fzPivot);

      // Bright interior visible when opened
      const innerFr = makeBox(mw - 0.1, frH - 0.04, md - 0.1, interiorMat, 0, frH / 2 + 0.04, -0.02, false);
      unit.add(innerFr);
      addInteriorProps(unit, mod, mw - 0.14, frH * 0.6, md - 0.14, 3, propCache);

      ms.animParts.push(
        { moduleId: mod.id, kind: 'door-left', pivot: leftPivot, restX: leftPivot.position.x, restY: leftPivot.position.y, restZ: leftPivot.position.z, slideDist: 0, openAngle: -1.45, progress: ms.openSet.has(mod.id) ? 1 : 0 },
        { moduleId: mod.id, kind: 'door-right', pivot: rightPivot, restX: rightPivot.position.x, restY: rightPivot.position.y, restZ: rightPivot.position.z, slideDist: 0, openAngle: 1.45, progress: ms.openSet.has(mod.id) ? 1 : 0 },
        { moduleId: mod.id, kind: 'drawer', pivot: fzPivot, restX: fzPivot.position.x, restY: fzPivot.position.y, restZ: fzPivot.position.z, slideDist: md * 0.45, openAngle: 0, progress: ms.openSet.has(mod.id) ? 1 : 0 }
      );
      tagClickable(unit, mod.id, ms.clickableMeshes);
    } else if (mod.type === 'chimney') {
      // Composite Chimney Range Hood
      unit.add(makeBox(mw * 0.36, mh * 0.72, md * 0.68, steelMat, 0, mh * 0.64, -md * 0.12));
      unit.add(makeBox(mw * 0.96, 0.08, md * 1.15, steelMat, 0, 0.08, 0.04));
      unit.add(makeBox(mw * 0.88, 0.015, 0.04, ledWarmMat, 0, 0.036, 0.02, false));
      unit.add(makeBox(mw * 0.78, 0.015, md * 0.75, burnerMat, 0, 0.038, 0.06, false));
      tagClickable(unit, mod.id, ms.clickableMeshes);
    } else {
      // Standard Carcass (Back, Sides, Bottom, Top — recessed hollow interior!)
      const pT = 0.022;
      if (toeH > 0) {
        unit.add(makeBox(mw - 0.008, toeH, md - 0.06, plinthMat, 0, toeH / 2, -0.025));
      }
      unit.add(makeBox(mw, bodyH, pT, interiorMat, 0, bodyY, -md / 2 + pT / 2, false));
      unit.add(makeBox(pT, bodyH, md, bodyMat, -mw / 2 + pT / 2, bodyY, 0));
      unit.add(makeBox(pT, bodyH, md, bodyMat, mw / 2 - pT / 2, bodyY, 0));
      unit.add(makeBox(mw, pT, md, bodyMat, 0, toeH + pT / 2, 0));
      unit.add(makeBox(mw, pT, md, bodyMat, 0, mh - pT / 2, 0));

      // Interior Shelves + Props (always visible when open or open_shelf!)
      const innerGroup = new THREE.Group();
      innerGroup.position.set(0, bodyY, 0);
      addInteriorProps(innerGroup, mod, mw - pT * 2.2, bodyH - pT * 2, md - pT * 2, mod.shelves, propCache);
      unit.add(innerGroup);

      // LED strip under upper cabinets or inside glass uppers
      if (mod.zone === 'upper' && (preset.ledStyle === 'under-wall' || preset.ledStyle === 'both')) {
        unit.add(makeBox(mw - 0.04, 0.012, 0.022, ledWarmMat, 0, 0.006, md * 0.25, false));
      }
      if (mod.hasGlass && (activeLedStyle !== 'none')) {
        unit.add(makeBox(mw - 0.08, 0.014, 0.02, activeLedStyle === 'cool-strip' ? ledCoolMat : ledWarmMat, 0, mh - pT - 0.012, 0, false));
      }

      // Base Countertop + Appliances (Sink / Stove)
      if (mod.zone === 'base') {
        const topThick = 0.04;
        // Chamfered beveled marble slab catches bright light along its front bullnose edge!
        unit.add(makeBeveledBox(mw + 0.004, topThick, md + 0.038, 0.006, counterMat, 0, mh + topThick / 2, 0.017));

        if (mod.type === 'sink') {
          const sW = Math.min(mw * 0.78, 0.62);
          const sD = md * 0.66;
          unit.add(makeBox(sW + 0.04, 0.014, sD + 0.04, steelMat, 0, mh + topThick + 0.007, 0.02));
          unit.add(makeBox(sW, 0.02, sD, plinthMat, 0, mh + topThick + 0.01, 0.02, false));
          // Stainless drain
          const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.008, 12), steelMat);
          drain.position.set(0, mh + topThick + 0.022, 0.02);
          unit.add(drain);
          // Gooseneck faucet
          const tapBase = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.05, 10), steelMat);
          tapBase.position.set(0, mh + topThick + 0.03, -sD / 2 + 0.01);
          unit.add(tapBase);
          const neck = makeBox(0.022, 0.24, 0.022, steelMat, 0, mh + topThick + 0.16, -sD / 2 + 0.01);
          unit.add(neck);
          const spout = makeBox(0.022, 0.022, 0.17, steelMat, 0, mh + topThick + 0.27, -sD / 2 + 0.09);
          unit.add(spout);
          const nozzle = makeBox(0.022, 0.04, 0.022, steelMat, 0, mh + topThick + 0.25, -sD / 2 + 0.165);
          unit.add(nozzle);
        } else if (mod.type === 'stove') {
          const hW = Math.min(mw * 0.84, 0.72);
          const hD = md * 0.72;
          unit.add(makeBox(hW, 0.022, hD, hobGlassMat, 0, mh + topThick + 0.011, 0.01));
          // 4 burners + grates
          const bxOffsets = [-hW * 0.25, hW * 0.25];
          const bzOffsets = [-hD * 0.22, hD * 0.22];
          bxOffsets.forEach((bx, bi) => {
            bzOffsets.forEach((bz, zi) => {
              const rad = bi === 0 && zi === 0 ? 0.07 : 0.052;
              const ring = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.05, 0.018, 14), burnerMat);
              ring.position.set(bx, mh + topThick + 0.028, bz);
              unit.add(ring);
              unit.add(makeBox(rad * 2.5, 0.012, 0.012, burnerMat, bx, mh + topThick + 0.036, bz));
              unit.add(makeBox(0.012, 0.012, rad * 2.5, burnerMat, bx, mh + topThick + 0.036, bz));
            });
          });
          // Control knobs
          for (let kn = 0; kn < 4; kn++) {
            const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 10), steelMat);
            knob.position.set(-hW * 0.3 + kn * (hW * 0.2), mh + topThick + 0.024, hD * 0.42);
            unit.add(knob);
          }
        }
      }

      // Drawers (animated outward sliding!)
      const hasOpenFlag = ms.openSet.has(mod.id);
      if (mod.drawers > 0 && mod.type !== 'open_shelf') {
        const dH = (bodyH - 0.018 * (mod.drawers + 1)) / mod.drawers;
        for (let d = 0; d < mod.drawers; d++) {
          const dy = toeH + 0.018 + dH * (d + 0.5) + d * 0.018;
          const dPivot = new THREE.Group();
          dPivot.position.set(0, dy, md / 2 + 0.012);
          // Beveled drawer front fascia + shaker/grooved accent (realistic chamfer catch-lights!)
          dPivot.add(makeBeveledBox(mw - 0.014, dH - 0.008, 0.024, 0.004, shutterMat, 0, 0, 0));
          if (preset.cabinetStyle === 'shaker') {
            buildFrameRect(dPivot, mw - 0.024, dH - 0.018, 0.012, 0.022, bodyMat, 0.011, 0);
          }
          // Drawer inner box sides
          dPivot.add(makeBox(mw - 0.07, dH * 0.7, md * 0.72, interiorMat, 0, -0.006, -md * 0.37, false));
          // Handle (honors catalog design handleStyle)
          if (activeHandleStyle !== 'recessed') {
            const hw = activeHandleStyle === 'knob' ? 0.032 : activeHandleStyle === 'long-pull' ? Math.min(mw * 0.62, 0.36) : Math.min(mw * 0.42, 0.22);
            const hh = activeHandleStyle === 'gola' ? 0.012 : activeHandleStyle === 'knob' ? 0.026 : 0.018;
            const hy = activeHandleStyle === 'gola' ? dH * 0.38 : 0.005;
            dPivot.add(makeBox(hw, hh, 0.028, handleMat, 0, hy, 0.024));
          }
          unit.add(dPivot);
          ms.animParts.push({
            moduleId: mod.id,
            kind: 'drawer',
            pivot: dPivot,
            restX: 0, restY: dy, restZ: md / 2 + 0.012,
            slideDist: md * (0.55 - d * 0.06),
            openAngle: 0,
            progress: hasOpenFlag ? 1 : 0
          });
        }
      } else if (mod.shutters > 0 && mod.type !== 'open_shelf') {
        // Glass wall cabinet -> Lift-Up Hydraulic Shutter!
        if (mod.type === 'glass_upper' || (mod.zone === 'upper' && mod.hasGlass)) {
          const liftPivot = new THREE.Group();
          liftPivot.position.set(0, mh - pT / 2, md / 2 + 0.012);
          const panelG = new THREE.Group();
          panelG.position.set(0, -bodyH / 2, 0);
          buildFrameRect(panelG, mw - 0.012, bodyH - 0.012, 0.024, 0.036, shutterMat, 0, 0);
          buildFrameRect(panelG, mw - 0.080, bodyH - 0.080, 0.016, 0.006, _kitchenGasketMat, 0, 0);
          panelG.add(makeBox(mw - 0.086, bodyH - 0.086, 0.01, glassMat, 0, 0, 0, false));
          panelG.add(makeBeveledBox(Math.min(mw * 0.36, 0.18), 0.018, 0.024, 0.004, handleMat, 0, -bodyH * 0.41, 0.022));
          liftPivot.add(panelG);
          unit.add(liftPivot);
          ms.animParts.push({
            moduleId: mod.id,
            kind: 'lift-up',
            pivot: liftPivot,
            restX: 0, restY: mh - pT / 2, restZ: md / 2 + 0.012,
            slideDist: 0,
            openAngle: -1.32, // lifts smoothly upward
            progress: hasOpenFlag ? 1 : 0
          });
        } else {
          // Hinged Single or Double Shutters
          const doorCount = mod.shutters >= 2 ? 2 : 1;
          const dw = (mw - 0.012 * (doorCount + 1)) / doorCount;
          for (let s = 0; s < doorCount; s++) {
            const isLeft = s === 0;
            const hingeX = isLeft ? -mw / 2 + 0.008 : mw / 2 - 0.008;
            const dir = isLeft ? 1 : -1;
            const pivot = new THREE.Group();
            pivot.position.set(hingeX, bodyY, md / 2 + 0.012);
            const panelX = dir * (dw / 2);

            if (mod.hasGlass) {
              const fg = new THREE.Group();
              fg.position.set(panelX, 0, 0);
              buildFrameRect(fg, dw, bodyH - 0.014, 0.022, 0.032, shutterMat, 0, 0);
              buildFrameRect(fg, dw - 0.060, bodyH - 0.074, 0.015, 0.006, _kitchenGasketMat, 0, 0);
              fg.add(makeBox(dw - 0.066, bodyH - 0.080, 0.01, glassMat, 0, 0, 0, false));
              pivot.add(fg);
            } else {
              pivot.add(makeBeveledBox(dw, bodyH - 0.014, 0.024, 0.004, shutterMat, panelX, 0, 0));
              if (preset.cabinetStyle === 'shaker') {
                const sg = new THREE.Group();
                sg.position.set(panelX, 0, 0.011);
                buildFrameRect(sg, dw - 0.016, bodyH - 0.03, 0.01, 0.028, bodyMat, 0, 0);
                pivot.add(sg);
              } else if (preset.cabinetStyle === 'grooved') {
                for (let g = 1; g <= 3; g++) {
                  pivot.add(makeBox(dw - 0.03, 0.006, 0.006, bodyMat, panelX, -bodyH / 2 + (bodyH / 4) * g, 0.013, false));
                }
              }
            }

            // Handle positioned near center opening edge (honors catalog handleStyle)
            const hX = dir * (dw - 0.055);
            const hY = mod.zone === 'upper' ? -bodyH * 0.3 : (mod.zone === 'tall' ? 0.02 : bodyH * 0.25);
            if (activeHandleStyle !== 'recessed') {
              const hH = activeHandleStyle === 'knob' ? 0.028 : activeHandleStyle === 'long-pull' ? Math.min(0.42, bodyH * 0.5) : activeHandleStyle === 'gola' ? 0.016 : Math.min(0.22, bodyH * 0.26);
              const hW = activeHandleStyle === 'gola' ? Math.min(dw * 0.72, 0.26) : 0.018;
              pivot.add(makeBox(hW, hH, 0.026, handleMat, activeHandleStyle === 'gola' ? dir * (dw / 2) : hX, activeHandleStyle === 'gola' ? (mod.zone === 'upper' ? -bodyH * 0.42 : bodyH * 0.42) : hY, 0.022));
            }
            unit.add(pivot);
            ms.animParts.push({
              moduleId: mod.id,
              kind: isLeft ? 'door-left' : 'door-right',
              pivot,
              restX: hingeX, restY: bodyY, restZ: md / 2 + 0.012,
              slideDist: 0,
              openAngle: isLeft ? -1.48 : 1.48,
              progress: hasOpenFlag ? 1 : 0
            });
          }
        }
      }

      tagClickable(unit, mod.id, ms.clickableMeshes);
    }

    // Place Unit Accurately Along Its Wall
    if (mod.wall === 'back') {
      unit.position.set(offM + mw / 2, elevM, md / 2);
      unit.rotation.y = 0;
    } else if (mod.wall === 'left') {
      unit.position.set(md / 2, elevM, offM + mw / 2);
      unit.rotation.y = Math.PI / 2;
    } else if (mod.wall === 'right') {
      unit.position.set(Lm - md / 2, elevM, offM + mw / 2);
      unit.rotation.y = -Math.PI / 2;
    } else {
      // island / opposite wall (Parallel) facing -Z toward back wall
      unit.position.set(Lm - (offM + mw / 2), elevM, Wm - md / 2);
      unit.rotation.y = Math.PI;
    }

    group.add(unit);
    if (input.selectedModuleId && mod.id === input.selectedModuleId) {
      selectedObjRef = unit;
    }
  }

  // Razor-sharp 4K overall real-scale dimension sprites (exact size user typed!)
  const lFtShort = `${Math.round((calc.totalLengthIn / 12) * 10) / 10}ft`;
  const wFtShort = `${Math.round((calc.totalWidthIn / 12) * 10) / 10}ft`;
  const hFtShort = `${Math.round((calc.totalHeightIn / 12) * 10) / 10}ft`;
  const sizeBadgeTitle = shape === 'Straight' ? `${lFtShort} × ${hFtShort}` : `${lFtShort} × ${wFtShort}`;
  const lenLbl = createLabelSprite(sizeBadgeTitle, `${shape} · ${modules.length} Units · H: ${hFtShort}`, 'rgba(15,23,42,0.95)', '#fde047', maxAniso);
  lenLbl.scale.set(0.96, 0.24, 1);
  lenLbl.position.set(Lm / 2, Hm + 0.28, 0.15);
  group.add(lenLbl);

  if (shape !== 'Straight') {
    const widLbl = createLabelSprite(`Width: ${wFtShort}`, calc.widthDisplay, 'rgba(15,23,42,0.95)', '#67e8f9', maxAniso);
    widLbl.position.set(-0.34, Hm * 0.62, Wm / 2);
    group.add(widLbl);
  }
  const htLbl = createLabelSprite(`Height: ${hFtShort}`, calc.heightDisplay, 'rgba(15,23,42,0.95)', '#86efac', maxAniso);
  htLbl.position.set(Lm + 0.36, Hm / 2, 0.15);
  group.add(htLbl);

  // Highlight selected cabinet with crisp cyan box (hidden in clean Photo mode)
  if (selectedObjRef) {
    selectedObjRef.updateMatrixWorld(true);
    const sBox = new THREE.Box3().setFromObject(selectedObjRef);
    const helper = new THREE.Box3Helper(sBox, new THREE.Color(0x22d3ee));
    helper.visible = ms.renderStyle !== 'photo';
    ms.selectedBox = helper;
    ms.scene.add(helper);
  }

  // Apply immediate animation state for already-open modules
  applyAnimPose(ms, 0, true);
}

function applyAnimPose(ms: MountedScene, dt: number, snap = false): boolean {
  let moving = false;
  for (const ap of ms.animParts) {
    const target = ms.openSet.has(ap.moduleId) ? 1 : 0;
    if (snap || isSoftwareGl) {
      ap.progress = target;
    } else {
      const next = THREE.MathUtils.damp(ap.progress, target, 9.5, Math.min(0.05, Math.max(0.001, dt)));
      if (Math.abs(next - target) > 0.004) {
        ap.progress = next;
        moving = true;
      } else {
        ap.progress = target;
      }
    }
    if (ap.kind === 'drawer') {
      ap.pivot.position.z = ap.restZ + ap.progress * ap.slideDist;
    } else if (ap.kind === 'slide-right') {
      ap.pivot.position.x = ap.restX + ap.progress * ap.slideDist;
    } else if (ap.kind === 'slide-left') {
      ap.pivot.position.x = ap.restX - ap.progress * ap.slideDist;
    } else if (ap.kind === 'lift-up' || ap.kind === 'tilt-open') {
      ap.pivot.rotation.x = ap.progress * ap.openAngle;
    } else {
      // door-left, door-right, fold-left, fold-right
      ap.pivot.rotation.y = ap.progress * ap.openAngle;
    }
  }
  return moving;
}

function clearGroup(group: THREE.Group) {
  const seenGeo = new Set<THREE.BufferGeometry>();
  const seenMat = new Set<THREE.Material>();
  const seenTex = new Set<THREE.Texture>();
  while (group.children.length > 0) {
    const ch = group.children.pop()!;
    ch.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry && !seenGeo.has(m.geometry)) {
        seenGeo.add(m.geometry);
        m.geometry.dispose();
      }
      if (m.material) {
        const list = Array.isArray(m.material) ? m.material : [m.material];
        for (const mt of list) {
          if (!seenMat.has(mt)) {
            seenMat.add(mt);
            const map = (mt as THREE.MeshStandardMaterial).map;
            if (map && !seenTex.has(map)) {
              seenTex.add(map);
              map.dispose();
            }
            mt.dispose();
          }
        }
      }
    });
  }
}

function populateNonKitchenModel(ms: MountedScene, input: DesignInput, calc: DesignCalculation) {
  const group = ms.modelGroup;
  clearGroup(group);
  ms.animParts = [];
  ms.clickableMeshes = [];
  if (ms.selectedBox) {
    ms.scene.remove(ms.selectedBox);
    ms.selectedBox = null;
  }

  const maxAniso = ms.renderer.capabilities.getMaxAnisotropy();
  const texRes = getTextureSizeForQuality(ms.qualityMode);
  const finish = COLOUR_FINISHES[input.colour] || COLOUR_FINISHES[findColour(input.colour).id] || COLOUR_FINISHES['Silver'];
  const glassOpt = GLASS_OPTIONS[input.glass] || GLASS_OPTIONS['Clear'];
  const wt = input.workType === 'Ventilation' ? 'Ventilation / Ventilator' : input.workType;
  const hasJali = input.hasJali !== undefined ? Boolean(input.hasJali) : (wt === 'Sliding Window' || wt === 'Sliding Door' || wt === 'Ventilation / Ventilator' || wt === 'Mosquito Jali Door / Window');

  buildUniqueWorkModel({
    group,
    workType: wt,
    totalLengthIn: calc.totalLengthIn,
    totalWidthIn: calc.totalWidthIn,
    totalHeightIn: calc.totalHeightIn,
    lengthDisplay: calc.lengthDisplay,
    widthDisplay: calc.widthDisplay,
    heightDisplay: calc.heightDisplay,
    shutters: calc.shutters,
    shelves: Number(input.shelves ?? 4),
    drawers: Number(input.drawers ?? 2),
    hasJali,
    frameThicknessIn: calc.frameThicknessIn,
    topFrameIn: calc.topFrameIn,
    shutterWidthIn: calc.shutterWidthIn,
    shutterHeightIn: calc.shutterHeightIn,
    finish,
    glassOpt,
    qualityMode: ms.qualityMode,
    isSoftwareGl,
    maxAniso,
    texRes,
    openSet: ms.openSet,
    animParts: ms.animParts,
    clickableMeshes: ms.clickableMeshes,
    handleStyle: input.handleStyle,
    handleColorHex: input.handleColorHex,
    ledStyle: input.ledStyle,
    shutterStyle: input.shutterStyle,
    countertopHex: input.countertopHex,
    makeProceduralTexture,
    createLabelSprite,
    makeBox,
    buildFrameRect,
    tagClickable,
    fmtIn
  });

  applyAnimPose(ms, 0, true);
}

function afterDraw(ms: MountedScene, cb: () => void) {
  const gl = ms.renderer.getContext() as WebGL2RenderingContext;
  if (!gl || typeof gl.fenceSync !== 'function') {
    ms.timeoutId = window.setTimeout(cb, 80);
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    if (ms.disposed) { if (sync) gl.deleteSync(sync); return; }
    const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (st === gl.UNSIGNALED) {
      ms.timeoutId = window.setTimeout(poll, 5);
    } else {
      if (sync) gl.deleteSync(sync);
      ms.timeoutId = window.setTimeout(cb, 80);
    }
  };
  ms.timeoutId = window.setTimeout(poll, 5);
}

function requestRender(ms: MountedScene) {
  if (ms.disposed) return;
  if (ms.renderBusy) {
    ms.renderDirty = true;
    return;
  }
  ms.renderBusy = true;
  ms.rafId = requestAnimationFrame((ts) => {
    ms.rafId = 0;
    if (ms.disposed) { ms.renderBusy = false; return; }
    const dt = ms.lastTs ? (ts - ms.lastTs) / 1000 : 0.016;
    ms.lastTs = ts;
    ms.renderDirty = false;

    const animActive = applyAnimPose(ms, dt, false);
    ms.controls.update();
    ms.renderer.render(ms.scene, ms.camera);

    const done = () => {
      ms.renderBusy = false;
      if (ms.renderDirty || animActive) requestRender(ms);
    };
    if (isSoftwareGl) afterDraw(ms, done);
    else done();
  });
}

function handleCanvasTap(ms: MountedScene, clientX: number, clientY: number) {
  if (!ms.lastInput) return;
  if (!ms.clickableMeshes.length) return;
  const rect = ms.renderer.domElement.getBoundingClientRect();
  ms.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  ms.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  ms.raycaster.setFromCamera(ms.ndc, ms.camera);
  const hits = ms.raycaster.intersectObjects(ms.clickableMeshes, false);
  if (hits.length > 0) {
    const modId = hits[0].object.userData?.moduleId as string | undefined;
    if (modId) {
      let isOpen = false;
      if (ms.openSet.has(modId)) {
        ms.openSet.delete(modId);
        isOpen = false;
      } else {
        ms.openSet.add(modId);
        isOpen = true;
      }
      // Update highlight outline directly without tearing down camera
      const targetUnit = ms.modelGroup.getObjectByName(`mod_${modId}`);
      if (ms.selectedBox) {
        ms.scene.remove(ms.selectedBox);
        ms.selectedBox = null;
      }
      if (targetUnit) {
        targetUnit.updateMatrixWorld(true);
        const sBox = new THREE.Box3().setFromObject(targetUnit);
        ms.selectedBox = new THREE.Box3Helper(sBox, new THREE.Color(0x22d3ee));
        ms.selectedBox.visible = ms.renderStyle !== 'photo';
        ms.scene.add(ms.selectedBox);
      }
      requestRender(ms);
      if (typeof ms.lastInput.onSelectModule === 'function') {
        ms.lastInput.onSelectModule(modId, isOpen);
      }
    }
  }
}

export function mountScene(container: HTMLElement, input: DesignInput) {
  if (!container) return;
  const existing = scenesByContainer.get(container);
  if (existing && !existing.disposed) {
    updateScene(container, input);
    activeScene = existing;
    return;
  }

  const width = Math.max(260, container.clientWidth || 360);
  const height = Math.max(260, container.clientHeight || 360);

  const scene = new THREE.Scene();
  // Warm sunlit architectural studio backdrop (no dark cartoon void)
  scene.background = new THREE.Color(0xede8df);
  scene.fog = new THREE.Fog(0xede8df, 13, 28);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.08, 60);
  camera.position.set(4.5, 2.5, 5.2);

  const qMode: QualityMode = input.qualityMode === 'low' || input.qualityMode === 'medium' || input.qualityMode === 'ultra' ? input.qualityMode : 'ultra';

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = !isSoftwareGl && qMode !== 'low';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  container.innerHTML = '';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.touchAction = 'none';
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = createArchitecturalEnvScene();
  const envRT = pmrem.fromScene(envScene, 0.035);
  scene.environment = envRT.texture;

  // Bright natural window daylight + warm golden sun key + soft cool sky fill
  const hemi = new THREE.HemisphereLight(0xfffaf0, 0xd8cfc2, 1.25);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff3d8, 2.35);
  key.position.set(5.5, 7.6, 6.4);
  key.castShadow = !isSoftwareGl && qMode !== 'low';
  key.shadow.mapSize.set(qMode === 'ultra' ? 2048 : 1024, qMode === 'ultra' ? 2048 : 1024);
  key.shadow.camera.left = -6;
  key.shadow.camera.right = 6;
  key.shadow.camera.top = 6;
  key.shadow.camera.bottom = -6;
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.014;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xcfe4ff, 0.95);
  rim.position.set(-4.8, 4.0, -4.2);
  scene.add(rim);

  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.075;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minDistance = 0.9;
  controls.maxDistance = 14;

  const dom = renderer.domElement;
  const onPointerDown = (ev: PointerEvent) => {
    ms.lastPointerDown = { x: ev.clientX, y: ev.clientY };
  };
  const onPointerUp = (ev: PointerEvent) => {
    if (!ms.lastPointerDown) return;
    const dx = ev.clientX - ms.lastPointerDown.x;
    const dy = ev.clientY - ms.lastPointerDown.y;
    ms.lastPointerDown = null;
    if (Math.hypot(dx, dy) < 7) {
      handleCanvasTap(ms, ev.clientX, ev.clientY);
    }
  };
  dom.addEventListener('pointerdown', onPointerDown);
  dom.addEventListener('pointerup', onPointerUp);

  const ms: MountedScene = {
    renderer, scene, camera, controls, modelGroup,
    keyLight: key, hemiLight: hemi, rimLight: rim,
    pmrem, envRT,
    resizeObserver: new ResizeObserver(() => {
      if (ms.disposed) return;
      const w = Math.max(220, container.clientWidth || 320);
      const h = Math.max(220, container.clientHeight || 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getSafePixelRatio(ms.qualityMode, w, h));
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      requestRender(ms);
    }),
    container,
    rafId: 0,
    timeoutId: 0,
    lastTs: 0,
    disposed: false,
    defaultCamPos: new THREE.Vector3(4.5, 2.5, 5.2),
    defaultTarget: new THREE.Vector3(1.5, 1.0, 0.8),
    renderBusy: false,
    renderDirty: false,
    animParts: [],
    openSet: new Set<string>(Array.isArray(input.kitchenOpenModuleIds) ? input.kitchenOpenModuleIds : []),
    clickableMeshes: [],
    selectedBox: null,
    lastInput: input,
    lastPointerDown: null,
    raycaster: new THREE.Raycaster(),
    ndc: new THREE.Vector2(),
    qualityMode: qMode,
    renderStyle: input.renderStyle === 'photo' ? 'photo' : '3d',
    onCleanupPointer: () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointerup', onPointerUp);
    }
  };

  applyQualityToRenderer(ms, qMode);
  applyRenderStyle(ms, ms.renderStyle);
  controls.addEventListener('change', () => requestRender(ms));
  ms.resizeObserver.observe(container);

  scenesByContainer.set(container, ms);
  activeScene = ms;

  updateScene(container, input, true);
}

export function updateScene(container: HTMLElement, input: DesignInput, reframe = false) {
  const ms = scenesByContainer.get(container) || activeScene;
  if (!ms || ms.disposed) return;
  const prevType = ms.lastInput?.workType;
  const prevShape = ms.lastInput?.kitchenShape;
  const prevLen = ms.lastInput ? (Number(ms.lastInput.lengthFt) * 12 + Number(ms.lastInput.lengthIn)) : -1;
  const prevWid = ms.lastInput ? (Number(ms.lastInput.widthFt) * 12 + Number(ms.lastInput.widthIn)) : -1;
  ms.lastInput = input;

  if (Array.isArray(input.kitchenOpenModuleIds)) {
    ms.openSet = new Set(input.kitchenOpenModuleIds);
  }

  const calc = calculateDesign(input);
  if (input.workType === 'Kitchen Cabinet') {
    buildKitchenScene(ms, input, calc);
  } else {
    populateNonKitchenModel(ms, input, calc);
  }

  const curLen = Number(input.lengthFt) * 12 + Number(input.lengthIn);
  const curWid = Number(input.widthFt) * 12 + Number(input.widthIn);
  const needReframe = reframe || prevType !== input.workType || prevShape !== input.kitchenShape || Math.abs(curLen - prevLen) > 1 || Math.abs(curWid - prevWid) > 1;

  if (needReframe) {
    _tmpBox.setFromObject(ms.modelGroup);
    _tmpBox.getCenter(_tmpCenter);
    _tmpBox.getSize(_tmpSize);
    const maxS = Math.max(_tmpSize.x, _tmpSize.y, _tmpSize.z, 2.2);
    if (input.workType === 'Kitchen Cabinet') {
      const Lm = calc.totalLengthIn * IN_TO_M;
      const Wm = calc.totalWidthIn * IN_TO_M;
      const Hm = calc.totalHeightIn * IN_TO_M;
      ms.defaultTarget.set(Lm * 0.5, Hm * 0.42, input.kitchenShape === 'Straight' ? 0.35 : Wm * 0.32);
      if (input.kitchenShape === 'Straight') {
        ms.defaultCamPos.set(Lm * 0.5 + Lm * 0.25, Hm * 0.85, Math.max(3.6, Lm * 1.15));
      } else if (input.kitchenShape === 'Parallel') {
        ms.defaultCamPos.set(Lm * 1.12, Hm * 1.05, Wm * 0.5);
      } else {
        ms.defaultCamPos.set(Lm * 0.92, Hm * 0.98, Math.max(Wm * 1.48, Lm * 1.08));
      }
    } else {
      ms.defaultTarget.copy(_tmpCenter);
      ms.defaultCamPos.set(_tmpCenter.x + maxS * 0.55, _tmpCenter.y + maxS * 0.35, _tmpCenter.z + maxS * 1.45);
    }
    ms.camera.position.copy(ms.defaultCamPos);
    ms.controls.target.copy(ms.defaultTarget);
    ms.controls.update();
  }
  applyRenderStyle(ms, input.renderStyle === 'photo' ? 'photo' : ms.renderStyle);
  requestRender(ms);
}

export function toggleModuleOpen(moduleId: string, container?: HTMLElement): boolean {
  const ms = (container ? scenesByContainer.get(container) : null) || activeScene;
  if (!ms || ms.disposed) return false;
  let nowOpen = false;
  if (ms.openSet.has(moduleId)) {
    ms.openSet.delete(moduleId);
    nowOpen = false;
  } else {
    ms.openSet.add(moduleId);
    nowOpen = true;
  }
  requestRender(ms);
  return nowOpen;
}

export function toggleAllModulesOpen(openAll: boolean, container?: HTMLElement) {
  const ms = (container ? scenesByContainer.get(container) : null) || activeScene;
  if (!ms || ms.disposed) return;
  ms.openSet.clear();
  if (openAll) {
    const ids = new Set<string>();
    for (const ap of ms.animParts) ids.add(ap.moduleId);
    if (ms.lastInput && Array.isArray(ms.lastInput.kitchenModules)) {
      ms.lastInput.kitchenModules.forEach(m => ids.add(m.id));
    }
    ids.forEach(id => ms.openSet.add(id));
  }
  requestRender(ms);
}

export function resetCamera(container?: HTMLElement) {
  const ms = (container ? scenesByContainer.get(container) : null) || activeScene;
  if (!ms || ms.disposed) return;
  ms.camera.position.copy(ms.defaultCamPos);
  ms.controls.target.copy(ms.defaultTarget);
  ms.controls.update();
  requestRender(ms);
}

function applyRenderStyle(ms: MountedScene, style: '3d' | 'photo') {
  const isPhoto = style === 'photo';
  ms.renderStyle = isPhoto ? 'photo' : '3d';
  // Toggle floating diagram dimension pills & cyan selection outline
  ms.modelGroup.traverse((obj) => {
    if (obj.userData && obj.userData.isDimLabel) {
      obj.visible = !isPhoto;
    }
  });
  if (ms.selectedBox) {
    ms.selectedBox.visible = !isPhoto;
  }
  // DSLR architectural photo optics vs crisp working 3D diagram optics
  const targetFov = isPhoto ? 34 : 42;
  if (ms.camera.fov !== targetFov) {
    ms.camera.fov = targetFov;
    ms.camera.updateProjectionMatrix();
  }
  // Warm sunlit interior backdrop + golden magazine lighting in Photo mode
  if (isPhoto) {
    ms.scene.background = new THREE.Color(0xf6f0e6);
    if (ms.scene.fog) (ms.scene.fog as THREE.Fog).color.setHex(0xf6f0e6);
    ms.hemiLight.color.setHex(0xfff6e5);
    ms.hemiLight.groundColor.setHex(0xcabca6);
    ms.hemiLight.intensity = 1.05;
    ms.keyLight.color.setHex(0xffe8bf);
    ms.keyLight.intensity = 2.65;
    ms.keyLight.position.set(4.8, 6.4, 6.2);
    ms.keyLight.shadow.radius = 4.5;
    ms.rimLight.color.setHex(0xc2e0ff);
    ms.rimLight.intensity = 0.85;
    ms.renderer.toneMappingExposure = 1.18;
  } else {
    ms.scene.background = new THREE.Color(0xede8df);
    if (ms.scene.fog) (ms.scene.fog as THREE.Fog).color.setHex(0xede8df);
    ms.hemiLight.color.setHex(0xfffaf0);
    ms.hemiLight.groundColor.setHex(0xd8cfc2);
    ms.hemiLight.intensity = 1.25;
    ms.keyLight.color.setHex(0xfff3d8);
    ms.keyLight.intensity = 2.35;
    ms.keyLight.position.set(5.5, 7.6, 6.4);
    ms.keyLight.shadow.radius = 3.5;
    ms.rimLight.color.setHex(0xcfe4ff);
    ms.rimLight.intensity = 0.95;
    ms.renderer.toneMappingExposure = ms.qualityMode === 'ultra' ? 1.12 : 1.06;
  }
}

export function setRenderStyle(style: '3d' | 'photo', container?: HTMLElement) {
  const ms = (container ? scenesByContainer.get(container) : null) || activeScene;
  if (!ms || ms.disposed) return;
  const safeStyle = style === 'photo' ? 'photo' : '3d';
  if (safeStyle === 'photo' && ms.qualityMode !== 'ultra' && !isSoftwareGl) {
    applyQualityToRenderer(ms, 'ultra');
  }
  applyRenderStyle(ms, safeStyle);
  if (ms.lastInput) {
    ms.lastInput = { ...ms.lastInput, renderStyle: safeStyle };
  }
  requestRender(ms);
}

export function setQualityMode(mode: QualityMode, container?: HTMLElement) {
  const ms = (container ? scenesByContainer.get(container) : null) || activeScene;
  if (!ms || ms.disposed) return;
  const safeMode: QualityMode = mode === 'low' || mode === 'medium' || mode === 'ultra' ? mode : 'ultra';
  applyQualityToRenderer(ms, safeMode);
  if (ms.lastInput) {
    ms.lastInput = { ...ms.lastInput, qualityMode: safeMode };
    updateScene(ms.container, ms.lastInput, false);
  } else {
    requestRender(ms);
  }
}

export function captureSnapshot(container?: HTMLElement): string {
  const ms = (container ? scenesByContainer.get(container) : null) || activeScene;
  if (!ms || ms.disposed) return '';
  if (isSoftwareGl) {
    ms.renderer.render(ms.scene, ms.camera);
    try { return ms.renderer.domElement.toDataURL('image/png', 1.0); } catch { return ''; }
  }
  // Temporarily render at genuine 4K UHD resolution preserving aspect ratio for crisp PDF/screenshot export
  const origW = Math.max(220, ms.container.clientWidth || 320);
  const origH = Math.max(220, ms.container.clientHeight || 320);
  const origPR = ms.renderer.getPixelRatio();
  const aspect = origW / origH;
  let targetW = 3840;
  let targetH = Math.round(targetW / aspect);
  if (targetH > 2160) {
    targetH = 2160;
    targetW = Math.round(targetH * aspect);
  }
  try {
    ms.renderer.setPixelRatio(1);
    ms.renderer.setSize(targetW, targetH, false);
    ms.renderer.render(ms.scene, ms.camera);
    const dataUrl = ms.renderer.domElement.toDataURL('image/png', 1.0);
    return dataUrl;
  } catch {
    ms.renderer.render(ms.scene, ms.camera);
    try { return ms.renderer.domElement.toDataURL('image/png', 0.95); } catch { return ''; }
  } finally {
    ms.renderer.setPixelRatio(origPR);
    ms.renderer.setSize(origW, origH, false);
    ms.renderer.domElement.style.width = '100%';
    ms.renderer.domElement.style.height = '100%';
    requestRender(ms);
  }
}

export function disposeScene(container?: HTMLElement) {
  const ms = (container ? scenesByContainer.get(container) : null) || activeScene;
  if (!ms || ms.disposed) return;
  ms.disposed = true;
  if (ms.rafId) cancelAnimationFrame(ms.rafId);
  if (ms.timeoutId) window.clearTimeout(ms.timeoutId);
  ms.resizeObserver.disconnect();
  ms.onCleanupPointer();
  ms.controls.dispose();
  clearGroup(ms.modelGroup);
  if (ms.selectedBox) ms.scene.remove(ms.selectedBox);
  ms.envRT.dispose();
  ms.pmrem.dispose();
  ms.renderer.dispose();
  if (ms.container) scenesByContainer.delete(ms.container);
  if (activeScene === ms) activeScene = null;
}

export const dkDesigner3D = {
  WORK_TYPES,
  PROFILE_SPECS,
  GLASS_OPTIONS,
  COLOUR_FINISHES,
  KITCHEN_SHAPES,
  KITCHEN_COLOURS,
  KITCHEN_PRESETS,
  CATALOG_TOTAL,
  getRealPhotoForWorkType,
  getDesignsForWorkType,
  getDesignAt,
  pickThreeUniquePresets,
  findPreset,
  findColour,
  generateKitchenLayout,
  addModuleToKitchen,
  parseKitchenPromptOffline,
  applyKitchenCommand,
  getDefaultDimensionsForWorkType,
  getDefaultRates,
  calculateDesign,
  fmtIn,
  fmtFtIn,
  mountScene,
  updateScene,
  setQualityMode,
  setRenderStyle,
  toggleModuleOpen,
  toggleAllModulesOpen,
  resetCamera,
  captureSnapshot,
  disposeScene
};
