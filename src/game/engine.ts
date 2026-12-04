import { soundEngine } from './audio';
import { STAGES } from './levels';
import {
  CatPlayer,
  Collectible,
  Enemy,
  GameScreenState,
  HudSnapshot,
  Island,
  Lantern,
  Mushroom,
  Particle,
  ShrineGoal,
  SporeOrb,
  StageDefinition,
  Updraft,
} from './types';

export interface InputState {
  left: boolean;
  right: boolean;
  jumpHeld: boolean;
  jumpPressed: boolean;
  dashPressed: boolean;
  meowPressed: boolean;
}

const MAX_PARTICLES = 180;
const GRAVITY = 1480;
const MOVE_ACCEL = 2300;
const AIR_ACCEL = 1650;
const MAX_RUN_SPEED = 325;
const GLIDE_FALL_SPEED = 115;
const MAX_FALL_SPEED = 780;
const JUMP_VEL = -620;
const DOUBLE_JUMP_VEL = -565;
const DASH_SPEED = 770;
const DASH_DURATION = 0.17;
const DASH_COOLDOWN = 0.48;
const COYOTE_TIME = 0.115;
const JUMP_BUFFER_TIME = 0.125;

export class GameEngine {
  public screen: GameScreenState = 'TITLE';
  public stageIndex: number = 0;
  public stage: StageDefinition = STAGES[0];

  public islands: Island[] = [];
  public updrafts: Updraft[] = [];
  public mushrooms: Mushroom[] = [];
  public collectibles: Collectible[] = [];
  public lanterns: Lantern[] = [];
  public enemies: Enemy[] = [];
  public sporeOrbs: SporeOrb[] = [];
  public goal: ShrineGoal = { x: 0, y: 0, activated: false };

  public player: CatPlayer;
  public particles: Particle[] = [];

  public cameraX: number = 0;
  public cameraY: number = 0;
  public shakeTime: number = 0;
  public shakeIntensity: number = 0;
  public hitstopTimer: number = 0;
  public worldTime: number = 0;
  public stageElapsed: number = 0;

  public score: number = 0;
  public fishBankedPreviousStages: number = 0;
  private ambientSpawnTimer: number = 0;

  private onHudChange?: (hud: HudSnapshot) => void;
  private lastHudPush: number = 0;

