import type { SceneId } from '../types/print';

export type RegionShape =
  | { kind: 'path'; d: string }
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number; rotate?: number }
  | { kind: 'circle'; cx: number; cy: number; r: number }
  | { kind: 'polygon'; points: string };

export interface ColoringRegion {
  id: string;
  colorSlot: number; // 0..7
  shape: RegionShape;
  labelX: number;
  labelY: number;
  fontSize?: number;
  labelRotate?: number;
  strokeWidth?: number;
}

export interface DecorativeElement {
  id: string;
  shape: RegionShape;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  layer: 'back' | 'front';
}

export interface ColoringSceneDefinition {
  id: SceneId;
  name: string;
  subtitle: string;
  defaultTitle: string;
  artWidth: number;
  artHeight: number;
  backdropColor: string;
  regions: ColoringRegion[];
  decorations: DecorativeElement[];
}

function starPoints(
  cx: number,
  cy: number,
  outerR = 23,
  innerR = 12.2,
  rotDeg = -18
): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = ((i * 36 + rotDeg) * Math.PI) / 180;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

function cloudPath(cx: number, cy: number, w: number, h: number): string {
  const x0 = cx - w * 0.44;
  const x1 = cx - w * 0.2;
  const x2 = cx + w * 0.16;
  const x3 = cx + w * 0.44;
  const yTop = cy - h * 0.46;
  const yMid = cy - h * 0.12;
  const yBot = cy + h * 0.36;
  return [
    `M ${x0.toFixed(1)} ${yBot.toFixed(1)}`,
    `C ${(cx - w * 0.6).toFixed(1)} ${(cy + h * 0.25).toFixed(1)}, ${(cx - w * 0.56).toFixed(1)} ${(yMid - h * 0.08).toFixed(1)}, ${(cx - w * 0.36).toFixed(1)} ${(yMid - h * 0.1).toFixed(1)}`,
    `C ${(cx - w * 0.34).toFixed(1)} ${(yTop - h * 0.08).toFixed(1)}, ${(cx - w * 0.06).toFixed(1)} ${(yTop - h * 0.16).toFixed(1)}, ${(x1 + w * 0.12).toFixed(1)} ${(yTop + h * 0.02).toFixed(1)}`,
    `C ${(cx + w * 0.02).toFixed(1)} ${(yTop - h * 0.18).toFixed(1)}, ${(x2 + w * 0.18).toFixed(1)} ${(yTop - h * 0.06).toFixed(1)}, ${(x2 + w * 0.2).toFixed(1)} ${(yMid - h * 0.06).toFixed(1)}`,
    `C ${(cx + w * 0.56).toFixed(1)} ${(yMid - h * 0.02).toFixed(1)}, ${(cx + w * 0.58).toFixed(1)} ${(cy + h * 0.32).toFixed(1)}, ${x3.toFixed(1)} ${yBot.toFixed(1)}`,
    `C ${(cx + w * 0.2).toFixed(1)} ${(cy + h * 0.5).toFixed(1)}, ${(cx - w * 0.2).toFixed(1)} ${(cy + h * 0.5).toFixed(1)}, ${x0.toFixed(1)} ${yBot.toFixed(1)}`,
    'Z',
  ].join(' ');
}

/**
 * Helper to create a complete 4-blade propeller centered at (hubX, hubY)
 * with evenly spaced 90-degree blades and lengthwise readable text labels.
 */
function createFourBladePropeller(
  prefix: string,
  hubX: number,
  hubY: number,
  baseDeg: number,
  offset: number,
  rx: number,
  ry: number,
  colorSlot = 2
): ColoringRegion[] {
  const dirs = [
    { suffix: 'a', deg: baseDeg },
    { suffix: 'b', deg: baseDeg + 90 },
    { suffix: 'c', deg: baseDeg + 180 },
    { suffix: 'd', deg: baseDeg + 270 },
  ];

  return dirs.map(({ suffix, deg }) => {
    const rad = (deg * Math.PI) / 180;
    const cx = Number((hubX + Math.cos(rad) * offset).toFixed(1));
    const cy = Number((hubY + Math.sin(rad) * offset).toFixed(1));
    // Push label slightly outward from hub so hub circle never touches text
    const labelOffset = offset + 3.5;
    const labelX = Number((hubX + Math.cos(rad) * labelOffset).toFixed(1));
    const labelY = Number((hubY + Math.sin(rad) * labelOffset).toFixed(1));
    // Normalize label angle to (-90, 90] so text is never upside down
    let normDeg = ((deg % 360) + 360) % 360;
    if (normDeg > 90 && normDeg <= 270) {
      normDeg -= 180;
    }
    if (normDeg > 90) {
      normDeg -= 360;
    }
    return {
      id: `${prefix}-${suffix}`,
      colorSlot,
      shape: { kind: 'ellipse', cx, cy, rx, ry, rotate: normDeg },
      labelX,
      labelY,
      labelRotate: normDeg,
      fontSize: 7.4,
    };
  });
}

/**
 * Scene 1: Sky Airplane — faithful pure-vector tribute to the reference illustration
 * with clouds, twinkling stars, segmented vintage propeller plane, arched cockpit,
 * and 3 complete 4-blade propellers.
 */
