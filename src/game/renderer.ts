import { GameEngine } from './engine';
import {
  CatPlayer,
  Collectible,
  Enemy,
  Island,
  Lantern,
  Mushroom,
  ThemeId,
  Updraft,
} from './types';

interface ThemePalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  sunColor: string;
  sunRay: string;
  farIsland: string;
  midIsland: string;
  cloudFill: string;
  cloudShade: string;
  grassTop: string;
  grassHighlight: string;
  rockDark: string;
  rockMid: string;
  vineColor: string;
  treeTrunk: string;
  foliageMain: string;
  foliageLight: string;
}

const THEMES: Record<ThemeId, ThemePalette> = {
  sunlit: {
    skyTop: '#3e92a8',
    skyMid: '#8ad1cb',
    skyBottom: '#fcedc9',
    sunColor: '#fff6d1',
    sunRay: 'rgba(255, 245, 200, 0.13)',
    farIsland: 'rgba(72, 134, 138, 0.42)',
    midIsland: 'rgba(54, 114, 112, 0.68)',
    cloudFill: 'rgba(255, 252, 242, 0.85)',
    cloudShade: 'rgba(224, 214, 198, 0.55)',
    grassTop: '#3ca374',
    grassHighlight: '#7ed99b',
    rockDark: '#4f3f39',
    rockMid: '#6e5a51',
    vineColor: '#3a8f68',
    treeTrunk: '#5c4338',
    foliageMain: '#2e8b66',
    foliageLight: '#7ce098',
  },
  sakura: {
    skyTop: '#4c6596',
    skyMid: '#d498c0',
    skyBottom: '#fde0d4',
    sunColor: '#ffe7db',
    sunRay: 'rgba(255, 224, 232, 0.14)',
    farIsland: 'rgba(133, 108, 152, 0.42)',
    midIsland: 'rgba(104, 83, 128, 0.66)',
    cloudFill: 'rgba(255, 244, 246, 0.84)',
    cloudShade: 'rgba(227, 190, 208, 0.58)',
    grassTop: '#5ca98a',
    grassHighlight: '#9ce0bb',
    rockDark: '#4d4154',
    rockMid: '#6c5c75',
    vineColor: '#4e9479',
    treeTrunk: '#553f48',
    foliageMain: '#eb82a4',
    foliageLight: '#ffc7d9',
  },
  twilight: {
    skyTop: '#141c3a',
    skyMid: '#372f63',
    skyBottom: '#d47c6a',
    sunColor: '#fde68a',
    sunRay: 'rgba(253, 210, 140, 0.08)',
    farIsland: 'rgba(38, 36, 76, 0.55)',
    midIsland: 'rgba(29, 32, 66, 0.78)',
    cloudFill: 'rgba(196, 178, 214, 0.35)',
    cloudShade: 'rgba(84, 72, 122, 0.48)',
    grassTop: '#2e7d7b',
    grassHighlight: '#5eead4',
    rockDark: '#262942',
    rockMid: '#3d4266',
    vineColor: '#256c6a',
    treeTrunk: '#362d42',
    foliageMain: '#475599',
    foliageLight: '#818cf8',
  },
};

