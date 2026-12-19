import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type WorkType =
  | 'Kitchen Cabinet'
  | 'Sliding Window'
  | 'Casement Window'
  | 'Sliding Door'
  | 'Hinged Door'
  | 'Aluminium Wardrobe'
  | 'Partition'
  | 'Shop Front'
  | 'Ventilation';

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
  'Sliding Door',
  'Hinged Door',
  'Aluminium Wardrobe',
  'Partition',
  'Shop Front',
  'Ventilation'
];

export const PROFILE_SPECS: Record<string, ProfileSpec> = {
  '3" Sliding': {
    id: '3" Sliding',
    label: '3" Sliding (76mm)',
    frameThicknessIn: 1.5,
    jointCuttingIn: 0.25,
    overlapIn: 1.0,
    defaultRatePerFt: 220
  },
  '4" Sliding': {
    id: '4" Sliding',
    label: '4" Sliding (100mm)',
    frameThicknessIn: 2.0,
    jointCuttingIn: 0.25,
    overlapIn: 1.25,
    defaultRatePerFt: 280
  },
  'Casement 38mm': {
    id: 'Casement 38mm',
    label: 'Casement 38mm',
    frameThicknessIn: 1.5,
    jointCuttingIn: 0.25,
    overlapIn: 0.5,
    defaultRatePerFt: 240
  },
  'Kitchen 45mm': {
    id: 'Kitchen 45mm',
    label: 'Kitchen 45mm',
    frameThicknessIn: 1.75,
    jointCuttingIn: 0.25,
    overlapIn: 0.25,
    defaultRatePerFt: 260
  },
  'Door 3"/4"': {
    id: 'Door 3"/4"',
    label: 'Door 3" / 4" Heavy',
    frameThicknessIn: 2.5,
    jointCuttingIn: 0.25,
    overlapIn: 0.75,
    defaultRatePerFt: 340
  }
};

export const GLASS_OPTIONS: Record<string, { label: string; color: number; opacity: number; roughness: number; metalness: number; defaultRatePerSqFt: number }> = {
  '5mm Clear': { label: '5mm Clear', color: 0xbfe7ff, opacity: 0.34, roughness: 0.08, metalness: 0.1, defaultRatePerSqFt: 160 },
  '5mm Bronze': { label: '5mm Bronze', color: 0x8b6239, opacity: 0.48, roughness: 0.1, metalness: 0.18, defaultRatePerSqFt: 195 },
  '8mm': { label: '8mm Clear Heavy', color: 0x86c5da, opacity: 0.42, roughness: 0.06, metalness: 0.15, defaultRatePerSqFt: 260 },
  'Frosted': { label: 'Frosted Glass', color: 0xe6eff5, opacity: 0.76, roughness: 0.65, metalness: 0.05, defaultRatePerSqFt: 220 },
  'Mirror': { label: 'Mirror Glass', color: 0xd4dde6, opacity: 0.94, roughness: 0.04, metalness: 0.95, defaultRatePerSqFt: 240 }
};

export const COLOUR_FINISHES: Record<string, { label: string; hex: number; metalness: number; roughness: number }> = {
  'Silver': { label: 'Silver', hex: 0xcbd5e1, metalness: 0.78, roughness: 0.26 },
  'Champagne': { label: 'Champagne', hex: 0xd4b587, metalness: 0.72, roughness: 0.3 },
  'Black': { label: 'Black', hex: 0x1e2430, metalness: 0.55, roughness: 0.36 },
  'Wooden': { label: 'Wooden', hex: 0x8b5a2b, metalness: 0.14, roughness: 0.58 },
  'White': { label: 'White', hex: 0xf1f5f9, metalness: 0.2, roughness: 0.35 }
};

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
}

export interface CuttingRow {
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
  const p = PROFILE_SPECS[profile] || PROFILE_SPECS['3" Sliding'];
  const g = GLASS_OPTIONS[glass] || GLASS_OPTIONS['5mm Clear'];
  return {
    aluminiumPerFt: p.defaultRatePerFt,
    glassPerSqFt: g.defaultRatePerSqFt,
    lock: 450,
    handle: 250,
    hinges: 120,
    roller: 180,
    rubberPerFt: 18,
    screwPerPc: 5,
    siliconPerTube: 650,
    jaliPerSqFt: 95,
    labour: 3500,
    profitPercent: 20
  };
}