const AIRPLANE_SCENE: ColoringSceneDefinition = {
  id: 'airplane',
  name: 'Sky Airplane',
  subtitle: 'Propeller plane, clouds & stars',
  defaultTitle: 'Sky Adventure Math Coloring',
  artWidth: 520,
  artHeight: 420,
  backdropColor: '#E8F6FC',
  decorations: [
    // Propeller hubs (non-numbered dark gray center caps, just like reference)
    {
      id: 'hub-tail',
      shape: { kind: 'circle', cx: 80, cy: 102, r: 9 },
      fill: '#475569',
      stroke: '#111111',
      strokeWidth: 1.8,
      layer: 'front',
    },
    {
      id: 'hub-wing',
      shape: { kind: 'circle', cx: 314, cy: 336, r: 9.5 },
      fill: '#475569',
      stroke: '#111111',
      strokeWidth: 1.8,
      layer: 'front',
    },
    {
      id: 'hub-nose',
      shape: { kind: 'circle', cx: 452, cy: 234, r: 9.5 },
      fill: '#475569',
      stroke: '#111111',
      strokeWidth: 1.8,
      layer: 'front',
    },
  ],
  regions: [
    // --- Layer 1: Fluffy Sky Clouds (Slot 6 Lavender) ---
    {
      id: 'air-cloud-1',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(188, 60, 126, 68) },
      labelX: 186,
      labelY: 60,
      fontSize: 9.5,
    },
    {
      id: 'air-cloud-2',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(338, 56, 118, 62) },
      labelX: 340,
      labelY: 56,
      fontSize: 9.5,
    },
    {
      id: 'air-cloud-3',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(436, 116, 118, 66) },
      labelX: 446,
      labelY: 114,
      fontSize: 9.5,
    },
    {
      id: 'air-cloud-4',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(68, 178, 96, 76) },
      labelX: 60,
      labelY: 182,
      fontSize: 9,
    },
    {
      id: 'air-cloud-5',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(92, 304, 110, 74) },
      labelX: 78,
      labelY: 306,
      fontSize: 9,
    },
    {
      id: 'air-cloud-6',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(178, 360, 116, 60) },
      labelX: 170,
      labelY: 364,
      fontSize: 9,
    },
    {
      id: 'air-cloud-7',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(402, 310, 124, 70) },
      labelX: 410,
      labelY: 316,
      fontSize: 9.5,
    },

    // --- Layer 2: Upper Wing (positioned cleanly clear of cockpit arch) ---
    {
      id: 'air-topwing-tip',
      colorSlot: 5,
      shape: {
        kind: 'path',
        d: 'M 218 90 C 216 74, 240 68, 266 80 L 258 106 L 226 104 Z',
      },
      labelX: 242,
      labelY: 91,
      fontSize: 8.2,
    },
    {
      id: 'air-topwing-mid',
      colorSlot: 4,
      shape: {
        kind: 'path',
        d: 'M 226 104 L 258 106 L 288 122 L 242 132 Z',
      },
      labelX: 254,
      labelY: 118,
      fontSize: 8.2,
    },
    {
      id: 'air-topwing-base',
      colorSlot: 1,
      shape: {
        kind: 'path',
        d: 'M 242 132 L 288 122 L 310 144 L 256 164 Z',
      },
      labelX: 263,
      labelY: 143,
      fontSize: 8.5,
    },

    // --- Layer 3: Dorsal Stabilizer & Vertical Tail Fin ---
    {
      id: 'air-stab-top',
      colorSlot: 5,
      shape: {
        kind: 'path',
        d: 'M 152 138 C 150 124, 170 122, 188 140 L 160 156 Z',
      },
      labelX: 166,
      labelY: 141,
      fontSize: 7.8,
    },
    {
      id: 'air-stab-mid',
      colorSlot: 4,
      shape: {
        kind: 'path',
        d: 'M 160 156 L 188 140 L 208 158 L 166 174 Z',
      },
      labelX: 181,
      labelY: 158,
      fontSize: 8.2,
    },
    {
      id: 'air-stab-bot',
      colorSlot: 1,
      shape: {
        kind: 'path',
        d: 'M 166 174 L 208 158 L 224 178 L 172 192 Z',
      },
      labelX: 191,
      labelY: 176,
      fontSize: 8.2,
    },
    {
      id: 'air-tail-tip',
      colorSlot: 5,
      shape: {
        kind: 'path',
        d: 'M 94 114 C 96 86, 118 80, 134 106 L 142 132 L 96 148 Z',
      },
      labelX: 127,
      labelY: 128,
      fontSize: 8,
    },
    {
      id: 'air-tail-upper',
      colorSlot: 1,
      shape: {
        kind: 'path',
        d: 'M 96 148 L 142 132 L 150 166 L 100 184 Z',
      },
      labelX: 123,
      labelY: 158,
      fontSize: 8.8,
    },
    {
      id: 'air-tail-mid',
      colorSlot: 4,
      shape: {
        kind: 'path',
        d: 'M 100 184 L 150 166 L 158 198 L 104 220 Z',
      },
      labelX: 129,
      labelY: 193,
      fontSize: 8.8,
    },
    {
      id: 'air-tail-base',
      colorSlot: 1,
      shape: {
        kind: 'path',
        d: 'M 104 220 L 158 198 L 166 226 L 110 248 Z',
      },
      labelX: 126,
      labelY: 220,
      fontSize: 8.5,
    },

    // --- Layer 4: Main Fuselage Sections ---
    {
      id: 'air-body-top-rear',
      colorSlot: 7,
      shape: {
        kind: 'path',
        d: 'M 156 196 C 185 182, 224 176, 266 176 L 260 202 L 146 218 Z',
      },
      labelX: 218,
      labelY: 194,
      fontSize: 8.8,
    },
    {
      id: 'air-body-cabin',
      colorSlot: 7,
      shape: {
        kind: 'path',
        d: 'M 110 248 L 146 218 L 260 202 L 270 264 L 116 264 Z',
      },
      labelX: 194,
      labelY: 254.5,
      fontSize: 8.2,
    },
    {
      id: 'air-body-mid-center',
      colorSlot: 7,
      shape: {
        kind: 'path',
        d: 'M 260 202 L 368 206 L 372 264 L 270 264 Z',
      },
      labelX: 318,
      labelY: 251,
      fontSize: 9,
    },
    {
      id: 'air-body-nose-top',
      colorSlot: 7,
      shape: {
        kind: 'path',
        d: 'M 368 206 L 444 216 C 452 228, 450 248, 434 260 L 372 264 Z',
      },
      labelX: 392,
      labelY: 244,
      fontSize: 8.8,
    },
    {
      id: 'air-belly-rear',
      colorSlot: 1,
      shape: {
        kind: 'path',
        d: 'M 116 264 L 214 264 L 222 300 C 166 296, 128 282, 116 264 Z',
      },
      labelX: 174,
      labelY: 276,
      fontSize: 8.8,
    },
    {
      id: 'air-belly-mid',
      colorSlot: 1,
      shape: {
        kind: 'path',
        d: 'M 214 264 L 318 264 L 314 304 C 280 306, 248 304, 222 300 Z',
      },
      labelX: 264,
      labelY: 279,
      fontSize: 9,
    },
    {
      id: 'air-belly-front',
      colorSlot: 1,
      shape: {
        kind: 'path',
        d: 'M 318 264 L 434 260 C 414 286, 368 300, 314 304 Z',
      },
      labelX: 368,
      labelY: 280,
      fontSize: 9,
    },

    // --- Layer 5: 3 Oval Cabin Windows (Slot 0 Sky Blue) ---
    {
      id: 'air-win-1',
      colorSlot: 0,
      shape: { kind: 'ellipse', cx: 158, cy: 229, rx: 14.5, ry: 14.5 },
      labelX: 158,
      labelY: 229.5,
      fontSize: 8.2,
    },
    {
      id: 'air-win-2',
      colorSlot: 0,
      shape: { kind: 'ellipse', cx: 194, cy: 228, rx: 14.5, ry: 14.5 },
      labelX: 194,
      labelY: 228.5,
      fontSize: 8.2,
    },
    {
      id: 'air-win-3',
      colorSlot: 0,
      shape: { kind: 'ellipse', cx: 232, cy: 227, rx: 14.5, ry: 14.5 },
      labelX: 232,
      labelY: 227.5,
      fontSize: 8.2,
    },

    // --- Layer 6: Iconic Arched Cockpit Windshield ---
    {
      id: 'air-cockpit-frame',
      colorSlot: 7,
      shape: {
        kind: 'path',
        d: 'M 262 198 C 260 120, 336 102, 398 128 C 436 144, 444 196, 424 216 C 398 240, 266 236, 262 198 Z',
      },
      labelX: 348,
      labelY: 132,
      fontSize: 8.8,
      strokeWidth: 2,
    },
    {
      id: 'air-cockpit-glass-top',
      colorSlot: 0,
      shape: {
        kind: 'path',
        d: 'M 278 194 C 282 152, 338 142, 390 158 C 406 164, 416 176, 414 192 L 372 184 C 340 168, 298 174, 278 194 Z',
      },
      labelX: 348,
      labelY: 161,
      fontSize: 8.6,
    },
    {
      id: 'air-cockpit-glass-main',
      colorSlot: 0,
      shape: {
        kind: 'path',
        d: 'M 278 194 C 296 172, 348 168, 378 188 C 392 200, 386 218, 354 222 C 314 226, 276 216, 278 194 Z',
      },
      labelX: 330,
      labelY: 201,
      fontSize: 10,
    },
    {
      id: 'air-cockpit-glass-right',
      colorSlot: 0,
      shape: {
        kind: 'path',
        d: 'M 378 188 L 414 192 C 414 206, 398 218, 372 221 C 384 212, 388 198, 378 188 Z',
      },
      labelX: 396,
      labelY: 204,
      fontSize: 7.8,
    },

    // --- Layer 7: Lower Rear Wing & Foreground Main Wing ---
    {
      id: 'air-rwing-inner',
      colorSlot: 4,
      shape: {
        kind: 'path',
        d: 'M 148 286 L 204 296 L 182 322 L 130 310 Z',
      },
      labelX: 167,
      labelY: 304,
      fontSize: 8.5,
    },
    {
      id: 'air-rwing-tip',
      colorSlot: 5,
      shape: {
        kind: 'path',
        d: 'M 130 310 L 182 322 L 160 344 C 132 348, 114 336, 130 310 Z',
      },
      labelX: 148,
      labelY: 328,
      fontSize: 8.5,
    },
    {
      id: 'air-mwing-root',
      colorSlot: 4,
      shape: {
        kind: 'path',
        d: 'M 258 294 L 348 292 L 326 326 L 244 326 Z',
      },
      labelX: 274,
      labelY: 310,
      fontSize: 8.8,
    },
    {
      id: 'air-mwing-mid',
      colorSlot: 5,
      shape: {
        kind: 'path',
        d: 'M 244 326 L 326 326 L 300 362 L 224 360 Z',
      },
      labelX: 254,
      labelY: 344,
      fontSize: 8.8,
    },
    {
      id: 'air-mwing-tip',
      colorSlot: 4,
      shape: {
        kind: 'path',
        d: 'M 224 360 L 300 362 L 270 392 C 234 400, 210 384, 224 360 Z',
      },
      labelX: 254,
      labelY: 377,
      fontSize: 8.8,
    },

    // --- Layer 8: 3 Complete 4-Blade Propellers (Slot 2 Red) ---
    ...createFourBladePropeller('air-prop-tail', 80, 102, 22, 23, 22, 9.2, 2),
    ...createFourBladePropeller('air-prop-wing', 314, 336, -18, 24, 23, 9.5, 2),
    ...createFourBladePropeller('air-prop-nose', 452, 234, 8, 24, 23, 9.5, 2),

    // --- Layer 9: Twinkling 5-Point Stars (Slot 3 Yellow) ---
    {
      id: 'air-star-1',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(126, 44, 23, 12.2) },
      labelX: 126,
      labelY: 45,
      fontSize: 7.6,
    },
    {
      id: 'air-star-2',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(406, 46, 23, 12.2) },
      labelX: 406,
      labelY: 47,
      fontSize: 7.6,
    },
    {
      id: 'air-star-3',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(482, 74, 23, 12.2) },
      labelX: 482,
      labelY: 75,
      fontSize: 7.6,
    },
    {
      id: 'air-star-4',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(40, 240, 23, 12.2) },
      labelX: 40,
      labelY: 241,
      fontSize: 7.6,
    },
    {
      id: 'air-star-5',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(54, 370, 23, 12.2) },
      labelX: 54,
      labelY: 371,
      fontSize: 7.6,
    },
    {
      id: 'air-star-6',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(366, 378, 23, 12.2) },
      labelX: 366,
      labelY: 379,
      fontSize: 7.6,
    },
    {
      id: 'air-star-7',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(470, 360, 23, 12.2) },
      labelX: 470,
      labelY: 361,
      fontSize: 7.6,
    },
  ],
};