export function renderGame(
  ctx: CanvasRenderingContext2D,
  engine: GameEngine,
  width: number,
  height: number
): void {
  const theme = THEMES[engine.stage.theme];
  const t = engine.worldTime;

  // 1. Painterly Anime Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, theme.skyTop);
  skyGrad.addColorStop(0.58, theme.skyMid);
  skyGrad.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Twilight stars & crescent moon
  if (engine.stage.theme === 'twilight') {
    drawTwilightSky(ctx, width, height, t);
  } else {
    drawSunOrb(ctx, width, height, theme);
  }

  // 2. Parallax Clouds & Distant Floating Islands
  drawParallaxBackdrop(ctx, engine.cameraX, engine.cameraY, width, height, theme, t);

  // 3. Diagonal Komorebi Sunbeams
  drawSunbeams(ctx, width, height, theme, t, engine.cameraX);

  // 4. World Camera Transform (with decaying camera shake)
  ctx.save();
  let shakeX = 0;
  let shakeY = 0;
  if (engine.shakeTime > 0) {
    const mag = engine.shakeIntensity * (engine.shakeTime / 0.22);
    shakeX = (Math.random() - 0.5) * 2 * mag;
    shakeY = (Math.random() - 0.5) * 2 * mag;
  }
  ctx.translate(Math.round(-engine.cameraX + shakeX), Math.round(-engine.cameraY + shakeY));

  // 5. Updraft Wind Currents
  for (const u of engine.updrafts) {
    if (u.x + u.w < engine.cameraX - 80 || u.x > engine.cameraX + width + 80) continue;
    drawUpdraft(ctx, u, t);
  }

  // 6. Floating Islands (Trees, Torii, Grass, Roots, Stone Underside)
  for (const isl of engine.islands) {
    if (isl.x + isl.w < engine.cameraX - 180 || isl.x > engine.cameraX + width + 180) continue;
    drawIsland(ctx, isl, theme, t, engine.stage.theme);
  }

  // 7. Spirit Lantern Checkpoints
  for (const l of engine.lanterns) {
    if (l.x < engine.cameraX - 80 || l.x > engine.cameraX + width + 80) continue;
    drawLantern(ctx, l, t);
  }

  // 8. Grand Sky Torii Goal
  drawGoalPortal(ctx, engine.goal.x, engine.goal.y, t);

  // 9. Bouncy Dewdrop Mushrooms
  for (const m of engine.mushrooms) {
    if (m.x < engine.cameraX - 80 || m.x > engine.cameraX + width + 80) continue;
    drawMushroom(ctx, m, engine.stage.theme);
  }

  // 10. Collectibles (Starlight Dews & Golden Fish Spirits)
  for (const c of engine.collectibles) {
    if (c.collected) continue;
    if (c.x < engine.cameraX - 60 || c.x > engine.cameraX + width + 60) continue;
    drawCollectible(ctx, c, t);
  }

  // 11. Enemies & Spore Orbs
  for (const e of engine.enemies) {
    if (!e.alive) continue;
    if (e.x < engine.cameraX - 100 || e.x > engine.cameraX + width + 100) continue;
    drawEnemy(ctx, e, t);
  }
  for (const orb of engine.sporeOrbs) {
    drawSporeOrb(ctx, orb, t);
  }

  // 12. Dash Afterimages & Cel-Shaded Anime Cat Hero
  for (const img of engine.player.afterimages) {
    ctx.save();
    ctx.globalAlpha = img.alpha * 0.55;
    drawCatSprite(ctx, img.x, img.y, img.facing, img.scaleX, img.scaleY, false, false, 0, false, true, t);
    ctx.restore();
  }
  drawPlayer(ctx, engine.player, t);

  // 13. Pooled Particles (leaves, fireflies, sparkles, rings, meow notes)
  drawParticles(ctx, engine);

  ctx.restore();
}