export function calculateDesign(input: DesignInput): DesignCalculation {
  const spec = PROFILE_SPECS[input.profile] || PROFILE_SPECS['3" Sliding'];
  const workType = WORK_TYPES.includes(input.workType) ? input.workType : 'Sliding Window';

  const totalLengthIn = Math.max(12, (Number(input.lengthFt) || 0) * 12 + (Number(input.lengthIn) || 0));
  const totalWidthIn = Math.max(2, (Number(input.widthFt) || 0) * 12 + (Number(input.widthIn) || 0));
  const totalHeightIn = Math.max(12, (Number(input.heightFt) || 0) * 12 + (Number(input.heightIn) || 0));

  const shutters = Math.max(1, Math.min(8, Math.round(Number(input.shutters) || 2)));
  const shelves = Math.max(0, Math.min(8, Math.round(Number(input.shelves ?? (workType === 'Kitchen Cabinet' ? 2 : workType === 'Aluminium Wardrobe' ? 4 : 0)))));
  const drawers = Math.max(0, Math.min(8, Math.round(Number(input.drawers ?? (workType === 'Kitchen Cabinet' ? 3 : workType === 'Aluminium Wardrobe' ? 2 : 0)))));
  const hasJali = input.hasJali !== undefined ? Boolean(input.hasJali) : (workType === 'Sliding Window' || workType === 'Ventilation');

  const jointCutting = spec.jointCuttingIn;
  const frameThick = spec.frameThicknessIn;
  const overlap = spec.overlapIn;

  // EXACT FIXED FORMULAS (NO GUESSING)
  const topFrameIn = Math.max(1, totalLengthIn - jointCutting);
  const bottomFrameIn = Math.max(1, totalLengthIn - jointCutting);
  const verticalSideIn = Math.max(1, totalHeightIn - frameThick);
  const shutterWidthIn = Math.max(1, (totalLengthIn / shutters) - overlap);
  const shutterHeightIn = Math.max(1, totalHeightIn - (frameThick * 2));
  const glassWidthIn = Math.max(1, shutterWidthIn - (frameThick * 2));
  const glassHeightIn = Math.max(1, shutterHeightIn - (frameThick * 2));

  const cuttingList: CuttingRow[] = [
    {
      partName: 'Top Frame',
      qty: 1,
      cuttingLengthIn: topFrameIn,
      cuttingWidthIn: frameThick,
      cuttingLengthLabel: fmtIn(topFrameIn),
      cuttingWidthLabel: fmtIn(frameThick),
      profileName: spec.label,
      linearFeetTotal: topFrameIn / 12,
      formulaNote: `${totalLengthIn.toFixed(1)}" - ${jointCutting}"`
    },
    {
      partName: 'Bottom Frame',
      qty: 1,
      cuttingLengthIn: bottomFrameIn,
      cuttingWidthIn: frameThick,
      cuttingLengthLabel: fmtIn(bottomFrameIn),
      cuttingWidthLabel: fmtIn(frameThick),
      profileName: spec.label,
      linearFeetTotal: bottomFrameIn / 12,
      formulaNote: `${totalLengthIn.toFixed(1)}" - ${jointCutting}"`
    },
    {
      partName: 'Vertical Side Frame',
      qty: 2,
      cuttingLengthIn: verticalSideIn,
      cuttingWidthIn: frameThick,
      cuttingLengthLabel: fmtIn(verticalSideIn),
      cuttingWidthLabel: fmtIn(frameThick),
      profileName: spec.label,
      linearFeetTotal: (verticalSideIn * 2) / 12,
      formulaNote: `${totalHeightIn.toFixed(1)}" - ${frameThick}"`
    },
    {
      partName: 'Shutter Horizontal (Top & Bottom)',
      qty: shutters * 2,
      cuttingLengthIn: shutterWidthIn,
      cuttingWidthIn: frameThick,
      cuttingLengthLabel: fmtIn(shutterWidthIn),
      cuttingWidthLabel: fmtIn(frameThick),
      profileName: `${spec.id} Shutter`,
      linearFeetTotal: (shutterWidthIn * shutters * 2) / 12,
      formulaNote: `(${totalLengthIn.toFixed(1)}" / ${shutters}) - ${overlap}"`
    },
    {
      partName: 'Shutter Vertical (Stiles)',
      qty: shutters * 2,
      cuttingLengthIn: shutterHeightIn,
      cuttingWidthIn: frameThick,
      cuttingLengthLabel: fmtIn(shutterHeightIn),
      cuttingWidthLabel: fmtIn(frameThick),
      profileName: `${spec.id} Shutter`,
      linearFeetTotal: (shutterHeightIn * shutters * 2) / 12,
      formulaNote: `${totalHeightIn.toFixed(1)}" - (${frameThick}" × 2)`
    }
  ];

  // Work-type specific extra sections
  if (workType === 'Kitchen Cabinet' || workType === 'Aluminium Wardrobe') {
    if (shelves > 0) {
      const shelfLen = Math.max(1, totalLengthIn - (frameThick * 2));
      cuttingList.push({
        partName: 'Shelf Support Rail',
        qty: shelves * 2,
        cuttingLengthIn: shelfLen,
        cuttingWidthIn: totalWidthIn,
        cuttingLengthLabel: fmtIn(shelfLen),
        cuttingWidthLabel: fmtIn(totalWidthIn),
        profileName: 'Cabinet Channel',
        linearFeetTotal: (shelfLen * shelves * 2) / 12,
        formulaNote: `${totalLengthIn.toFixed(1)}" - (${frameThick}" × 2)`
      });
    }
    if (drawers > 0) {
      const drwW = Math.max(6, (totalLengthIn / Math.max(2, shutters)) - overlap);
      const drwH = 7;
      cuttingList.push({
        partName: 'Drawer Front Frame',
        qty: drawers,
        cuttingLengthIn: drwW,
        cuttingWidthIn: drwH,
        cuttingLengthLabel: fmtIn(drwW),
        cuttingWidthLabel: fmtIn(drwH),
        profileName: 'Drawer Profile',
        linearFeetTotal: ((drwW + drwH) * 2 * drawers) / 12,
        formulaNote: `(${totalLengthIn.toFixed(1)}" / ${Math.max(2, shutters)}) - ${overlap}"`
      });
    }
  } else if (workType === 'Partition' || workType === 'Shop Front') {
    const mullionQty = Math.max(1, shutters - 1);
    cuttingList.push({
      partName: 'Center Mullion / Divider',
      qty: mullionQty,
      cuttingLengthIn: verticalSideIn,
      cuttingWidthIn: frameThick,
      cuttingLengthLabel: fmtIn(verticalSideIn),
      cuttingWidthLabel: fmtIn(frameThick),
      profileName: 'Partition Mullion',
      linearFeetTotal: (verticalSideIn * mullionQty) / 12,
      formulaNote: `${totalHeightIn.toFixed(1)}" - ${frameThick}"`
    });
  } else if (workType === 'Ventilation') {
    const louverCount = Math.max(3, Math.floor(totalHeightIn / 4));
    const louverLen = Math.max(1, totalLengthIn - (frameThick * 2));
    cuttingList.push({
      partName: 'Ventilation Louver Blade',
      qty: louverCount,
      cuttingLengthIn: louverLen,
      cuttingWidthIn: 2.5,
      cuttingLengthLabel: fmtIn(louverLen),
      cuttingWidthLabel: fmtIn(2.5),
      profileName: 'Louver Blade',
      linearFeetTotal: (louverLen * louverCount) / 12,
      formulaNote: `${totalLengthIn.toFixed(1)}" - (${frameThick}" × 2)`
    });
  }

  if (hasJali && (workType === 'Sliding Window' || workType === 'Sliding Door' || workType === 'Ventilation')) {
    const jaliW = workType === 'Ventilation' ? glassWidthIn : shutterWidthIn;
    const jaliH = workType === 'Ventilation' ? Math.max(1, totalHeightIn - frameThick * 2) : shutterHeightIn;
    cuttingList.push({
      partName: 'Jali / Mesh Frame',
      qty: 1,
      cuttingLengthIn: jaliW,
      cuttingWidthIn: jaliH,
      cuttingLengthLabel: fmtIn(jaliW),
      cuttingWidthLabel: fmtIn(jaliH),
      profileName: 'Mesh Frame',
      linearFeetTotal: ((jaliW + jaliH) * 2) / 12,
      formulaNote: 'Perimeter of mesh shutter'
    });
  }

  // Glass Cutting Row
  cuttingList.push({
    partName: `Glass Panel (${input.glass})`,
    qty: shutters,
    cuttingLengthIn: glassWidthIn,
    cuttingWidthIn: glassHeightIn,
    cuttingLengthLabel: fmtIn(glassWidthIn),
    cuttingWidthLabel: fmtIn(glassHeightIn),
    profileName: input.glass,
    linearFeetTotal: 0,
    formulaNote: `Shutter - (${frameThick}" × 2)`
  });

  const totalAluminiumFtNet = cuttingList.reduce((s, r) => s + r.linearFeetTotal, 0);
  const wastageAluminiumFt = totalAluminiumFtNet * 0.05;
  const totalAluminiumFtGross = totalAluminiumFtNet + wastageAluminiumFt;

  // 5% Wastage Row at end of table
  cuttingList.push({
    partName: '5% Wastage Allowance',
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

  const totalGlassSqFt = Math.max(0.5, ((glassWidthIn * glassHeightIn) / 144) * shutters * 1.05);
  const totalJaliSqFt = hasJali ? ((shutterWidthIn * shutterHeightIn) / 144) * 1.05 : 0;

  const isSliding = workType === 'Sliding Window' || workType === 'Sliding Door';
  const isHinged = workType === 'Casement Window' || workType === 'Hinged Door' || workType === 'Kitchen Cabinet' || workType === 'Aluminium Wardrobe';
  const lockQty = workType === 'Ventilation' ? 0 : Math.max(1, Math.ceil(shutters / 2));
  const handleQty = workType === 'Ventilation' ? 0 : shutters;
  const hingesQty = isHinged ? shutters * (workType === 'Hinged Door' || workType === 'Aluminium Wardrobe' ? 3 : 2) : 0;
  const rollerQty = isSliding ? shutters * 2 : 0;
  const rubberFt = Math.ceil(((glassWidthIn + glassHeightIn) * 2 * shutters) / 12);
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
    labour: Number(input.rates?.labour ?? defaults.labour),
    profitPercent: Number(input.rates?.profitPercent ?? defaults.profitPercent)
  };

  const materials: MaterialItem[] = [
    { name: `Aluminium (${spec.id}) + 5% Wastage`, unit: 'ft', qty: Number(totalAluminiumFtGross.toFixed(2)), rateKey: 'aluminiumPerFt', rate: rates.aluminiumPerFt, amount: Math.round(totalAluminiumFtGross * rates.aluminiumPerFt) },
    { name: `Glass (${input.glass}) + 5%`, unit: 'sq.ft', qty: Number(totalGlassSqFt.toFixed(2)), rateKey: 'glassPerSqFt', rate: rates.glassPerSqFt, amount: Math.round(totalGlassSqFt * rates.glassPerSqFt) },
    { name: 'Lock', unit: 'pcs', qty: lockQty, rateKey: 'lock', rate: rates.lock, amount: Math.round(lockQty * rates.lock) },
    { name: 'Handle', unit: 'pcs', qty: handleQty, rateKey: 'handle', rate: rates.handle, amount: Math.round(handleQty * rates.handle) },
    { name: 'Hinges', unit: 'pcs', qty: hingesQty, rateKey: 'hinges', rate: rates.hinges, amount: Math.round(hingesQty * rates.hinges) },
    { name: 'Wheel / Roller', unit: 'pcs', qty: rollerQty, rateKey: 'roller', rate: rates.roller, amount: Math.round(rollerQty * rates.roller) },
    { name: 'Rubber Gasket', unit: 'ft', qty: rubberFt, rateKey: 'rubberPerFt', rate: rates.rubberPerFt, amount: Math.round(rubberFt * rates.rubberPerFt) },
    { name: 'Screw & Rivet', unit: 'pcs', qty: screwQty, rateKey: 'screwPerPc', rate: rates.screwPerPc, amount: Math.round(screwQty * rates.screwPerPc) },
    { name: 'Silicon Sealant', unit: 'tube', qty: siliconTubes, rateKey: 'siliconPerTube', rate: rates.siliconPerTube, amount: Math.round(siliconTubes * rates.siliconPerTube) },
    { name: 'Jali / Mesh', unit: 'sq.ft', qty: Number(totalJaliSqFt.toFixed(2)), rateKey: 'jaliPerSqFt', rate: rates.jaliPerSqFt, amount: Math.round(totalJaliSqFt * rates.jaliPerSqFt) }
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
    shutters,
    frameThicknessIn: frameThick,
    jointCuttingIn: jointCutting,
    overlapIn: overlap,
    topFrameIn,
    bottomFrameIn,
    verticalSideIn,
    shutterWidthIn,
    shutterHeightIn,
    glassWidthIn,
    glassHeightIn,
    cuttingList,
    totalAluminiumFtNet: Number(totalAluminiumFtNet.toFixed(2)),
    wastageAluminiumFt: Number(wastageAluminiumFt.toFixed(2)),
    totalAluminiumFtGross: Number(totalAluminiumFtGross.toFixed(2)),
    totalGlassSqFt: Number(totalGlassSqFt.toFixed(2)),
    totalJaliSqFt: Number(totalJaliSqFt.toFixed(2)),
    materials,
    materialCost,
    labourCost,
    subTotal,
    profitAmount,
    totalPrice,
    rates
  };
}

interface MountedScene {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  modelGroup: THREE.Group;
  pmrem: THREE.PMREMGenerator;
  envRT: THREE.WebGLRenderTarget;
  resizeObserver: ResizeObserver;
  container: HTMLElement;
  rafId: number;
  dirty: boolean;
  disposed: boolean;
  defaultCamPos: THREE.Vector3;
  defaultTarget: THREE.Vector3;
}

const scenesByContainer = new WeakMap<HTMLElement, MountedScene>();
let activeScene: MountedScene | null = null;

function createLabelSprite(text: string, subText: string, bgHex: string, textHex = '#ffffff'): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 84;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(6, 6, 308, 72, 16);
    } else {
      ctx.rect(6, 6, 308, 72);
    }
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.stroke();
    ctx.fillStyle = textHex;
    ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text.slice(0, 22), 160, subText ? 30 : 42);
    if (subText) {
      ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillText(subText.slice(0, 24), 160, 58);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.58, 0.155, 1);
  sprite.renderOrder = 20;
  return sprite;
}

