import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export interface AnimPartLike {
  moduleId: string;
  kind:
    | 'door-left'
    | 'door-right'
    | 'lift-up'
    | 'drawer'
    | 'slide-left'
    | 'slide-right'
    | 'tilt-open'
    | 'fold-left'
    | 'fold-right';
  pivot: THREE.Object3D;
  restX: number;
  restY: number;
  restZ: number;
  slideDist: number;
  openAngle: number;
  progress: number;
}

export interface FinishLike {
  label: string;
  hex: number;
  secondaryHex?: number;
  metalness: number;
  roughness: number;
  woodGrain?: boolean;
  swatch?: string;
}

export interface GlassLike {
  label: string;
  color: number;
  opacity: number;
  roughness: number;
  metalness: number;
  defaultRatePerSqFt: number;
}

export interface WorkModelContext {
  group: THREE.Group;
  workType: string;
  totalLengthIn: number;
  totalWidthIn: number;
  totalHeightIn: number;
  lengthDisplay: string;
  widthDisplay: string;
  heightDisplay: string;
  shutters: number;
  shelves: number;
  drawers: number;
  hasJali: boolean;
  frameThicknessIn: number;
  topFrameIn: number;
  shutterWidthIn: number;
  shutterHeightIn: number;
  finish: FinishLike;
  glassOpt: GlassLike;
  qualityMode: 'low' | 'medium' | 'ultra';
  isSoftwareGl: boolean;
  maxAniso: number;
  texRes: number;
  openSet: Set<string>;
  animParts: AnimPartLike[];
  clickableMeshes: THREE.Object3D[];
  handleStyle?: string;
  handleColorHex?: number;
  ledStyle?: string;
  shutterStyle?: string;
  countertopHex?: number;
  makeProceduralTexture: (
    kind: 'marble' | 'granite' | 'quartz' | 'concrete' | 'wood' | 'tile' | 'floor' | 'mesh',
    baseHex: number,
    maxAniso: number,
    size?: number
  ) => THREE.CanvasTexture;
  createLabelSprite: (
    text: string,
    subText: string,
    bgHex: string,
    textHex?: string,
    maxAniso?: number
  ) => THREE.Sprite;
  makeBox: (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x?: number,
    y?: number,
    z?: number,
    cast?: boolean
  ) => THREE.Mesh;
  buildFrameRect: (
    group: THREE.Group,
    W: number,
    H: number,
    D: number,
    T: number,
    mat: THREE.Material,
    z?: number,
    yOffset?: number
  ) => void;
  tagClickable: (obj: THREE.Object3D, moduleId: string, clickableList: THREE.Object3D[]) => void;
  fmtIn: (n: number) => string;
}

function makeRoomFloor(ctx: WorkModelContext, W: number, D: number, y = 0) {
  const fTex = ctx.makeProceduralTexture('marble', 0xf3eee6, ctx.maxAniso, ctx.texRes);
  const span = Math.max(4.8, W * 2.25, D * 3.1);
  fTex.repeat.set(Math.max(2, Math.round(span * 0.9)), Math.max(2, Math.round(span * 0.9)));
  const floorMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: fTex,
    roughness: ctx.qualityMode === 'low' ? 0.30 : 0.10,
    metalness: 0.06,
    clearcoat: ctx.isSoftwareGl || ctx.qualityMode === 'low' ? 0 : 0.92,
    clearcoatRoughness: 0.08,
    reflectivity: 0.96,
    envMapIntensity: 1.38
  });
  const floor = ctx.makeBox(span, 0.04, span * 0.85, floorMat, 0, y - 0.02, 0.35, false);
  ctx.group.add(floor);
}

function makeWallOpening(ctx: WorkModelContext, W: number, H: number, D: number, yCenter: number) {
  // Realistic warm sunlit recessed architectural plaster wall around windows/ventilators/doors
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf0ebe1, roughness: 0.88, metalness: 0.01 });
  const sidePad = Math.max(0.45, W * 0.24);
  const topPad = Math.max(0.32, H * 0.16);
  const sillY = Math.max(0, yCenter - H / 2);
  const wt = Math.max(0.14, D * 0.92);
  const zBack = -0.02;

  // Left & Right wall pillars
  ctx.group.add(ctx.makeBox(sidePad, H + topPad + sillY, wt, wallMat, -W / 2 - sidePad / 2, (H + topPad + sillY) / 2, zBack));
  ctx.group.add(ctx.makeBox(sidePad, H + topPad + sillY, wt, wallMat, W / 2 + sidePad / 2, (H + topPad + sillY) / 2, zBack));
  // Header above opening
  ctx.group.add(ctx.makeBox(W + 0.02, topPad, wt, wallMat, 0, yCenter + H / 2 + topPad / 2, zBack));
  // Wall below window sill (if elevated)
  if (sillY > 0.05) {
    ctx.group.add(ctx.makeBox(W + 0.02, sillY, wt, wallMat, 0, sillY / 2, zBack));
  }
  // Golden-veined white marble sill ledge
  const sillTex = ctx.makeProceduralTexture('marble', ctx.countertopHex ?? 0xf7f4ef, ctx.maxAniso, ctx.texRes);
  const sillMat = new THREE.MeshPhysicalMaterial({
    map: sillTex,
    roughness: 0.12,
    metalness: 0.08,
    clearcoat: ctx.isSoftwareGl || ctx.qualityMode === 'low' ? 0 : 0.72,
    clearcoatRoughness: 0.10,
    envMapIntensity: 1.25
  });
  ctx.group.add(ctx.makeBox(W + 0.16, 0.048, wt + 0.11, sillMat, 0, sillY - 0.02, zBack + 0.03));
}

function addOpenBadge(ctx: WorkModelContext, text: string, x: number, y: number, z: number) {
  const sp = ctx.createLabelSprite(text, 'Click to Open / Close', 'rgba(15,23,42,0.92)', '#fde047', ctx.maxAniso);
  sp.scale.set(0.68, 0.17, 1);
  sp.position.set(x, y, z);
  ctx.group.add(sp);
}

function makeAluminiumMat(ctx: WorkModelContext, tintOverride?: number): THREE.MeshPhysicalMaterial {
  const isWood = Boolean(ctx.finish.woodGrain);
  const baseHex = tintOverride ?? ctx.finish.hex;
  const woodTex = isWood ? ctx.makeProceduralTexture('wood', baseHex, ctx.maxAniso, ctx.texRes) : null;
  return new THREE.MeshPhysicalMaterial({
    color: woodTex ? 0xffffff : baseHex,
    map: woodTex,
    metalness: isWood ? 0.08 : Math.min(0.96, Math.max(0.48, ctx.finish.metalness)),
    roughness: isWood ? 0.36 : Math.max(0.14, ctx.finish.roughness),
    clearcoat: isWood || ctx.qualityMode === 'low' || ctx.isSoftwareGl ? 0 : 0.68,
    clearcoatRoughness: 0.10,
    reflectivity: 0.98,
    envMapIntensity: isWood ? 1.05 : 1.78
  });
}

function makeSecondaryMat(ctx: WorkModelContext): THREE.MeshStandardMaterial {
  const hex = ctx.finish.secondaryHex ?? new THREE.Color(ctx.finish.hex).multiplyScalar(0.84).getHex();
  const isWood = Boolean(ctx.finish.woodGrain);
  const woodTex = isWood ? ctx.makeProceduralTexture('wood', hex, ctx.maxAniso, ctx.texRes) : null;
  return new THREE.MeshStandardMaterial({
    color: woodTex ? 0xffffff : hex,
    map: woodTex,
    metalness: isWood ? 0.06 : Math.max(0.22, ctx.finish.metalness * 0.85),
    roughness: isWood ? 0.52 : Math.min(0.56, ctx.finish.roughness + 0.08),
    envMapIntensity: isWood ? 0.85 : 1.35
  });
}

function makeGlassMat(ctx: WorkModelContext, forceFrosted = false): THREE.MeshPhysicalMaterial {
  const opt = ctx.glassOpt;
  const isFrosted = forceFrosted || /frost/i.test(opt.label) || ctx.shutterStyle === 'fluted-glass';
  const isMirror = /mirror/i.test(opt.label);
  return new THREE.MeshPhysicalMaterial({
    color: isMirror ? 0xe5ebf2 : isFrosted ? 0xf2f6fa : opt.color,
    transparent: !isMirror,
    opacity: isMirror ? 1.0 : isFrosted ? 0.74 : Math.max(0.24, opt.opacity),
    roughness: isMirror ? 0.015 : isFrosted ? 0.36 : Math.min(0.04, Math.max(0.02, opt.roughness)),
    metalness: isMirror ? 0.98 : isFrosted ? 0.06 : Math.max(0.18, opt.metalness),
    clearcoat: ctx.isSoftwareGl || ctx.qualityMode === 'low' ? 0 : 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0,
    envMapIntensity: 2.15,
    depthWrite: isMirror,
    side: THREE.DoubleSide
  });
}

function makeJaliMat(ctx: WorkModelContext): THREE.MeshStandardMaterial {
  const tex = ctx.makeProceduralTexture('mesh', 0x334155, ctx.maxAniso, Math.min(512, ctx.texRes));
  tex.repeat.set(3, 3);
  return new THREE.MeshStandardMaterial({
    map: tex,
    color: 0x475569,
    transparent: true,
    opacity: 0.78,
    roughness: 0.58,
    metalness: 0.45,
    side: THREE.DoubleSide
  });
}

function makeHandleMat(ctx: WorkModelContext): THREE.MeshStandardMaterial {
  if (typeof ctx.handleColorHex === 'number') {
    return new THREE.MeshStandardMaterial({ color: ctx.handleColorHex, metalness: 0.92, roughness: 0.16, envMapIntensity: 1.65 });
  }
  // High contrast realistic slim hardware handle
  const col = new THREE.Color(ctx.finish.hex);
  const lum = 0.299 * col.r + 0.587 * col.g + 0.114 * col.b;
  const hColor = lum < 0.35 ? 0xd9b87a : 0x161920;
  return new THREE.MeshStandardMaterial({ color: hColor, metalness: 0.92, roughness: 0.16, envMapIntensity: 1.65 });
}

function addWarmLedStrip(ctx: WorkModelContext, w: number, x: number, y: number, z: number, withLight = false) {
  if (ctx.ledStyle === 'none') return;
  const isCool = ctx.ledStyle === 'cool-strip';
  const ledMat = new THREE.MeshStandardMaterial({
    color: isCool ? 0xe0f2fe : 0xfff8de,
    emissive: isCool ? 0x7dd3fc : 0xffd278,
    emissiveIntensity: 2.25,
    roughness: 0.16
  });
  ctx.group.add(ctx.makeBox(w, 0.016, 0.02, ledMat, x, y, z, false));
  if (withLight && !ctx.isSoftwareGl && ctx.qualityMode !== 'low') {
    const pl = new THREE.PointLight(isCool ? 0xdbeafe : 0xffd28a, 1.45, 3.4, 1.5);
    pl.position.set(x, y - 0.04, z + 0.06);
    ctx.group.add(pl);
  }
}