function drawSunOrb(ctx: CanvasRenderingContext2D, w: number, h: number, theme: ThemePalette): void {
  const sx = w * 0.78;
  const sy = h * 0.2;
  const grad = ctx.createRadialGradient(sx, sy, 12, sx, sy, 190);
  grad.addColorStop(0, theme.sunColor);
  grad.addColorStop(0.28, 'rgba(255, 248, 220, 0.45)');
  grad.addColorStop(1, 'rgba(255, 248, 220, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(sx, sy, 190, 0, Math.PI * 2);
  ctx.fill();
}

function drawTwilightSky(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  // Deterministic stars
  for (let i = 0; i < 48; i++) {
    const sx = ((i * 197 + 43) % 1000) / 1000 * w;
    const sy = ((i * 313 + 17) % 1000) / 1000 * (h * 0.62);
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + i));
    ctx.fillStyle = `rgba(255, 250, 230, ${twinkle.toFixed(2)})`;
    const r = i % 5 === 0 ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crescent Moon
  const mx = w * 0.8;
  const my = h * 0.19;
  const glow = ctx.createRadialGradient(mx, my, 10, mx, my, 130);
  glow.addColorStop(0, 'rgba(254, 240, 138, 0.38)');
  glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(mx, my, 130, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(mx, my, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b2245';
  ctx.beginPath();
  ctx.arc(mx + 12, my - 6, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawParallaxBackdrop(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  w: number,
  h: number,
  theme: ThemePalette,
  t: number
): void {
  // Far drifting clouds
  ctx.fillStyle = theme.cloudFill;
  for (let i = 0; i < 6; i++) {
    const span = w + 500;
    const cx = ((i * 340 - camX * 0.08 - t * 9) % span + span) % span - 250;
    const cy = h * 0.18 + (i % 3) * 85 - camY * 0.04;
    drawAnimeCloud(ctx, cx, cy, 1.0 + (i % 2) * 0.35, theme);
  }

  // Far floating islands silhouette layer
  for (let i = 0; i < 7; i++) {
    const span = w + 600;
    const ix = ((i * 310 - camX * 0.16) % span + span) % span - 260;
    const iy = h * 0.5 + ((i * 67) % 140) - camY * 0.08 + Math.sin(t * 0.6 + i) * 6;
    const iw = 120 + (i % 3) * 45;
    drawSilhouetteIsland(ctx, ix, iy, iw, theme.farIsland, i % 2 === 0);
  }

  // Midground floating islands silhouette layer
  for (let i = 0; i < 5; i++) {
    const span = w + 700;
    const ix = ((i * 420 - camX * 0.3) % span + span) % span - 300;
    const iy = h * 0.62 + ((i * 83) % 130) - camY * 0.14 + Math.cos(t * 0.7 + i) * 5;
    const iw = 160 + (i % 2) * 60;
    drawSilhouetteIsland(ctx, ix, iy, iw, theme.midIsland, i % 2 === 1);
  }
}

function drawAnimeCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  theme: ThemePalette
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = theme.cloudShade;
  ctx.beginPath();
  ctx.roundRect(-78, 4, 156, 26, 13);
  ctx.fill();

  ctx.fillStyle = theme.cloudFill;
  ctx.beginPath();
  ctx.arc(-38, 2, 24, 0, Math.PI * 2);
  ctx.arc(-4, -8, 34, 0, Math.PI * 2);
  ctx.arc(34, 0, 26, 0, Math.PI * 2);
  ctx.arc(60, 8, 16, 0, Math.PI * 2);
  ctx.arc(-62, 10, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSilhouetteIsland(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  color: string,
  hasSpire: boolean
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w * 0.5, y - 14, x + w, y);
  ctx.lineTo(x + w * 0.72, y + w * 0.45);
  ctx.lineTo(x + w * 0.45, y + w * 0.62);
  ctx.lineTo(x + w * 0.22, y + w * 0.38);
  ctx.closePath();
  ctx.fill();

  if (hasSpire) {
    // Distant tree tuft silhouette
    ctx.beginPath();
    ctx.arc(x + w * 0.35, y - 16, 18, 0, Math.PI * 2);
    ctx.arc(x + w * 0.48, y - 24, 22, 0, Math.PI * 2);
    ctx.arc(x + w * 0.6, y - 14, 15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSunbeams(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: ThemePalette,
  t: number,
  camX: number
): void {
  ctx.save();
  ctx.fillStyle = theme.sunRay;
  for (let i = 0; i < 4; i++) {
    const offset = ((i * 380 - camX * 0.12) % (w + 400) + (w + 400)) % (w + 400) - 200;
    const sway = Math.sin(t * 0.5 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(offset + 180 + sway, -20);
    ctx.lineTo(offset + 275 + sway, -20);
    ctx.lineTo(offset + 40 + sway, h + 20);
    ctx.lineTo(offset - 85 + sway, h + 20);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawUpdraft(ctx: CanvasRenderingContext2D, u: Updraft, t: number): void {
  ctx.save();
  const grad = ctx.createLinearGradient(u.x, u.y + u.h, u.x, u.y);
  grad.addColorStop(0, 'rgba(186, 230, 253, 0)');
  grad.addColorStop(0.5, 'rgba(224, 242, 254, 0.16)');
  grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(u.x, u.y, u.w, u.h);

  // Swirling ascending wind ribbons
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineCap = 'round';
  for (let s = 0; s < 4; s++) {
    const progress = ((t * 0.85 + s * 0.25) % 1);
    const py = u.y + u.h - progress * u.h;
    const alpha = Math.sin(progress * Math.PI);
    ctx.globalAlpha = alpha * 0.72;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const baseX = u.x + u.w * (0.2 + (s % 3) * 0.28);
    for (let k = 0; k <= 12; k++) {
      const ky = py + k * 4.5;
      const kx = baseX + Math.sin(ky * 0.055 + t * 5 + s) * 12;
      if (k === 0) ctx.moveTo(kx, ky);
      else ctx.lineTo(kx, ky);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawIsland(
  ctx: CanvasRenderingContext2D,
  isl: Island,
  theme: ThemePalette,
  t: number,
  themeId: ThemeId
): void {
  if (isl.crumbleState === 'fallen') {
    // Faint ghost outline showing where stone will reform
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(isl.x, isl.y, isl.w, 28, 10);
    ctx.stroke();
    ctx.restore();
    return;
  }

  let shakeOffX = 0;
  if (isl.crumbleState === 'shaking') {
    shakeOffX = Math.sin(t * 58) * 3.5;
  }

  const x = isl.x + shakeOffX;
  const y = isl.y;
  const w = isl.w;
  const h = isl.h;

  ctx.save();

  // Optional background tree on island
  if (isl.hasTree) {
    drawCanopyTree(ctx, x + w * 0.24, y + 4, theme, themeId, t, isl.seed);
  }

  if (isl.kind === 'crumbling') {
    // Cracked ancient floating stone slab
    ctx.fillStyle = '#57534e';
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + 8, y);
    ctx.lineTo(x + w - 8, y);
    ctx.lineTo(x + w, y + 14);
    ctx.lineTo(x + w * 0.78, y + h);
    ctx.lineTo(x + w * 0.45, y + h + 6);
    ctx.lineTo(x + w * 0.16, y + h * 0.85);
    ctx.lineTo(x, y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mossy cap & glow cracks
    ctx.fillStyle = isl.crumbleState === 'shaking' ? '#fca5a5' : '#a8a29e';
    ctx.beginPath();
    ctx.roundRect(x + 2, y, w - 4, 12, 6);
    ctx.fill();

    ctx.strokeStyle = isl.crumbleState === 'shaking' ? '#fef08a' : '#292524';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.35, y + 8);
    ctx.lineTo(x + w * 0.44, y + 26);
    ctx.lineTo(x + w * 0.38, y + 42);
    ctx.moveTo(x + w * 0.68, y + 6);
    ctx.lineTo(x + w * 0.62, y + 30);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // Tapered rocky floating island underside
  ctx.fillStyle = theme.rockDark;
  ctx.strokeStyle = '#1f1924';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 14);
  ctx.lineTo(x + w - 10, y + 14);
  ctx.lineTo(x + w * 0.84, y + h * 0.68);
  ctx.lineTo(x + w * 0.56, y + h);
  ctx.lineTo(x + w * 0.32, y + h * 0.82);
  ctx.lineTo(x + w * 0.13, y + h * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cel-shaded stone facet highlight
  ctx.fillStyle = theme.rockMid;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 16);
  ctx.lineTo(x + w * 0.55, y + 16);
  ctx.lineTo(x + w * 0.48, y + h * 0.72);
  ctx.lineTo(x + w * 0.28, y + h * 0.65);
  ctx.closePath();
  ctx.fill();

  // Moving island glowing spirit crystal core
  if (isl.kind === 'moving') {
    const pulse = 0.75 + Math.sin(t * 4) * 0.25;
    ctx.fillStyle = `rgba(125, 211, 252, ${pulse})`;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y + h - 8);
    ctx.lineTo(x + w * 0.5 + 10, y + h + 8);
    ctx.lineTo(x + w * 0.5, y + h + 22);
    ctx.lineTo(x + w * 0.5 - 10, y + h + 8);
    ctx.closePath();
    ctx.fill();
  }

  // Hanging moss vines
  ctx.strokeStyle = theme.vineColor;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const vineCount = Math.max(2, Math.floor(w / 90));
  for (let v = 0; v < vineCount; v++) {
    const vx = x + 36 + ((v * 79 + isl.seed * 13) % Math.max(20, w - 72));
    const vLen = 22 + ((v * 17 + isl.seed) % 28);
    const sway = Math.sin(t * 2.1 + v + isl.seed) * 4;
    ctx.beginPath();
    ctx.moveTo(vx, y + 18);
    ctx.quadraticCurveTo(vx + sway * 0.5, y + 18 + vLen * 0.5, vx + sway, y + 18 + vLen);
    ctx.stroke();
  }

  // Lush overhanging grass / blossom turf top
  ctx.fillStyle = isl.kind === 'ancient' ? '#475569' : theme.grassTop;
  ctx.strokeStyle = '#1f1924';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + 8, y);
  ctx.lineTo(x + w - 8, y);
  ctx.quadraticCurveTo(x + w + 6, y + 10, x + w - 6, y + 22);
  // Scalloped grass overhang edge
  const scallops = Math.max(4, Math.floor(w / 32));
  for (let s = scallops; s >= 0; s--) {
    const sx = x + (w * s) / scallops;
    const dip = s % 2 === 0 ? 20 : 27;
    ctx.lineTo(sx, y + dip);
  }
  ctx.quadraticCurveTo(x - 6, y + 10, x + 8, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top grass highlight strip
  ctx.fillStyle = isl.kind === 'ancient' ? '#94a3b8' : theme.grassHighlight;
  ctx.beginPath();
  ctx.roundRect(x + 8, y + 2, w - 16, 6, 3);
  ctx.fill();

  // Tiny grass blades & flowers along surface
  const tuftCount = Math.floor(w / 46);
  for (let k = 0; k < tuftCount; k++) {
    const fx = x + 22 + ((k * 47 + isl.seed * 7) % Math.max(15, w - 44));
    ctx.fillStyle = themeId === 'sakura' ? '#fbcfe8' : themeId === 'twilight' ? '#7dd3fc' : '#fef08a';
    ctx.beginPath();
    ctx.arc(fx, y - 3, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawCanopyTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  theme: ThemePalette,
  themeId: ThemeId,
  t: number,
  seed: number
): void {
  ctx.save();
  const sway = Math.sin(t * 1.4 + seed) * 2.5;

  // Curved anime trunk
  ctx.strokeStyle = '#1f1924';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 10, y - 55, x + 6 + sway * 0.4, y - 105);
  ctx.stroke();

  ctx.strokeStyle = theme.treeTrunk;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 10, y - 55, x + 6 + sway * 0.4, y - 105);
  ctx.stroke();

  // Foliage puffs
  const puffs = [
    { dx: -26, dy: -102, r: 30 },
    { dx: 28, dy: -98, r: 28 },
    { dx: 2, dy: -124, r: 36 },
  ];

  // Outline
  ctx.fillStyle = '#1f1924';
  for (const pf of puffs) {
    ctx.beginPath();
    ctx.arc(x + pf.dx + sway, y + pf.dy, pf.r + 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Main canopy color
  ctx.fillStyle = theme.foliageMain;
  for (const pf of puffs) {
    ctx.beginPath();
    ctx.arc(x + pf.dx + sway, y + pf.dy, pf.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sunlit highlight crescent
  ctx.fillStyle = theme.foliageLight;
  for (const pf of puffs) {
    ctx.beginPath();
    ctx.arc(x + pf.dx + sway - 4, y + pf.dy - 6, pf.r * 0.68, 0, Math.PI * 2);
    ctx.fill();
  }

  if (themeId === 'twilight') {
    // Small hanging lantern on branch
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(x + 34 + sway, y - 72, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLantern(ctx: CanvasRenderingContext2D, l: Lantern, t: number): void {
  ctx.save();
  const x = l.x;
  const y = l.y;

  // Wooden shrine post
  ctx.fillStyle = '#5c4033';
  ctx.strokeStyle = '#1f1924';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - 4, y - 48, 8, 48, 3);
  ctx.fill();
  ctx.stroke();

  // Crossbeam
  ctx.beginPath();
  ctx.roundRect(x - 14, y - 48, 28, 6, 3);
  ctx.fill();
  ctx.stroke();

  // Lantern housing
  const glow = l.lit ? 0.8 + Math.sin(t * 6) * 0.2 : 0.15;
  if (l.lit) {
    const rad = ctx.createRadialGradient(x, y - 28, 4, x, y - 28, 48);
    rad.addColorStop(0, `rgba(253, 186, 116, ${glow * 0.7})`);
    rad.addColorStop(1, 'rgba(253, 186, 116, 0)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(x, y - 28, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = l.lit ? '#fde68a' : '#94a3b8';
  ctx.strokeStyle = '#1f1924';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - 9, y - 39, 18, 22, 6);
  ctx.fill();
  ctx.stroke();

  // Flame center when lit
  if (l.lit) {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(x, y - 28, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawGoalPortal(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  ctx.save();

  // Swirling golden spirit portal inside Torii gate
  const aura = ctx.createRadialGradient(x, y - 55, 8, x, y - 55, 75);
  aura.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
  aura.addColorStop(0.5, 'rgba(251, 191, 36, 0.38)');
  aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(x, y - 55, 75, 0, Math.PI * 2);
  ctx.fill();

  // Rotating ring rune
  ctx.save();
  ctx.translate(x, y - 54);
  ctx.rotate(t * 0.9);
  ctx.strokeStyle = 'rgba(255, 251, 235, 0.8)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Torii Pillars
  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = '#291519';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x - 42, y - 108, 12, 108, 3);
  ctx.roundRect(x + 30, y - 108, 12, 108, 3);
  ctx.fill();
  ctx.stroke();

  // Lower crossbeam (Nuki)
  ctx.beginPath();
  ctx.roundRect(x - 52, y - 88, 104, 10, 4);
  ctx.fill();
  ctx.stroke();

  // Top lintel (Kasagi) with curved tips
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(x - 66, y - 116);
  ctx.quadraticCurveTo(x, y - 108, x + 66, y - 116);
  ctx.lineTo(x + 60, y - 104);
  ctx.quadraticCurveTo(x, y - 99, x - 60, y - 104);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark cap stone
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(x - 68, y - 118);
  ctx.quadraticCurveTo(x, y - 111, x + 68, y - 118);
  ctx.lineTo(x + 65, y - 113);
  ctx.quadraticCurveTo(x, y - 106, x - 65, y - 113);
  ctx.closePath();
  ctx.fill();

  // Shide white zigzag paper streamers
  for (const sx of [x - 20, x, x + 20]) {
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.moveTo(sx - 3, y - 78);
    ctx.lineTo(sx + 3, y - 78);
    ctx.lineTo(sx + 5, y - 68);
    ctx.lineTo(sx - 2, y - 62);
    ctx.lineTo(sx - 5, y - 69);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawMushroom(ctx: CanvasRenderingContext2D, m: Mushroom, themeId: ThemeId): void {
  ctx.save();
  ctx.translate(m.x, m.y);
  const scaleY = 1 - m.squash * 0.32;
  const scaleX = 1 + m.squash * 0.25;
  ctx.scale(scaleX, scaleY);

  // Plump stem
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#291d24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-8, -14, 16, 15, 5);
  ctx.fill();
  ctx.stroke();

  // Cap
  ctx.fillStyle = themeId === 'twilight' ? '#38bdf8' : '#fb7185';
  ctx.beginPath();
  ctx.arc(0, -14, m.radius, Math.PI, 0);
  ctx.quadraticCurveTo(m.radius, -8, 0, -9);
  ctx.quadraticCurveTo(-m.radius, -8, -m.radius, -14);
  ctx.fill();
  ctx.stroke();

  // Cute polka spots
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(-9, -22, 4, 0, Math.PI * 2);
  ctx.arc(8, -24, 3.5, 0, Math.PI * 2);
  ctx.arc(0, -29, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCollectible(ctx: CanvasRenderingContext2D, c: Collectible, t: number): void {
  ctx.save();
  ctx.translate(c.x, c.y);

  if (c.kind === 'fish') {
    // Golden Fish Spirit halo
    const halo = ctx.createRadialGradient(0, 0, 3, 0, 0, 26);
    halo.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
    halo.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(Math.sin(t * 4 + c.bobPhase) * 0.14);

    // Tail fin
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(-20, -8);
    ctx.lineTo(-18, 0);
    ctx.lineTo(-20, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Plump golden body
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute eye & shine
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(6, -2, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-2, -4, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Starlight Dewdrop
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
    halo.addColorStop(0, 'rgba(125, 211, 252, 0.6)');
    halo.addColorStop(1, 'rgba(125, 211, 252, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(9, 1, 7, 6);
    ctx.arc(0, 4, 7, 0.2, Math.PI - 0.2);
    ctx.quadraticCurveTo(-9, 1, 0, -10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-2, 1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, t: number): void {
  ctx.save();
  ctx.translate(e.x, e.y);

  if (e.kind === 'bramble') {
    const isWindup = e.state === 'windup';
    const isLunge = e.state === 'lunge';

    // Telegraph exclamation & amber aura during windup
    if (isWindup) {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.beginPath();
      ctx.arc(0, -14, 26 + Math.sin(t * 25) * 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.font = '800 18px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 0, -38);
    }

    ctx.scale(e.facing, 1);
    const bounce = isLunge ? 0 : Math.abs(Math.sin(t * 8)) * 2.5;
    ctx.translate(0, -bounce);

    // Spiky bramble shell
    ctx.fillStyle = isWindup ? '#7e22ce' : '#4c1d95';
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const spikes = 7;
    for (let i = 0; i <= spikes; i++) {
      const ang = Math.PI + (Math.PI * i) / spikes;
      const rOuter = i % 2 === 0 ? 22 : 16;
      const px = Math.cos(ang) * rOuter;
      const py = -10 + Math.sin(ang) * rOuter;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Angry glowing eyes
    ctx.fillStyle = isWindup || isLunge ? '#fb7185' : '#fde047';
    ctx.beginPath();
    ctx.arc(7, -11, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Spore Blossom turret with clear expanding telegraph ring before firing
    if (e.state === 'windup') {
      const progress = 1 - Math.max(0, e.stateTimer / 0.75);
      ctx.strokeStyle = `rgba(232, 121, 249, ${0.4 + progress * 0.6})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -24, 34 - progress * 20, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Stem
    ctx.strokeStyle = '#3b0764';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(e.facing * 5, -14, 0, -24);
    ctx.stroke();

    // Petals
    ctx.fillStyle = e.state === 'windup' ? '#f0abfc' : '#a855f7';
    ctx.strokeStyle = '#2e1065';
    ctx.lineWidth = 2;
    for (let k = -1; k <= 1; k++) {
      ctx.save();
      ctx.translate(0, -24);
      ctx.rotate(k * 0.55 + Math.sin(t * 2.5) * 0.08);
      ctx.beginPath();
      ctx.ellipse(0, -8, 6, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Glowing core
    ctx.fillStyle = e.state === 'windup' ? '#fef08a' : '#f472b6';
    ctx.beginPath();
    ctx.arc(0, -25, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawSporeOrb(
  ctx: CanvasRenderingContext2D,
  orb: { x: number; y: number; radius: number },
  t: number
): void {
  ctx.save();
  const glow = ctx.createRadialGradient(orb.x, orb.y, 2, orb.x, orb.y, orb.radius * 2.2);
  glow.addColorStop(0, '#f5d0fe');
  glow.addColorStop(0.5, 'rgba(217, 70, 239, 0.7)');
  glow.addColorStop(1, 'rgba(217, 70, 239, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(orb.x, orb.y, orb.radius * 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fdf4ff';
  ctx.beginPath();
  ctx.arc(orb.x, orb.y, orb.radius * (0.85 + Math.sin(t * 16) * 0.12), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, p: CatPlayer, t: number): void {
  // Invulnerability flicker
  if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 18) % 2 === 0 && p.hitFlashTimer <= 0) {
    ctx.save();
    ctx.globalAlpha = 0.52;
  } else {
    ctx.save();
  }

  // Draw trailing coral-red adventurer scarf behind cat
  if (p.scarf.length > 1) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < p.scarf.length - 1; i++) {
      const a = p.scarf[i];
      const b = p.scarf[i + 1];
      ctx.strokeStyle = '#be123c';
      ctx.lineWidth = Math.max(3, 9 - i * 0.9);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = Math.max(1.5, 6 - i * 0.7);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }

  const isRunning = p.grounded && Math.abs(p.vx) > 25;
  drawCatSprite(
    ctx,
    p.x,
    p.y,
    p.facing,
    p.squashX,
    p.squashY,
    p.isGliding,
    isRunning,
    p.runCycle,
    p.isBlinking,
    false,
    t,
    p.hitFlashTimer > 0,
    p.meowTimer > 0
  );

  ctx.restore();
}

function drawCatSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: 1 | -1,
  squashX: number,
  squashY: number,
  isGliding: boolean,
  isRunning: boolean,
  runCycle: number,
  isBlinking: boolean,
  isAfterimage: boolean,
  t: number,
  hitFlash = false,
  isMeowing = false
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * squashX, squashY);

  // Leaf Umbrella when gliding
  if (isGliding && !isAfterimage) {
    const sway = Math.sin(t * 7) * 0.06;
    ctx.save();
    ctx.translate(0, -40);
    ctx.rotate(sway);

    // Stem held by paw
    ctx.strokeStyle = '#365314';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(0, -8);
    ctx.stroke();

    // Giant glowing lotus/ginkgo leaf canopy
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-26, -4);
    ctx.quadraticCurveTo(0, -24, 26, -4);
    ctx.quadraticCurveTo(10, 1, 0, -4);
    ctx.quadraticCurveTo(-10, 1, -26, -4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#bbf7d0';
    ctx.beginPath();
    ctx.ellipse(-6, -11, 10, 3.5, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const ink = isAfterimage ? '#fda4af' : '#2a1f2d';
  const furMain = hitFlash ? '#ffffff' : isAfterimage ? '#ffe4e6' : '#fff9f0';
  const furTabby = hitFlash ? '#ffffff' : isAfterimage ? '#fecdd3' : '#f59e6c';

  // Swaying curved tail
  const tailWave = Math.sin(t * (isRunning ? 14 : 4.2)) * 5;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -11);
  ctx.quadraticCurveTo(-22, -16 + tailWave, -20, -28 + tailWave * 0.6);
  ctx.stroke();

  ctx.strokeStyle = furMain;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-10, -11);
  ctx.quadraticCurveTo(-22, -16 + tailWave, -20, -28 + tailWave * 0.6);
  ctx.stroke();

  // Ginger tail tip
  if (!isAfterimage && !hitFlash) {
    ctx.fillStyle = furTabby;
    ctx.beginPath();
    ctx.arc(-20, -28 + tailWave * 0.6, 3.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Animated paws
  const stride = isRunning ? Math.sin(runCycle) * 5.5 : 0;
  ctx.fillStyle = furMain;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  // Back paw
  ctx.beginPath();
  ctx.ellipse(-7 - stride, -4, 4.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Front paw
  ctx.beginPath();
  ctx.ellipse(7 + stride, -4, 4.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Plump rounded anime cat body
  ctx.fillStyle = furMain;
  ctx.beginPath();
  ctx.ellipse(0, -13, 12.5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute round anime head
  const headBob = isRunning ? Math.abs(Math.sin(runCycle)) * -1.8 : Math.sin(t * 2.8) * 0.8;
  ctx.translate(2, -25 + headBob);

  // Ears
  ctx.fillStyle = furMain;
  ctx.beginPath();
  ctx.moveTo(-11, -4);
  ctx.lineTo(-14, -18);
  ctx.lineTo(-2, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = furTabby; // Ginger right ear!
  ctx.beginPath();
  ctx.moveTo(2, -10);
  ctx.lineTo(13, -18);
  ctx.lineTo(11, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner ear pink
  if (!isAfterimage && !hitFlash) {
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.moveTo(-10, -6);
    ctx.lineTo(-12, -14);
    ctx.lineTo(-5, -9);
    ctx.closePath();
    ctx.fill();
  }

  // Head oval
  ctx.fillStyle = furMain;
  ctx.beginPath();
  ctx.ellipse(0, -1, 13.5, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!isAfterimage && !hitFlash) {
    // Ginger calico patch on forehead
    ctx.fillStyle = furTabby;
    ctx.beginPath();
    ctx.ellipse(5, -8, 6.5, 4.2, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Rosy anime blush
    ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-5, 3, 3.2, 1.8, 0, 0, Math.PI * 2);
    ctx.ellipse(9, 3, 3.2, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expressive eyes
    if (isBlinking || isMeowing) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-2, -1, 2.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(6.5, -1, 2.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      for (const ex of [-2, 6.5]) {
        ctx.fillStyle = '#1f1924';
        ctx.beginPath();
        ctx.ellipse(ex, -1.5, 2.6, 3.3, 0, 0, Math.PI * 2);
        ctx.fill();
        // Big anime eye sparkle
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 0.8, -2.7, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Tiny pink nose & cute cat mouth
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(2.5, 2, 1.4, 0, Math.PI * 2);
    ctx.fill();

    if (isMeowing) {
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.ellipse(2.5, 4.8, 2, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Collar / Scarf knot at neck
  ctx.fillStyle = isAfterimage ? '#fecdd3' : '#f43f5e';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-9, 8, 17, 5.5, 3);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
  for (const pt of engine.particles) {
    if (!pt.active) continue;
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(pt.x, pt.y);

    if (pt.kind === 'leaf') {
      ctx.rotate(pt.rotation);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'firefly') {
      const glow = ctx.createRadialGradient(0, 0, 0.5, 0, 0, pt.size * 3.2);
      glow.addColorStop(0, pt.color);
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, pt.size * 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'ring') {
      const expand = 1 + (1 - alpha) * 1.9;
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 2.4 * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, pt.size * expand, 0, Math.PI * 2);
      ctx.stroke();
    } else if (pt.kind === 'note') {
      ctx.fillStyle = pt.color;
      ctx.font = '700 18px Outfit, sans-serif';
      ctx.fillText('♪', -6, 6);
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(0, 0, pt.size * (0.4 + alpha * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