function makeBox(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, cast = true): THREE.Mesh {
  const geo = new THREE.BoxGeometry(Math.max(0.006, w), Math.max(0.006, h), Math.max(0.006, d));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  return mesh;
}

function buildFrameRect(
  group: THREE.Group,
  W: number,
  H: number,
  D: number,
  T: number,
  mat: THREE.Material,
  z = 0,
  yOffset = 0
) {
  // Top, Bottom, Left, Right frame bars
  group.add(makeBox(W, T, D, mat, 0, yOffset + H / 2 - T / 2, z));
  group.add(makeBox(W, T, D, mat, 0, yOffset - H / 2 + T / 2, z));
  group.add(makeBox(T, H - T * 2, D, mat, -W / 2 + T / 2, yOffset, z));
  group.add(makeBox(T, H - T * 2, D, mat, W / 2 - T / 2, yOffset, z));
}

function createMeshTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 64, 64);
    ctx.strokeStyle = 'rgba(20, 184, 166, 0.85)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 64; i += 8) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 64); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(64, i); ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

function populateModelGroup(group: THREE.Group, input: DesignInput, calc: DesignCalculation) {
  while (group.children.length > 0) {
    const ch = group.children.pop()!;
    ch.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        if (Array.isArray(m.material)) {
          m.material.forEach((mt) => {
            if ((mt as THREE.MeshStandardMaterial).map) (mt as THREE.MeshStandardMaterial).map?.dispose();
            mt.dispose();
          });
        } else {
          if ((m.material as THREE.MeshStandardMaterial).map) (m.material as THREE.MeshStandardMaterial).map?.dispose();
          m.material.dispose();
        }
      }
    });
  }

  // Scale inches to scene meters so longest dimension is ~2.8m
  const maxDimIn = Math.max(calc.totalLengthIn, calc.totalHeightIn, calc.totalWidthIn, 24);
  const scale = 2.8 / maxDimIn;
  const W = calc.totalLengthIn * scale;
  const H = calc.totalHeightIn * scale;
  const D = Math.max(0.14, calc.totalWidthIn * scale);
  const T = Math.max(0.045, calc.frameThicknessIn * scale * 0.9);
  const yCenter = H / 2;

  const finish = COLOUR_FINISHES[input.colour] || COLOUR_FINISHES['Silver'];
  const glassOpt = GLASS_OPTIONS[input.glass] || GLASS_OPTIONS['5mm Clear'];

  const frameMat = new THREE.MeshStandardMaterial({
    color: finish.hex,
    metalness: finish.metalness,
    roughness: finish.roughness
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: glassOpt.color,
    transparent: true,
    opacity: glassOpt.opacity,
    roughness: glassOpt.roughness,
    metalness: glassOpt.metalness,
    side: THREE.DoubleSide
  });
  const handleMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.25 });
  const meshTex = createMeshTexture();
  const jaliMat = new THREE.MeshStandardMaterial({
    map: meshTex,
    color: 0x0f766e,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide
  });

  const wt = input.workType;
  const shutters = calc.shutters;

  if (wt === 'Kitchen Cabinet') {
    const carcassMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45, metalness: 0.15 });
    const shutterMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3, metalness: 0.25 });
    const drawerMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.38, metalness: 0.15 });
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.42, metalness: 0.1 });
    const topMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.22, metalness: 0.3 });
    const sinkMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 });

    // Carcass back + sides + bottom
    group.add(makeBox(W, H - T, 0.04, carcassMat, 0, yCenter, -D / 2 + 0.02));
    group.add(makeBox(T, H, D, carcassMat, -W / 2 + T / 2, yCenter, 0));
    group.add(makeBox(T, H, D, carcassMat, W / 2 - T / 2, yCenter, 0));
    group.add(makeBox(W, T, D, carcassMat, 0, T / 2, 0));

    // Granite Countertop
    group.add(makeBox(W + 0.08, T * 1.1, D + 0.06, topMat, 0, H + T * 0.55, 0.02));

    // Sink on right bay
    const hasSink = input.hasSink !== false;
    if (hasSink) {
      const sinkW = Math.min(W * 0.32, 0.8);
      const sinkX = W * 0.24;
      group.add(makeBox(sinkW, 0.03, D * 0.62, sinkMat, sinkX, H + T * 1.12, 0.02));
      group.add(makeBox(0.035, 0.28, 0.035, sinkMat, sinkX, H + T * 1.12 + 0.14, -D * 0.2));
      group.add(makeBox(0.03, 0.03, 0.18, sinkMat, sinkX, H + T * 1.12 + 0.27, -D * 0.12));
      const sLbl = createLabelSprite('Sink', `${Math.round(sinkW / scale)}" × ${Math.round((D * 0.62) / scale)}"`, 'rgba(15,23,42,0.88)', '#e2e8f0');
      sLbl.position.set(sinkX, H + 0.48, 0.02);
      group.add(sLbl);
    }

    // Internal Shelves (Green)
    const shelfCount = Math.max(1, Number(input.shelves ?? 2));
    for (let i = 1; i <= shelfCount; i++) {
      const sy = T + ((H - T * 2) / (shelfCount + 1)) * i;
      group.add(makeBox(W - T * 2.2, 0.028, D - 0.08, shelfMat, 0, sy, -0.02));
    }
    const shfLbl = createLabelSprite('Shelf', `${fmtIn(calc.totalLengthIn - calc.frameThicknessIn * 2)} × ${fmtIn(calc.totalWidthIn)}`, 'rgba(5,150,105,0.92)');
    shfLbl.position.set(-W * 0.28, yCenter + H * 0.1, 0.08);
    group.add(shfLbl);

    // Front Shutters (Cyan) + Drawers (Orange)
    const drawerCols = Math.min(1, shutters);
    const drawerCount = Math.max(1, Number(input.drawers ?? 3));
    const colW = (W - T * 2) / shutters;
    for (let i = 0; i < shutters; i++) {
      const cx = -W / 2 + T + colW * (i + 0.5);
      if (i === 0 && drawerCols > 0) {
        const dH = (H - T * 2.2) / drawerCount;
        for (let d = 0; d < drawerCount; d++) {
          const dy = T + dH * (d + 0.5);
          group.add(makeBox(colW - 0.025, dH - 0.025, 0.035, drawerMat, cx, dy, D / 2 + 0.015));
          group.add(makeBox(colW * 0.35, 0.022, 0.03, handleMat, cx, dy, D / 2 + 0.045));
        }
        const dLbl = createLabelSprite(`Drawers (${drawerCount})`, `${fmtIn(calc.shutterWidthIn)} × 7.00"`, 'rgba(234,88,12,0.92)');
        dLbl.position.set(cx, yCenter - H * 0.2, D / 2 + 0.14);
        group.add(dLbl);
      } else {
        // Semi-open look on one shutter so shelves inside stay visible
        const pivotOffset = i === shutters - 1 ? 0.08 : 0.015;
        group.add(makeBox(colW - 0.025, H - T * 2.2, 0.035, shutterMat, cx, yCenter, D / 2 + pivotOffset));
        group.add(makeBox(0.025, H * 0.22, 0.03, handleMat, cx - colW * 0.32, yCenter, D / 2 + pivotOffset + 0.035));
      }
    }
    const stLbl = createLabelSprite('Shutter', `${fmtIn(calc.shutterWidthIn)} × ${fmtIn(calc.shutterHeightIn)}`, 'rgba(2,132,199,0.92)');
    stLbl.position.set(W * 0.2, yCenter + H * 0.04, D / 2 + 0.2);
    group.add(stLbl);
  } else if (wt === 'Aluminium Wardrobe') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.42, metalness: 0.2 });
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45, metalness: 0.1 });
    const drawerMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, metalness: 0.15 });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.72, roughness: 0.25, metalness: 0.28 });

    group.add(makeBox(W, H, 0.04, bodyMat, 0, yCenter, -D / 2 + 0.02));
    buildFrameRect(group, W, H, D, T, frameMat, 0, yCenter);

    // Vertical dividers
    for (let i = 1; i < shutters; i++) {
      const dx = -W / 2 + (W / shutters) * i;
      group.add(makeBox(T * 0.7, H - T * 2, D - 0.04, bodyMat, dx, yCenter, 0));
    }
    // Shelves
    const sc = Math.max(2, Number(input.shelves ?? 4));
    for (let s = 1; s <= sc; s++) {
      const sy = T + ((H - T * 2) / (sc + 1)) * s;
      group.add(makeBox(W - T * 2, 0.03, D - 0.08, shelfMat, 0, sy, -0.01));
    }
    // Bottom drawers
    const colW = (W - T * 2) / shutters;
    group.add(makeBox(colW - 0.04, H * 0.16, D - 0.06, drawerMat, -W / 2 + T + colW * 0.5, T + H * 0.09, 0.04));
    group.add(makeBox(colW - 0.04, H * 0.16, D - 0.06, drawerMat, -W / 2 + T + colW * 0.5, T + H * 0.27, 0.04));

    // Doors
    for (let i = 0; i < shutters; i++) {
      const cx = -W / 2 + T + colW * (i + 0.5);
      const zOff = i % 2 === 0 ? D / 2 + 0.01 : D / 2 - 0.03;
      group.add(makeBox(colW - 0.02, H - T * 2.1, 0.03, doorMat, cx, yCenter, zOff));
      group.add(makeBox(0.024, H * 0.24, 0.03, handleMat, cx + colW * 0.32, yCenter, zOff + 0.03));
    }
    const lbl = createLabelSprite('Wardrobe Shutter', `${fmtIn(calc.shutterWidthIn)} × ${fmtIn(calc.shutterHeightIn)}`, 'rgba(79,70,229,0.92)');
    lbl.position.set(0, yCenter, D / 2 + 0.2);
    group.add(lbl);
  } else if (wt === 'Ventilation') {
    buildFrameRect(group, W, H, D, T, frameMat, 0, yCenter);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.6, roughness: 0.28 });
    const count = Math.max(4, Math.floor(calc.totalHeightIn / 4));
    for (let i = 0; i < count; i++) {
      const ly = T + ((H - T * 2) / (count + 1)) * (i + 1);
      const blade = makeBox(W - T * 2, 0.022, D * 0.72, bladeMat, 0, ly, 0);
      blade.rotation.x = 0.45;
      group.add(blade);
    }
    if (input.hasJali !== false) {
      group.add(makeBox(W - T * 2, H - T * 2, 0.01, jaliMat, 0, yCenter, -D * 0.28, false));
    }
    const lbl = createLabelSprite('Ventilation + Jali', `${fmtIn(calc.totalLengthIn)} × ${fmtIn(calc.totalHeightIn)}`, 'rgba(13,148,136,0.92)');
    lbl.position.set(0, yCenter, D / 2 + 0.16);
    group.add(lbl);
  } else {
    // Sliding Window, Casement Window, Sliding Door, Hinged Door, Partition, Shop Front
    buildFrameRect(group, W, H, D, T, frameMat, 0, yCenter);
    const bayW = (W - T * 2) / shutters;
    const isSliding = wt === 'Sliding Window' || wt === 'Sliding Door';
    const hasJali = input.hasJali !== undefined ? Boolean(input.hasJali) : wt === 'Sliding Window';
    const shutterTintColors = [0x0ea5e9, 0x8b5cf6, 0x10b981, 0xf97316];

    for (let i = 0; i < shutters; i++) {
      const bx = -W / 2 + T + bayW * (i + 0.5);
      const zOff = isSliding ? (i % 2 === 0 ? 0.032 : -0.028) : 0;
      const sMat = new THREE.MeshStandardMaterial({
        color: wt === 'Partition' || wt === 'Shop Front' ? finish.hex : shutterTintColors[i % shutterTintColors.length],
        metalness: finish.metalness * 0.7 + 0.2,
        roughness: 0.3
      });
      const subG = new THREE.Group();
      buildFrameRect(subG, bayW * 1.02, H - T * 2, 0.048, T * 0.72, sMat, zOff, yCenter);
      subG.position.x = bx;
      group.add(subG);

      // Glass inside each shutter
      const glassMesh = makeBox(bayW * 0.9 - T * 0.8, H - T * 3.1, 0.018, glassMat, bx, yCenter, zOff, false);
      group.add(glassMesh);

      // Handle
      group.add(makeBox(0.024, H * 0.14, 0.032, handleMat, bx + (i % 2 === 0 ? bayW * 0.35 : -bayW * 0.35), yCenter, zOff + 0.038));

      // Part Dimension Sprite
      const partName = wt === 'Sliding Window' || wt === 'Sliding Door'
        ? (i === 0 ? 'Fix / Panel' : 'Shutter')
        : (wt === 'Partition' || wt === 'Shop Front' ? `Bay ${i + 1}` : `Sash ${i + 1}`);
      const badgeColor = i === 0 ? 'rgba(2,132,199,0.92)' : (i === 1 ? 'rgba(124,58,237,0.92)' : 'rgba(5,150,105,0.92)');
      const sLbl = createLabelSprite(partName, `${fmtIn(calc.shutterWidthIn)} × ${fmtIn(calc.shutterHeightIn)}`, badgeColor);
      sLbl.position.set(bx, yCenter + (i % 2 === 0 ? 0.12 : -0.14), zOff + 0.16);
      group.add(sLbl);
    }

    // Distinct Jali / Mesh shutter overlay on Sliding Window
    if (hasJali && (wt === 'Sliding Window' || wt === 'Sliding Door')) {
      const jx = -W / 2 + T + bayW * 0.5;
      const jaliFrameG = new THREE.Group();
      const jaliFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, metalness: 0.55, roughness: 0.35 });
      buildFrameRect(jaliFrameG, bayW * 0.98, H - T * 2, 0.028, T * 0.55, jaliFrameMat, D * 0.36, yCenter);
      jaliFrameG.position.x = jx;
      group.add(jaliFrameG);
      group.add(makeBox(bayW * 0.88 - T * 0.6, H - T * 2.9, 0.008, jaliMat, jx, yCenter, D * 0.36, false));
      const jLbl = createLabelSprite('Jali Mesh', `${fmtIn(calc.shutterWidthIn)} × ${fmtIn(calc.shutterHeightIn)}`, 'rgba(15,118,110,0.94)');
      jLbl.position.set(jx, T + 0.24, D * 0.36 + 0.18);
      group.add(jLbl);
    }
  }

  // Overall Top Frame & Height Labels
  const topLbl = createLabelSprite('Top Frame', fmtIn(calc.topFrameIn), 'rgba(15,23,42,0.92)', '#fde047');
  topLbl.position.set(0, H + 0.22, 0);
  group.add(topLbl);

  const sideLbl = createLabelSprite('Height', calc.heightDisplay, 'rgba(15,23,42,0.92)', '#67e8f9');
  sideLbl.position.set(-W / 2 - 0.34, yCenter, 0);
  group.add(sideLbl);

  const botLbl = createLabelSprite('Length', calc.lengthDisplay, 'rgba(15,23,42,0.92)', '#fde047');
  botLbl.position.set(0, -0.14, D / 2 + 0.16);
  group.add(botLbl);
}