const _gasketMat = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.72, metalness: 0.12 });

function makePanelWithFrame(
  ctx: WorkModelContext,
  W: number,
  H: number,
  T: number,
  D: number,
  frameMat: THREE.Material,
  infillMat: THREE.Material,
  castGlass = false
): THREE.Group {
  const g = new THREE.Group();
  ctx.buildFrameRect(g, W, H, D, T, frameMat, 0, 0);
  // Slim dark rubber glazing gasket bead inside the aluminium frame (authentic fabricated look)
  const innerW = Math.max(0.02, W - T * 1.9);
  const innerH = Math.max(0.02, H - T * 1.9);
  if (innerW > 0.08 && innerH > 0.08) {
    ctx.buildFrameRect(g, innerW + 0.012, innerH + 0.012, Math.max(0.018, D * 0.48), Math.min(0.008, T * 0.22), _gasketMat, 0, 0);
  }
  g.add(ctx.makeBox(innerW, innerH, Math.max(0.012, D * 0.30), infillMat, 0, 0, 0, castGlass));
  // Catalog shutter style accents (beveled designer grid mullions or architectural louvers)
  const addAccentBar = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const geo = ctx.isSoftwareGl
      ? new THREE.BoxGeometry(w, h, d)
      : new RoundedBoxGeometry(w, h, d, 2, Math.min(0.0025, Math.min(w, h, d) * 0.25));
    const m = new THREE.Mesh(geo, frameMat);
    m.position.set(x, y, z);
    m.castShadow = false;
    m.receiveShadow = true;
    g.add(m);
  };
  if (ctx.shutterStyle === 'grid-mullion' && innerW > 0.18 && innerH > 0.28) {
    const barT = Math.min(0.012, T * 0.32);
    addAccentBar(innerW, barT, D * 0.42, 0, innerH * 0.18, 0);
    addAccentBar(innerW, barT, D * 0.42, 0, -innerH * 0.18, 0);
    if (innerW > 0.34) {
      addAccentBar(barT, innerH, D * 0.42, 0, 0, 0);
    }
  } else if (ctx.shutterStyle === 'louver' && innerW > 0.14 && innerH > 0.26) {
    const cnt = Math.min(7, Math.max(3, Math.floor(innerH / 0.16)));
    for (let i = 1; i <= cnt; i++) {
      const ly = -innerH / 2 + (innerH / (cnt + 1)) * i;
      addAccentBar(innerW, 0.01, D * 0.44, 0, ly, 0.004);
    }
  }
  return g;
}

