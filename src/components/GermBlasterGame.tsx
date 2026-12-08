import React, { useEffect, useRef, useState } from 'react';
import { Check, Flashlight, RotateCcw } from 'lucide-react';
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

const GERM_COLORS = ['#65A30D', '#F472B6', '#F97316'];
const RING_CUBES = ['#EC4899', '#38BDF8', '#22C55E', '#A855F7', '#F472B6'];

export const GermBlasterGame: React.FC<GermBlasterGameProps> = ({
  bestScore,
  onFinishRound,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(25);

  const pointerRef = useRef({ x: 200, y: 195 });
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
    const CY = 186;
    const ARENA_R = 148;

    germsRef.current = [];
    popsRef.current = [];
    scoreRef.current = 0;

    const spawnGerm = () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * (ARENA_R - 38);
      const speed = 1.2 + Math.random() * 1.45;
      const moveAngle = Math.random() * Math.PI * 2;
      germsRef.current.push({
        id: nextIdRef.current++,
        x: CX + Math.cos(angle) * dist,
        y: CY + Math.sin(angle) * dist,
        vx: Math.cos(moveAngle) * speed,
        vy: Math.sin(moveAngle) * speed,
        r: 20 + Math.random() * 7,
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

      // 1. Dark Navy Grid Background
      ctx.fillStyle = '#0B1128';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 1.2;
      for (let gx = 0; gx <= W; gx += 26) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy <= H; gy += 26) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // 2. Subtle Anatomical Pink Lungs Silhouette (Screenshot 4)
      ctx.save();
      ctx.fillStyle = 'rgba(236, 72, 153, 0.28)';
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.55)';
      ctx.lineWidth = 3;
      // Left lung lobe
      ctx.beginPath();
      ctx.ellipse(CX - 62, CY - 10, 56, 108, 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Right lung lobe
      ctx.beginPath();
      ctx.ellipse(CX + 62, CY - 10, 56, 108, -0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Windpipe / Bronchi
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.55)';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(CX, 20);
      ctx.lineTo(CX, CY - 55);
      ctx.moveTo(CX, CY - 55);
      ctx.lineTo(CX - 48, CY - 22);
      ctx.moveTo(CX, CY - 55);
      ctx.lineTo(CX + 48, CY - 22);
      ctx.stroke();
      ctx.restore();

      // 3. Glowing Neon Pink Ring Interior
      ctx.save();
      ctx.beginPath();
      ctx.arc(CX, CY, ARENA_R, 0, Math.PI * 2);
      const glowGrad = ctx.createRadialGradient(CX + 22, CY + 14, 12, CX, CY, ARENA_R);
      glowGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      glowGrad.addColorStop(0.55, 'rgba(244, 114, 182, 0.52)');
      glowGrad.addColorStop(1, 'rgba(192, 38, 211, 0.32)');
      ctx.fillStyle = glowGrad;
      ctx.fill();
      ctx.clip();

      // Flashlight Beam Cone inside Ring
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const beam = ctx.createRadialGradient(px, py, 8, px, py, 95);
      beam.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
      beam.addColorStop(0.6, 'rgba(56, 189, 248, 0.22)');
      beam.addColorStop(1, 'rgba(236, 72, 153, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, W, H);

      // Grumpy Spiky Cartoon Germs (Green, Pink, Orange)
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

        // Suction tentacles
        ctx.strokeStyle = g.color;
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        const spikes = 10;
        for (let i = 0; i < spikes; i++) {
          const a = (i * Math.PI * 2) / spikes + Math.sin(g.wobble + i) * 0.1;
          const len = g.r + 7 + Math.sin(g.wobble * 1.4 + i) * 2.5;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
          ctx.stroke();
          ctx.fillStyle = g.color;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * len, Math.sin(a) * len, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Germ body
        ctx.fillStyle = g.color;
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, g.r * 0.95, g.r * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Angry Eyes & Grumpy Mouth
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-6.5, -3, 5, 0, Math.PI * 2);
        ctx.arc(6.5, -3, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(-6, -3, 2.5, 0, Math.PI * 2);
        ctx.arc(6, -3, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Angry Brows
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-11, -8);
        ctx.lineTo(-3, -5);
        ctx.moveTo(11, -8);
        ctx.lineTo(3, -5);
        ctx.stroke();

        // Fanged mouth
        ctx.fillStyle = '#7F1D1D';
        ctx.beginPath();
        ctx.arc(0, 6, 7, Math.PI, Math.PI * 2);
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
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (1 - p.life) * 34 + 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // 4. Cube-Studded Neon Pink Ring Border (Screenshot 4)
      ctx.save();
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(CX, CY, ARENA_R, 0, Math.PI * 2);
      ctx.stroke();
      const cubeCount = 36;
      for (let i = 0; i < cubeCount; i++) {
        const a = (i * Math.PI * 2) / cubeCount + frame * 0.008;
        const cx = CX + Math.cos(a) * (ARENA_R + 4);
        const cy = CY + Math.sin(a) * (ARENA_R + 4);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        ctx.fillStyle = RING_CUBES[i % RING_CUBES.length];
        ctx.fillRect(-5, -5, 10, 10);
        ctx.restore();
      }
      ctx.restore();

      // 5. Disco Ball Below Ring
      ctx.save();
      const discoY = CY + ARENA_R + 28;
      const discoR = 32;
      const discoGrad = ctx.createRadialGradient(CX - 8, discoY - 10, 4, CX, discoY, discoR);
      discoGrad.addColorStop(0, '#BAE6FD');
      discoGrad.addColorStop(0.55, '#38BDF8');
      discoGrad.addColorStop(1, '#7C3AED');
      ctx.fillStyle = discoGrad;
      ctx.beginPath();
      ctx.arc(CX, discoY, discoR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.4;
      for (let row = -2; row <= 2; row++) {
        const ry = discoY + row * 10;
        ctx.beginPath();
        ctx.moveTo(CX - discoR + Math.abs(row) * 4, ry);
        ctx.lineTo(CX + discoR - Math.abs(row) * 4, ry);
        ctx.stroke();
      }
      ctx.restore();

      // 6. Yellow & Dark-Blue Flashlight Bottom-Left aiming toward pointer (Screenshot 4)
      ctx.save();
      const flX = 74;
      const flY = 382;
      const aimAngle = Math.atan2(py - flY, px - flX) + Math.PI / 2;
      ctx.translate(flX, flY);
      ctx.rotate(aimAngle);
      // Handle
      ctx.fillStyle = '#F59E0B';
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-12, -16, 24, 54, 8);
      ctx.fill();
      ctx.stroke();
      // Blue Switch & Rim
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(-4, 0, 8, 16);
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(-20, -34, 40, 20, 6);
      ctx.fill();
      // Lens
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.ellipse(0, -34, 17, 6, 0, 0, Math.PI * 2);
      ctx.fill();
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
          const earnedCoins = Math.max(12, Math.floor(finalScore / 2));
          const earnedXp = Math.max(20, Math.floor(finalScore * 1.5));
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
    if (!canvas) return { x: 200, y: 195 };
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
      if (Math.hypot(coords.x - g.x, coords.y - g.y) <= g.r + 16) {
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

  const checksDone = Math.min(3, Math.floor(score / 15));
  const barPct = Math.min(100, (score % 15) * (100 / 15));

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="w-full flex items-center justify-between text-xs font-bold text-slate-700 px-1">
        <span className="tabular-nums">XP Score: {score}</span>
        <span className="tabular-nums text-rose-600">Time: {timeLeft}s</span>
        <span className="tabular-nums text-slate-500">Best: {Math.max(bestScore, score)}</span>
      </div>

      <div className="relative w-full max-w-[380px] aspect-[400/440] rounded-2xl overflow-hidden border-4 border-pink-400 bg-slate-950 shadow-inner">
        <canvas
          ref={canvasRef}
          width={400}
          height={440}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          className="w-full h-full touch-none cursor-crosshair block"
        />

        {/* Bottom Checkmark & Purple Progress Pill (Screenshot 4) */}
        {phase === 'playing' && (
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-white/95 border-2 border-purple-200 shadow-lg flex items-center gap-1.5 pointer-events-none">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  idx < checksDone
                    ? 'bg-lime-400 border-green-600 text-green-950'
                    : 'bg-slate-200 border-slate-300 text-slate-400'
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[3.5]" />
              </div>
            ))}
            <div className="w-24 h-5 rounded-full bg-purple-700 border border-purple-300 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-lime-400 transition-all duration-200"
                style={{ width: `${Math.max(12, barPct)}%` }}
              />
            </div>
          </div>
        )}

        {phase === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center p-6 text-center text-white">
            <h3 className="font-display text-2xl font-bold">Germ Blaster</h3>
            <p className="mt-2 text-sm text-pink-100 max-w-xs">
              Aim the flashlight inside the glowing neon pink ring &amp; blast spiky germs!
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
              +{Math.max(20, Math.floor(score * 1.5))} XP · +{Math.max(12, Math.floor(score / 2))} Coins!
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
