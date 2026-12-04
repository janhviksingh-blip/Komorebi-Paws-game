export type GameScreenState =
  | 'TITLE'
  | 'PLAYING'
  | 'PAUSED'
  | 'STAGE_CLEAR'
  | 'VICTORY'
  | 'GAME_OVER';

export type ThemeId = 'sunlit' | 'sakura' | 'twilight';

export interface Vec2 {
  x: number;
  y: number;
}

export type IslandKind = 'moss' | 'sakura' | 'ancient' | 'moving' | 'crumbling';

export interface Island {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: IslandKind;
  // Moving island properties
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  movePhase?: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  // Crumbling stone state
  crumbleState?: 'idle' | 'shaking' | 'fallen';
  crumbleTimer?: number;
  // Visual seed for trees, roots, and flowers
  seed: number;
  hasTree?: boolean;
  hasTorii?: boolean;
}

export interface Updraft {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  strength: number;
}

export interface Mushroom {
  id: string;
  x: number;
  y: number;
  radius: number;
  bouncePower: number;
  squash: number; // 0..1 animation bounce
}

export interface Collectible {
  id: string;
  x: number;
  y: number;
  baseY: number;
  kind: 'dew' | 'fish';
  collected: boolean;
  bobPhase: number;
}

export interface Lantern {
  id: string;
  x: number;
  y: number;
  lit: boolean;
  glowAnim: number;
}

export type EnemyKind = 'bramble' | 'spore';

export interface Enemy {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  patrolMinX: number;
  patrolMaxX: number;
  vx: number;
  facing: 1 | -1;
  state: 'patrol' | 'windup' | 'lunge' | 'cooldown' | 'idle' | 'firing';
  stateTimer: number;
  alive: boolean;
  hitFlash: number;
  squash: number;
}

export interface SporeOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  active: boolean;
}

export interface ShrineGoal {
  x: number;
  y: number;
  activated: boolean;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'spark' | 'leaf' | 'dust' | 'ring' | 'firefly' | 'note';
  rotation: number;
  vRot: number;
}

export interface ScarfNode {
  x: number;
  y: number;
}

export interface Afterimage {
  x: number;
  y: number;
  facing: 1 | -1;
  alpha: number;
  scaleX: number;
  scaleY: number;
}

export interface CatPlayer {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  grounded: boolean;
  standingIslandId: string | null;
  coyoteTimer: number;
  jumpBufferTimer: number;
  jumpsLeft: number;
  isGliding: boolean;
  dashTimer: number;
  dashCooldown: number;
  canAirDash: boolean;
  invulnTimer: number;
  hitFlashTimer: number;
  squashX: number;
  squashY: number;
  runCycle: number;
  blinkTimer: number;
  isBlinking: boolean;
  meowTimer: number;
  hearts: number;
  maxHearts: number;
  checkpointX: number;
  checkpointY: number;
  scarf: ScarfNode[];
  afterimages: Afterimage[];
}

export interface StageDefinition {
  id: number;
  name: string;
  subtitle: string;
  theme: ThemeId;
  spawnX: number;
  spawnY: number;
  worldWidth: number;
  fallLimitY: number;
  islands: Omit<Island, 'baseX' | 'baseY' | 'vx' | 'vy'>[];
  updrafts: Updraft[];
  mushrooms: Omit<Mushroom, 'squash'>[];
  collectibles: Omit<Collectible, 'baseY' | 'collected'>[];
  lanterns: Omit<Lantern, 'lit' | 'glowAnim'>[];
  enemies: Omit<Enemy, 'baseX' | 'baseY' | 'vx' | 'state' | 'stateTimer' | 'alive' | 'hitFlash' | 'squash'>[];
  goal: Omit<ShrineGoal, 'activated'>;
}

export interface HudSnapshot {
  screen: GameScreenState;
  stageIndex: number;
  stageName: string;
  stageSubtitle: string;
  hearts: number;
  maxHearts: number;
  dewCount: number;
  dewTotal: number;
  fishCount: number;
  fishTotal: number;
  totalFishAllStages: number;
  score: number;
  dashReady: boolean;
  gliding: boolean;
  muted: boolean;
  elapsedSeconds: number;
}
