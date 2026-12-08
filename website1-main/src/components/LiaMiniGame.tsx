import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Flame, Play, RotateCcw, Sparkles, Trophy, Volume2, VolumeX } from "lucide-react";

type GameStatus = "idle" | "playing" | "ended";
type ItemKind = "shield" | "ball" | "chai" | "bomb";

interface FallingItem {
  id: number;
  kind: ItemKind;
  x: number;
  y: number;
  vy: number;
  radius: number;
  rot: number;
  vRot: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
}

interface LiaMiniGameProps {
  onJoinClick: (rankTitle: string) => void;
}

const ROUND_SECONDS = 25;
const STORAGE_BEST_KEY = "lia_rush_best_score_v1";

function getRankForScore(score: number): { title: string; perkLine: string } {
  if (score >= 420) {
    return {
      title: "MAAYON MVP",
      perkLine: "Elite reflexes — ready to lead flagship fests & turf leagues.",
    };
  }
  if (score >= 240) {
    return {
      title: "Weekend Legend",
      perkLine: "Locked in — you belong on our Turf Nights & Event Core.",
    };
  }
  if (score >= 110) {
    return {
      title: "Turf Captain",
      perkLine: "Solid streak — drop into a Saturday fellowship or media crew.",
    };
  }
  return {
    title: "Club Explorer",
    perkLine: "Warming up — try a rematch or hop into a free Guest session!",
  };
}

function playTone(kind: "catch" | "rush" | "bomb" | "end", enabled: boolean) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (kind === "catch") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (kind === "rush") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.18);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (kind === "bomb") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(85, now + 0.16);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.18);
    } else {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(660, now + 0.1);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.28);
    }
    setTimeout(() => {
      void ctx.close();
    }, 350);
  } catch {
    // Ignore blocked audio contexts cleanly
  }
}

