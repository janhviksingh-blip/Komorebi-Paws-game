import { StageDefinition } from './types';

export const STAGES: StageDefinition[] = [
  // ============================================================================
  // STAGE 1: SUNLIT MOSS ARCHIPELAGO
  // Warm golden-hour morning canopy, gentle platforming, updraft introduction
  // ============================================================================
  {
    id: 1,
    name: 'Sunlit Moss Archipelago',
    subtitle: 'Morning Canopy',
    theme: 'sunlit',
    spawnX: 210,
    spawnY: 420,
    worldWidth: 4200,
    fallLimitY: 980,
    islands: [
      { id: 's1_i1', x: 60, y: 420, w: 380, h: 120, kind: 'moss', seed: 11, hasTree: true },
      { id: 's1_i2', x: 540, y: 380, w: 230, h: 95, kind: 'moss', seed: 22 },
      { id: 's1_i3', x: 870, y: 330, w: 260, h: 105, kind: 'moss', seed: 33, hasTree: true },
      // High bonus island reachable by mushroom or double jump
      { id: 's1_i3_hi', x: 890, y: 150, w: 180, h: 72, kind: 'ancient', seed: 37 },
      { id: 's1_i4', x: 1250, y: 400, w: 300, h: 115, kind: 'moss', seed: 44 },
      // Scenic glide valley with updraft
      { id: 's1_i5', x: 1790, y: 440, w: 270, h: 105, kind: 'moss', seed: 55, hasTree: true },
      { id: 's1_i6', x: 2170, y: 310, w: 220, h: 90, kind: 'moss', seed: 66 },
      { id: 's1_i7', x: 2510, y: 260, w: 320, h: 115, kind: 'moss', seed: 77, hasTree: true },
      // Lower secret island for Fish #2
      { id: 's1_i7_lo', x: 2560, y: 500, w: 200, h: 76, kind: 'ancient', seed: 79 },
      { id: 's1_i8', x: 2960, y: 340, w: 260, h: 100, kind: 'moss', seed: 88 },
      { id: 's1_i9', x: 3350, y: 290, w: 240, h: 95, kind: 'moving', moveAxis: 'y', moveRange: 55, moveSpeed: 1.5, movePhase: 0, seed: 99 },
      { id: 's1_goal', x: 3710, y: 270, w: 410, h: 145, kind: 'moss', seed: 101, hasTree: true, hasTorii: true },
    ],
    updrafts: [
      { id: 's1_u1', x: 1590, y: 140, w: 140, h: 360, strength: 1 },
      { id: 's1_u2', x: 2780, y: 210, w: 125, h: 350, strength: 1.05 },
    ],
    mushrooms: [
      { id: 's1_m1', x: 960, y: 330, radius: 22, bouncePower: 840 },
      { id: 's1_m2', x: 2010, y: 440, radius: 22, bouncePower: 820 },
    ],
    lanterns: [
      { id: 's1_l1', x: 1320, y: 400 },
      { id: 's1_l2', x: 2590, y: 260 },
    ],
    enemies: [
      { id: 's1_e1', kind: 'bramble', x: 1440, y: 400, patrolMinX: 1290, patrolMaxX: 1515, facing: -1 },
      { id: 's1_e2', kind: 'bramble', x: 3080, y: 340, patrolMinX: 2990, patrolMaxX: 3185, facing: -1 },
    ],
    collectibles: [
      // Dew arcs
      { id: 's1_d1', x: 485, y: 345, kind: 'dew', bobPhase: 0.1 },
      { id: 's1_d2', x: 590, y: 335, kind: 'dew', bobPhase: 0.4 },
      { id: 's1_d3', x: 680, y: 335, kind: 'dew', bobPhase: 0.7 },
      { id: 's1_d4', x: 815, y: 295, kind: 'dew', bobPhase: 1.0 },
      { id: 's1_d5', x: 1175, y: 310, kind: 'dew', bobPhase: 1.3 },
      { id: 's1_d6', x: 1380, y: 355, kind: 'dew', bobPhase: 1.6 },
      { id: 's1_d7', x: 1620, y: 280, kind: 'dew', bobPhase: 1.9 },
      { id: 's1_d8', x: 1660, y: 240, kind: 'dew', bobPhase: 2.2 },
      { id: 's1_d9', x: 1710, y: 280, kind: 'dew', bobPhase: 2.5 },
      { id: 's1_d10', x: 1890, y: 395, kind: 'dew', bobPhase: 2.8 },
      { id: 's1_d11', x: 2075, y: 265, kind: 'dew', bobPhase: 3.1 },
      { id: 's1_d12', x: 2270, y: 265, kind: 'dew', bobPhase: 3.4 },
      { id: 's1_d13', x: 2435, y: 225, kind: 'dew', bobPhase: 3.7 },
      { id: 's1_d14', x: 2840, y: 270, kind: 'dew', bobPhase: 4.0 },
      { id: 's1_d15', x: 3040, y: 295, kind: 'dew', bobPhase: 4.3 },
      { id: 's1_d16', x: 3270, y: 245, kind: 'dew', bobPhase: 4.6 },
      { id: 's1_d17', x: 3470, y: 200, kind: 'dew', bobPhase: 4.9 },
      { id: 's1_d18', x: 3630, y: 220, kind: 'dew', bobPhase: 5.2 },
      // 3 Golden Fish Spirits
      { id: 's1_f1', x: 980, y: 105, kind: 'fish', bobPhase: 0.5 },
      { id: 's1_f2', x: 2660, y: 455, kind: 'fish', bobPhase: 2.1 },
      { id: 's1_f3', x: 3470, y: 145, kind: 'fish', bobPhase: 3.8 },
    ],
    goal: { x: 3930, y: 270 },
  },

  // ============================================================================
  // STAGE 2: SAKURA WINDFALLS
  // Pastel cherry-blossom sky islands, crumbling stones, moving rafts, spore blossoms
  // ============================================================================
  {
    id: 2,
    name: 'Sakura Windfalls',
    subtitle: 'Blossom Canopy',
    theme: 'sakura',
    spawnX: 200,
    spawnY: 440,
    worldWidth: 4600,
    fallLimitY: 1020,
    islands: [
      { id: 's2_i1', x: 60, y: 440, w: 340, h: 115, kind: 'sakura', seed: 201, hasTree: true },
      { id: 's2_i2', x: 510, y: 390, w: 150, h: 64, kind: 'crumbling', seed: 202 },
      { id: 's2_i3', x: 760, y: 340, w: 150, h: 64, kind: 'crumbling', seed: 203 },
      { id: 's2_i4', x: 1030, y: 370, w: 280, h: 110, kind: 'sakura', seed: 204, hasTree: true },
      // Moving ferry across blossom abyss
      { id: 's2_i5', x: 1440, y: 350, w: 210, h: 78, kind: 'moving', moveAxis: 'x', moveRange: 95, moveSpeed: 1.4, movePhase: 0, seed: 205 },
      // High shrine perch for Fish #1
      { id: 's2_i5_hi', x: 1510, y: 155, w: 170, h: 68, kind: 'ancient', seed: 206 },
      { id: 's2_i6', x: 1840, y: 390, w: 300, h: 110, kind: 'sakura', seed: 207 },
      { id: 's2_i7', x: 2300, y: 430, w: 150, h: 64, kind: 'crumbling', seed: 208 },
      { id: 's2_i8', x: 2570, y: 310, w: 280, h: 110, kind: 'sakura', seed: 209, hasTree: true },
      { id: 's2_i9', x: 2980, y: 270, w: 180, h: 74, kind: 'moving', moveAxis: 'y', moveRange: 70, moveSpeed: 1.7, movePhase: 1.2, seed: 210 },
      { id: 's2_i10', x: 3290, y: 350, w: 310, h: 110, kind: 'sakura', seed: 211 },
      { id: 's2_i11', x: 3730, y: 290, w: 155, h: 64, kind: 'crumbling', seed: 212 },
      { id: 's2_goal', x: 4040, y: 260, w: 430, h: 150, kind: 'sakura', seed: 215, hasTree: true, hasTorii: true },
    ],
    updrafts: [
      { id: 's2_u1', x: 1700, y: 130, w: 120, h: 330, strength: 1.1 },
      { id: 's2_u2', x: 2450, y: 170, w: 120, h: 350, strength: 1.15 },
      { id: 's2_u3', x: 3890, y: 140, w: 130, h: 320, strength: 1.1 },
    ],
    mushrooms: [
      { id: 's2_m1', x: 1170, y: 370, radius: 22, bouncePower: 860 },
      { id: 's2_m2', x: 3440, y: 350, radius: 22, bouncePower: 850 },
    ],
    lanterns: [
      { id: 's2_l1', x: 1900, y: 390 },
      { id: 's2_l2', x: 3350, y: 350 },
    ],
    enemies: [
      { id: 's2_e1', kind: 'bramble', x: 1200, y: 370, patrolMinX: 1060, patrolMaxX: 1280, facing: -1 },
      { id: 's2_e2', kind: 'spore', x: 2050, y: 390, patrolMinX: 1960, patrolMaxX: 2110, facing: -1 },
      { id: 's2_e3', kind: 'bramble', x: 2710, y: 310, patrolMinX: 2600, patrolMaxX: 2815, facing: -1 },
      { id: 's2_e4', kind: 'spore', x: 3520, y: 350, patrolMinX: 3440, patrolMaxX: 3570, facing: -1 },
    ],
    collectibles: [
      { id: 's2_d1', x: 455, y: 355, kind: 'dew', bobPhase: 0.2 },
      { id: 's2_d2', x: 585, y: 345, kind: 'dew', bobPhase: 0.5 },
      { id: 's2_d3', x: 835, y: 295, kind: 'dew', bobPhase: 0.8 },
      { id: 's2_d4', x: 1110, y: 325, kind: 'dew', bobPhase: 1.1 },
      { id: 's2_d5', x: 1360, y: 280, kind: 'dew', bobPhase: 1.4 },
      { id: 's2_d6', x: 1545, y: 300, kind: 'dew', bobPhase: 1.7 },
      { id: 's2_d7', x: 1755, y: 210, kind: 'dew', bobPhase: 2.0 },
      { id: 's2_d8', x: 1990, y: 345, kind: 'dew', bobPhase: 2.3 },
      { id: 's2_d9', x: 2220, y: 350, kind: 'dew', bobPhase: 2.6 },
      { id: 's2_d10', x: 2375, y: 375, kind: 'dew', bobPhase: 2.9 },
      { id: 's2_d11', x: 2510, y: 240, kind: 'dew', bobPhase: 3.2 },
      { id: 's2_d12', x: 2680, y: 265, kind: 'dew', bobPhase: 3.5 },
      { id: 's2_d13', x: 2910, y: 225, kind: 'dew', bobPhase: 3.8 },
      { id: 's2_d14', x: 3070, y: 205, kind: 'dew', bobPhase: 4.1 },
      { id: 's2_d15', x: 3210, y: 250, kind: 'dew', bobPhase: 4.4 },
      { id: 's2_d16', x: 3440, y: 240, kind: 'dew', bobPhase: 4.7 },
      { id: 's2_d17', x: 3650, y: 270, kind: 'dew', bobPhase: 5.0 },
      { id: 's2_d18', x: 3805, y: 245, kind: 'dew', bobPhase: 5.3 },
      { id: 's2_d19', x: 3955, y: 195, kind: 'dew', bobPhase: 5.6 },
      { id: 's2_d20', x: 4080, y: 210, kind: 'dew', bobPhase: 5.9 },
      // 3 Golden Fish Spirits
      { id: 's2_f1', x: 1595, y: 110, kind: 'fish', bobPhase: 0.4 },
      { id: 's2_f2', x: 2510, y: 145, kind: 'fish', bobPhase: 2.0 },
      { id: 's2_f3', x: 3570, y: 170, kind: 'fish', bobPhase: 4.2 },
    ],
    goal: { x: 4280, y: 260 },
  },

  // ============================================================================
  // STAGE 3: TWILIGHT LANTERN SANCTUARY
  // Indigo-amber dusk sky, glowing lantern ruins, aerial combo jumps to Grand Shrine
  // ============================================================================
  {
    id: 3,
    name: 'Twilight Lantern Sanctuary',
    subtitle: 'Starlit Shrine',
    theme: 'twilight',
    spawnX: 200,
    spawnY: 450,
    worldWidth: 4950,
    fallLimitY: 1050,
    islands: [
      { id: 's3_i1', x: 60, y: 450, w: 340, h: 120, kind: 'ancient', seed: 301, hasTree: true },
      { id: 's3_i2', x: 520, y: 390, w: 220, h: 90, kind: 'ancient', seed: 302 },
      { id: 's3_i3', x: 860, y: 320, w: 145, h: 62, kind: 'crumbling', seed: 303 },
      { id: 's3_i4', x: 1120, y: 270, w: 145, h: 62, kind: 'crumbling', seed: 304 },
      { id: 's3_i5', x: 1390, y: 340, w: 300, h: 115, kind: 'ancient', seed: 305, hasTree: true },
      { id: 's3_i6', x: 1840, y: 410, w: 200, h: 78, kind: 'moving', moveAxis: 'y', moveRange: 80, moveSpeed: 1.75, movePhase: 0.4, seed: 306 },
      { id: 's3_i7', x: 2180, y: 330, w: 320, h: 115, kind: 'ancient', seed: 307 },
      // Sky perch for Fish #2
      { id: 's3_i7_hi', x: 2230, y: 125, w: 180, h: 66, kind: 'ancient', seed: 308 },
      { id: 's3_i8', x: 2640, y: 360, w: 185, h: 76, kind: 'moving', moveAxis: 'x', moveRange: 95, moveSpeed: 1.65, movePhase: 1.5, seed: 309 },
      { id: 's3_i9', x: 2990, y: 310, w: 145, h: 62, kind: 'crumbling', seed: 310 },
      { id: 's3_i10', x: 3260, y: 360, w: 310, h: 115, kind: 'ancient', seed: 311, hasTree: true },
      { id: 's3_i11', x: 3720, y: 300, w: 145, h: 62, kind: 'crumbling', seed: 312 },
      { id: 's3_i12', x: 3980, y: 250, w: 220, h: 85, kind: 'moving', moveAxis: 'y', moveRange: 55, moveSpeed: 1.8, movePhase: 2.2, seed: 313 },
      { id: 's3_goal', x: 4350, y: 230, w: 480, h: 165, kind: 'ancient', seed: 320, hasTree: true, hasTorii: true },
    ],
    updrafts: [
      { id: 's3_u1', x: 1715, y: 140, w: 115, h: 350, strength: 1.15 },
      { id: 's3_u2', x: 2490, y: 95, w: 125, h: 360, strength: 1.2 },
      { id: 's3_u3', x: 4215, y: 110, w: 125, h: 320, strength: 1.15 },
    ],
    mushrooms: [
      { id: 's3_m1', x: 640, y: 390, radius: 22, bouncePower: 860 },
      { id: 's3_m2', x: 2360, y: 330, radius: 22, bouncePower: 880 },
      { id: 's3_m3', x: 3490, y: 360, radius: 22, bouncePower: 860 },
    ],
    lanterns: [
      { id: 's3_l1', x: 1450, y: 340 },
      { id: 's3_l2', x: 3320, y: 360 },
    ],
    enemies: [
      { id: 's3_e1', kind: 'bramble', x: 650, y: 390, patrolMinX: 550, patrolMaxX: 710, facing: -1 },
      { id: 's3_e2', kind: 'spore', x: 1620, y: 340, patrolMinX: 1520, patrolMaxX: 1665, facing: -1 },
      { id: 's3_e3', kind: 'bramble', x: 2310, y: 330, patrolMinX: 2210, patrolMaxX: 2460, facing: -1 },
      { id: 's3_e4', kind: 'spore', x: 3440, y: 360, patrolMinX: 3370, patrolMaxX: 3530, facing: -1 },
    ],
    collectibles: [
      { id: 's3_d1', x: 460, y: 350, kind: 'dew', bobPhase: 0.2 },
      { id: 's3_d2', x: 620, y: 345, kind: 'dew', bobPhase: 0.5 },
      { id: 's3_d3', x: 790, y: 265, kind: 'dew', bobPhase: 0.8 },
      { id: 's3_d4', x: 930, y: 275, kind: 'dew', bobPhase: 1.1 },
      { id: 's3_d5', x: 1190, y: 225, kind: 'dew', bobPhase: 1.4 },
      { id: 's3_d6', x: 1510, y: 295, kind: 'dew', bobPhase: 1.7 },
      { id: 's3_d7', x: 1770, y: 215, kind: 'dew', bobPhase: 2.0 },
      { id: 's3_d8', x: 1940, y: 300, kind: 'dew', bobPhase: 2.3 },
      { id: 's3_d9', x: 2100, y: 270, kind: 'dew', bobPhase: 2.6 },
      { id: 's3_d10', x: 2270, y: 285, kind: 'dew', bobPhase: 2.9 },
      { id: 's3_d11', x: 2550, y: 175, kind: 'dew', bobPhase: 3.2 },
      { id: 's3_d12', x: 2730, y: 315, kind: 'dew', bobPhase: 3.5 },
      { id: 's3_d13', x: 2900, y: 265, kind: 'dew', bobPhase: 3.8 },
      { id: 's3_d14', x: 3060, y: 265, kind: 'dew', bobPhase: 4.1 },
      { id: 's3_d15', x: 3360, y: 315, kind: 'dew', bobPhase: 4.4 },
      { id: 's3_d16', x: 3560, y: 245, kind: 'dew', bobPhase: 4.7 },
      { id: 's3_d17', x: 3790, y: 255, kind: 'dew', bobPhase: 5.0 },
      { id: 's3_d18', x: 4090, y: 185, kind: 'dew', bobPhase: 5.3 },
      { id: 's3_d19', x: 4275, y: 155, kind: 'dew', bobPhase: 5.6 },
      { id: 's3_d20', x: 4430, y: 185, kind: 'dew', bobPhase: 5.9 },
      // 3 Golden Fish Spirits
      { id: 's3_f1', x: 1190, y: 150, kind: 'fish', bobPhase: 0.4 },
      { id: 's3_f2', x: 2320, y: 80, kind: 'fish', bobPhase: 2.2 },
      { id: 's3_f3', x: 3910, y: 130, kind: 'fish', bobPhase: 4.4 },
    ],
    goal: { x: 4610, y: 230 },
  },
];