export function buildUniqueWorkModel(ctx: WorkModelContext) {
  const { group, workType: wt } = ctx;
  const maxDimIn = Math.max(ctx.totalLengthIn, ctx.totalHeightIn, ctx.totalWidthIn, 24);
  const scale = 2.75 / maxDimIn;
  const W = Math.max(0.55, ctx.totalLengthIn * scale);
  const H = Math.max(0.5, ctx.totalHeightIn * scale);
  const D = Math.max(0.11, ctx.totalWidthIn * scale);
  const T = Math.max(0.036, Math.min(0.085, ctx.frameThicknessIn * scale * 1.05));
  const shutters = Math.max(1, ctx.shutters);

  const frameMat = makeAluminiumMat(ctx);
  const secMat = makeSecondaryMat(ctx);
  const glassMat = makeGlassMat(ctx, false);
  const frostedMat = makeGlassMat(ctx, true);
  const handleMat = makeHandleMat(ctx);
  const jaliMat = makeJaliMat(ctx);
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.72, metalness: 0.1 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.16 });

  let badgeY = H + 0.28;
  let modelCenterY = H / 2;

  // ------------------------------------------------------------------
  // 1) SLIDING WINDOW (2, 3, 4 shutter + tracks + jali in wall opening)
  // ------------------------------------------------------------------
  if (wt === 'Sliding Window') {
    const sillH = 0.62;
    modelCenterY = sillH + H / 2;
    makeRoomFloor(ctx, W, 1.4, 0);
    makeWallOpening(ctx, W, H, D, modelCenterY);

    // Outer frame + bottom multi-track rails
    ctx.buildFrameRect(group, W, H, Math.max(0.14, D), T, frameMat, 0, modelCenterY);
    for (let tr = 0; tr < (ctx.hasJali ? 3 : 2); tr++) {
      const tz = -0.04 + tr * 0.04;
      group.add(ctx.makeBox(W - T * 1.9, 0.014, 0.016, steelMat, 0, sillH + T + 0.008, tz));
    }

    const bayW = (W - T * 1.8) / shutters + 0.015;
    for (let i = 0; i < shutters; i++) {
      const id = `sw_${i}`;
      const isOpen = ctx.openSet.has(id);
      const restX = -W / 2 + T * 0.9 + ((W - T * 1.8) / shutters) * (i + 0.5);
      const restZ = i % 2 === 0 ? 0.025 : -0.025;
      const sash = makePanelWithFrame(ctx, bayW, H - T * 2.1, T * 0.72, 0.04, frameMat, glassMat);
      sash.add(ctx.makeBox(0.018, 0.14, 0.026, handleMat, i === 0 ? bayW * 0.36 : -bayW * 0.36, 0, 0.026));
      sash.add(ctx.makeBox(bayW - T * 1.2, 0.012, 0.044, rubberMat, 0, -H / 2 + T + 0.01, 0));
      sash.position.set(restX, modelCenterY, restZ);
      ctx.tagClickable(sash, id, ctx.clickableMeshes);
      group.add(sash);

      const slideAmt = (W - T * 1.8) / shutters * 0.85;
      ctx.animParts.push({
        moduleId: id,
        kind: i % 2 === 0 ? 'slide-right' : 'slide-left',
        pivot: sash,
        restX,
        restY: modelCenterY,
        restZ,
        slideDist: slideAmt,
        openAngle: 0,
        progress: isOpen ? 1 : 0
      });
    }

    if (ctx.hasJali) {
      const jid = 'sw_jali';
      const jaliW = (W - T * 1.8) / shutters;
      const jx = -W / 2 + T * 0.9 + jaliW * 0.5;
      const jaliPanel = makePanelWithFrame(ctx, jaliW, H - T * 2.1, T * 0.58, 0.028, secMat, jaliMat);
      jaliPanel.add(ctx.makeBox(0.016, 0.1, 0.022, handleMat, jaliW * 0.32, 0, 0.02));
      jaliPanel.position.set(jx, modelCenterY, 0.068);
      ctx.tagClickable(jaliPanel, jid, ctx.clickableMeshes);
      group.add(jaliPanel);
      ctx.animParts.push({
        moduleId: jid,
        kind: 'slide-right',
        pivot: jaliPanel,
        restX: jx,
        restY: modelCenterY,
        restZ: 0.068,
        slideDist: jaliW * 0.9,
        openAngle: 0,
        progress: ctx.openSet.has(jid) ? 1 : 0
      });
    }
    badgeY = sillH + H + 0.28;
    addOpenBadge(ctx, `${shutters}-Shutter Sliding Window`, 0, modelCenterY + H / 2 + 0.12, 0.18);
  }

  // ------------------------------------------------------------------
  // 2) CASEMENT WINDOW (Swinging hinged palay + crank/handles)
  // ------------------------------------------------------------------
  else if (wt === 'Casement Window') {
    const sillH = 0.62;
    modelCenterY = sillH + H / 2;
    makeRoomFloor(ctx, W, 1.4, 0);
    makeWallOpening(ctx, W, H, D, modelCenterY);
    ctx.buildFrameRect(group, W, H, Math.max(0.14, D), T, frameMat, 0, modelCenterY);

    const panels = Math.max(1, Math.min(4, shutters));
    const leafW = (W - T * 2) / panels;
    // Center mullion dividers
    for (let i = 1; i < panels; i++) {
      const mx = -W / 2 + T + leafW * i;
      group.add(ctx.makeBox(T * 0.65, H - T * 2, Math.max(0.1, D * 0.72), frameMat, mx, modelCenterY, 0));
    }
    for (let i = 0; i < panels; i++) {
      const id = `cw_${i}`;
      const isLeft = i % 2 === 0;
      const hingeX = -W / 2 + T + leafW * (isLeft ? i : i + 1);
      const pivot = new THREE.Group();
      pivot.position.set(hingeX, modelCenterY, 0.03);
      const leaf = makePanelWithFrame(ctx, leafW - 0.014, H - T * 2.1, T * 0.75, 0.044, frameMat, glassMat);
      leaf.position.set(isLeft ? leafW / 2 : -leafW / 2, 0, 0);
      // Lever handle
      leaf.add(ctx.makeBox(0.02, 0.13, 0.026, handleMat, isLeft ? leafW * 0.36 : -leafW * 0.36, 0, 0.03));
      // Visible hinges on pivot edge
      group.add(ctx.makeBox(0.02, 0.08, 0.028, steelMat, hingeX, modelCenterY + H * 0.28, 0.04));
      group.add(ctx.makeBox(0.02, 0.08, 0.028, steelMat, hingeX, modelCenterY - H * 0.28, 0.04));
      pivot.add(leaf);
      ctx.tagClickable(pivot, id, ctx.clickableMeshes);
      group.add(pivot);
      ctx.animParts.push({
        moduleId: id,
        kind: isLeft ? 'door-left' : 'door-right',
        pivot,
        restX: hingeX,
        restY: modelCenterY,
        restZ: 0.03,
        slideDist: 0,
        openAngle: isLeft ? -1.35 : 1.35,
        progress: ctx.openSet.has(id) ? 1 : 0
      });
    }
    badgeY = sillH + H + 0.28;
    addOpenBadge(ctx, 'Casement Window', 0, modelCenterY + H / 2 + 0.12, 0.18);
  }

  // ------------------------------------------------------------------
  // 3) FIXED WINDOW (Mullion grid + optional top tilt vent)
  // ------------------------------------------------------------------
  else if (wt === 'Fixed Window') {
    const sillH = 0.6;
    modelCenterY = sillH + H / 2;
    makeRoomFloor(ctx, W, 1.4, 0);
    makeWallOpening(ctx, W, H, D, modelCenterY);
    ctx.buildFrameRect(group, W, H, Math.max(0.14, D), T, frameMat, 0, modelCenterY);

    const cols = Math.max(1, Math.min(5, shutters));
    const colW = (W - T * 2) / cols;
    const transomH = H * 0.28;
    // Transom horizontal bar for realistic top vent bay
    const transY = modelCenterY + H / 2 - T - transomH;
    group.add(ctx.makeBox(W - T * 2, T * 0.62, Math.max(0.1, D * 0.7), frameMat, 0, transY, 0));
    for (let i = 1; i < cols; i++) {
      group.add(ctx.makeBox(T * 0.6, H - T * 2, Math.max(0.1, D * 0.68), frameMat, -W / 2 + T + colW * i, modelCenterY, 0));
    }
    // Fixed lower glass panels
    for (let i = 0; i < cols; i++) {
      const cx = -W / 2 + T + colW * (i + 0.5);
      const lowH = H - T * 2.2 - transomH;
      group.add(ctx.makeBox(colW - T * 0.6, lowH, 0.018, glassMat, cx, sillH + T + lowH / 2, 0, false));
      // Top awning vent (clickable!)
      const vid = `fw_vent_${i}`;
      const vPivot = new THREE.Group();
      const topY = modelCenterY + H / 2 - T;
      vPivot.position.set(cx, topY, 0.02);
      const vLeaf = makePanelWithFrame(ctx, colW - 0.02, transomH - 0.015, T * 0.62, 0.036, frameMat, glassMat);
      vLeaf.position.set(0, -transomH / 2, 0);
      vLeaf.add(ctx.makeBox(0.1, 0.018, 0.024, handleMat, 0, -transomH * 0.35, 0.025));
      vPivot.add(vLeaf);
      ctx.tagClickable(vPivot, vid, ctx.clickableMeshes);
      group.add(vPivot);
      ctx.animParts.push({
        moduleId: vid,
        kind: 'tilt-open',
        pivot: vPivot,
        restX: cx,
        restY: topY,
        restZ: 0.02,
        slideDist: 0,
        openAngle: -0.62,
        progress: ctx.openSet.has(vid) ? 1 : 0
      });
    }
    badgeY = sillH + H + 0.28;
    addOpenBadge(ctx, 'Fixed Window + Top Vent', 0, modelCenterY + H / 2 + 0.12, 0.18);
  }

  // ------------------------------------------------------------------
  // 4) VENTILATION / VENTILATOR (Louver blades + tilt flap + mesh jali)
  // ------------------------------------------------------------------
  else if (wt === 'Ventilation / Ventilator' || wt === 'Ventilation') {
    const sillH = 0.9;
    modelCenterY = sillH + H / 2;
    makeRoomFloor(ctx, W, 1.3, 0);
    makeWallOpening(ctx, W, H, D, modelCenterY);
    ctx.buildFrameRect(group, W, H, Math.max(0.14, D), T, frameMat, 0, modelCenterY);

    const bladeCount = Math.max(5, Math.min(14, Math.floor(ctx.totalHeightIn / 3.5)));
    const flapGroup = new THREE.Group();
    const fid = 'vent_flap';
    flapGroup.position.set(0, modelCenterY + H / 2 - T, 0.02);
    for (let i = 0; i < bladeCount; i++) {
      const ly = -((H - T * 2.2) / (bladeCount + 1)) * (i + 1);
      const blade = ctx.makeBox(W - T * 2.2, 0.022, D * 0.65, i % 2 === 0 ? frameMat : secMat, 0, ly, 0);
      blade.rotation.x = 0.42;
      flapGroup.add(blade);
    }
    ctx.tagClickable(flapGroup, fid, ctx.clickableMeshes);
    group.add(flapGroup);
    ctx.animParts.push({
      moduleId: fid,
      kind: 'tilt-open',
      pivot: flapGroup,
      restX: 0,
      restY: modelCenterY + H / 2 - T,
      restZ: 0.02,
      slideDist: 0,
      openAngle: -0.45,
      progress: ctx.openSet.has(fid) ? 1 : 0
    });
    if (ctx.hasJali) {
      group.add(ctx.makeBox(W - T * 2, H - T * 2, 0.01, jaliMat, 0, modelCenterY, -D * 0.3, false));
    }
    // Exhaust fan ring preview for bathroom ventilator realism
    const fanGeo = new THREE.TorusGeometry(Math.min(W, H) * 0.24, 0.014, 10, 28);
    const fanRing = new THREE.Mesh(fanGeo, steelMat);
    fanRing.position.set(0, modelCenterY, -0.02);
    group.add(fanRing);
    badgeY = sillH + H + 0.28;
    addOpenBadge(ctx, 'Ventilator Louvers', 0, modelCenterY + H / 2 + 0.12, 0.18);
  }

  // ------------------------------------------------------------------
  // 5) SLIDING DOOR (Tall heavy sliding door + lock + bottom track + jali)
  // ------------------------------------------------------------------
  else if (wt === 'Sliding Door') {
    makeRoomFloor(ctx, W, 1.8, 0);
    makeWallOpening(ctx, W, H, D, H / 2);
    ctx.buildFrameRect(group, W, H, Math.max(0.16, D), T * 1.15, frameMat, 0, H / 2);
    // Floor threshold track
    group.add(ctx.makeBox(W, 0.026, Math.max(0.16, D), steelMat, 0, 0.013, 0));

    const doorCount = Math.max(2, Math.min(4, shutters));
    const doorW = (W - T * 2) / doorCount + 0.02;
    for (let i = 0; i < doorCount; i++) {
      const id = `sd_${i}`;
      const rx = -W / 2 + T + ((W - T * 2) / doorCount) * (i + 0.5);
      const rz = i % 2 === 0 ? 0.032 : -0.032;
      const door = makePanelWithFrame(ctx, doorW, H - T * 2.1, T * 0.88, 0.05, frameMat, glassMat);
      // Heavy mid-rail kick protection
      door.add(ctx.makeBox(doorW - T, T * 1.2, 0.052, frameMat, 0, -H * 0.15, 0));
      // Tall pull handle + lock escutcheon
      door.add(ctx.makeBox(0.026, 0.36, 0.038, handleMat, i % 2 === 0 ? doorW * 0.35 : -doorW * 0.35, -0.06, 0.04));
      door.add(ctx.makeBox(0.04, 0.09, 0.034, steelMat, i % 2 === 0 ? doorW * 0.39 : -doorW * 0.39, -0.06, 0.036));
      door.position.set(rx, H / 2, rz);
      ctx.tagClickable(door, id, ctx.clickableMeshes);
      group.add(door);
      ctx.animParts.push({
        moduleId: id,
        kind: i % 2 === 0 ? 'slide-right' : 'slide-left',
        pivot: door,
        restX: rx,
        restY: H / 2,
        restZ: rz,
        slideDist: doorW * 0.82,
        openAngle: 0,
        progress: ctx.openSet.has(id) ? 1 : 0
      });
    }
    if (ctx.hasJali) {
      const jid = 'sd_jali';
      const jx = -W / 2 + T + doorW * 0.5;
      const jp = makePanelWithFrame(ctx, doorW * 0.96, H - T * 2.1, T * 0.65, 0.032, secMat, jaliMat);
      jp.position.set(jx, H / 2, 0.075);
      ctx.tagClickable(jp, jid, ctx.clickableMeshes);
      group.add(jp);
      ctx.animParts.push({
        moduleId: jid,
        kind: 'slide-right',
        pivot: jp,
        restX: jx,
        restY: H / 2,
        restZ: 0.075,
        slideDist: doorW * 0.85,
        openAngle: 0,
        progress: ctx.openSet.has(jid) ? 1 : 0
      });
    }
    addOpenBadge(ctx, 'Heavy Sliding Door', 0, H + 0.14, 0.2);
  }

  // ------------------------------------------------------------------
  // 6) HINGED DOOR (Single or Double 90° swing door + lock + panel)
  // ------------------------------------------------------------------
  else if (wt === 'Hinged Door') {
    makeRoomFloor(ctx, W, 1.8, 0);
    makeWallOpening(ctx, W, H, D, H / 2);
    ctx.buildFrameRect(group, W, H, Math.max(0.16, D), T * 1.15, frameMat, 0, H / 2);

    const leaves = Math.max(1, Math.min(2, shutters));
    const leafW = (W - T * 2) / leaves;
    for (let i = 0; i < leaves; i++) {
      const id = `hd_${i}`;
      const isLeft = i === 0;
      const hingeX = isLeft ? -W / 2 + T : W / 2 - T;
      const pivot = new THREE.Group();
      pivot.position.set(hingeX, H / 2, 0.02);
      const leaf = new THREE.Group();
      ctx.buildFrameRect(leaf, leafW - 0.014, H - T * 1.25, 0.055, T * 0.95, frameMat, 0, 0);
      // Lower solid aluminium panel + upper glass panel
      leaf.add(ctx.makeBox(leafW - T * 1.9, H * 0.44, 0.036, secMat, 0, -H * 0.22, 0));
      leaf.add(ctx.makeBox(leafW - T * 1.9, H * 0.42, 0.02, glassMat, 0, H * 0.23, 0, false));
      // Decorative mid rail
      leaf.add(ctx.makeBox(leafW - T * 0.9, T * 0.9, 0.056, frameMat, 0, 0.02, 0));
      // Mortise handle + keyhole plate
      const hX = isLeft ? leafW * 0.36 : -leafW * 0.36;
      leaf.add(ctx.makeBox(0.035, 0.16, 0.02, steelMat, hX, -0.04, 0.032));
      leaf.add(ctx.makeBox(0.11, 0.022, 0.048, handleMat, isLeft ? hX - 0.04 : hX + 0.04, -0.01, 0.048));
      leaf.position.set(isLeft ? leafW / 2 : -leafW / 2, 0, 0);
      // Hinges
      for (const hy of [-0.34, 0, 0.34]) {
        group.add(ctx.makeBox(0.024, 0.095, 0.032, steelMat, hingeX, H / 2 + H * hy, 0.045));
      }
      pivot.add(leaf);
      ctx.tagClickable(pivot, id, ctx.clickableMeshes);
      group.add(pivot);
      ctx.animParts.push({
        moduleId: id,
        kind: isLeft ? 'door-left' : 'door-right',
        pivot,
        restX: hingeX,
        restY: H / 2,
        restZ: 0.02,
        slideDist: 0,
        openAngle: isLeft ? -1.52 : 1.52,
        progress: ctx.openSet.has(id) ? 1 : 0
      });
    }
    addOpenBadge(ctx, 'Hinged Door (90° Open)', 0, H + 0.14, 0.2);
  }

  // ------------------------------------------------------------------
  // 7) FOLDING DOOR (Accordion bi-fold multi-panel doors)
  // ------------------------------------------------------------------
  else if (wt === 'Folding Door') {
    makeRoomFloor(ctx, W, 1.8, 0);
    makeWallOpening(ctx, W, H, D, H / 2);
    ctx.buildFrameRect(group, W, H, Math.max(0.16, D), T * 1.1, frameMat, 0, H / 2);
    group.add(ctx.makeBox(W, 0.028, Math.max(0.16, D), steelMat, 0, 0.014, 0));

    const panels = Math.max(3, Math.min(6, shutters < 3 ? 4 : shutters));
    const pw = (W - T * 2) / panels;
    for (let i = 0; i < panels; i++) {
      const id = `fd_${i}`;
      const isLeft = i % 2 === 0;
      const hingeX = -W / 2 + T + pw * (isLeft ? i : i + 1);
      const pivot = new THREE.Group();
      pivot.position.set(hingeX, H / 2, 0.02);
      const leaf = makePanelWithFrame(ctx, pw - 0.012, H - T * 2.1, T * 0.72, 0.042, frameMat, glassMat);
      leaf.add(ctx.makeBox(0.02, 0.22, 0.028, handleMat, isLeft ? pw * 0.32 : -pw * 0.32, -0.05, 0.032));
      leaf.position.set(isLeft ? pw / 2 : -pw / 2, 0, 0);
      pivot.add(leaf);
      ctx.tagClickable(pivot, id, ctx.clickableMeshes);
      group.add(pivot);
      ctx.animParts.push({
        moduleId: id,
        kind: isLeft ? 'fold-left' : 'fold-right',
        pivot,
        restX: hingeX,
        restY: H / 2,
        restZ: 0.02,
        slideDist: 0,
        openAngle: isLeft ? -1.18 : 1.18,
        progress: ctx.openSet.has(id) ? 1 : 0
      });
    }
    addOpenBadge(ctx, `${panels}-Panel Folding Door`, 0, H + 0.14, 0.2);
  }

  // ------------------------------------------------------------------
  // 8) BATHROOM DOOR (PVC / Aluminium solid + frosted top louvers)
  // ------------------------------------------------------------------
  else if (wt === 'Bathroom Door') {
    makeRoomFloor(ctx, W, 1.6, 0);
    makeWallOpening(ctx, W, H, D, H / 2);
    ctx.buildFrameRect(group, W, H, Math.max(0.15, D), T * 1.1, frameMat, 0, H / 2);

    const id = 'bd_0';
    const leafW = W - T * 2;
    const pivot = new THREE.Group();
    pivot.position.set(-W / 2 + T, H / 2, 0.02);
    const leaf = new THREE.Group();
    ctx.buildFrameRect(leaf, leafW - 0.014, H - T * 1.3, 0.048, T * 0.85, frameMat, 0, 0);
    // Waterproof ribbed PVC/Alu lower panels
    leaf.add(ctx.makeBox(leafW - T * 1.6, H * 0.62, 0.034, secMat, 0, -H * 0.14, 0));
    for (let r = 0; r < 5; r++) {
      leaf.add(ctx.makeBox(leafW - T * 2.2, 0.018, 0.042, frameMat, 0, -H * 0.36 + r * (H * 0.1), 0));
    }
    // Frosted top glass + bottom air louver vents
    leaf.add(ctx.makeBox(leafW - T * 1.7, H * 0.24, 0.022, frostedMat, 0, H * 0.32, 0, false));
    for (let v = 0; v < 4; v++) {
      const lv = ctx.makeBox(leafW * 0.56, 0.016, 0.052, handleMat, 0, -H * 0.4 + v * 0.036, 0.005);
      lv.rotation.x = 0.4;
      leaf.add(lv);
    }
    // Privacy thumb-turn lock + handle
    leaf.add(ctx.makeBox(0.032, 0.13, 0.022, steelMat, leafW * 0.36, -0.02, 0.028));
    leaf.add(ctx.makeBox(0.1, 0.02, 0.04, handleMat, leafW * 0.32, 0.0, 0.042));
    leaf.position.set(leafW / 2, 0, 0);
    pivot.add(leaf);
    ctx.tagClickable(pivot, id, ctx.clickableMeshes);
    group.add(pivot);
    ctx.animParts.push({
      moduleId: id,
      kind: 'door-left',
      pivot,
      restX: -W / 2 + T,
      restY: H / 2,
      restZ: 0.02,
      slideDist: 0,
      openAngle: -1.5,
      progress: ctx.openSet.has(id) ? 1 : 0
    });
    addOpenBadge(ctx, 'Bathroom Door (PVC/Alu)', 0, H + 0.14, 0.2);
  }

  // ------------------------------------------------------------------
  // 9) ALUMINIUM WARDROBE (Tall almari + shelves + clothes + hangers + drawers)
  // ------------------------------------------------------------------
  else if (wt === 'Aluminium Wardrobe') {
    const wd = Math.max(0.52, D);
    makeRoomFloor(ctx, W, wd + 1.4, 0);
    // Outer carcass box (open front)
    group.add(ctx.makeBox(W, H, 0.035, secMat, 0, H / 2, -wd / 2 + 0.018)); // back
    group.add(ctx.makeBox(0.038, H, wd, frameMat, -W / 2 + 0.019, H / 2, 0)); // left
    group.add(ctx.makeBox(0.038, H, wd, frameMat, W / 2 - 0.019, H / 2, 0)); // right
    group.add(ctx.makeBox(W, 0.042, wd, frameMat, 0, H - 0.021, 0)); // top
    group.add(ctx.makeBox(W, 0.09, wd - 0.04, new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }), 0, 0.045, -0.02)); // plinth
    group.add(ctx.makeBox(W, 0.035, wd, secMat, 0, 0.1, 0)); // floor deck

    // Warm LED interior strip
    addWarmLedStrip(ctx, W - 0.18, 0, H - 0.06, wd * 0.2, true);

    const doorCount = Math.max(2, Math.min(4, shutters));
    const colW = (W - 0.076) / doorCount;
    // Vertical dividers
    for (let i = 1; i < doorCount; i++) {
      group.add(ctx.makeBox(0.028, H - 0.14, wd - 0.06, secMat, -W / 2 + 0.038 + colW * i, H / 2 + 0.03, -0.02));
    }

    // Interior shelves + folded clothes + hanging rail + shirts
    const clothColors = [0x38bdf8, 0xf43f5e, 0xfbbf24, 0x10b981, 0x8b5cf6, 0xf8fafc, 0xf97316];
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 });
    const sc = Math.max(3, ctx.shelves || 4);
    for (let i = 0; i < doorCount; i++) {
      const cx = -W / 2 + 0.038 + colW * (i + 0.5);
      if (i === 0) {
        // Hanging rod + hung shirts
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, colW - 0.05, 12), steelMat);
        rod.rotation.z = Math.PI / 2;
        rod.position.set(cx, H * 0.78, 0);
        group.add(rod);
        for (let h = 0; h < 4; h++) {
          const sx = cx - colW * 0.28 + h * (colW * 0.18);
          const shirtMat = new THREE.MeshStandardMaterial({ color: clothColors[h % clothColors.length], roughness: 0.78 });
          group.add(ctx.makeBox(0.055, H * 0.28, wd * 0.52, shirtMat, sx, H * 0.61, 0));
        }
        // Bottom shelf below rod
        group.add(ctx.makeBox(colW - 0.04, 0.022, wd - 0.08, shelfMat, cx, H * 0.36, -0.01));
      } else {
        for (let s = 1; s <= sc; s++) {
          const sy = 0.38 + ((H - 0.52) / (sc + 1)) * s;
          group.add(ctx.makeBox(colW - 0.04, 0.022, wd - 0.08, shelfMat, cx, sy, -0.01));
          // Folded clothes stacks on shelves
          if (s <= sc - 1) {
            const stackMat = new THREE.MeshStandardMaterial({ color: clothColors[(s + i * 2) % clothColors.length], roughness: 0.85 });
            group.add(ctx.makeBox(colW * 0.42, 0.09, wd * 0.46, stackMat, cx - colW * 0.14, sy + 0.056, -0.02));
          }
        }
      }
    }

    // Internal pull-out drawers at bottom
    const dCount = Math.max(1, Math.min(2, ctx.drawers || 2));
    for (let d = 0; d < dCount; d++) {
      const did = `wd_drw_${d}`;
      const drw = new THREE.Group();
      const dy = 0.19 + d * 0.16;
      const dw = colW - 0.05;
      const dx = -W / 2 + 0.038 + colW * 0.5;
      drw.add(ctx.makeBox(dw, 0.14, wd - 0.08, secMat, 0, 0, 0));
      drw.add(ctx.makeBox(dw + 0.01, 0.145, 0.022, frameMat, 0, 0, (wd - 0.06) / 2));
      drw.add(ctx.makeBox(dw * 0.42, 0.016, 0.028, handleMat, 0, 0.01, (wd - 0.06) / 2 + 0.02));
      drw.position.set(dx, dy, 0);
      ctx.tagClickable(drw, did, ctx.clickableMeshes);
      group.add(drw);
      ctx.animParts.push({
        moduleId: did,
        kind: 'drawer',
        pivot: drw,
        restX: dx,
        restY: dy,
        restZ: 0,
        slideDist: wd * 0.55,
        openAngle: 0,
        progress: ctx.openSet.has(did) ? 1 : 0
      });
    }

    // Hinged doors (swing 90° open!)
    for (let i = 0; i < doorCount; i++) {
      const id = `wd_door_${i}`;
      const isLeft = i % 2 === 0;
      const hingeX = -W / 2 + 0.038 + colW * (isLeft ? i : i + 1);
      const pivot = new THREE.Group();
      pivot.position.set(hingeX, H / 2 + 0.03, wd / 2 + 0.015);
      const door = new THREE.Group();
      door.add(ctx.makeBox(colW - 0.012, H - 0.15, 0.026, frameMat, 0, 0, 0));
      // Shaker panel trim / mirror inset on center door
      if (i === 1 && doorCount >= 3) {
        door.add(ctx.makeBox(colW - 0.12, H * 0.72, 0.016, makeGlassMat({ ...ctx, glassOpt: { ...ctx.glassOpt, label: 'Mirror' } }), 0, 0.04, 0.012, false));
      } else {
        door.add(ctx.makeBox(colW - 0.09, H - 0.25, 0.012, secMat, 0, 0, 0.012));
      }
      // Tall slim handle
      door.add(ctx.makeBox(0.018, Math.min(0.46, H * 0.24), 0.028, handleMat, isLeft ? colW * 0.36 : -colW * 0.36, -0.04, 0.026));
      door.position.set(isLeft ? colW / 2 : -colW / 2, 0, 0);
      pivot.add(door);
      ctx.tagClickable(pivot, id, ctx.clickableMeshes);
      group.add(pivot);
      ctx.animParts.push({
        moduleId: id,
        kind: isLeft ? 'door-left' : 'door-right',
        pivot,
        restX: hingeX,
        restY: H / 2 + 0.03,
        restZ: wd / 2 + 0.015,
        slideDist: 0,
        openAngle: isLeft ? -1.62 : 1.62,
        progress: ctx.openSet.has(id) ? 1 : 0
      });
    }
    addOpenBadge(ctx, `${doorCount}-Door Wardrobe`, 0, H + 0.16, wd / 2 + 0.12);
  }

  // ------------------------------------------------------------------
  // 10) SHOWCASE / DISPLAY RACK (Illuminated glass shelves + sliding glass doors)
  // ------------------------------------------------------------------
  else if (wt === 'Showcase / Display Rack') {
    const sd = Math.max(0.42, D);
    makeRoomFloor(ctx, W, sd + 1.4, 0);
    // Solid lower base cabinet + upper glass display tower
    const baseH = H * 0.24;
    group.add(ctx.makeBox(W, baseH, sd, frameMat, 0, baseH / 2, 0));
    group.add(ctx.makeBox(W, H - baseH, 0.028, secMat, 0, baseH + (H - baseH) / 2, -sd / 2 + 0.014));
    ctx.buildFrameRect(group, W, H - baseH, sd, T * 0.85, frameMat, 0, baseH + (H - baseH) / 2);
    // Side glass panels
    group.add(ctx.makeBox(0.018, H - baseH - T * 2, sd - T * 2, glassMat, -W / 2 + T / 2, baseH + (H - baseH) / 2, 0, false));
    group.add(ctx.makeBox(0.018, H - baseH - T * 2, sd - T * 2, glassMat, W / 2 - T / 2, baseH + (H - baseH) / 2, 0, false));
    addWarmLedStrip(ctx, W - T * 2.5, 0, H - T * 1.1, 0, true);

    // Glass shelves + decorative display items
    const tiers = Math.max(3, ctx.shelves || 4);
    const decoCols = [0xf59e0b, 0x38bdf8, 0xf43f5e, 0x10b981, 0xa855f7];
    for (let t = 1; t <= tiers; t++) {
      const sy = baseH + ((H - baseH - T) / (tiers + 1)) * t;
      group.add(ctx.makeBox(W - T * 1.9, 0.016, sd - 0.08, glassMat, 0, sy, 0, false));
      // Display trophies / vases
      for (let k = 0; k < 3; k++) {
        const vx = -W * 0.3 + k * (W * 0.3);
        const vMat = new THREE.MeshPhysicalMaterial({ color: decoCols[(t + k) % decoCols.length], roughness: 0.16, metalness: 0.65 });
        const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.14, 14), vMat);
        vase.position.set(vx, sy + 0.08, 0);
        group.add(vase);
      }
    }

    // Sliding front glass doors
    const dw = (W - T * 1.8) / 2;
    for (let i = 0; i < 2; i++) {
      const id = `sc_glass_${i}`;
      const rx = -W / 2 + T * 0.9 + dw * (i + 0.5);
      const rz = i === 0 ? sd / 2 + 0.015 : sd / 2 - 0.025;
      const gp = makePanelWithFrame(ctx, dw, H - baseH - T * 2, T * 0.45, 0.026, frameMat, glassMat);
      gp.add(ctx.makeBox(0.018, 0.16, 0.022, handleMat, i === 0 ? dw * 0.36 : -dw * 0.36, 0, 0.02));
      gp.position.set(rx, baseH + (H - baseH) / 2, rz);
      ctx.tagClickable(gp, id, ctx.clickableMeshes);
      group.add(gp);
      ctx.animParts.push({
        moduleId: id,
        kind: i === 0 ? 'slide-right' : 'slide-left',
        pivot: gp,
        restX: rx,
        restY: baseH + (H - baseH) / 2,
        restZ: rz,
        slideDist: dw * 0.85,
        openAngle: 0,
        progress: ctx.openSet.has(id) ? 1 : 0
      });
    }
    addOpenBadge(ctx, 'Glass Display Showcase', 0, H + 0.16, sd / 2 + 0.1);
  }

  // ------------------------------------------------------------------
  // 11) PARTITION (Floor-to-ceiling office/room glass wall + hinged door)
  // ------------------------------------------------------------------
  else if (wt === 'Partition') {
    makeRoomFloor(ctx, W, 1.8, 0);
    ctx.buildFrameRect(group, W, H, Math.max(0.11, D), T * 0.95, frameMat, 0, H / 2);

    const bays = Math.max(3, shutters);
    const bayW = (W - T * 2) / bays;
    const doorIdx = Math.floor(bays / 2);
    // Horizontal waist rail across fixed panels
    for (let i = 0; i < bays; i++) {
      const bx = -W / 2 + T + bayW * (i + 0.5);
      if (i > 0) {
        group.add(ctx.makeBox(T * 0.72, H - T * 2, Math.max(0.09, D * 0.85), frameMat, -W / 2 + T + bayW * i, H / 2, 0));
      }
      if (i === doorIdx) {
        // Integrated office swing door!
        const id = 'part_door';
        const pivot = new THREE.Group();
        pivot.position.set(bx - bayW / 2, H * 0.41, 0.02);
        const leaf = makePanelWithFrame(ctx, bayW - 0.018, H * 0.82 - T, T * 0.7, 0.044, frameMat, glassMat);
        leaf.add(ctx.makeBox(0.024, 0.34, 0.04, steelMat, bayW * 0.34, -0.05, 0.036));
        leaf.position.set(bayW / 2, 0, 0);
        pivot.add(leaf);
        ctx.tagClickable(pivot, id, ctx.clickableMeshes);
        group.add(pivot);
        ctx.animParts.push({
          moduleId: id,
          kind: 'door-left',
          pivot,
          restX: bx - bayW / 2,
          restY: H * 0.41,
          restZ: 0.02,
          slideDist: 0,
          openAngle: -1.48,
          progress: ctx.openSet.has(id) ? 1 : 0
        });
        // Header transom above door
        group.add(ctx.makeBox(bayW - T * 0.5, T * 0.65, D * 0.85, frameMat, bx, H * 0.82, 0));
        group.add(ctx.makeBox(bayW - 0.03, H * 0.16, 0.018, glassMat, bx, H * 0.91, 0, false));
      } else {
        // Fixed glass bay with waist aluminium/frosted privacy band
        group.add(ctx.makeBox(bayW - T * 0.5, H * 0.32, 0.03, secMat, bx, H * 0.16 + T * 0.5, 0));
        group.add(ctx.makeBox(bayW - T * 0.5, H * 0.62, 0.018, glassMat, bx, H * 0.64, 0, false));
        group.add(ctx.makeBox(bayW - T * 0.5, T * 0.62, D * 0.8, frameMat, bx, H * 0.34, 0));
      }
    }
    addOpenBadge(ctx, 'Office / Room Partition', 0, H + 0.15, 0.18);
  }

  // ------------------------------------------------------------------
  // 12) SHOP FRONT (Wide storefront glass + fascia signboard + double entrance doors)
  // ------------------------------------------------------------------
  else if (wt === 'Shop Front') {
    makeRoomFloor(ctx, W, 2.2, 0);
    // Heavy signboard fascia box on top
    const fasciaH = Math.max(0.28, H * 0.16);
    const bodyH = H - fasciaH;
    group.add(ctx.makeBox(W + 0.08, fasciaH, Math.max(0.26, D * 1.4), frameMat, 0, bodyH + fasciaH / 2, 0.04));
    addWarmLedStrip(ctx, W - 0.1, 0, bodyH + 0.01, 0.12, true);
    const signSp = ctx.createLabelSprite('SHOP FRONT', `${ctx.lengthDisplay} × ${ctx.heightDisplay}`, 'rgba(15,23,42,0.9)', '#fde047', ctx.maxAniso);
    signSp.scale.set(Math.min(1.2, W * 0.6), 0.18, 1);
    signSp.position.set(0, bodyH + fasciaH / 2, 0.2);
    group.add(signSp);

    ctx.buildFrameRect(group, W, bodyH, Math.max(0.16, D), T * 1.1, frameMat, 0, bodyH / 2);
    // Two wide glass display sides + double swing entrance doors in center
    const doorPairW = Math.min(W * 0.44, bodyH * 0.72);
    const sideW = (W - T * 2 - doorPairW) / 2;

    if (sideW > 0.15) {
      // Left & Right large showcase fixed glass bays
      for (const sgn of [-1, 1]) {
        const sx = sgn * (doorPairW / 2 + sideW / 2);
        group.add(ctx.makeBox(T * 0.85, bodyH - T * 2, Math.max(0.14, D), frameMat, sgn * (doorPairW / 2), bodyH / 2, 0));
        group.add(ctx.makeBox(sideW - T * 0.5, bodyH - T * 2.2, 0.022, glassMat, sx, bodyH / 2, 0, false));
        // Lower kick plate
        group.add(ctx.makeBox(sideW, 0.14, 0.06, secMat, sx, 0.08, 0));
      }
    }
    // Center double entrance doors
    const dlW = doorPairW / 2;
    const doorH = bodyH * 0.82;
    group.add(ctx.makeBox(doorPairW, T * 0.85, Math.max(0.14, D), frameMat, 0, doorH, 0));
    group.add(ctx.makeBox(doorPairW - T * 0.4, bodyH - doorH - T, 0.02, glassMat, 0, doorH + (bodyH - doorH) / 2, 0, false));

    for (let i = 0; i < 2; i++) {
      const id = `sf_door_${i}`;
      const isLeft = i === 0;
      const hx = isLeft ? -doorPairW / 2 + 0.02 : doorPairW / 2 - 0.02;
      const pivot = new THREE.Group();
      pivot.position.set(hx, doorH / 2, 0.03);
      const leaf = makePanelWithFrame(ctx, dlW - 0.014, doorH - 0.04, T * 0.75, 0.046, frameMat, glassMat);
      // Long vertical stainless push/pull handles
      leaf.add(ctx.makeBox(0.022, 0.46, 0.042, steelMat, isLeft ? dlW * 0.34 : -dlW * 0.34, 0, 0.04));
      leaf.position.set(isLeft ? dlW / 2 : -dlW / 2, 0, 0);
      pivot.add(leaf);
      ctx.tagClickable(pivot, id, ctx.clickableMeshes);
      group.add(pivot);
      ctx.animParts.push({
        moduleId: id,
        kind: isLeft ? 'door-left' : 'door-right',
        pivot,
        restX: hx,
        restY: doorH / 2,
        restZ: 0.03,
        slideDist: 0,
        openAngle: isLeft ? -1.42 : 1.42,
        progress: ctx.openSet.has(id) ? 1 : 0
      });
    }
    badgeY = H + 0.25;
  }

  // ------------------------------------------------------------------
  // 13) CURTAIN WALL / GLASS FRONT (Tall architectural mullion-transom facade)
  // ------------------------------------------------------------------
  else if (wt === 'Curtain Wall / Glass Front') {
    makeRoomFloor(ctx, W, 2.2, 0);
    const cols = Math.max(3, Math.min(6, shutters + 1));
    const rows = Math.max(3, Math.min(5, Math.round(ctx.totalHeightIn / 34)));
    const cw = W / cols;
    const rh = H / rows;
    const mulD = Math.max(0.14, D);

    // Outer & grid mullions
    for (let c = 0; c <= cols; c++) {
      group.add(ctx.makeBox(T * 0.85, H, mulD, frameMat, -W / 2 + cw * c, H / 2, 0));
    }
    for (let r = 0; r <= rows; r++) {
      group.add(ctx.makeBox(W, T * 0.82, mulD * 0.92, frameMat, 0, rh * r, 0));
    }
    // Curtain glass bays + operable awning vent panes on row 1
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = -W / 2 + cw * (c + 0.5);
        const by = rh * (r + 0.5);
        if (r === 1 && (c === 1 || c === cols - 2)) {
          const id = `cw_vent_${c}`;
          const pivot = new THREE.Group();
          pivot.position.set(bx, rh * (r + 1) - T * 0.4, mulD * 0.3);
          const sash = makePanelWithFrame(ctx, cw - T * 0.9, rh - T * 0.9, T * 0.5, 0.036, secMat, glassMat);
          sash.position.set(0, -rh / 2 + T * 0.4, 0);
          pivot.add(sash);
          ctx.tagClickable(pivot, id, ctx.clickableMeshes);
          group.add(pivot);
          ctx.animParts.push({
            moduleId: id,
            kind: 'tilt-open',
            pivot,
            restX: bx,
            restY: rh * (r + 1) - T * 0.4,
            restZ: mulD * 0.3,
            slideDist: 0,
            openAngle: -0.55,
            progress: ctx.openSet.has(id) ? 1 : 0
          });
        } else {
          group.add(ctx.makeBox(cw - T * 0.7, rh - T * 0.7, 0.02, glassMat, bx, by, mulD * 0.25, false));
        }
      }
    }
    addOpenBadge(ctx, 'Curtain Wall Facade', 0, H + 0.16, 0.2);
  }

  // ------------------------------------------------------------------
  // 14) ALUMINIUM RAILING / GRILL (Posts + handrail + glass/bars + clickable gate)
  // ------------------------------------------------------------------
  else if (wt === 'Aluminium Railing / Grill') {
    makeRoomFloor(ctx, W, 1.4, 0);
    const posts = Math.max(3, Math.min(6, shutters + 1));
    const segW = W / (posts - 1);
    const railH = Math.min(1.35, Math.max(0.75, H));

    // Top wide handrail + bottom shoe channel
    group.add(ctx.makeBox(W + 0.08, 0.055, 0.095, frameMat, 0, railH, 0));
    group.add(ctx.makeBox(W + 0.04, 0.04, 0.06, secMat, 0, 0.09, 0));
    for (let p = 0; p < posts; p++) {
      const px = -W / 2 + segW * p;
      group.add(ctx.makeBox(0.055, railH, 0.055, frameMat, px, railH / 2, 0));
      group.add(ctx.makeBox(0.11, 0.016, 0.11, steelMat, px, 0.008, 0));
    }
    // Bays: tempered glass + vertical safety balusters + clickable gate bay!
    for (let b = 0; b < posts - 1; b++) {
      const bx = -W / 2 + segW * (b + 0.5);
      if (b === posts - 2) {
        const gid = 'rail_gate';
        const pivot = new THREE.Group();
        pivot.position.set(bx - segW / 2 + 0.03, railH / 2, 0);
        const gate = makePanelWithFrame(ctx, segW - 0.06, railH - 0.12, 0.038, 0.04, frameMat, glassMat);
        for (let k = -1; k <= 1; k++) {
          gate.add(ctx.makeBox(0.018, railH - 0.18, 0.022, steelMat, k * segW * 0.22, 0, 0));
        }
        gate.add(ctx.makeBox(0.025, 0.12, 0.045, handleMat, segW * 0.34, 0.08, 0.028));
        gate.position.set(segW / 2 - 0.03, 0, 0);
        pivot.add(gate);
        ctx.tagClickable(pivot, gid, ctx.clickableMeshes);
        group.add(pivot);
        ctx.animParts.push({
          moduleId: gid,
          kind: 'door-left',
          pivot,
          restX: bx - segW / 2 + 0.03,
          restY: railH / 2,
          restZ: 0,
          slideDist: 0,
          openAngle: -1.45,
          progress: ctx.openSet.has(gid) ? 1 : 0
        });
      } else {
        group.add(ctx.makeBox(segW - 0.07, railH - 0.18, 0.018, glassMat, bx, railH * 0.52, 0, false));
        // Mid horizontal grill tube
        group.add(ctx.makeBox(segW - 0.05, 0.022, 0.028, steelMat, bx, railH * 0.72, 0.02));
      }
    }
    badgeY = railH + 0.32;
    addOpenBadge(ctx, 'Railing / Grill + Gate', 0, railH + 0.16, 0.15);
  }

  // ------------------------------------------------------------------
  // 15) ALUMINIUM LADDER / SEERI (A-frame folding step ladder with ribbed treads)
  // ------------------------------------------------------------------
  else if (wt === 'Aluminium Ladder / Seeri') {
    makeRoomFloor(ctx, W * 2.2, 2.0, 0);
    const ladH = Math.max(1.4, H);
    const ladW = Math.max(0.45, Math.min(0.85, W));
    const steps = Math.max(4, Math.min(10, Math.round(ctx.totalHeightIn / 12)));
    const topPivot = new THREE.Group();
    topPivot.position.set(0, ladH - 0.06, 0);

    // Front climbing leg frame (fixed angled)
    const front = new THREE.Group();
    front.position.set(0, ladH / 2, 0.28);
    front.rotation.x = -0.18;
    front.add(ctx.makeBox(0.038, ladH, 0.062, frameMat, -ladW / 2, 0, 0));
    front.add(ctx.makeBox(0.038, ladH, 0.062, frameMat, ladW / 2, 0, 0));
    // Non-slip ribbed step treads
    for (let s = 1; s <= steps; s++) {
      const sy = -ladH / 2 + (ladH / (steps + 1)) * s;
      front.add(ctx.makeBox(ladW - 0.02, 0.026, 0.095, steelMat, 0, sy, 0.01));
    }
    // Rubber feet caps
    front.add(ctx.makeBox(0.048, 0.055, 0.072, rubberMat, -ladW / 2, -ladH / 2 + 0.02, 0));
    front.add(ctx.makeBox(0.048, 0.055, 0.072, rubberMat, ladW / 2, -ladH / 2 + 0.02, 0));
    group.add(front);

    // Top tool platform cap
    group.add(ctx.makeBox(ladW + 0.06, 0.042, 0.26, rubberMat, 0, ladH - 0.04, 0.02));

    // Rear folding support frame (CLICK TO FOLD/OPEN!)
    const rear = new THREE.Group();
    rear.position.set(0, -(ladH / 2), -0.02);
    rear.add(ctx.makeBox(0.034, ladH - 0.08, 0.05, secMat, -ladW / 2 + 0.02, 0, 0));
    rear.add(ctx.makeBox(0.034, ladH - 0.08, 0.05, secMat, ladW / 2 - 0.02, 0, 0));
    rear.add(ctx.makeBox(ladW - 0.04, 0.026, 0.028, steelMat, 0, -ladH * 0.2, 0));
    rear.add(ctx.makeBox(ladW - 0.04, 0.026, 0.028, steelMat, 0, ladH * 0.14, 0));
    topPivot.add(rear);
    topPivot.rotation.x = 0.22;
    ctx.tagClickable(topPivot, 'ladder_fold', ctx.clickableMeshes);
    group.add(topPivot);
    ctx.animParts.push({
      moduleId: 'ladder_fold',
      kind: 'tilt-open',
      pivot: topPivot,
      restX: 0,
      restY: ladH - 0.06,
      restZ: 0,
      slideDist: 0,
      openAngle: 0.42,
      progress: ctx.openSet.has('ladder_fold') ? 1 : 0
    });
    badgeY = ladH + 0.24;
    addOpenBadge(ctx, `${steps}-Step Folding Seeri`, 0, ladH + 0.14, 0.15);
  }

  // ------------------------------------------------------------------
  // 16) LED MIRROR / DRESSING TABLE (Glowing backlit mirror + vanity drawers + side cabinet)
  // ------------------------------------------------------------------
  else if (wt === 'LED Mirror / Dressing Table') {
    const vd = Math.max(0.45, D);
    makeRoomFloor(ctx, W * 1.6, vd + 1.5, 0);
    // Decorative wall panel behind vanity
    const backWall = new THREE.MeshStandardMaterial({ color: 0xebe4d8, roughness: 0.85 });
    group.add(ctx.makeBox(W + 0.9, H + 0.4, 0.08, backWall, 0, (H + 0.4) / 2, -vd / 2 - 0.04));

    const deskH = H * 0.38;
    // Marble vanity countertop
    const mTex = ctx.makeProceduralTexture('marble', 0xf6f3ee, ctx.maxAniso, ctx.texRes);
    const mMat = new THREE.MeshPhysicalMaterial({ map: mTex, roughness: 0.12, metalness: 0.05, clearcoat: ctx.qualityMode === 'low' ? 0 : 0.8 });
    group.add(ctx.makeBox(W, 0.04, vd, mMat, 0, deskH, 0));
    group.add(ctx.makeBox(W - 0.04, deskH - 0.08, vd - 0.04, frameMat, 0, (deskH - 0.04) / 2 + 0.04, 0));

    // Vanity pull-out drawers (clickable!)
    const drwCount = Math.max(2, Math.min(3, shutters));
    const dw = (W - 0.12) / drwCount;
    for (let i = 0; i < drwCount; i++) {
      const id = `dm_drw_${i}`;
      const rx = -W / 2 + 0.06 + dw * (i + 0.5);
      const dg = new THREE.Group();
      dg.add(ctx.makeBox(dw - 0.02, 0.15, vd - 0.06, secMat, 0, 0, 0));
      dg.add(ctx.makeBox(dw - 0.01, 0.16, 0.022, frameMat, 0, 0, (vd - 0.04) / 2));
      dg.add(ctx.makeBox(dw * 0.38, 0.016, 0.026, handleMat, 0, 0.01, (vd - 0.04) / 2 + 0.02));
      dg.position.set(rx, deskH - 0.11, 0);
      ctx.tagClickable(dg, id, ctx.clickableMeshes);
      group.add(dg);
      ctx.animParts.push({
        moduleId: id,
        kind: 'drawer',
        pivot: dg,
        restX: rx,
        restY: deskH - 0.11,
        restZ: 0,
        slideDist: vd * 0.52,
        openAngle: 0,
        progress: ctx.openSet.has(id) ? 1 : 0
      });
    }

    // Backlit glowing LED Mirror framed in selected aluminium colour
    const mirW = Math.min(W * 0.62, H * 0.6);
    const mirH = H * 0.52;
    const mirY = deskH + 0.1 + mirH / 2;
    const mirrorMat = makeGlassMat({ ...ctx, glassOpt: { ...ctx.glassOpt, label: 'Mirror' } });
    // Soft warm glow halo behind mirror
    addWarmLedStrip(ctx, mirW + 0.08, 0, mirY + mirH / 2 + 0.02, -vd / 2 + 0.05, true);
    addWarmLedStrip(ctx, mirW + 0.08, 0, mirY - mirH / 2 - 0.02, -vd / 2 + 0.05, false);
    const mirFrame = makePanelWithFrame(ctx, mirW, mirH, T * 0.72, 0.045, frameMat, mirrorMat);
    mirFrame.position.set(0, mirY, -vd / 2 + 0.08);
    group.add(mirFrame);

    // Side mirror cabinet door (clickable!)
    const cid = 'dm_side_cab';
    const scW = Math.max(0.28, (W - mirW) / 2 - 0.08);
    if (scW > 0.22) {
      const scX = W / 2 - scW / 2 - 0.04;
      group.add(ctx.makeBox(scW, mirH, 0.18, secMat, scX, mirY, -vd / 2 + 0.09));
      const pivot = new THREE.Group();
      pivot.position.set(scX + scW / 2, mirY, -vd / 2 + 0.19);
      const sdDoor = makePanelWithFrame(ctx, scW, mirH, T * 0.55, 0.026, frameMat, mirrorMat);
      sdDoor.position.set(-scW / 2, 0, 0);
      pivot.add(sdDoor);
      ctx.tagClickable(pivot, cid, ctx.clickableMeshes);
      group.add(pivot);
      ctx.animParts.push({
        moduleId: cid,
        kind: 'door-right',
        pivot,
        restX: scX + scW / 2,
        restY: mirY,
        restZ: -vd / 2 + 0.19,
        slideDist: 0,
        openAngle: 1.45,
        progress: ctx.openSet.has(cid) ? 1 : 0
      });
    }
    badgeY = H + 0.26;
    addOpenBadge(ctx, 'LED Mirror & Vanity', 0, mirY + mirH / 2 + 0.16, 0.06);
  }

  // ------------------------------------------------------------------
  // 17) OFFICE TABLE / COUNTER (Executive desk + glass top + modesty panel + sliding drawers)
  // ------------------------------------------------------------------
  else if (wt === 'Office Table / Counter') {
    const td = Math.max(0.68, D);
    const deskH = Math.min(1.05, Math.max(0.75, H));
    makeRoomFloor(ctx, W * 1.4, td + 1.5, 0);
    // Heavy aluminium leg frames
    group.add(ctx.makeBox(0.055, deskH - 0.04, td - 0.06, frameMat, -W / 2 + 0.05, (deskH - 0.04) / 2, 0));
    group.add(ctx.makeBox(0.055, deskH - 0.04, td - 0.06, frameMat, W / 2 - 0.05, (deskH - 0.04) / 2, 0));
    // Modesty front panel
    group.add(ctx.makeBox(W - 0.12, deskH * 0.56, 0.032, secMat, 0, deskH * 0.62, -td / 2 + 0.06));
    // Desk surface + raised glass/reception top
    group.add(ctx.makeBox(W, 0.042, td, frameMat, 0, deskH - 0.02, 0));
    group.add(ctx.makeBox(W - 0.04, 0.014, td - 0.04, glassMat, 0, deskH + 0.008, 0, false));
    // Side pedestal cabinet with 3 clickable drawers
    const pedW = Math.min(0.48, W * 0.3);
    const pedX = W / 2 - pedW / 2 - 0.08;
    group.add(ctx.makeBox(pedW, deskH - 0.1, td - 0.1, secMat, pedX, (deskH - 0.04) / 2, 0));
    for (let d = 0; d < 3; d++) {
      const id = `ot_drw_${d}`;
      const dy = 0.15 + d * ((deskH - 0.22) / 3);
      const dg = new THREE.Group();
      dg.add(ctx.makeBox(pedW - 0.04, 0.17, td - 0.14, secMat, 0, 0, 0));
      dg.add(ctx.makeBox(pedW - 0.02, 0.175, 0.022, frameMat, 0, 0, (td - 0.1) / 2));
      dg.add(ctx.makeBox(pedW * 0.42, 0.016, 0.028, handleMat, 0, 0.02, (td - 0.1) / 2 + 0.022));
      dg.position.set(pedX, dy, 0);
      ctx.tagClickable(dg, id, ctx.clickableMeshes);
      group.add(dg);
      ctx.animParts.push({
        moduleId: id,
        kind: 'drawer',
        pivot: dg,
        restX: pedX,
        restY: dy,
        restZ: 0,
        slideDist: td * 0.48,
        openAngle: 0,
        progress: ctx.openSet.has(id) ? 1 : 0
      });
    }
    badgeY = deskH + 0.3;
    addOpenBadge(ctx, 'Office Table / Counter', 0, deskH + 0.15, 0.15);
  }

  // ------------------------------------------------------------------
  // 18) MOSQUITO JALI DOOR / WINDOW (Insect screen frame + cross rail + hinges)
  // ------------------------------------------------------------------
  else if (wt === 'Mosquito Jali Door / Window') {
    makeRoomFloor(ctx, W, 1.5, 0);
    makeWallOpening(ctx, W, H, D, H / 2);
    ctx.buildFrameRect(group, W, H, Math.max(0.12, D), T, frameMat, 0, H / 2);

    const panels = Math.max(1, Math.min(2, shutters));
    const pw = (W - T * 2) / panels;
    for (let i = 0; i < panels; i++) {
      const id = `mj_${i}`;
      const isLeft = i === 0;
      const hx = isLeft ? -W / 2 + T : W / 2 - T;
      const pivot = new THREE.Group();
      pivot.position.set(hx, H / 2, 0.03);
      const leaf = makePanelWithFrame(ctx, pw - 0.012, H - T * 1.4, T * 0.72, 0.034, frameMat, jaliMat);
      // Protective cross mid-rail & kick grill
      leaf.add(ctx.makeBox(pw - T * 1.2, T * 0.7, 0.038, frameMat, 0, -0.04, 0));
      leaf.add(ctx.makeBox(pw - T * 1.2, 0.018, 0.038, steelMat, 0, -H * 0.25, 0));
      leaf.add(ctx.makeBox(0.022, 0.16, 0.032, handleMat, isLeft ? pw * 0.34 : -pw * 0.34, -0.04, 0.028));
      leaf.position.set(isLeft ? pw / 2 : -pw / 2, 0, 0);
      pivot.add(leaf);
      ctx.tagClickable(pivot, id, ctx.clickableMeshes);
      group.add(pivot);
      ctx.animParts.push({
        moduleId: id,
        kind: isLeft ? 'door-left' : 'door-right',
        pivot,
        restX: hx,
        restY: H / 2,
        restZ: 0.03,
        slideDist: 0,
        openAngle: isLeft ? -1.48 : 1.48,
        progress: ctx.openSet.has(id) ? 1 : 0
      });
    }
    addOpenBadge(ctx, 'Mosquito Jali Frame', 0, H + 0.14, 0.2);
  }

  // ------------------------------------------------------------------
  // 19) SKYLIGHT / ROOF WINDOW (Pitched aluminium glass roof + tilt vent)
  // ------------------------------------------------------------------
  else if (wt === 'Skylight / Roof Window') {
    const skD = Math.max(1.2, D * 2.2);
    makeRoomFloor(ctx, W * 1.4, skD * 1.3, 0);
    // Raised curb base on roof
    const curbH = 0.24;
    ctx.buildFrameRect(group, W, curbH, skD, T * 1.1, secMat, 0, curbH / 2);
    // Pitched roof rafters (front/back slope)
    const ridgeH = Math.max(0.55, Math.min(1.0, W * 0.28));
    const slopeLen = Math.hypot(skD / 2, ridgeH);
    const slopeAng = Math.atan2(ridgeH, skD / 2);
    const cols = Math.max(2, Math.min(5, shutters + 1));
    const cw = W / cols;

    // Ridge beam
    group.add(ctx.makeBox(W + 0.04, T * 1.1, T * 1.1, frameMat, 0, curbH + ridgeH, 0));
    for (let s = 0; s < 2; s++) {
      const sgn = s === 0 ? 1 : -1;
      const paneGroup = new THREE.Group();
      paneGroup.position.set(0, curbH + ridgeH, 0);
      paneGroup.rotation.x = sgn * slopeAng;
      for (let c = 0; c <= cols; c++) {
        paneGroup.add(ctx.makeBox(T * 0.72, 0.05, slopeLen, frameMat, -W / 2 + cw * c, 0, sgn * slopeLen / 2));
      }
      for (let c = 0; c < cols; c++) {
        const cx = -W / 2 + cw * (c + 0.5);
        if (s === 0 && c === 0) {
          const id = 'sky_vent';
          const vp = new THREE.Group();
          vp.position.set(cx, 0, 0);
          const vl = makePanelWithFrame(ctx, cw - 0.02, slopeLen - 0.04, T * 0.45, 0.036, frameMat, glassMat);
          vl.rotation.x = Math.PI / 2;
          vl.position.set(0, 0, slopeLen / 2);
          vp.add(vl);
          ctx.tagClickable(vp, id, ctx.clickableMeshes);
          paneGroup.add(vp);
          ctx.animParts.push({
            moduleId: id,
            kind: 'tilt-open',
            pivot: vp,
            restX: cx,
            restY: 0,
            restZ: 0,
            slideDist: 0,
            openAngle: -0.55,
            progress: ctx.openSet.has(id) ? 1 : 0
          });
        } else {
          paneGroup.add(ctx.makeBox(cw - T * 0.6, 0.02, slopeLen - 0.06, glassMat, cx, 0, sgn * slopeLen / 2, false));
        }
      }
      group.add(paneGroup);
    }
    badgeY = curbH + ridgeH + 0.34;
    addOpenBadge(ctx, 'Skylight Roof Glass', 0, curbH + ridgeH + 0.16, 0.15);
  }

  // ------------------------------------------------------------------
  // 20) ALUMINIUM BED / CHARPAI FRAME (Corner legs + headboard + slats + lift storage)
  // ------------------------------------------------------------------
  else if (wt === 'Aluminium Bed / Charpai Frame') {
    const bedW = Math.max(1.5, Math.min(2.6, W));
    const bedL = Math.max(1.9, D * 2.2);
    const legH = 0.48;
    const headH = 1.05;
    makeRoomFloor(ctx, bedW * 1.6, bedL * 1.5, 0);

    // 4 heavy square aluminium legs + corner rails
    for (const lx of [-bedW / 2 + 0.05, bedW / 2 - 0.05]) {
      for (const lz of [-bedL / 2 + 0.05, bedL / 2 - 0.05]) {
        const lh = lz < 0 ? headH : legH + 0.1;
        group.add(ctx.makeBox(0.075, lh, 0.075, frameMat, lx, lh / 2, lz));
        group.add(ctx.makeBox(0.085, 0.03, 0.085, rubberMat, lx, 0.015, lz));
      }
    }
    // Headboard vertical bars + top rail
    group.add(ctx.makeBox(bedW, 0.08, 0.07, frameMat, 0, headH - 0.04, -bedL / 2 + 0.05));
    group.add(ctx.makeBox(bedW, 0.06, 0.06, frameMat, 0, legH + 0.08, -bedL / 2 + 0.05));
    for (let i = 1; i < 6; i++) {
      group.add(ctx.makeBox(0.035, headH - legH - 0.08, 0.035, secMat, -bedW / 2 + (bedW / 6) * i, (headH + legH) / 2, -bedL / 2 + 0.05));
    }
    // Side & foot heavy channel rails
    group.add(ctx.makeBox(0.06, 0.12, bedL, frameMat, -bedW / 2 + 0.04, legH - 0.06, 0));
    group.add(ctx.makeBox(0.06, 0.12, bedL, frameMat, bedW / 2 - 0.04, legH - 0.06, 0));
    group.add(ctx.makeBox(bedW, 0.12, 0.06, frameMat, 0, legH - 0.06, bedL / 2 - 0.04));

    // Under-bed storage box
    group.add(ctx.makeBox(bedW - 0.14, legH - 0.14, bedL - 0.16, secMat, 0, (legH - 0.14) / 2 + 0.02, 0));

    // Hinged slat deck + mattress preview (CLICK TO LIFT STORAGE!)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, legH, -bedL / 2 + 0.08);
    const slats = 8;
    for (let s = 0; s < slats; s++) {
      const sz = 0.12 + ((bedL - 0.28) / (slats - 1)) * s;
      lidPivot.add(ctx.makeBox(bedW - 0.12, 0.025, 0.06, frameMat, 0, 0, sz));
    }
    const mattressMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.92, metalness: 0.02 });
    lidPivot.add(ctx.makeBox(bedW - 0.14, 0.16, bedL - 0.18, mattressMat, 0, 0.095, bedL / 2 - 0.08));
    // Pillows
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.9 });
    lidPivot.add(ctx.makeBox(bedW * 0.34, 0.08, 0.32, pillowMat, -bedW * 0.22, 0.2, 0.22));
    lidPivot.add(ctx.makeBox(bedW * 0.34, 0.08, 0.32, pillowMat, bedW * 0.22, 0.2, 0.22));

    ctx.tagClickable(lidPivot, 'bed_lift', ctx.clickableMeshes);
    group.add(lidPivot);
    ctx.animParts.push({
      moduleId: 'bed_lift',
      kind: 'lift-up',
      pivot: lidPivot,
      restX: 0,
      restY: legH,
      restZ: -bedL / 2 + 0.08,
      slideDist: 0,
      openAngle: -0.58,
      progress: ctx.openSet.has('bed_lift') ? 1 : 0
    });
    badgeY = headH + 0.28;
    addOpenBadge(ctx, 'Aluminium Bed + Storage', 0, headH + 0.14, 0);
  }

  // ------------------------------------------------------------------
  // 21) WASHING AREA / LAUNDRY CABINET (Utility sink + machine bay + overhead cabinet + drying rod)
  // ------------------------------------------------------------------
  else if (wt === 'Washing Area / Laundry Cabinet') {
    const ld = Math.max(0.58, D);
    makeRoomFloor(ctx, W * 1.4, ld + 1.5, 0);
    // Tiled backsplash wall behind laundry
    const tileTex = ctx.makeProceduralTexture('tile', 0xe2e8f0, ctx.maxAniso, ctx.texRes);
    tileTex.repeat.set(3, 2);
    const tileMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.28 });
    group.add(ctx.makeBox(W + 0.4, H + 0.2, 0.08, tileMat, 0, H / 2, -ld / 2 - 0.04));

    const baseH = H * 0.4;
    const mTex = ctx.makeProceduralTexture('marble', 0xf6f3ee, ctx.maxAniso, ctx.texRes);
    const mMat = new THREE.MeshStandardMaterial({ map: mTex, roughness: 0.14, metalness: 0.06 });
    // Countertop + left utility sink basin + right washing machine bay
    group.add(ctx.makeBox(W, 0.04, ld, mMat, 0, baseH, 0));
    const halfW = W / 2;
    // Left sink cabinet with openable doors
    group.add(ctx.makeBox(halfW - 0.02, baseH - 0.04, ld - 0.04, secMat, -halfW / 2, baseH / 2 - 0.02, 0));
    // Sink basin + faucet
    group.add(ctx.makeBox(halfW * 0.65, 0.06, ld * 0.56, steelMat, -halfW / 2, baseH + 0.01, 0.02));
    group.add(ctx.makeBox(0.024, 0.22, 0.024, steelMat, -halfW / 2, baseH + 0.13, -ld * 0.26));
    group.add(ctx.makeBox(0.024, 0.024, 0.16, steelMat, -halfW / 2, baseH + 0.23, -ld * 0.19));
    // Right washing machine appliance preview
    const wmMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.2 });
    group.add(ctx.makeBox(halfW * 0.86, baseH - 0.06, ld - 0.08, wmMat, halfW / 2, (baseH - 0.06) / 2, 0.01));
    const drum = new THREE.Mesh(new THREE.TorusGeometry(Math.min(halfW, baseH) * 0.24, 0.024, 12, 24), steelMat);
    drum.position.set(halfW / 2, baseH * 0.44, ld / 2 - 0.02);
    group.add(drum);
    const drumGlass = new THREE.Mesh(new THREE.CircleGeometry(Math.min(halfW, baseH) * 0.23, 24), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.5 }));
    drumGlass.position.set(halfW / 2, baseH * 0.44, ld / 2 - 0.022);
    group.add(drumGlass);

    // Clickable lower sink cabinet doors
    for (let i = 0; i < 2; i++) {
      const id = `la_base_${i}`;
      const dw = (halfW - 0.04) / 2;
      const hx = i === 0 ? -halfW + 0.02 : -0.02;
      const pivot = new THREE.Group();
      pivot.position.set(hx, baseH / 2 - 0.02, ld / 2 + 0.01);
      const leaf = new THREE.Group();
      leaf.add(ctx.makeBox(dw - 0.01, baseH - 0.08, 0.026, frameMat, 0, 0, 0));
      leaf.add(ctx.makeBox(0.016, 0.16, 0.024, handleMat, i === 0 ? dw * 0.34 : -dw * 0.34, 0.06, 0.022));
      leaf.position.set(i === 0 ? dw / 2 : -dw / 2, 0, 0);
      pivot.add(leaf);
      ctx.tagClickable(pivot, id, ctx.clickableMeshes);
      group.add(pivot);
      ctx.animParts.push({
        moduleId: id,
        kind: i === 0 ? 'door-left' : 'door-right',
        pivot,
        restX: hx,
        restY: baseH / 2 - 0.02,
        restZ: ld / 2 + 0.01,
        slideDist: 0,
        openAngle: i === 0 ? -1.48 : 1.48,
        progress: ctx.openSet.has(id) ? 1 : 0
      });
    }

    // Overhead laundry storage cabinets + under-cabinet LED + drying rail
    const upH = H * 0.32;
    const upD = ld * 0.58;
    const upY = H - upH / 2;
    group.add(ctx.makeBox(W, upH, upD, secMat, 0, upY, -ld / 2 + upD / 2));
    addWarmLedStrip(ctx, W - 0.16, 0, H - upH - 0.012, -ld / 2 + upD * 0.5, true);
    // Stainless clothes drying rod under left cabinet
    const dRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, halfW * 0.85, 12), steelMat);
    dRod.rotation.z = Math.PI / 2;
    dRod.position.set(halfW / 2, H - upH - 0.09, -ld / 2 + upD * 0.65);
    group.add(dRod);

    const upCount = Math.max(2, Math.min(4, shutters));
    const uw = W / upCount;
    for (let i = 0; i < upCount; i++) {
      const id = `la_up_${i}`;
      const isLeft = i % 2 === 0;
      const hx = -W / 2 + uw * (isLeft ? i : i + 1);
      const pivot = new THREE.Group();
      pivot.position.set(hx, upY, -ld / 2 + upD + 0.012);
      const leaf = new THREE.Group();
      leaf.add(ctx.makeBox(uw - 0.016, upH - 0.02, 0.024, frameMat, 0, 0, 0));
      leaf.add(ctx.makeBox(0.016, 0.16, 0.024, handleMat, isLeft ? uw * 0.32 : -uw * 0.32, -upH * 0.2, 0.022));
      leaf.position.set(isLeft ? uw / 2 : -uw / 2, 0, 0);
      pivot.add(leaf);
      ctx.tagClickable(pivot, id, ctx.clickableMeshes);
      group.add(pivot);
      ctx.animParts.push({
        moduleId: id,
        kind: isLeft ? 'door-left' : 'door-right',
        pivot,
        restX: hx,
        restY: upY,
        restZ: -ld / 2 + upD + 0.012,
        slideDist: 0,
        openAngle: isLeft ? -1.48 : 1.48,
        progress: ctx.openSet.has(id) ? 1 : 0
      });
    }
    badgeY = H + 0.24;
    addOpenBadge(ctx, 'Laundry Area Cabinet', 0, H + 0.14, 0.05);
  }

  // Overall sharp 4K dimension labels on every model
  const topLbl = ctx.createLabelSprite(wt, `${ctx.lengthDisplay} × ${ctx.heightDisplay}`, 'rgba(15,23,42,0.95)', '#fde047', ctx.maxAniso);
  topLbl.scale.set(0.92, 0.23, 1);
  topLbl.position.set(0, badgeY + 0.2, 0);
  group.add(topLbl);

  const sideLbl = ctx.createLabelSprite('Height', ctx.heightDisplay, 'rgba(15,23,42,0.94)', '#67e8f9', ctx.maxAniso);
  sideLbl.position.set(-W / 2 - 0.42, modelCenterY, 0);
  group.add(sideLbl);

  const lenLbl = ctx.createLabelSprite('Length', ctx.lengthDisplay, 'rgba(15,23,42,0.94)', '#86efac', ctx.maxAniso);
  lenLbl.position.set(0, -0.14, Math.max(D / 2, 0.45) + 0.18);
  group.add(lenLbl);
}