export const LiaMiniGame: React.FC<LiaMiniGameProps> = ({ onJoinClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [status, setStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [rushActive, setRushActive] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BEST_KEY);
      return saved ? Math.max(0, Number(saved) || 0) : 0;
    } catch {
      return 0;
    }
  });

  const engineRef = useRef({
    width: 640,
    height: 360,
    paddleX: 320,
    paddleWidth: 108,
    targetPaddleX: 320,
    keys: { left: false, right: false },
    items: [] as FallingItem[],
    particles: [] as Particle[],
    texts: [] as FloatingText[],
    score: 0,
    combo: 0,
    maxCombo: 0,
    rushUntil: 0,
    nextId: 1,
    spawnAcc: 0,
    endAt: 0,
    lastTs: 0,
    stars: Array.from({ length: 28 }, (_, i) => ({
      x: (i * 97) % 100,
      y: (i * 53) % 100,
      r: (i % 3) * 0.6 + 0.7,
      phase: i * 0.6,
    })),
  });

  const soundRef = useRef(soundOn);
  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  const statusRef = useRef(status);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const bestScoreRef = useRef(bestScore);
  useEffect(() => {
    bestScoreRef.current = bestScore;
  }, [bestScore]);

  // Keep canvas sized crisply to container width
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(300, Math.floor(rect.width));
      const h = w < 520 ? 310 : 350;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const eng = engineRef.current;
      eng.width = w;
      eng.height = h;
      eng.paddleWidth = Math.max(84, Math.min(124, Math.round(w * 0.17)));
      eng.paddleX = Math.min(Math.max(eng.paddleX, eng.paddleWidth / 2), w - eng.paddleWidth / 2);
      eng.targetPaddleX = eng.paddleX;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  // Keyboard support during active round
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (statusRef.current !== "playing") return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        engineRef.current.keys.left = true;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        engineRef.current.keys.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        engineRef.current.keys.left = false;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        engineRef.current.keys.right = false;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  const startGame = () => {
    const eng = engineRef.current;
    const now = performance.now();
    eng.items = [];
    eng.particles = [];
    eng.texts = [];
    eng.score = 0;
    eng.combo = 0;
    eng.maxCombo = 0;
    eng.rushUntil = 0;
    eng.spawnAcc = 0.25;
    eng.endAt = now + ROUND_SECONDS * 1000;
    eng.lastTs = now;
    eng.paddleX = eng.width / 2;
    eng.targetPaddleX = eng.width / 2;

    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setTimeLeft(ROUND_SECONDS);
    setRushActive(false);
    setIsNewRecord(false);
    setStatus("playing");
  };

  // Main 60fps canvas animation loop
  useEffect(() => {
    let rafId = 0;

    const spawnBurst = (x: number, y: number, color: string, count: number) => {
      const eng = engineRef.current;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const speed = 60 + Math.random() * 140;
        eng.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life: 0.45,
          maxLife: 0.45,
          color,
          size: 2 + Math.random() * 2.5,
        });
      }
    };

    const drawItem = (ctx: CanvasRenderingContext2D, item: FallingItem) => {
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.rotate(item.rot);

      if (item.kind === "shield") {
        // Golden LIA Shield
        ctx.shadowColor = "rgba(228, 199, 123, 0.7)";
        ctx.shadowBlur = 12;
        ctx.fillStyle = "#E4C77B";
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(13, -10);
        ctx.lineTo(11, 4);
        ctx.quadraticCurveTo(0, 16, 0, 17);
        ctx.quadraticCurveTo(0, 16, -11, 4);
        ctx.lineTo(-13, -10);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#FFF7DC";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = "#07111F";
        ctx.font = "bold 9px Poppins, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("LIA", 0, 1);
      } else if (item.kind === "ball") {
        // Crisp Turf Football
        ctx.shadowColor = "rgba(245, 241, 232, 0.4)";
        ctx.shadowBlur = 8;
        ctx.fillStyle = "#F5F1E8";
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#0B1C36";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#0B1C36";
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.kind === "chai") {
        // 2X Chai Rush Cup
        ctx.shadowColor = "rgba(56, 189, 248, 0.75)";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "#38BDF8";
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#07111F";
        ctx.font = "bold 10px Poppins, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("2X", 0, 1);
      } else {
        // Hazard Red Bomb
        ctx.shadowColor = "rgba(244, 63, 94, 0.7)";
        ctx.shadowBlur = 12;
        ctx.fillStyle = "#F43F5E";
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#FFE4E6";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-5, -5);
        ctx.lineTo(5, 5);
        ctx.moveTo(5, -5);
        ctx.lineTo(-5, 5);
        ctx.stroke();
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      const eng = engineRef.current;

      if (canvas && ctx) {
        const dt = eng.lastTs ? Math.min(0.05, (now - eng.lastTs) / 1000) : 0.016;
        eng.lastTs = now;

        const { width, height } = eng;
        const isPlaying = statusRef.current === "playing";
        const inRush = now < eng.rushUntil;

        // Background Midnight Sapphire Arena
        const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
        bgGrad.addColorStop(0, "#050D1A");
        bgGrad.addColorStop(0.65, "#09182F");
        bgGrad.addColorStop(1, "#0D2242");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);

        // Ambient twinkling stars / floodlight specks
        for (const star of eng.stars) {
          const sx = (star.x / 100) * width;
          const sy = (star.y / 100) * (height * 0.72);
          const alpha = 0.22 + 0.25 * Math.sin(now * 0.002 + star.phase);
          ctx.fillStyle = inRush ? `rgba(56, 189, 248, ${alpha})` : `rgba(228, 199, 123, ${alpha})`;
          ctx.beginPath();
          ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Subtle turf pitch horizon line
        ctx.strokeStyle = inRush ? "rgba(56, 189, 248, 0.35)" : "rgba(201, 169, 97, 0.22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, height - 34);
        ctx.lineTo(width, height - 34);
        ctx.stroke();

        if (isPlaying) {
          // Paddle movement via keyboard or pointer
          const keySpeed = Math.max(460, width * 0.75);
          if (eng.keys.left) eng.targetPaddleX -= keySpeed * dt;
          if (eng.keys.right) eng.targetPaddleX += keySpeed * dt;

          const activePaddleW = inRush ? Math.min(width * 0.3, eng.paddleWidth * 1.28) : eng.paddleWidth;
          const halfPad = activePaddleW / 2;
          eng.targetPaddleX = Math.min(Math.max(eng.targetPaddleX, halfPad), width - halfPad);
          eng.paddleX += (eng.targetPaddleX - eng.paddleX) * Math.min(1, dt * 22);

          // Countdown timer check
          const remainingMs = Math.max(0, eng.endAt - now);
          const nextSec = Math.ceil(remainingMs / 1000);
          setTimeLeft((prev) => (prev !== nextSec ? nextSec : prev));
          setRushActive((prev) => (prev !== inRush ? inRush : prev));

          if (remainingMs <= 0) {
            statusRef.current = "ended";
            setStatus("ended");
            setRushActive(false);
            playTone("end", soundRef.current);

            if (eng.score > bestScoreRef.current) {
              bestScoreRef.current = eng.score;
              setBestScore(eng.score);
              setIsNewRecord(true);
              try {
                localStorage.setItem(STORAGE_BEST_KEY, String(eng.score));
              } catch {
                // Ignore private mode storage failure
              }
            }
          } else {
            // Spawn collectibles at increasing tempo
            const progress = 1 - remainingMs / (ROUND_SECONDS * 1000);
            const spawnInterval = Math.max(0.28, 0.62 - progress * 0.28);
            eng.spawnAcc += dt;
            if (eng.spawnAcc >= spawnInterval) {
              eng.spawnAcc = 0;
              const roll = Math.random();
              let kind: ItemKind = "ball";
              if (roll < 0.22) kind = "shield";
              else if (roll < 0.32) kind = "chai";
              else if (roll > 0.8) kind = "bomb";

              eng.items.push({
                id: eng.nextId++,
                kind,
                x: 24 + Math.random() * (width - 48),
                y: -18,
                vy: (155 + progress * 115 + Math.random() * 65) * (inRush ? 1.15 : 1),
                radius: 15,
                rot: Math.random() * Math.PI,
                vRot: (Math.random() - 0.5) * 3.5,
              });
            }

            // Update falling items & paddle collision
            const paddleY = height - 26;
            const remainingItems: FallingItem[] = [];

            for (const item of eng.items) {
              item.y += item.vy * dt;
              item.rot += item.vRot * dt;

              const hitY = item.y + item.radius >= paddleY - 9 && item.y - item.radius <= paddleY + 9;
              const hitX = Math.abs(item.x - eng.paddleX) <= halfPad + item.radius * 0.7;

              if (hitY && hitX) {
                if (item.kind === "bomb") {
                  eng.score = Math.max(0, eng.score - 15);
                  eng.combo = 0;
                  spawnBurst(item.x, paddleY - 6, "#F43F5E", 12);
                  eng.texts.push({ x: item.x, y: paddleY - 18, vy: -45, text: "-15!", color: "#FDA4AF", life: 0.7 });
                  playTone("bomb", soundRef.current);
                } else if (item.kind === "chai") {
                  eng.rushUntil = now + 4200;
                  eng.combo += 1;
                  eng.maxCombo = Math.max(eng.maxCombo, eng.combo);
                  eng.score += 20;
                  spawnBurst(item.x, paddleY - 6, "#38BDF8", 16);
                  eng.texts.push({ x: item.x, y: paddleY - 20, vy: -52, text: "2X RUSH!", color: "#7DD3FC", life: 0.9 });
                  playTone("rush", soundRef.current);
                } else {
                  eng.combo += 1;
                  eng.maxCombo = Math.max(eng.maxCombo, eng.combo);
                  const comboMult = 1 + Math.floor(eng.combo / 4);
                  const rushMult = inRush ? 2 : 1;
                  const base = item.kind === "shield" ? 25 : 15;
                  const pts = base * comboMult * rushMult;
                  eng.score += pts;

                  const burstColor = item.kind === "shield" ? "#E4C77B" : "#F5F1E8";
                  spawnBurst(item.x, paddleY - 6, burstColor, item.kind === "shield" ? 14 : 9);
                  eng.texts.push({
                    x: item.x,
                    y: paddleY - 18,
                    vy: -48,
                    text: `+${pts}${comboMult > 1 ? ` x${comboMult}` : ""}`,
                    color: burstColor,
                    life: 0.7,
                  });
                  playTone("catch", soundRef.current);
                }

                setScore(eng.score);
                setCombo(eng.combo);
                setMaxCombo(eng.maxCombo);
                continue;
              }

              if (item.y - item.radius <= height + 10) {
                remainingItems.push(item);
              } else if (item.kind !== "bomb") {
                // Missing a collectible drops active streak cleanly
                if (eng.combo > 0) {
                  eng.combo = 0;
                  setCombo(0);
                }
              }
            }
            eng.items = remainingItems;
          }
        }

        // Draw falling items & paddle (even on idle/ended showcase frame)
        for (const item of eng.items) {
          drawItem(ctx, item);
        }

        const activePaddleW = inRush ? Math.min(width * 0.3, eng.paddleWidth * 1.28) : eng.paddleWidth;
        const px = eng.paddleX - activePaddleW / 2;
        const py = height - 30;

        ctx.save();
        ctx.shadowColor = inRush ? "rgba(56, 189, 248, 0.85)" : "rgba(228, 199, 123, 0.65)";
        ctx.shadowBlur = inRush ? 18 : 12;
        const padGrad = ctx.createLinearGradient(px, py, px + activePaddleW, py);
        if (inRush) {
          padGrad.addColorStop(0, "#38BDF8");
          padGrad.addColorStop(0.5, "#E0F2FE");
          padGrad.addColorStop(1, "#38BDF8");
        } else {
          padGrad.addColorStop(0, "#B38A36");
          padGrad.addColorStop(0.5, "#F3DC96");
          padGrad.addColorStop(1, "#B38A36");
        }
        ctx.fillStyle = padGrad;
        ctx.beginPath();
        ctx.roundRect(px, py, activePaddleW, 12, 6);
        ctx.fill();
        ctx.restore();

        // Particles
        const aliveParticles: Particle[] = [];
        for (const p of eng.particles) {
          p.life -= dt;
          if (p.life <= 0) continue;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 240 * dt;
          ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          aliveParticles.push(p);
        }
        ctx.globalAlpha = 1;
        eng.particles = aliveParticles;

        // Floating point labels
        const aliveTexts: FloatingText[] = [];
        for (const ft of eng.texts) {
          ft.life -= dt;
          if (ft.life <= 0) continue;
          ft.y += ft.vy * dt;
          ctx.save();
          ctx.globalAlpha = Math.min(1, ft.life * 1.4);
          ctx.fillStyle = ft.color;
          ctx.font = "bold 13px Poppins, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(ft.text, ft.x, ft.y);
          ctx.restore();
          aliveTexts.push(ft);
        }
        eng.texts = aliveTexts;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (status !== "playing" || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    engineRef.current.targetPaddleX = e.clientX - rect.left;
  };

  const rank = getRankForScore(score);

  return (
    <div className="bg-[#07111F] border border-[rgba(228,199,123,0.45)] shadow-[0_20px_48px_-16px_rgba(0,0,0,0.75)] flex flex-col justify-between overflow-hidden h-full">
      {/* Arcade Top HUD */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#0A182E] border-b border-[rgba(245,241,232,0.12)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#C9A961]/15 border border-[#C9A961]/45 font-nav text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E4C77B]">
            <Trophy className="w-3 h-3" />
            LIA Turf Rush
          </span>
          {rushActive && status === "playing" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-sky-400/20 border border-sky-400/50 font-nav text-[10px] font-semibold uppercase tracking-wider text-sky-300 animate-pulse">
              <Flame className="w-3 h-3" />
              2X Rush!
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 sm:gap-5 text-xs">
          <div>
            <span className="font-nav text-[10px] uppercase tracking-wider text-[#8E9DAE] mr-1.5">
              Score
            </span>
            <span className="font-display text-lg font-semibold text-[#F5F1E8] tabular-nums">
              {score}
            </span>
          </div>

          <div>
            <span className="font-nav text-[10px] uppercase tracking-wider text-[#8E9DAE] mr-1.5">
              Combo
            </span>
            <span className="font-display text-lg font-semibold text-[#E4C77B] tabular-nums">
              {combo}x
            </span>
          </div>

          <div>
            <span className="font-nav text-[10px] uppercase tracking-wider text-[#8E9DAE] mr-1.5">
              Time
            </span>
            <span
              className={`font-display text-lg font-semibold tabular-nums ${
                timeLeft <= 5 && status === "playing" ? "text-rose-400" : "text-[#F5F1E8]"
              }`}
            >
              {timeLeft}s
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSoundOn((prev) => !prev)}
            title={soundOn ? "Mute sound effects" : "Enable sound effects"}
            aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
            className="p-1.5 border border-[rgba(245,241,232,0.14)] text-[#8E9DAE] hover:text-[#E4C77B] hover:border-[#C9A961] transition-colors cursor-pointer"
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Interactive Canvas Playfield */}
      <div ref={containerRef} className="relative w-full select-none">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          className="block w-full touch-none cursor-crosshair"
        />

        {/* Start Overlay */}
        {status === "idle" && (
          <div className="absolute inset-0 bg-[#050D1A]/78 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center space-y-5">
            <div className="space-y-2 max-w-md">
              <p className="font-nav text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E4C77B]">
                25-Second Arcade Challenge
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F1E8]">
                Catch shields, unlock your LIA Rank
              </h3>
              <p className="text-xs sm:text-sm text-[#A5B4C7]">
                Slide with your mouse, finger, or ← / → keys. Grab Chai Cups for 2X Rush and dodge
                red bombs!
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-nav text-[#CBD5E1]">
              <span className="px-2.5 py-1 bg-[#0B1C36] border border-[#E4C77B]/40 text-[#E4C77B]">
                Shield +25
              </span>
              <span className="px-2.5 py-1 bg-[#0B1C36] border border-white/20">
                Football +15
              </span>
              <span className="px-2.5 py-1 bg-[#0B1C36] border border-sky-400/40 text-sky-300">
                2X Rush Boost
              </span>
              <span className="px-2.5 py-1 bg-[#0B1C36] border border-rose-400/40 text-rose-300">
                Bomb -15
              </span>
            </div>

            <button
              type="button"
              onClick={startGame}
              className="lia-btn-solid px-7 py-3 text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start 25s Challenge</span>
            </button>

            {bestScore > 0 && (
              <p className="font-nav text-[11px] uppercase tracking-[0.12em] text-[#8E9DAE]">
                Your Best Score: <span className="text-[#E4C77B] font-semibold">{bestScore}</span>
              </p>
            )}
          </div>
        )}

        {/* End-of-Round Score & Join Reward Overlay */}
        {status === "ended" && (
          <div className="absolute inset-0 bg-[#050D1A]/88 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#C9A961]/20 border border-[#E4C77B]/60 font-nav text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E4C77B]">
              <Sparkles className="w-3.5 h-3.5" />
              {isNewRecord ? `New Personal Best · ${rank.title}` : `Unlocked: ${rank.title}`}
            </div>

            <div>
              <p className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F1E8] tabular-nums">
                {score} <span className="text-base font-nav uppercase text-[#8E9DAE]">pts</span>
              </p>
              <p className="text-xs sm:text-sm text-[#A5B4C7] mt-1 max-w-md">{rank.perkLine}</p>
            </div>

            <div className="flex items-center justify-center gap-6 text-xs text-[#9DB0C4]">
              <span>
                Max Combo: <strong className="text-[#E4C77B]">{maxCombo}x</strong>
              </span>
              <span>
                Best Score: <strong className="text-[#F5F1E8]">{bestScore}</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={startGame}
                className="lia-btn-outline px-5 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Play Again</span>
              </button>

              <button
                type="button"
                onClick={() => onJoinClick(rank.title)}
                className="lia-btn-solid px-6 py-2.5 text-xs inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Join as {rank.title}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Status Strip */}
      <div className="px-4 sm:px-6 py-2.5 bg-[#0A182E] border-t border-[rgba(245,241,232,0.1)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8E9DAE]">
        <span>Best Score: <strong className="text-[#E4C77B]">{bestScore}</strong></span>
        <span>Controls: Mouse / Finger Drag / ← → Keys</span>
      </div>
    </div>
  );
};