/**
 * Scene 2: Space Rocket — retro spacecraft blasting past planets, moon, stars, and launch clouds.
 */
const ROCKET_SCENE: ColoringSceneDefinition = {
  id: 'rocket',
  name: 'Space Rocket',
  subtitle: 'Spaceship, planets & stars',
  defaultTitle: 'Space Mission Math Coloring',
  artWidth: 520,
  artHeight: 420,
  backdropColor: '#EEF2FA',
  decorations: [
    {
      id: 'rocket-bolt-1',
      shape: { kind: 'circle', cx: 234, cy: 196, r: 2.5 },
      fill: '#111111',
      layer: 'front',
    },
    {
      id: 'rocket-bolt-2',
      shape: { kind: 'circle', cx: 286, cy: 196, r: 2.5 },
      fill: '#111111',
      layer: 'front',
    },
  ],
  regions: [
    // --- Layer 1: Planets, Moon & Launch Clouds ---
    {
      id: 'roc-planet-body',
      colorSlot: 5,
      shape: { kind: 'circle', cx: 92, cy: 96, r: 37 },
      labelX: 92,
      labelY: 73,
      fontSize: 9.2,
    },
    {
      id: 'roc-planet-ring',
      colorSlot: 3,
      shape: {
        kind: 'path',
        d: 'M 40 110 C 36 95, 72 87, 130 81 C 156 78, 154 94, 136 103 C 102 117, 44 125, 40 110 Z',
      },
      labelX: 96,
      labelY: 101,
      fontSize: 8.5,
    },
    {
      id: 'roc-moon',
      colorSlot: 3,
      shape: {
        kind: 'path',
        d: 'M 428 46 C 466 52, 486 86, 474 118 C 462 148, 424 158, 396 140 C 424 136, 440 116, 440 94 C 440 72, 434 58, 428 46 Z',
      },
      labelX: 456,
      labelY: 102,
      fontSize: 8.6,
    },
    {
      id: 'roc-mini-planet-l',
      colorSlot: 4,
      shape: { kind: 'circle', cx: 88, cy: 234, r: 27 },
      labelX: 88,
      labelY: 234,
      fontSize: 9.2,
    },
    {
      id: 'roc-mini-planet-r',
      colorSlot: 7,
      shape: { kind: 'circle', cx: 432, cy: 230, r: 28 },
      labelX: 432,
      labelY: 230,
      fontSize: 9.2,
    },
    {
      id: 'roc-smoke-l1',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(96, 360, 128, 74) },
      labelX: 88,
      labelY: 360,
      fontSize: 9.5,
    },
    {
      id: 'roc-smoke-l2',
      colorSlot: 0,
      shape: { kind: 'path', d: cloudPath(178, 384, 102, 56) },
      labelX: 176,
      labelY: 386,
      fontSize: 9,
    },
    {
      id: 'roc-smoke-r1',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(424, 360, 128, 74) },
      labelX: 432,
      labelY: 360,
      fontSize: 9.5,
    },
    {
      id: 'roc-smoke-r2',
      colorSlot: 0,
      shape: { kind: 'path', d: cloudPath(342, 384, 102, 56) },
      labelX: 344,
      labelY: 386,
      fontSize: 9,
    },

    // --- Layer 2: Rocket Exhaust Flame ---
    {
      id: 'roc-flame-outer',
      colorSlot: 5,
      shape: {
        kind: 'path',
        d: 'M 222 302 C 212 342, 226 392, 260 408 C 294 392, 308 342, 298 302 Z',
      },
      labelX: 260,
      labelY: 388,
      fontSize: 8.6,
    },
    {
      id: 'roc-flame-mid',
      colorSlot: 2,
      shape: {
        kind: 'path',
        d: 'M 234 302 C 228 332, 238 362, 260 374 C 282 362, 292 332, 286 302 Z',
      },
      labelX: 260,
      labelY: 356,
      fontSize: 8.6,
    },
    {
      id: 'roc-flame-core',
      colorSlot: 3,
      shape: {
        kind: 'path',
        d: 'M 244 302 C 240 318, 246 336, 260 342 C 274 336, 280 318, 276 302 Z',
      },
      labelX: 260,
      labelY: 323,
      fontSize: 8.2,
    },

    // --- Layer 3: Rocket Fins & Booster ---
    {
      id: 'roc-fin-left-top',
      colorSlot: 2,
      shape: {
        kind: 'path',
        d: 'M 204 218 C 174 234, 158 260, 152 282 L 198 272 Z',
      },
      labelX: 180,
      labelY: 262,
      fontSize: 8.6,
    },
    {
      id: 'roc-fin-left-bot',
      colorSlot: 5,
      shape: {
        kind: 'path',
        d: 'M 152 282 L 198 272 L 208 296 L 154 314 C 148 304, 148 292, 152 282 Z',
      },
      labelX: 178,
      labelY: 294,
      fontSize: 8.6,
    },
    {
      id: 'roc-fin-right-top',
      colorSlot: 2,
      shape: {
        kind: 'path',
        d: 'M 316 218 C 346 234, 362 260, 368 282 L 322 272 Z',
      },
      labelX: 340,
      labelY: 262,
      fontSize: 8.6,
    },
    {
      id: 'roc-fin-right-bot',
      colorSlot: 5,
      shape: {
        kind: 'path',
        d: 'M 368 282 L 322 272 L 312 296 L 366 314 C 372 304, 372 292, 368 282 Z',
      },
      labelX: 342,
      labelY: 294,
      fontSize: 8.6,
    },
    {
      id: 'roc-nozzle',
      colorSlot: 7,
      shape: {
        kind: 'path',
        d: 'M 222 288 L 298 288 L 306 306 L 214 306 Z',
      },
      labelX: 260,
      labelY: 297.5,
      fontSize: 8.4,
    },

    // --- Layer 4: Rocket Hull Segments ---
    {
      id: 'roc-nose-tip',
      colorSlot: 2,
      shape: {
        kind: 'path',
        d: 'M 260 22 C 242 46, 228 70, 220 90 L 300 90 C 292 70, 278 46, 260 22 Z',
      },
      labelX: 260,
      labelY: 70,
      fontSize: 9.2,
    },
    {
      id: 'roc-band-1',
      colorSlot: 0,
      shape: {
        kind: 'path',
        d: 'M 220 90 L 300 90 C 308 106, 314 122, 316 138 L 204 138 C 206 122, 212 106, 220 90 Z',
      },
      labelX: 260,
      labelY: 116,
      fontSize: 9.8,
    },
    {
      id: 'roc-band-2',
      colorSlot: 7,
      shape: {
        kind: 'path',
        d: 'M 204 138 L 316 138 C 320 176, 320 208, 316 238 L 204 238 C 200 208, 200 176, 204 138 Z',
      },
      labelX: 260,
      labelY: 227,
      fontSize: 8.8,
    },
    {
      id: 'roc-band-3',
      colorSlot: 1,
      shape: {
        kind: 'path',
        d: 'M 204 238 L 316 238 L 310 264 L 210 264 Z',
      },
      labelX: 260,
      labelY: 251,
      fontSize: 9.4,
    },
    {
      id: 'roc-band-4',
      colorSlot: 4,
      shape: {
        kind: 'path',
        d: 'M 210 264 L 310 264 L 302 288 L 218 288 Z',
      },
      labelX: 260,
      labelY: 276,
      fontSize: 9.2,
    },

    // --- Layer 5: Circular Rocket Porthole ---
    {
      id: 'roc-win-rim',
      colorSlot: 5,
      shape: { kind: 'circle', cx: 260, cy: 179, r: 37 },
      labelX: 260,
      labelY: 151,
      fontSize: 8,
    },
    {
      id: 'roc-win-glass',
      colorSlot: 0,
      shape: { kind: 'circle', cx: 260, cy: 179, r: 20 },
      labelX: 260,
      labelY: 180,
      fontSize: 9,
    },

    // --- Layer 6: Space Stars (Slot 3 Yellow) ---
    {
      id: 'roc-star-1',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(174, 54, 23, 12.2) },
      labelX: 174,
      labelY: 55,
      fontSize: 7.6,
    },
    {
      id: 'roc-star-2',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(352, 60, 23, 12.2) },
      labelX: 352,
      labelY: 61,
      fontSize: 7.6,
    },
    {
      id: 'roc-star-3',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(156, 168, 23, 12.2) },
      labelX: 156,
      labelY: 169,
      fontSize: 7.6,
    },
    {
      id: 'roc-star-4',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(370, 166, 23, 12.2) },
      labelX: 370,
      labelY: 167,
      fontSize: 7.6,
    },
    {
      id: 'roc-star-5',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(52, 298, 23, 12.2) },
      labelX: 52,
      labelY: 299,
      fontSize: 7.6,
    },
    {
      id: 'roc-star-6',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(468, 298, 23, 12.2) },
      labelX: 468,
      labelY: 299,
      fontSize: 7.6,
    },
  ],
};

