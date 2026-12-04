import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Pause, Play, RotateCcw, ArrowRight, Home } from 'lucide-react';
import { soundEngine } from './game/audio';
import { GameEngine, InputState } from './game/engine';
import { STAGES } from './game/levels';
import { renderGame } from './game/renderer';
import { HudSnapshot } from './game/types';
import {
  DewIcon,
  GoldenFishIcon,
  LeafDashIcon,
  PawHeartIcon,
  TitleLockupSvg,
} from './components/TitleLockup';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(() => {
    const initial = new GameEngine();
    return initial.getHudSnapshot();
  });
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Mutable input refs for zero-lag 60fps simulation
  const heldRef = useRef({
    left: false,
    right: false,
    jump: false,
  });
  const justPressedRef = useRef({
    jump: false,
    dash: false,
    meow: false,
  });

  useEffect(() => {
    const touchCapable =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0);
    setIsTouchDevice(touchCapable);
  }, []);

  useEffect(() => {
    const engine = new GameEngine((snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    setHud(engine.getHudSnapshot());

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    const resizeCanvas = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const clearHeld = () => {
      heldRef.current.left = false;
      heldRef.current.right = false;
      heldRef.current.jump = false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat && (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyE' || e.code === 'Escape')) {
        return;
      }

      const scr = engine.screen;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (scr === 'PLAYING' || scr === 'PAUSED') {
          e.preventDefault();
          engine.togglePause();
        }
        return;
      }

      if (e.code === 'KeyM') {
        soundEngine.toggleMute();
        engine.pushHud(true);
        return;
      }

      if (scr === 'TITLE') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          engine.startNewGame();
        }
        return;
      }

      if (scr === 'STAGE_CLEAR') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          engine.nextStage();
        }
        return;
      }

      if (scr === 'GAME_OVER') {
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyR') {
          e.preventDefault();
          engine.retryStage();
        }
        return;
      }

      if (scr === 'VICTORY') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          engine.startNewGame();
        }
        return;
      }

      // Active gameplay controls
      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          heldRef.current.left = true;
          break;
        case 'ArrowRight':
        case 'KeyD':
          heldRef.current.right = true;
          break;
        case 'Space':
        case 'ArrowUp':
        case 'KeyW':
          e.preventDefault();
          if (!heldRef.current.jump) {
            justPressedRef.current.jump = true;
          }
          heldRef.current.jump = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
        case 'KeyJ':
        case 'KeyK':
        case 'KeyX':
          e.preventDefault();
          justPressedRef.current.dash = true;
          break;
        case 'KeyE':
          justPressedRef.current.meow = true;
          break;
        default:
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          heldRef.current.left = false;
          break;
        case 'ArrowRight':
        case 'KeyD':
          heldRef.current.right = false;
          break;
        case 'Space':
        case 'ArrowUp':
        case 'KeyW':
          heldRef.current.jump = false;
          break;
        default:
          break;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        clearHeld();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearHeld);
    document.addEventListener('visibilitychange', handleVisibility);

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;

      const input: InputState = {
        left: heldRef.current.left,
        right: heldRef.current.right,
        jumpHeld: heldRef.current.jump,
        jumpPressed: justPressedRef.current.jump,
        dashPressed: justPressedRef.current.dash,
        meowPressed: justPressedRef.current.meow,
      };
      justPressedRef.current.jump = false;
      justPressedRef.current.dash = false;
      justPressedRef.current.meow = false;

      engine.update(rawDt, input, viewW, viewH);
      renderGame(ctx, engine, viewW, viewH);

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearHeld);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const handleToggleMute = () => {
    soundEngine.toggleMute();
    engineRef.current?.pushHud(true);
  };

  const handleStart = () => {
    engineRef.current?.startNewGame();
  };

  const handlePauseToggle = () => {
    engineRef.current?.togglePause();
  };

  const handleRetryStage = () => {
    engineRef.current?.retryStage();
  };

  const handleNextStage = () => {
    engineRef.current?.nextStage();
  };

  const handleReturnTitle = () => {
    engineRef.current?.returnToTitle();
  };

  const totalFishMax = STAGES.length * 3;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#162429]">
      {/* Isolated Game Canvas Viewport */}
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        aria-label="Komorebi Paws Floating Forest Game Canvas"
      />

      {/* ===================================================================== */}
      {/* TITLE SCREEN OVERLAY                                                  */}
      {/* ===================================================================== */}
      {hud.screen === 'TITLE' && (
        <div className="absolute inset-0 flex flex-col justify-between p-6 md:p-12 pointer-events-none">
          {/* Top-right sound toggle */}
          <div className="flex justify-end pointer-events-auto">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
              className="w-11 h-11 flex items-center justify-center rounded-xl bg-[#162429]/80 border border-amber-100/25 text-amber-50 hover:bg-[#1e3239] transition-colors cursor-pointer"
            >
              {hud.muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>

          {/* Title Lockup & Primary CTA positioned over calm sky negative space */}
          <div className="max-w-xl my-auto pointer-events-auto">
            <TitleLockupSvg />

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleStart}
                className="font-display px-8 py-3.5 rounded-xl bg-[#e11d48] hover:bg-[#be123c] active:scale-[0.98] text-white font-bold text-lg tracking-tight shadow-[0_8px_24px_rgba(225,29,72,0.38)] border border-rose-300/30 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                Start Adventure
              </button>
            </div>

            <p className="mt-5 text-sm font-medium text-amber-50/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] tracking-wide">
              A/D or Arrows Move · Space Jump / Hold Glide · Shift Dash · E Meow · Esc Pause
            </p>
          </div>

          <div className="h-4" />
        </div>
      )}

      {/* ===================================================================== */}
      {/* ACTIVE PLAY HUD (Low-occlusion, zero backdrop-filter, zero pills)     */}
      {/* ===================================================================== */}
      {hud.screen !== 'TITLE' && (
        <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 md:p-6">
          <div className="flex items-start justify-between gap-4">
            {/* Top-Left Perimeter Status Cluster */}
            <div className="flex flex-col gap-1.5 drop-shadow-[0_2px_6px_rgba(12,20,24,0.75)]">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1" aria-label={`Hearts ${hud.hearts} of ${hud.maxHearts}`}>
                  {Array.from({ length: hud.maxHearts }).map((_, idx) => (
                    <PawHeartIcon key={idx} filled={idx < hud.hearts} />
                  ))}
                  <span className="ml-1.5 text-sm font-semibold tabular-nums text-amber-50">
                    {hud.hearts}/{hud.maxHearts}
                  </span>
                </div>

                <span aria-hidden="true" className="text-amber-100/50">·</span>

                <div className="flex items-center gap-1.5 text-sm font-semibold tabular-nums text-amber-200">
                  <GoldenFishIcon active />
                  <span>
                    {hud.fishCount}/{hud.fishTotal}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs md:text-sm font-medium text-amber-50/90">
                <span>
                  Stage {hud.stageIndex + 1}/{STAGES.length}
                </span>
                <span aria-hidden="true" className="text-amber-100/50">·</span>
                <span>{hud.stageName}</span>
              </div>
            </div>

            {/* Top-Right Score, Dew, Dash & Controls */}
            <div className="flex items-center gap-4 md:gap-5 drop-shadow-[0_2px_6px_rgba(12,20,24,0.75)]">
              <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-emerald-100">
                <LeafDashIcon ready={hud.dashReady} />
                <span>{hud.dashReady ? 'Dash Ready' : 'Recharging'}</span>
              </div>

              <div className="flex items-center gap-1.5 text-sm font-semibold tabular-nums text-sky-100">
                <DewIcon />
                <span>
                  {hud.dewCount}/{hud.dewTotal}
                </span>
              </div>

              <div className="text-base md:text-lg font-display font-bold tabular-nums text-amber-100">
                {hud.score.toLocaleString()}
              </div>

              <div className="flex items-center gap-2 pointer-events-auto">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#162429]/80 border border-amber-100/20 text-amber-50 hover:bg-[#1e3239] transition-colors cursor-pointer"
                >
                  {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handlePauseToggle}
                  aria-label="Pause game"
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#162429]/80 border border-amber-100/20 text-amber-50 hover:bg-[#1e3239] transition-colors cursor-pointer"
                >
                  <Pause className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Touch Controls (Mobile / Tablet only) */}
          {isTouchDevice && hud.screen === 'PLAYING' && (
            <div className="flex items-end justify-between gap-4 pb-2 pointer-events-auto">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onPointerDown={() => {
                    heldRef.current.left = true;
                  }}
                  onPointerUp={() => {
                    heldRef.current.left = false;
                  }}
                  onPointerLeave={() => {
                    heldRef.current.left = false;
                  }}
                  className="w-14 h-14 rounded-2xl bg-[#162429]/75 border border-amber-100/25 text-amber-50 font-display font-bold text-xl active:scale-95"
                  aria-label="Move left"
                >
                  ←
                </button>
                <button
                  type="button"
                  onPointerDown={() => {
                    heldRef.current.right = true;
                  }}
                  onPointerUp={() => {
                    heldRef.current.right = false;
                  }}
                  onPointerLeave={() => {
                    heldRef.current.right = false;
                  }}
                  className="w-14 h-14 rounded-2xl bg-[#162429]/75 border border-amber-100/25 text-amber-50 font-display font-bold text-xl active:scale-95"
                  aria-label="Move right"
                >
                  →
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onPointerDown={() => {
                    justPressedRef.current.dash = true;
                  }}
                  className="px-4 h-14 rounded-2xl bg-[#162429]/75 border border-rose-200/35 text-rose-200 font-display font-bold text-sm active:scale-95"
                  aria-label="Spirit Dash"
                >
                  Dash
                </button>
                <button
                  type="button"
                  onPointerDown={() => {
                    if (!heldRef.current.jump) justPressedRef.current.jump = true;
                    heldRef.current.jump = true;
                  }}
                  onPointerUp={() => {
                    heldRef.current.jump = false;
                  }}
                  onPointerLeave={() => {
                    heldRef.current.jump = false;
                  }}
                  className="px-5 h-14 rounded-2xl bg-[#e11d48]/85 border border-rose-200/40 text-white font-display font-bold text-sm active:scale-95"
                  aria-label="Jump and Glide"
                >
                  Jump
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* PAUSE MODAL                                                           */}
      {/* ===================================================================== */}
      {hud.screen === 'PAUSED' && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0d161a]/65 p-6">
          <div className="w-full max-w-sm rounded-2xl bg-[#18262b] border border-amber-100/20 p-7 shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-amber-50">Paused</h2>
            <p className="mt-1 text-sm text-amber-100/75">
              {hud.stageName} · {hud.stageSubtitle}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 py-4 border-y border-amber-100/10 text-sm">
              <div>
                <div className="text-amber-100/60">Score</div>
                <div className="mt-0.5 font-display text-lg font-bold tabular-nums text-amber-50">
                  {hud.score.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-amber-100/60">Golden Fish</div>
                <div className="mt-0.5 font-display text-lg font-bold tabular-nums text-amber-200">
                  {hud.fishCount}/{hud.fishTotal}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handlePauseToggle}
                className="w-full py-2.5 px-4 rounded-xl bg-[#e11d48] hover:bg-[#be123c] text-white font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Resume</span>
              </button>
              <button
                type="button"
                onClick={handleRetryStage}
                className="w-full py-2.5 px-4 rounded-xl bg-[#24373e] hover:bg-[#2d454e] text-amber-50 font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart Stage</span>
              </button>
              <button
                type="button"
                onClick={handleReturnTitle}
                className="w-full py-2.5 px-4 rounded-xl bg-transparent hover:bg-white/5 text-amber-100/80 font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Title Screen</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STAGE CLEAR MODAL                                                     */}
      {/* ===================================================================== */}
      {hud.screen === 'STAGE_CLEAR' && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0d161a]/65 p-6">
          <div className="w-full max-w-md rounded-2xl bg-[#18262b] border border-amber-200/25 p-7 shadow-2xl">
            <p className="text-xs font-semibold text-emerald-300">
              Stage {hud.stageIndex + 1} Complete
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-amber-50">
              {hud.stageName}
            </h2>

            <div className="mt-5 grid grid-cols-3 gap-4 py-4 border-y border-amber-100/10 text-sm">
              <div>
                <div className="text-amber-100/60">Score</div>
                <div className="mt-0.5 font-display text-lg font-bold tabular-nums text-amber-50">
                  {hud.score.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-amber-100/60">Dewdrops</div>
                <div className="mt-0.5 font-display text-lg font-bold tabular-nums text-sky-200">
                  {hud.dewCount}/{hud.dewTotal}
                </div>
              </div>
              <div>
                <div className="text-amber-100/60">Golden Fish</div>
                <div className="mt-0.5 font-display text-lg font-bold tabular-nums text-amber-200">
                  {hud.fishCount}/{hud.fishTotal}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleRetryStage}
                className="py-2.5 px-4 rounded-xl bg-[#24373e] hover:bg-[#2d454e] text-amber-50 font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Replay Stage
              </button>
              <button
                type="button"
                onClick={handleNextStage}
                className="flex-1 py-2.5 px-5 rounded-xl bg-[#e11d48] hover:bg-[#be123c] text-white font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Next Canopy</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VICTORY MODAL                                                         */}
      {/* ===================================================================== */}
      {hud.screen === 'VICTORY' && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0d161a]/70 p-6">
          <div className="w-full max-w-md rounded-2xl bg-[#18262b] border border-amber-200/30 p-7 shadow-2xl">
            <p className="text-xs font-semibold text-amber-300">
              Grand Sky Shrine Reached
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-amber-50">
              Forest Sanctuary Cleared
            </h2>
            <p className="mt-2 text-sm text-amber-100/80">
              You guided the sky-bound cat across every sunlit island, sakura windfall, and twilight lantern shrine.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 py-4 border-y border-amber-100/10 text-sm">
              <div>
                <div className="text-amber-100/60">Final Score</div>
                <div className="mt-0.5 font-display text-2xl font-bold tabular-nums text-amber-50">
                  {hud.score.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-amber-100/60">Total Golden Fish</div>
                <div className="mt-0.5 font-display text-2xl font-bold tabular-nums text-amber-200">
                  {hud.totalFishAllStages}/{totalFishMax}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleReturnTitle}
                className="py-2.5 px-4 rounded-xl bg-[#24373e] hover:bg-[#2d454e] text-amber-50 font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Title Screen
              </button>
              <button
                type="button"
                onClick={handleStart}
                className="flex-1 py-2.5 px-5 rounded-xl bg-[#e11d48] hover:bg-[#be123c] text-white font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* GAME OVER MODAL                                                       */}
      {/* ===================================================================== */}
      {hud.screen === 'GAME_OVER' && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0d161a]/70 p-6">
          <div className="w-full max-w-sm rounded-2xl bg-[#18262b] border border-rose-200/25 p-7 shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-amber-50">
              Resting on the Clouds
            </h2>
            <p className="mt-1.5 text-sm text-amber-100/75">
              The forest breeze carried your cat back to safety. Ready for another leap?
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 py-4 border-y border-amber-100/10 text-sm">
              <div>
                <div className="text-amber-100/60">Stage</div>
                <div className="mt-0.5 font-display text-base font-bold text-amber-50">
                  {hud.stageIndex + 1}/{STAGES.length}
                </div>
              </div>
              <div>
                <div className="text-amber-100/60">Score</div>
                <div className="mt-0.5 font-display text-base font-bold tabular-nums text-amber-50">
                  {hud.score.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleReturnTitle}
                className="py-2.5 px-4 rounded-xl bg-[#24373e] hover:bg-[#2d454e] text-amber-50 font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Title Screen
              </button>
              <button
                type="button"
                onClick={handleRetryStage}
                className="flex-1 py-2.5 px-5 rounded-xl bg-[#e11d48] hover:bg-[#be123c] text-white font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