  constructor(onHudChange?: (hud: HudSnapshot) => void) {
    this.onHudChange = onHudChange;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 4,
        life: 0,
        maxLife: 1,
        color: '#fff',
        kind: 'spark',
        rotation: 0,
        vRot: 0,
      });
    }
    this.player = this.createInitialPlayer(STAGES[0]);
    this.loadStage(0, true);
  }

  private createInitialPlayer(stage: StageDefinition): CatPlayer {
    const scarf = Array.from({ length: 7 }, (_, idx) => ({
      x: stage.spawnX - idx * 6,
      y: stage.spawnY - 22,
    }));
    return {
      x: stage.spawnX,
      y: stage.spawnY,
      vx: 0,
      vy: 0,
      w: 32,
      h: 34,
      facing: 1,
      grounded: false,
      standingIslandId: null,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      jumpsLeft: 2,
      isGliding: false,
      dashTimer: 0,
      dashCooldown: 0,
      canAirDash: true,
      invulnTimer: 0,
      hitFlashTimer: 0,
      squashX: 1,
      squashY: 1,
      runCycle: 0,
      blinkTimer: 2.2,
      isBlinking: false,
      meowTimer: 0,
      hearts: 4,
      maxHearts: 4,
      checkpointX: stage.spawnX,
      checkpointY: stage.spawnY,
      scarf,
      afterimages: [],
    };
  }

  public loadStage(index: number, resetScoreAndHearts: boolean): void {
    this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, index));
    this.stage = STAGES[this.stageIndex];
    this.stageElapsed = 0;

    if (resetScoreAndHearts) {
      this.score = 0;
      this.fishBankedPreviousStages = 0;
    }

    this.islands = this.stage.islands.map((isl) => ({
      ...isl,
      baseX: isl.x,
      baseY: isl.y,
      vx: 0,
      vy: 0,
      crumbleState: isl.kind === 'crumbling' ? 'idle' : undefined,
      crumbleTimer: 0,
    }));

    this.updrafts = this.stage.updrafts.map((u) => ({ ...u }));
    this.mushrooms = this.stage.mushrooms.map((m) => ({ ...m, squash: 0 }));
    this.collectibles = this.stage.collectibles.map((c) => ({
      ...c,
      baseY: c.y,
      collected: false,
    }));
    this.lanterns = this.stage.lanterns.map((l) => ({
      ...l,
      lit: false,
      glowAnim: 0,
    }));
    this.enemies = this.stage.enemies.map((e) => ({
      ...e,
      baseX: e.x,
      baseY: e.y,
      vx: e.kind === 'bramble' ? (e.facing * 58) : 0,
      state: e.kind === 'bramble' ? 'patrol' : 'idle',
      stateTimer: 1.2 + Math.random() * 1.1,
      alive: true,
      hitFlash: 0,
      squash: 0,
    }));
    this.sporeOrbs = [];
    this.goal = { ...this.stage.goal, activated: false };

    const prevHearts = resetScoreAndHearts ? 4 : Math.min(4, Math.max(2, this.player.hearts + 1));
    this.player = this.createInitialPlayer(this.stage);
    this.player.hearts = prevHearts;

    if (this.screen === 'TITLE') {
      this.cameraX = -380;
      this.cameraY = -90;
    } else {
      this.cameraX = Math.max(0, this.player.x - 320);
      this.cameraY = Math.max(-120, this.player.y - 320);
    }

    // Clear particles and pre-seed ambient fireflies/petals
    for (const p of this.particles) p.active = false;
    for (let i = 0; i < 24; i++) {
      this.spawnAmbientParticle(true);
    }

    this.pushHud(true);
  }

  public startNewGame(): void {
    soundEngine.unlock();
    this.loadStage(0, true);
    this.screen = 'PLAYING';
    soundEngine.playMeow();
    this.pushHud(true);
  }

  public nextStage(): void {
    soundEngine.unlock();
    const collectedFish = this.collectibles.filter((c) => c.kind === 'fish' && c.collected).length;
    this.fishBankedPreviousStages += collectedFish;

    if (this.stageIndex + 1 < STAGES.length) {
      this.loadStage(this.stageIndex + 1, false);
      this.screen = 'PLAYING';
      soundEngine.playLanternLit();
    } else {
      this.screen = 'VICTORY';
    }
    this.pushHud(true);
  }

  public retryStage(): void {
    soundEngine.unlock();
    this.loadStage(this.stageIndex, false);
    this.player.hearts = this.player.maxHearts;
    this.screen = 'PLAYING';
    this.pushHud(true);
  }

  public togglePause(): void {
    if (this.screen === 'PLAYING') {
      this.screen = 'PAUSED';
      this.pushHud(true);
    } else if (this.screen === 'PAUSED') {
      this.screen = 'PLAYING';
      this.pushHud(true);
    }
  }

  public returnToTitle(): void {
    this.loadStage(0, true);
    this.screen = 'TITLE';
    this.pushHud(true);
  }

  public getHudSnapshot(): HudSnapshot {
    const dewTotal = this.collectibles.filter((c) => c.kind === 'dew').length;
    const dewCount = this.collectibles.filter((c) => c.kind === 'dew' && c.collected).length;
    const fishTotal = this.collectibles.filter((c) => c.kind === 'fish').length;
    const fishCount = this.collectibles.filter((c) => c.kind === 'fish' && c.collected).length;

    return {
      screen: this.screen,
      stageIndex: this.stageIndex,
      stageName: this.stage.name,
      stageSubtitle: this.stage.subtitle,
      hearts: this.player.hearts,
      maxHearts: this.player.maxHearts,
      dewCount,
      dewTotal,
      fishCount,
      fishTotal,
      totalFishAllStages: this.fishBankedPreviousStages + fishCount,
      score: this.score,
      dashReady: this.player.dashCooldown <= 0 && (this.player.grounded || this.player.canAirDash),
      gliding: this.player.isGliding,
      muted: soundEngine.isMuted(),
      elapsedSeconds: Math.floor(this.stageElapsed),
    };
  }

  public pushHud(force = false): void {
    if (!this.onHudChange) return;
    const now = performance.now();
    if (force || now - this.lastHudPush > 80) {
      this.lastHudPush = now;
      this.onHudChange(this.getHudSnapshot());
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    maxLife: number,
    color: string,
    kind: Particle['kind']
  ): void {
    for (const p of this.particles) {
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = vx;
        p.vy = vy;
        p.size = size;
        p.life = maxLife;
        p.maxLife = maxLife;
        p.color = color;
        p.kind = kind;
        p.rotation = Math.random() * Math.PI * 2;
        p.vRot = (Math.random() - 0.5) * 4.5;
        return;
      }
    }
  }

  private spawnBurst(x: number, y: number, count: number, color: string, kind: Particle['kind'] = 'spark', speed = 170): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const mag = speed * (0.45 + Math.random() * 0.7);
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * mag,
        Math.sin(ang) * mag - 30,
        3 + Math.random() * 4,
        0.35 + Math.random() * 0.35,
        color,
        kind
      );
    }
  }

  private spawnAmbientParticle(randomX = false): void {
    const viewW = 1280;
    const x = randomX
      ? this.cameraX + Math.random() * viewW
      : this.cameraX + viewW + 40;
    const y = this.cameraY - 40 + Math.random() * 760;

    if (this.stage.theme === 'sakura') {
      this.spawnParticle(
        x,
        y,
        -35 - Math.random() * 40,
        22 + Math.random() * 25,
        5 + Math.random() * 4,
        5 + Math.random() * 4,
        Math.random() > 0.3 ? '#ffb7c5' : '#ffe3ea',
        'leaf'
      );
    } else if (this.stage.theme === 'twilight') {
      this.spawnParticle(
        this.cameraX + Math.random() * viewW,
        this.cameraY + Math.random() * 720,
        (Math.random() - 0.5) * 18,
        -12 - Math.random() * 18,
        2.5 + Math.random() * 2.5,
        3.5 + Math.random() * 3,
        Math.random() > 0.4 ? '#fde68a' : '#7dd3fc',
        'firefly'
      );
    } else {
      const isFirefly = Math.random() > 0.55;
      this.spawnParticle(
        x,
        y,
        isFirefly ? (Math.random() - 0.5) * 20 : -28 - Math.random() * 30,
        isFirefly ? -10 - Math.random() * 15 : 18 + Math.random() * 22,
        isFirefly ? 2.5 + Math.random() * 2 : 4.5 + Math.random() * 3.5,
        4.5 + Math.random() * 3.5,
        isFirefly ? '#fef08a' : '#a7f3d0',
        isFirefly ? 'firefly' : 'leaf'
      );
    }
  }

  public update(rawDt: number, input: InputState, viewportW: number, viewportH: number): void {
    const dt = Math.min(rawDt, 0.05);
    this.worldTime += dt;

    // Update ambient drifting petals/fireflies in all non-paused states
    if (this.screen !== 'PAUSED') {
      this.ambientSpawnTimer -= dt;
      if (this.ambientSpawnTimer <= 0) {
        this.ambientSpawnTimer = 0.22;
        this.spawnAmbientParticle(false);
      }
      this.updateParticles(dt);
    }

    if (this.screen === 'TITLE') {
      // Atmospheric live-world camera pan around the opening canopy & breathing cat
      const p = this.player;
      p.blinkTimer -= dt;
      if (p.blinkTimer <= 0) {
        p.isBlinking = !p.isBlinking;
        p.blinkTimer = p.isBlinking ? 0.14 : 2.1 + Math.random() * 2.2;
      }
      this.updateScarf(dt, 45);
      // Gentle scenic camera drift framing the cat on the right side of the title sky
      const panTargetX = -Math.max(40, viewportW * 0.36) + Math.sin(this.worldTime * 0.25) * 48;
      const panTargetY = Math.min(40, 420 - viewportH * 0.68) + Math.cos(this.worldTime * 0.2) * 18;
      this.cameraX += (panTargetX - this.cameraX) * Math.min(1, dt * 2.5);
      this.cameraY += (panTargetY - this.cameraY) * Math.min(1, dt * 2.5);
      this.updateIslands(dt);
      return;
    }

    if (this.screen !== 'PLAYING') {
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
      return;
    }

    this.stageElapsed += dt;

    this.updateIslands(dt);
    this.updateMushrooms(dt);
    this.updatePlayer(dt, input);
    this.updateEnemies(dt);
    this.updateSporeOrbs(dt);
    this.updateCollectiblesAndLanterns(dt);
    this.checkGoal();

    // Camera follow with look-ahead
    const lookAhead = this.player.facing * 95;
    const targetCamX = Math.max(
      0,
      Math.min(this.stage.worldWidth - viewportW, this.player.x + lookAhead - viewportW * 0.42)
    );
    const targetCamY = Math.max(
      -180,
      Math.min(480, this.player.y - viewportH * 0.56)
    );
    this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 6.5);
    this.cameraY += (targetCamY - this.cameraY) * Math.min(1, dt * 5.2);

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }

    this.pushHud(false);
  }

  private updateIslands(dt: number): void {
    for (const isl of this.islands) {
      const prevX = isl.x;
      const prevY = isl.y;

      if (isl.kind === 'moving') {
        const speed = isl.moveSpeed ?? 1.5;
        const range = isl.moveRange ?? 60;
        const phase = isl.movePhase ?? 0;
        const offset = Math.sin(this.worldTime * speed + phase) * range;
        if (isl.moveAxis === 'x') {
          isl.x = isl.baseX + offset;
        } else {
          isl.y = isl.baseY + offset;
        }
      } else if (isl.kind === 'crumbling') {
        if (isl.crumbleState === 'shaking') {
          isl.crumbleTimer = (isl.crumbleTimer ?? 0) - dt;
          if (Math.random() < 0.45) {
            this.spawnParticle(
              isl.x + Math.random() * isl.w,
              isl.y + isl.h * 0.6,
              (Math.random() - 0.5) * 30,
              40 + Math.random() * 60,
              3.5,
              0.45,
              '#a8a29e',
              'dust'
            );
          }
          if ((isl.crumbleTimer ?? 0) <= 0) {
            isl.crumbleState = 'fallen';
            isl.crumbleTimer = 2.6;
            this.spawnBurst(isl.x + isl.w / 2, isl.y + 18, 12, '#d6d3d1', 'dust', 110);
          }
        } else if (isl.crumbleState === 'fallen') {
          isl.crumbleTimer = (isl.crumbleTimer ?? 0) - dt;
          if ((isl.crumbleTimer ?? 0) <= 0) {
            isl.crumbleState = 'idle';
            isl.crumbleTimer = 0;
            this.spawnBurst(isl.x + isl.w / 2, isl.y + 14, 10, '#bbf7d0', 'spark', 90);
          }
        }
      }

      isl.vx = (isl.x - prevX) / Math.max(dt, 0.001);
      isl.vy = (isl.y - prevY) / Math.max(dt, 0.001);
    }
  }

  private updateMushrooms(dt: number): void {
    for (const m of this.mushrooms) {
      if (m.squash > 0) {
        m.squash = Math.max(0, m.squash - dt * 4.5);
      }
    }
  }

  private updatePlayer(dt: number, input: InputState): void {
    const p = this.player;

    // Timers
    if (p.coyoteTimer > 0) p.coyoteTimer -= dt;
    if (p.jumpBufferTimer > 0) p.jumpBufferTimer -= dt;
    if (p.dashCooldown > 0) p.dashCooldown -= dt;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.hitFlashTimer > 0) p.hitFlashTimer -= dt;
    if (p.meowTimer > 0) p.meowTimer -= dt;

    // Blink
    p.blinkTimer -= dt;
    if (p.blinkTimer <= 0) {
      p.isBlinking = !p.isBlinking;
      p.blinkTimer = p.isBlinking ? 0.13 : 2.3 + Math.random() * 2.4;
    }

    // Squash & stretch recovery
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);

    // Afterimage fade
    for (let i = p.afterimages.length - 1; i >= 0; i--) {
      p.afterimages[i].alpha -= dt * 4.2;
      if (p.afterimages[i].alpha <= 0) {
        p.afterimages.splice(i, 1);
      }
    }

    // Meow cute action
    if (input.meowPressed && p.meowTimer <= 0) {
      p.meowTimer = 0.7;
      p.squashX = 1.16;
      p.squashY = 0.88;
      soundEngine.playMeow();
      this.spawnParticle(p.x + p.facing * 14, p.y - 44, p.facing * 18, -45, 7, 0.75, '#fde68a', 'note');
      // Attractor pulse for nearby fireflies/particles
      this.spawnParticle(p.x, p.y - 18, 0, 0, 14, 0.4, '#fef08a', 'ring');
    }

    // Carry player on moving island if grounded on it
    if (p.grounded && p.standingIslandId) {
      const standIsl = this.islands.find((i) => i.id === p.standingIslandId);
      if (standIsl && standIsl.crumbleState !== 'fallen') {
        p.x += standIsl.vx * dt;
        p.y += standIsl.vy * dt;
      }
    }

    // Jump buffering
    if (input.jumpPressed) {
      p.jumpBufferTimer = JUMP_BUFFER_TIME;
    }

    // Spirit Dash trigger
    if (input.dashPressed && p.dashCooldown <= 0 && (p.grounded || p.canAirDash)) {
      if (!p.grounded) p.canAirDash = false;
      p.dashTimer = DASH_DURATION;
      p.dashCooldown = DASH_COOLDOWN;
      p.isGliding = false;
      const moveDir = input.left && !input.right ? -1 : input.right && !input.left ? 1 : p.facing;
      p.facing = moveDir;
      p.vx = moveDir * DASH_SPEED;
      p.vy = 0;
      p.squashX = 1.38;
      p.squashY = 0.72;
      soundEngine.playDash();
      this.spawnBurst(p.x, p.y - 16, 10, '#fda4af', 'leaf', 140);
      this.spawnParticle(p.x, p.y - 16, 0, 0, 18, 0.28, '#ffe4e6', 'ring');
    }

    // Horizontal movement
    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.vx = p.facing * DASH_SPEED;
      p.vy = 0;
      if (Math.random() < 0.85) {
        p.afterimages.push({
          x: p.x,
          y: p.y,
          facing: p.facing,
          alpha: 0.45,
          scaleX: p.squashX,
          scaleY: p.squashY,
        });
      }
    } else {
      const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (moveDir !== 0) {
        p.facing = moveDir as 1 | -1;
        const accel = p.grounded ? MOVE_ACCEL : AIR_ACCEL;
        p.vx += moveDir * accel * dt;
        const maxSpd = p.isGliding ? MAX_RUN_SPEED * 0.92 : MAX_RUN_SPEED;
        if (Math.abs(p.vx) > maxSpd) {
          p.vx = moveDir * maxSpd;
        }
      } else {
        const friction = p.grounded ? 1900 : 620;
        if (Math.abs(p.vx) <= friction * dt) {
          p.vx = 0;
        } else {
          p.vx -= Math.sign(p.vx) * friction * dt;
        }
      }

      // Jump execution (ground/coyote jump or double jump)
      if (p.jumpBufferTimer > 0) {
        if (p.coyoteTimer > 0) {
          p.vy = JUMP_VEL;
          p.grounded = false;
          p.standingIslandId = null;
          p.coyoteTimer = 0;
          p.jumpBufferTimer = 0;
          p.jumpsLeft = 1;
          p.squashX = 0.76;
          p.squashY = 1.28;
          soundEngine.playJump(false);
          this.spawnBurst(p.x, p.y, 6, '#e7e5e4', 'dust', 95);
        } else if (p.jumpsLeft > 0) {
          p.vy = DOUBLE_JUMP_VEL;
          p.jumpsLeft = 0;
          p.jumpBufferTimer = 0;
          p.isGliding = false;
          p.squashX = 0.78;
          p.squashY = 1.25;
          soundEngine.playJump(true);
          this.spawnParticle(p.x, p.y - 6, 0, 0, 16, 0.32, '#bbf7d0', 'ring');
          this.spawnBurst(p.x, p.y - 4, 8, '#a7f3d0', 'leaf', 125);
        }
      }

      // Variable jump cut
      if (!input.jumpHeld && p.vy < -240) {
        p.vy *= Math.pow(0.45, dt * 12);
      }

      // Leaf Glide state (hold Jump while descending in mid-air)
      const wasGliding = p.isGliding;
      if (!p.grounded && input.jumpHeld && p.vy > 30) {
        p.isGliding = true;
        if (!wasGliding) {
          soundEngine.playGlideOpen();
          p.squashX = 1.15;
          p.squashY = 0.88;
        }
      } else {
        p.isGliding = false;
      }

      // Check Updraft Wind Currents
      let inUpdraft: Updraft | null = null;
      for (const u of this.updrafts) {
        if (p.x >= u.x && p.x <= u.x + u.w && p.y >= u.y && p.y <= u.y + u.h) {
          inUpdraft = u;
          break;
        }
      }

      if (inUpdraft) {
        const targetLift = p.isGliding ? -430 * inUpdraft.strength : -240 * inUpdraft.strength;
        p.vy += (targetLift - p.vy) * Math.min(1, dt * 6.5);
      } else {
        p.vy += GRAVITY * dt;
        const maxFall = p.isGliding ? GLIDE_FALL_SPEED : MAX_FALL_SPEED;
        if (p.vy > maxFall) {
          p.vy = maxFall;
        }
      }
    }

    // Move & Collide (Horizontal then Vertical one-way/solid island surfaces)
    const prevY = p.y;
    p.x += p.vx * dt;
    p.x = Math.max(28, Math.min(this.stage.worldWidth - 28, p.x));
    p.y += p.vy * dt;

    let landedThisFrame = false;
    let landedIsland: Island | null = null;

    if (p.vy >= 0) {
      for (const isl of this.islands) {
        if (isl.crumbleState === 'fallen') continue;
        const halfW = p.w * 0.42;
        if (p.x + halfW > isl.x + 6 && p.x - halfW < isl.x + isl.w - 6) {
          // One-way landing on top surface with generous tolerance
          if (prevY <= isl.y + 12 && p.y >= isl.y) {
            p.y = isl.y;
            if (!p.grounded && p.vy > 140) {
              p.squashX = 1.24;
              p.squashY = 0.78;
              this.spawnBurst(p.x, p.y, 5, '#d6d3d1', 'dust', 70);
            }
            p.vy = 0;
            landedThisFrame = true;
            landedIsland = isl;
            if (isl.kind === 'crumbling' && isl.crumbleState === 'idle') {
              isl.crumbleState = 'shaking';
              isl.crumbleTimer = 0.62;
            }
            break;
          }
        }
      }
    }

    p.grounded = landedThisFrame;
    p.standingIslandId = landedIsland ? landedIsland.id : null;

    if (p.grounded) {
      p.coyoteTimer = COYOTE_TIME;
      p.jumpsLeft = 2;
      p.canAirDash = true;
      p.isGliding = false;
      if (Math.abs(p.vx) > 25) {
        p.runCycle += dt * (Math.abs(p.vx) * 0.048);
      } else {
        p.runCycle = 0;
      }
    }

    // Bouncy Mushroom check
    for (const m of this.mushrooms) {
      const dx = p.x - m.x;
      const dy = (p.y - 6) - (m.y - 12);
      if (Math.abs(dx) < m.radius + 14 && Math.abs(dy) < 22 && p.vy >= -40) {
        p.vy = -m.bouncePower;
        p.grounded = false;
        p.standingIslandId = null;
        p.jumpsLeft = 1;
        p.canAirDash = true;
        p.isGliding = false;
        p.squashX = 0.72;
        p.squashY = 1.34;
        m.squash = 1;
        soundEngine.playMushroomBounce();
        this.spawnBurst(m.x, m.y - 16, 12, '#fde047', 'spark', 165);
        this.spawnParticle(m.x, m.y - 14, 0, 0, 20, 0.35, '#fef08a', 'ring');
      }
    }

    // Fall into cloud abyss -> respawn at last lit Spirit Lantern
    if (p.y > this.stage.fallLimitY) {
      this.hurtPlayer(true);
    }

    // Update trailing scarf physics
    this.updateScarf(dt, 28);
  }

  private updateScarf(dt: number, windStrength: number): void {
    const p = this.player;
    const anchorX = p.x - p.facing * 5;
    const anchorY = p.y - 21 * p.squashY;
    p.scarf[0].x = anchorX;
    p.scarf[0].y = anchorY;

    for (let i = 1; i < p.scarf.length; i++) {
      const prev = p.scarf[i - 1];
      const curr = p.scarf[i];
      // Flutter in breeze opposite to facing
      const flutter = Math.sin(this.worldTime * 9 + i * 0.85) * 18;
      curr.x += (-p.facing * windStrength - p.vx * 0.14) * dt;
      curr.y += (flutter + (p.isGliding ? 16 : 6)) * dt;

      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      const segLen = 5.8;
      if (dist > segLen) {
        curr.x = prev.x + (dx / dist) * segLen;
        curr.y = prev.y + (dy / dist) * segLen;
      }
    }
  }

  private updateEnemies(dt: number): void {
    const p = this.player;

    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.squash > 0) e.squash = Math.max(0, e.squash - dt * 5);

      const dxToPlayer = p.x - e.x;
      const dyToPlayer = (p.y - 16) - (e.y - 14);
      const distToPlayer = Math.hypot(dxToPlayer, dyToPlayer);

      if (e.kind === 'bramble') {
        if (e.state === 'patrol') {
          e.x += e.vx * dt;
          if (e.x <= e.patrolMinX) {
            e.x = e.patrolMinX;
            e.vx = Math.abs(e.vx) || 58;
            e.facing = 1;
          } else if (e.x >= e.patrolMaxX) {
            e.x = e.patrolMaxX;
            e.vx = -(Math.abs(e.vx) || 58);
            e.facing = -1;
          }
          if (distToPlayer < 165 && Math.abs(dyToPlayer) < 55) {
            e.state = 'windup';
            e.stateTimer = 0.52;
            e.facing = dxToPlayer >= 0 ? 1 : -1;
            e.squash = 0.5;
          }
        } else if (e.state === 'windup') {
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) {
            e.state = 'lunge';
            e.stateTimer = 0.34;
            e.vx = e.facing * 235;
          }
        } else if (e.state === 'lunge') {
          e.stateTimer -= dt;
          e.x = Math.max(e.patrolMinX - 18, Math.min(e.patrolMaxX + 18, e.x + e.vx * dt));
          if (e.stateTimer <= 0) {
            e.state = 'cooldown';
            e.stateTimer = 0.7;
            e.vx = e.facing * 58;
          }
        } else if (e.state === 'cooldown') {
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) {
            e.state = 'patrol';
          }
        }
      } else if (e.kind === 'spore') {
        e.facing = dxToPlayer >= 0 ? 1 : -1;
        e.stateTimer -= dt;
        if (e.state === 'idle') {
          if (e.stateTimer <= 0 && distToPlayer < 460) {
            e.state = 'windup';
            e.stateTimer = 0.75; // Clear visual ring telegraph before firing
          } else if (e.stateTimer <= 0) {
            e.stateTimer = 0.8;
          }
        } else if (e.state === 'windup') {
          if (e.stateTimer <= 0) {
            e.state = 'firing';
            e.stateTimer = 0.25;
            // Launch dodgeable glowing spore orb toward player's general angle
            const angle = Math.atan2(dyToPlayer - 6, dxToPlayer);
            const spd = 205;
            this.sporeOrbs.push({
              x: e.x,
              y: e.y - 24,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd,
              radius: 8,
              life: 3.4,
              active: true,
            });
            this.spawnBurst(e.x, e.y - 24, 6, '#e879f9', 'spark', 90);
          }
        } else if (e.state === 'firing') {
          if (e.stateTimer <= 0) {
            e.state = 'idle';
            e.stateTimer = 1.9;
          }
        }
      }

      // Player collision with enemy
      if (distToPlayer < 30) {
        const playerDashing = p.dashTimer > 0;
        const playerStomping = p.vy > 40 && p.y < e.y - 8;
        if (playerDashing || playerStomping) {
          e.alive = false;
          e.hitFlash = 0.2;
          this.score += 120;
          this.hitstopTimer = 0.048; // 48ms crisp impact hitstop
          this.triggerShake(5.5, 0.16);
          soundEngine.playEnemyDispel();
          this.spawnBurst(e.x, e.y - 16, 16, '#c4b5fd', 'spark', 200);
          this.spawnBurst(e.x, e.y - 16, 8, '#fbcfe8', 'leaf', 140);
          this.spawnParticle(e.x, e.y - 16, 0, 0, 24, 0.35, '#ffffff', 'ring');
          if (playerStomping) {
            p.vy = -510;
            p.jumpsLeft = 1;
            p.canAirDash = true;
            p.squashX = 0.78;
            p.squashY = 1.26;
          }
          this.pushHud(true);
        } else if (p.invulnTimer <= 0) {
          this.hurtPlayer(false, dxToPlayer >= 0 ? 1 : -1);
        }
      }
    }
  }

  private updateSporeOrbs(dt: number): void {
    const p = this.player;
    for (let i = this.sporeOrbs.length - 1; i >= 0; i--) {
      const orb = this.sporeOrbs[i];
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;
      orb.life -= dt;

      if (Math.random() < 0.35) {
        this.spawnParticle(orb.x, orb.y, 0, 0, 3, 0.28, '#e879f9', 'spark');
      }

      const dist = Math.hypot(p.x - orb.x, p.y - 16 - orb.y);
      if (dist < orb.radius + 13) {
        if (p.dashTimer > 0) {
          // Dashing cuts cleanly through spore orbs!
          orb.active = false;
          this.spawnBurst(orb.x, orb.y, 8, '#f0abfc', 'spark', 120);
        } else if (p.invulnTimer <= 0) {
          orb.active = false;
          this.hurtPlayer(false, p.x >= orb.x ? 1 : -1);
        }
      }

      if (!orb.active || orb.life <= 0) {
        this.sporeOrbs.splice(i, 1);
      }
    }
  }

  private hurtPlayer(fellInVoid: boolean, knockDir: number = -1): void {
    const p = this.player;
    p.hearts = Math.max(0, p.hearts - 1);
    p.invulnTimer = 1.35;
    p.hitFlashTimer = 0.22;
    p.isGliding = false;
    p.dashTimer = 0;
    this.hitstopTimer = 0.055;
    this.triggerShake(7.5, 0.22);
    soundEngine.playHit();
    this.spawnBurst(p.x, p.y - 16, 14, '#fda4af', 'spark', 180);

    if (p.hearts <= 0) {
      this.screen = 'GAME_OVER';
      this.pushHud(true);
      return;
    }

    if (fellInVoid) {
      // Gentle wind rescue back to last lit Spirit Lantern
      p.x = p.checkpointX;
      p.y = p.checkpointY - 14;
      p.vx = 0;
      p.vy = -160;
      p.jumpsLeft = 2;
      p.canAirDash = true;
      this.spawnBurst(p.x, p.y, 16, '#bae6fd', 'leaf', 150);
    } else {
      p.vx = knockDir * 240;
      p.vy = -340;
      p.grounded = false;
    }
    this.pushHud(true);
  }

  private updateCollectiblesAndLanterns(dt: number): void {
    const p = this.player;

    for (const c of this.collectibles) {
      if (c.collected) continue;
      c.y = c.baseY + Math.sin(this.worldTime * 3.2 + c.bobPhase) * 6;
      const dist = Math.hypot(p.x - c.x, p.y - 16 - c.y);
      if (dist < (c.kind === 'fish' ? 30 : 25)) {
        c.collected = true;
        if (c.kind === 'fish') {
          this.score += 250;
          soundEngine.playFishCollect();
          this.spawnBurst(c.x, c.y, 20, '#fde047', 'spark', 210);
          this.spawnParticle(c.x, c.y, 0, 0, 26, 0.45, '#fef08a', 'ring');
        } else {
          this.score += 50;
          soundEngine.playDewCollect();
          this.spawnBurst(c.x, c.y, 9, '#7dd3fc', 'spark', 130);
        }
        this.pushHud(true);
      }
    }

    for (const l of this.lanterns) {
      if (l.lit) {
        l.glowAnim = Math.min(1, l.glowAnim + dt * 3);
      } else {
        const dist = Math.hypot(p.x - l.x, p.y - l.y);
        if (dist < 48) {
          l.lit = true;
          p.checkpointX = l.x;
          p.checkpointY = l.y;
          // Restore 1 heart at fresh spirit lantern if injured
          if (p.hearts < p.maxHearts) {
            p.hearts += 1;
          }
          soundEngine.playLanternLit();
          this.spawnBurst(l.x, l.y - 32, 16, '#fdba74', 'spark', 160);
          this.spawnParticle(l.x, l.y - 32, 0, 0, 24, 0.4, '#fed7aa', 'ring');
          this.pushHud(true);
        }
      }
    }
  }

  private checkGoal(): void {
    if (this.goal.activated) return;
    const dist = Math.hypot(this.player.x - this.goal.x, this.player.y - this.goal.y);
    if (dist < 56) {
      this.goal.activated = true;
      this.score += 500 + this.player.hearts * 100;
      soundEngine.playStageClear();
      this.spawnBurst(this.goal.x, this.goal.y - 60, 28, '#fde047', 'spark', 240);
      this.spawnBurst(this.goal.x, this.goal.y - 60, 18, '#fbcfe8', 'leaf', 190);
      if (this.stageIndex + 1 < STAGES.length) {
        this.screen = 'STAGE_CLEAR';
      } else {
        this.screen = 'VICTORY';
      }
      this.pushHud(true);
    }
  }

  private updateParticles(dt: number): void {
    for (const pt of this.particles) {
      if (!pt.active) continue;
      pt.life -= dt;
      if (pt.life <= 0) {
        pt.active = false;
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rotation += pt.vRot * dt;
      if (pt.kind === 'leaf') {
        pt.vx += Math.sin(this.worldTime * 3 + pt.rotation) * 12 * dt;
      } else if (pt.kind === 'spark' || pt.kind === 'dust') {
        pt.vy += 120 * dt;
      }
    }
  }

  private triggerShake(intensity: number, duration: number): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }
}
