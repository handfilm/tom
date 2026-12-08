import React, { useEffect, useRef, useState } from 'react';
import { Flashlight, RotateCcw } from 'lucide-react';
import { tomAudio } from '../audio/tomAudioEngine';

interface GermBlasterGameProps {
  bestScore: number;
  onFinishRound: (coinsEarned: number, xpEarned: number, score: number) => void;
}

interface Germ {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  wobble: number;
}

interface BlastPop {
  x: number;
  y: number;
  life: number;
  color: string;
}

const GERM_COLORS = ['#4ADE80', '#F472B6', '#38BDF8', '#FACC15'];

export const GermBlasterGame: React.FC<GermBlasterGameProps> = ({
  bestScore,
  onFinishRound,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(25);

  const pointerRef = useRef({ x: 200, y: 220 });
  const germsRef = useRef<Germ[]>([]);
  const popsRef = useRef<BlastPop[]>([]);
  const scoreRef = useRef(0);
  const nextIdRef = useRef(1);

  useEffect(() => {
    if (phase !== 'playing') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 400;
    const H = 440;
    const CX = W / 2;
    const CY = H / 2;
    const ARENA_R = 176;

    germsRef.current = [];
    popsRef.current = [];
    scoreRef.current = 0;

    const spawnGerm = () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * (ARENA_R - 42);
      const speed = 1.2 + Math.random() * 1.5;
      const moveAngle = Math.random() * Math.PI * 2;
      germsRef.current.push({
        id: nextIdRef.current++,
        x: CX + Math.cos(angle) * dist,
        y: CY + Math.sin(angle) * dist,
        vx: Math.cos(moveAngle) * speed,
        vy: Math.sin(moveAngle) * speed,
        r: 20 + Math.random() * 8,
        color: GERM_COLORS[Math.floor(Math.random() * GERM_COLORS.length)],
        wobble: Math.random() * Math.PI * 2,
      });
    };

    for (let i = 0; i < 6; i++) spawnGerm();

    let rafId = 0;
    let frame = 0;

    const loop = () => {
      frame++;
      if (germsRef.current.length < 7 && frame % 30 === 0) {
        spawnGerm();
      }

      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, W, H);

      // Neon Pink / Blue Grid Arena
      ctx.save();
      ctx.beginPath();
      ctx.arc(CX, CY, ARENA_R, 0, Math.PI * 2);
      ctx.fillStyle = '#1E1B4B';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#EC4899';
      ctx.stroke();
      ctx.clip();

      // Neon grid lines
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 1.5;
      for (let gx = 0; gx <= W; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.22)';
      for (let gy = 0; gy <= H; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Glowing Flashlight Beam
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const beam = ctx.createRadialGradient(px, py, 10, px, py, 120);
      beam.addColorStop(0, 'rgba(254, 240, 138, 0.48)');
      beam.addColorStop(0.55, 'rgba(56, 189, 248, 0.2)');
      beam.addColorStop(1, 'rgba(30, 27, 75, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, W, H);

      for (const g of germsRef.current) {
        g.x += g.vx;
        g.y += g.vy;
        g.wobble += 0.14;

        const dx = g.x - CX;
        const dy = g.y - CY;
        const dist = Math.hypot(dx, dy);
        if (dist + g.r > ARENA_R) {
          const nx = dx / dist;
          const ny = dy / dist;
          const dot = g.vx * nx + g.vy * ny;
          g.vx -= 2 * dot * nx;
          g.vy -= 2 * dot * ny;
          g.x = CX + nx * (ARENA_R - g.r);
          g.y = CY + ny * (ARENA_R - g.r);
        }

        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.fillStyle = g.color;
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;

        ctx.beginPath();
        const spikes = 10;
        for (let i = 0; i <= spikes * 2; i++) {
          const a = (i * Math.PI) / spikes;
          const rad = i % 2 === 0 ? g.r + Math.sin(g.wobble + i) * 2.8 : g.r * 0.78;
          const sx = Math.cos(a) * rad;
          const sy = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-6, -3, 5, 0, Math.PI * 2);
        ctx.arc(6, -3, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(-5, -3, 2.5, 0, Math.PI * 2);
        ctx.arc(7, -3, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (let i = popsRef.current.length - 1; i >= 0; i--) {
        const p = popsRef.current[i];
        p.life -= 0.08;
        if (p.life <= 0) {
          popsRef.current.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (1 - p.life) * 34 + 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setPhase('over');
          const finalScore = scoreRef.current;
          const earnedCoins = Math.max(10, Math.floor(finalScore / 2));
          const earnedXp = Math.max(18, Math.floor(finalScore * 1.5));
          onFinishRound(earnedCoins, earnedXp, finalScore);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(timer);
    };
  }, [phase, onFinishRound]);

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 200, y: 220 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 400,
      y: ((e.clientY - rect.top) / rect.height) * 440,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointerRef.current = getCanvasCoords(e);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoords(e);
    pointerRef.current = coords;
    if (phase !== 'playing') return;

    for (let i = germsRef.current.length - 1; i >= 0; i--) {
      const g = germsRef.current[i];
      if (Math.hypot(coords.x - g.x, coords.y - g.y) <= g.r + 14) {
        popsRef.current.push({ x: g.x, y: g.y, life: 1, color: g.color });
        germsRef.current.splice(i, 1);
        scoreRef.current += 5;
        setScore(scoreRef.current);
        tomAudio.playZap();
        break;
      }
    }
  };

  const startGame = () => {
    setScore(0);
    setTimeLeft(25);
    setPhase('playing');
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-full flex items-center justify-between text-xs font-bold text-slate-700 px-1">
        <span className="tabular-nums">XP Score: {score}</span>
        <span className="tabular-nums text-rose-600">Time: {timeLeft}s</span>
        <span className="tabular-nums text-slate-500">Best: {Math.max(bestScore, score)}</span>
      </div>

      <div className="relative w-full max-w-[380px] aspect-[400/440] rounded-2xl overflow-hidden border-4 border-pink-400 bg-slate-900 shadow-inner">
        <canvas
          ref={canvasRef}
          width={400}
          height={440}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          className="w-full h-full touch-none cursor-crosshair block"
        />

        {phase === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center p-6 text-center text-white">
            <h3 className="font-display text-2xl font-bold">Germ Blaster</h3>
            <p className="mt-2 text-sm text-pink-100 max-w-xs">
              Aim the flashlight beam inside the neon pink &amp; blue grid and tap bouncy germs to earn coins &amp; XP!
            </p>
            <button
              type="button"
              onClick={startGame}
              className="glossy-btn mt-5 px-6 py-3 rounded-2xl bg-gradient-to-b from-fuchsia-400 to-purple-600 text-white font-display font-bold text-base flex items-center gap-2 cursor-pointer"
            >
              <Flashlight className="w-5 h-5" />
              <span>Start Blasting!</span>
            </button>
          </div>
        )}

        {phase === 'over' && (
          <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center p-6 text-center text-white">
            <h3 className="font-display text-2xl font-bold">Super Clean!</h3>
            <p className="mt-1 text-sm text-lime-300 font-bold tabular-nums">
              +{Math.max(18, Math.floor(score * 1.5))} XP · +{Math.max(10, Math.floor(score / 2))} Coins!
            </p>
            <button
              type="button"
              onClick={startGame}
              className="glossy-btn mt-5 px-6 py-3 rounded-2xl bg-gradient-to-b from-emerald-400 to-green-600 text-white font-display font-bold text-base flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Blast Again</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