function requestRender(ms: MountedScene) {
  ms.dirty = true;
  if (!ms.rafId && !ms.disposed) {
    ms.rafId = requestAnimationFrame(() => {
      ms.rafId = 0;
      if (ms.disposed) return;
      const changed = ms.controls.update();
      ms.renderer.render(ms.scene, ms.camera);
      ms.dirty = false;
      if (changed) requestRender(ms);
    });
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
  scene.background = new THREE.Color(0x0f172a);

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(2.4, 2.0, 4.4);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  container.innerHTML = '';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;

  // Lights
  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x334155, 1.0);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff7ed, 2.2);
  key.position.set(4.5, 6.5, 5.0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0005;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7dd3fc, 0.8);
  rim.position.set(-4.0, 3.0, -4.0);
  scene.add(rim);

  // Subtle floor grid + shadow receiver
  const floorGeo = new THREE.PlaneGeometry(14, 14);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9, metalness: 0.05 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.002;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new THREE.GridHelper(10, 20, 0x334155, 0x1e293b);
  grid.position.y = 0.001;
  scene.add(grid);

  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minDistance = 1.6;
  controls.maxDistance = 11;

  const ms: MountedScene = {
    renderer,
    scene,
    camera,
    controls,
    modelGroup,
    pmrem,
    envRT,
    resizeObserver: new ResizeObserver(() => {
      if (ms.disposed) return;
      const w = Math.max(220, container.clientWidth || 320);
      const h = Math.max(220, container.clientHeight || 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender(ms);
    }),
    container,
    rafId: 0,
    dirty: true,
    disposed: false,
    defaultCamPos: new THREE.Vector3(2.4, 2.0, 4.4),
    defaultTarget: new THREE.Vector3(0, 1.0, 0)
  };

  controls.addEventListener('change', () => requestRender(ms));
  ms.resizeObserver.observe(container);

  scenesByContainer.set(container, ms);
  activeScene = ms;

  updateScene(container, input);
}