/**
 * Scene 3: Ocean Sailboat — striped sailboat gliding across rolling waves beneath a bright sun & clouds.
 */
const SAILBOAT_SCENE: ColoringSceneDefinition = {
  id: 'sailboat',
  name: 'Ocean Sailboat',
  subtitle: 'Striped sails, waves & sunshine',
  defaultTitle: 'Ocean Voyage Math Coloring',
  artWidth: 520,
  artHeight: 420,
  backdropColor: '#EAF6FC',
  decorations: [
    // Crisp mast pole
    {
      id: 'sail-mast',
      shape: { kind: 'path', d: 'M 248 44 L 256 44 L 256 264 L 248 264 Z' },
      fill: '#475569',
      stroke: '#111111',
      strokeWidth: 1.4,
      layer: 'front',
    },
  ],
  regions: [
    // --- Layer 1: Sun, Spacious Sunbeams & Sky Clouds ---
    {
      id: 'sail-sun-ray-1',
      colorSlot: 5,
      shape: { kind: 'polygon', points: '374,64 412,48 410,82' },
      labelX: 399,
      labelY: 65,
      fontSize: 7.8,
    },
    {
      id: 'sail-sun-ray-2',
      colorSlot: 5,
      shape: { kind: 'polygon', points: '390,114 426,92 426,128' },
      labelX: 414,
      labelY: 111,
      fontSize: 7.8,
    },
    {
      id: 'sail-sun-ray-3',
      colorSlot: 5,
      shape: { kind: 'polygon', points: '448,116 474,154 426,148' },
      labelX: 448,
      labelY: 141,
      fontSize: 7.6,
    },
    {
      id: 'sail-sun-core',
      colorSlot: 3,
      shape: { kind: 'circle', cx: 452, cy: 76, r: 35 },
      labelX: 452,
      labelY: 77,
      fontSize: 10,
    },
    {
      id: 'sail-cloud-1',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(100, 72, 124, 64) },
      labelX: 100,
      labelY: 73,
      fontSize: 9.5,
    },
    {
      id: 'sail-cloud-2',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(330, 56, 94, 52) },
      labelX: 330,
      labelY: 57,
      fontSize: 9,
    },
    {
      id: 'sail-cloud-3',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(446, 198, 108, 56) },
      labelX: 446,
      labelY: 199,
      fontSize: 9.2,
    },
    {
      id: 'sail-cloud-4',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(72, 180, 96, 54) },
      labelX: 72,
      labelY: 181,
      fontSize: 9,
    },

    // --- Layer 2: Pennant Flag & Segmented Sails ---
    {
      id: 'sail-flag',
      colorSlot: 2,
      shape: { kind: 'path', d: 'M 255 44 L 324 59 L 255 74 Z' },
      labelX: 277,
      labelY: 59.5,
      fontSize: 8.2,
    },
    // Left Jib Sail (3 stripes)
    {
      id: 'sail-jib-1',
      colorSlot: 4,
      shape: { kind: 'path', d: 'M 244 82 L 244 134 L 188 144 C 204 118, 224 98, 244 82 Z' },
      labelX: 224,
      labelY: 124,
      fontSize: 8.8,
    },
    {
      id: 'sail-jib-2',
      colorSlot: 1,
      shape: { kind: 'path', d: 'M 188 144 L 244 134 L 244 190 L 148 202 C 160 180, 174 160, 188 144 Z' },
      labelX: 204,
      labelY: 172,
      fontSize: 9.2,
    },
    {
      id: 'sail-jib-3',
      colorSlot: 0,
      shape: { kind: 'path', d: 'M 148 202 L 244 190 L 244 252 L 116 254 C 126 234, 136 218, 148 202 Z' },
      labelX: 188,
      labelY: 226,
      fontSize: 9.6,
    },
    // Right Main Sail (4 stripes)
    {
      id: 'sail-main-1',
      colorSlot: 2,
      shape: { kind: 'path', d: 'M 260 78 C 286 94, 306 112, 322 132 L 260 132 Z' },
      labelX: 282,
      labelY: 118,
      fontSize: 8.4,
    },
    {
      id: 'sail-main-2',
      colorSlot: 5,
      shape: { kind: 'path', d: 'M 260 132 L 322 132 C 338 152, 350 170, 360 184 L 260 184 Z' },
      labelX: 302,
      labelY: 162,
      fontSize: 9.2,
    },
    {
      id: 'sail-main-3',
      colorSlot: 3,
      shape: { kind: 'path', d: 'M 260 184 L 360 184 C 370 200, 378 214, 384 226 L 260 226 Z' },
      labelX: 314,
      labelY: 208,
      fontSize: 9.6,
    },
    {
      id: 'sail-main-4',
      colorSlot: 4,
      shape: { kind: 'path', d: 'M 260 226 L 384 226 C 390 238, 394 246, 398 256 L 260 256 Z' },
      labelX: 324,
      labelY: 243,
      fontSize: 9.2,
    },

    // --- Layer 3: Boat Hull & Portholes ---
    {
      id: 'sail-hull-deck',
      colorSlot: 5,
      shape: {
        kind: 'path',
        d: 'M 102 262 L 418 262 L 406 284 L 118 284 Z',
      },
      labelX: 260,
      labelY: 274,
      fontSize: 9.2,
    },
    {
      id: 'sail-hull-mid',
      colorSlot: 7,
      shape: {
        kind: 'path',
        d: 'M 118 284 L 406 284 L 388 318 L 140 318 Z',
      },
      labelX: 166,
      labelY: 301,
      fontSize: 8.8,
    },
    {
      id: 'sail-hull-keel',
      colorSlot: 2,
      shape: {
        kind: 'path',
        d: 'M 140 318 L 388 318 L 370 342 L 160 342 Z',
      },
      labelX: 262,
      labelY: 330,
      fontSize: 9.2,
    },
    {
      id: 'sail-port-1',
      colorSlot: 3,
      shape: { kind: 'circle', cx: 214, cy: 301, r: 14 },
      labelX: 214,
      labelY: 301.5,
      fontSize: 8.2,
    },
    {
      id: 'sail-port-2',
      colorSlot: 3,
      shape: { kind: 'circle', cx: 264, cy: 301, r: 14 },
      labelX: 264,
      labelY: 301.5,
      fontSize: 8.2,
    },
    {
      id: 'sail-port-3',
      colorSlot: 3,
      shape: { kind: 'circle', cx: 314, cy: 301, r: 14 },
      labelX: 314,
      labelY: 301.5,
      fontSize: 8.2,
    },

    // --- Layer 4: Cleanly Spaced Rolling Ocean Waves ---
    {
      id: 'sail-wave-back-l',
      colorSlot: 0,
      shape: {
        kind: 'path',
        d: 'M 28 320 Q 68 308, 108 320 Q 148 332, 184 320 L 184 358 L 28 358 Z',
      },
      labelX: 88,
      labelY: 333,
      fontSize: 9.2,
    },
    {
      id: 'sail-wave-back-r',
      colorSlot: 0,
      shape: {
        kind: 'path',
        d: 'M 340 320 Q 380 308, 420 320 Q 458 332, 492 320 L 492 358 L 340 358 Z',
      },
      labelX: 424,
      labelY: 333,
      fontSize: 9.2,
    },
    {
      id: 'sail-wave-mid-l',
      colorSlot: 7,
      shape: {
        kind: 'path',
        d: 'M 28 350 Q 86 338, 144 350 Q 202 362, 260 350 L 260 388 L 28 388 Z',
      },
      labelX: 136,
      labelY: 364,
      fontSize: 9.2,
    },
    {
      id: 'sail-wave-mid-r',
      colorSlot: 7,
      shape: {
        kind: 'path',
        d: 'M 260 350 Q 318 338, 376 350 Q 434 362, 492 350 L 492 388 L 260 388 Z',
      },
      labelX: 376,
      labelY: 364,
      fontSize: 9.2,
    },
    {
      id: 'sail-wave-front-l',
      colorSlot: 1,
      shape: {
        kind: 'path',
        d: 'M 28 382 Q 100 370, 174 382 Q 220 390, 260 382 L 260 410 L 28 410 Z',
      },
      labelX: 132,
      labelY: 396,
      fontSize: 9.2,
    },
    {
      id: 'sail-wave-front-r',
      colorSlot: 0,
      shape: {
        kind: 'path',
        d: 'M 260 382 Q 332 370, 404 382 Q 450 390, 492 382 L 492 410 L 260 410 Z',
      },
      labelX: 382,
      labelY: 396,
      fontSize: 9.2,
    },

    // --- Layer 5: Sky Star Accents ---
    {
      id: 'sail-star-1',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(202, 54, 23, 12.2) },
      labelX: 202,
      labelY: 55,
      fontSize: 7.6,
    },
    {
      id: 'sail-star-2',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(60, 266, 23, 12.2) },
      labelX: 60,
      labelY: 267,
      fontSize: 7.6,
    },
  ],
};