export function updateScene(container: HTMLElement, input: DesignInput) {
  const ms = scenesByContainer.get(container) || activeScene;
  if (!ms || ms.disposed) return;
  const calc = calculateDesign(input);
  populateModelGroup(ms.modelGroup, input, calc);

  // Frame camera to object center
  const box = new THREE.Box3().setFromObject(ms.modelGroup);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxS = Math.max(size.x, size.y, size.z, 1.5);
  ms.defaultTarget.copy(center);
  ms.defaultCamPos.set(center.x + maxS * 0.55, center.y + maxS * 0.35, center.z + maxS * 1.45);
  ms.controls.target.copy(center);
  ms.controls.update();
  ms.renderer.render(ms.scene, ms.camera);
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

export function captureSnapshot(container?: HTMLElement): string {
  const ms = (container ? scenesByContainer.get(container) : null) || activeScene;
  if (!ms || ms.disposed) return '';
  ms.renderer.render(ms.scene, ms.camera);
  try {
    return ms.renderer.domElement.toDataURL('image/png', 0.92);
  } catch {
    return '';
  }
}

export function disposeScene(container?: HTMLElement) {
  const ms = (container ? scenesByContainer.get(container) : null) || activeScene;
  if (!ms || ms.disposed) return;
  ms.disposed = true;
  if (ms.rafId) cancelAnimationFrame(ms.rafId);
  ms.resizeObserver.disconnect();
  ms.controls.dispose();
  ms.scene.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    if (m.material) {
      if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
      else m.material.dispose();
    }
  });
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
  getDefaultRates,
  calculateDesign,
  fmtIn,
  fmtFtIn,
  mountScene,
  updateScene,
  resetCamera,
  captureSnapshot,
  disposeScene
};