/**
 * Scene 4: Garden Butterfly — symmetrical stained-glass monarch hovering over blooming flowers & hills.
 */
const BUTTERFLY_SCENE: ColoringSceneDefinition = {
  id: 'butterfly',
  name: 'Garden Butterfly',
  subtitle: 'Mosaic wings, flowers & meadow',
  defaultTitle: 'Garden Butterfly Math Coloring',
  artWidth: 520,
  artHeight: 420,
  backdropColor: '#F1F8EE',
  decorations: [
    // Curled antennae
    {
      id: 'bf-ant-l',
      shape: { kind: 'path', d: 'M 250 114 C 236 88, 220 80, 212 90' },
      fill: 'none',
      stroke: '#111111',
      strokeWidth: 2,
      layer: 'front',
    },
    {
      id: 'bf-ant-r',
      shape: { kind: 'path', d: 'M 270 114 C 284 88, 300 80, 308 90' },
      fill: 'none',
      stroke: '#111111',
      strokeWidth: 2,
      layer: 'front',
    },
    {
      id: 'bf-ant-tip-l',
      shape: { kind: 'circle', cx: 212, cy: 90, r: 4 },
      fill: '#111111',
      layer: 'front',
    },
    {
      id: 'bf-ant-tip-r',
      shape: { kind: 'circle', cx: 308, cy: 90, r: 4 },
      fill: '#111111',
      layer: 'front',
    },
    // Flower stems
    {
      id: 'bf-stem-l',
      shape: { kind: 'path', d: 'M 90 340 L 90 404' },
      fill: 'none',
      stroke: '#111111',
      strokeWidth: 2.2,
      layer: 'back',
    },
    {
      id: 'bf-stem-r',
      shape: { kind: 'path', d: 'M 430 340 L 430 404' },
      fill: 'none',
      stroke: '#111111',
      strokeWidth: 2.2,
      layer: 'back',
    },
  ],
  regions: [
    // --- Layer 1: Sky & Garden Hills ---
    {
      id: 'bf-sun',
      colorSlot: 3,
      shape: { kind: 'circle', cx: 66, cy: 58, r: 30 },
      labelX: 66,
      labelY: 59,
      fontSize: 9.8,
    },
    {
      id: 'bf-cloud',
      colorSlot: 6,
      shape: { kind: 'path', d: cloudPath(436, 60, 114, 58) },
      labelX: 436,
      labelY: 61,
      fontSize: 9.5,
    },
    {
      id: 'bf-hill-l',
      colorSlot: 1,
      shape: {
        kind: 'path',
        d: 'M 28 366 Q 140 334, 260 366 L 260 408 L 28 408 Z',
      },
      labelX: 184,
      labelY: 386,
      fontSize: 9.2,
    },
    {
      id: 'bf-hill-r',
      colorSlot: 4,
      shape: {
        kind: 'path',
        d: 'M 260 366 Q 380 334, 492 366 L 492 408 L 260 408 Z',
      },
      labelX: 336,
      labelY: 386,
      fontSize: 9.2,
    },

    // --- Layer 2: Upper Wings (Left & Right Symmetrical) ---
    {
      id: 'bf-ul-outer',
      colorSlot: 7,
      shape: {
        kind: 'path',
        d: 'M 244 152 C 194 72, 82 62, 60 124 C 44 172, 82 222, 144 224 L 244 204 Z',
      },
      labelX: 130,
      labelY: 102,
      fontSize: 8.8,
    },
    {
      id: 'bf-ul-top',
      colorSlot: 5,
      shape: {
        kind: 'path',
        d: 'M 238 164 C 202 108, 130 104, 108 136 C 98 154, 114 176, 154 184 L 238 184 Z',
      },
      labelX: 172,
      labelY: 146,
      fontSize: 9.2,
    },
    {
      id: 'bf-ul-mid',
      colorSlot: 2,
      shape: {
        kind: 'path',
        d: 'M 102 164 C 122 178, 160 184, 238 184 L 238 206 L 132 216 C 102 214, 90 190, 102 164 Z',
      },
      labelX: 184,
      labelY: 197,
      fontSize: 9,
    },
    {
      id: 'bf-ul-spot',
      colorSlot: 3,
      shape: { kind: 'ellipse', cx: 114, cy: 162, rx: 22, ry: 17, rotate: -18 },
      labelX: 114,
      labelY: 163,
      fontSize: 8.5,
    },

    {
      id: 'bf-ur-outer',
      colorSlot: 7,
      shape: {
        kind: 'path',
        d: 'M 276 152 C 326 72, 438 62, 460 124 C 476 172, 438 222, 376 224 L 276 204 Z',
      },
      labelX: 390,
      labelY: 102,
      fontSize: 8.8,
    },
    {
      id: 'bf-ur-top',
      colorSlot: 5,
      shape: {
        kind: 'path',
        d: 'M 282 164 C 318 108, 390 104, 412 136 C 422 154, 406 176, 366 184 L 282 184 Z',
      },
      labelX: 348,
      labelY: 146,
      fontSize: 9.2,
    },
    {
      id: 'bf-ur-mid',
      colorSlot: 2,
      shape: {
        kind: 'path',
        d: 'M 418 164 C 398 178, 360 184, 282 184 L 282 206 L 388 216 C 418 214, 430 190, 418 164 Z',
      },
      labelX: 336,
      labelY: 197,
      fontSize: 9,
    },
    {
      id: 'bf-ur-spot',
      colorSlot: 3,
      shape: { kind: 'ellipse', cx: 406, cy: 162, rx: 22, ry: 17, rotate: 18 },
      labelX: 406,
      labelY: 163,
      fontSize: 8.5,
    },

    // --- Layer 3: Lower Wings (Left & Right Symmetrical) ---
    {
      id: 'bf-ll-outer',
      colorSlot: 0,
      shape: {
        kind: 'path',
        d: 'M 242 214 L 146 224 C 110 238, 108 292, 148 318 C 186 340, 232 316, 244 276 Z',
      },
      labelX: 198,
      labelY: 244,
      fontSize: 9.2,
    },
    {
      id: 'bf-ll-spot',
      colorSlot: 4,
      shape: { kind: 'ellipse', cx: 164, cy: 278, rx: 25, ry: 19, rotate: -24 },
      labelX: 164,
      labelY: 279,
      fontSize: 8.8,
    },
    {
      id: 'bf-ll-inner',
      colorSlot: 6,
      shape: {
        kind: 'path',
        d: 'M 204 272 L 242 268 L 242 306 C 226 322, 206 322, 192 310 Z',
      },
      labelX: 218,
      labelY: 296,
      fontSize: 8.2,
    },

    {
      id: 'bf-lr-outer',
      colorSlot: 0,
      shape: {
        kind: 'path',
        d: 'M 278 214 L 374 224 C 410 238, 412 292, 372 318 C 334 340, 288 316, 276 276 Z',
      },
      labelX: 322,
      labelY: 244,
      fontSize: 9.2,
    },
    {
      id: 'bf-lr-spot',
      colorSlot: 4,
      shape: { kind: 'ellipse', cx: 356, cy: 278, rx: 25, ry: 19, rotate: 24 },
      labelX: 356,
      labelY: 279,
      fontSize: 8.8,
    },
    {
      id: 'bf-lr-inner',
      colorSlot: 6,
      shape: {
        kind: 'path',
        d: 'M 316 272 L 278 268 L 278 306 C 294 322, 314 322, 328 310 Z',
      },
      labelX: 302,
      labelY: 296,
      fontSize: 8.2,
    },

    // --- Layer 4: Butterfly Body (Generous width for crisp legibility) ---
    {
      id: 'bf-head',
      colorSlot: 7,
      shape: { kind: 'circle', cx: 260, cy: 130, r: 18 },
      labelX: 260,
      labelY: 131,
      fontSize: 8.2,
    },
    {
      id: 'bf-body-1',
      colorSlot: 1,
      shape: { kind: 'ellipse', cx: 260, cy: 184, rx: 18, ry: 36 },
      labelX: 260,
      labelY: 185,
      fontSize: 8.4,
    },
    {
      id: 'bf-body-2',
      colorSlot: 4,
      shape: { kind: 'ellipse', cx: 260, cy: 246, rx: 17, ry: 28 },
      labelX: 260,
      labelY: 247,
      fontSize: 8.2,
    },
    {
      id: 'bf-body-3',
      colorSlot: 7,
      shape: { kind: 'ellipse', cx: 260, cy: 298, rx: 15, ry: 24 },
      labelX: 260,
      labelY: 299,
      fontSize: 7.8,
    },

    // --- Layer 5: Two Blooming Garden Flowers (Spacious Petals) ---
    {
      id: 'bf-fl-p1',
      colorSlot: 2,
      shape: { kind: 'circle', cx: 90, cy: 286, r: 19 },
      labelX: 90,
      labelY: 283,
      fontSize: 8,
    },
    {
      id: 'bf-fl-p2',
      colorSlot: 5,
      shape: { kind: 'circle', cx: 60, cy: 316, r: 19 },
      labelX: 57,
      labelY: 316.5,
      fontSize: 8,
    },
    {
      id: 'bf-fl-p3',
      colorSlot: 5,
      shape: { kind: 'circle', cx: 120, cy: 316, r: 19 },
      labelX: 123,
      labelY: 316.5,
      fontSize: 8,
    },
    {
      id: 'bf-fl-p4',
      colorSlot: 2,
      shape: { kind: 'circle', cx: 90, cy: 346, r: 19 },
      labelX: 90,
      labelY: 349,
      fontSize: 8,
    },
    {
      id: 'bf-fl-center',
      colorSlot: 3,
      shape: { kind: 'circle', cx: 90, cy: 316, r: 15.5 },
      labelX: 90,
      labelY: 316.5,
      fontSize: 8,
    },

    {
      id: 'bf-fr-p1',
      colorSlot: 6,
      shape: { kind: 'circle', cx: 430, cy: 286, r: 19 },
      labelX: 430,
      labelY: 283,
      fontSize: 8,
    },
    {
      id: 'bf-fr-p2',
      colorSlot: 0,
      shape: { kind: 'circle', cx: 400, cy: 316, r: 19 },
      labelX: 397,
      labelY: 316.5,
      fontSize: 8,
    },
    {
      id: 'bf-fr-p3',
      colorSlot: 0,
      shape: { kind: 'circle', cx: 460, cy: 316, r: 19 },
      labelX: 463,
      labelY: 316.5,
      fontSize: 8,
    },
    {
      id: 'bf-fr-p4',
      colorSlot: 6,
      shape: { kind: 'circle', cx: 430, cy: 346, r: 19 },
      labelX: 430,
      labelY: 349,
      fontSize: 8,
    },
    {
      id: 'bf-fr-center',
      colorSlot: 3,
      shape: { kind: 'circle', cx: 430, cy: 316, r: 15.5 },
      labelX: 430,
      labelY: 316.5,
      fontSize: 8,
    },

    // --- Layer 6: Floating Sky Stars ---
    {
      id: 'bf-star-1',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(206, 54, 23, 12.2) },
      labelX: 206,
      labelY: 55,
      fontSize: 7.6,
    },
    {
      id: 'bf-star-2',
      colorSlot: 3,
      shape: { kind: 'polygon', points: starPoints(314, 54, 23, 12.2) },
      labelX: 314,
      labelY: 55,
      fontSize: 7.6,
    },
  ],
};

export const COLORING_SCENES: Record<SceneId, ColoringSceneDefinition> = {
  airplane: AIRPLANE_SCENE,
  rocket: ROCKET_SCENE,
  sailboat: SAILBOAT_SCENE,
  butterfly: BUTTERFLY_SCENE,
};

export const SCENE_LIST: ColoringSceneDefinition[] = [
  AIRPLANE_SCENE,
  ROCKET_SCENE,
  SAILBOAT_SCENE,
  BUTTERFLY_SCENE,
];
